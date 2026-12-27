#Requires -Version 5.1
<#
.SYNOPSIS
    Lager app-registreringen som kontaktskjemaet bruker til å sende e-post.

.DESCRIPTION
    1. Entra ID: lager en app-registrering med service principal og legger inn det
       offentlige sertifikatet. Appen får ingen API-tillatelser i Entra ID.
    2. Exchange Online: gir appen rollen "Application Mail.Send" bare for én postboks
       (RBAC for Applications).
    3. Kontrollerer at appen kan sende fra postboksen og ikke fra en annen.

    Ikke gi appen Mail.Send i Entra ID i tillegg. Da kan den sende som alle i firmaet.
    Skriptet kan kjøres flere ganger. App-id-en lagres i epostapp.json, og bare den appen
    gjenbrukes. Skriptet stopper hvis appen har hemmeligheter, eiere eller tillatelser den
    ikke skal ha, og erstatter alle sertifikater på appen med det du oppgir.

.PARAMETER CertificatePath
    Offentlig sertifikat (PEM) fra serveren. Den private nøkkelen skal aldri hit.

.PARAMETER Mailbox
    Postboksen appen skal kunne sende fra. Kan være en delt postboks.

.PARAMETER TenantId
    Tenant-id i Entra ID.

.PARAMETER AppName
    Navnet på appen i Entra ID og Exchange.

.PARAMETER AppId
    App-id for en app som finnes fra før. Hentes ellers fra epostapp.json.

.EXAMPLE
    .\opprett-epostapp.ps1 -CertificatePath .\cert.pem
    Lager appen for post@seccloudpath.com.

.EXAMPLE
    .\opprett-epostapp.ps1 -CertificatePath .\cert.pem -WhatIf
    Viser hva som ville blitt laget.

.NOTES
    Versjon: 1.0
    Krever: Azure CLI. Modulen ExchangeOnlineManagement installeres for brukeren om den mangler.
    Roller: Application Administrator og Exchange Administrator, eller Global Administrator.
#>
[CmdletBinding(SupportsShouldProcess)]
param (
    [Parameter(Mandatory = $true)]
    [ValidateScript({ Test-Path -LiteralPath $_ -PathType Leaf })]
    [string]$CertificatePath,

    [ValidatePattern('^[^@\s'']+@[^@\s'']+$')]
    [string]$Mailbox = 'post@seccloudpath.com',

    [ValidatePattern('^[0-9a-fA-F-]{36}$')]
    [string]$TenantId = 'bce09601-ae38-4519-8d51-055884a8c06e',

    [ValidatePattern('^[A-Za-z0-9-]+$')]
    [string]$AppName = 'seccloudpath-kontaktskjema',

    [ValidatePattern('^[0-9a-fA-F-]{36}$')]
    [string]$AppId
)

$ErrorActionPreference = 'Stop'

# ─── Logging ────────────────────────────────────────────────────────────────
$LogDir = Join-Path $PSScriptRoot 'Logs'
$null = New-Item -ItemType Directory -Path $LogDir -Force -WhatIf:$false
$LogFile = Join-Path $LogDir "$(Get-Date -Format 'yyyyMMdd_HHmmss')_opprett-epostapp.log"

function Write-Log {
    param([string]$Message, [ValidateSet('INFO', 'WARN')][string]$Level = 'INFO')
    Add-Content -Path $LogFile -Encoding UTF8 -WhatIf:$false -Value "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [$Level] $Message"
    if ($Level -eq 'WARN') { Write-Warning $Message }
    else { Write-Information $Message -InformationAction Continue }
}

# ─── Hjelpere ───────────────────────────────────────────────────────────────
function Invoke-Az {
    # Kjører Azure CLI og stopper ved feil.
    $output = & az @args --only-show-errors
    if ($LASTEXITCODE -ne 0) { throw "Azure CLI feilet: az $($args[0..2] -join ' ')" }
    $output
}

function Invoke-WithRetry {
    # Nye objekter bruker litt tid på å bli synlige i Exchange.
    param([scriptblock]$ScriptBlock, [int]$MaxRetries = 8, [int]$DelaySeconds = 15)
    for ($attempt = 1; ; $attempt++) {
        try { return & $ScriptBlock }
        catch {
            if ($attempt -ge $MaxRetries) { throw }
            Write-Log "Ikke klart ennå (forsøk $attempt av $MaxRetries): $($_.Exception.Message)" -Level WARN
            Start-Sleep -Seconds $DelaySeconds
        }
    }
}

function Get-AzList {
    # ConvertFrom-Json gir ulikt resultat for tomme lister i PowerShell 5.1 og 7.
    $json = Invoke-Az @args --output json | Out-String
    if ($json.Trim()) { $json | ConvertFrom-Json | ForEach-Object { $_ } }
}

function Get-GraphValue([string]$Path) {
    # Leser alle sidene i en liste fra Microsoft Graph. Feil stopper skriptet.
    $url = "https://graph.microsoft.com/v1.0/$Path"
    while ($url) {
        $page = Invoke-WithRetry { Invoke-Az rest --method get --url $url --output json | Out-String | ConvertFrom-Json }
        $page.value | Where-Object { $_ }
        $url = $page.'@odata.nextLink'
    }
}

function Save-Result {
    # Ingen hemmeligheter: dette er bare id-er.
    [ordered]@{ ENTRA_TENANT_ID = $TenantId; ENTRA_CLIENT_ID = $app.appId; CONTACT_MAILBOX = $Mailbox; Ferdig = [bool]$args[0] } |
        ConvertTo-Json | Set-Content -Path $ResultFile -Encoding UTF8 -WhatIf:$false
}

$ResultFile = Join-Path $PSScriptRoot 'epostapp.json'
$signedInHere = $false
$exchangeConnected = $false
try {
    if ((Get-Content -LiteralPath $CertificatePath -Raw) -match 'PRIVATE KEY') {
        throw 'Filen inneholder en privat nøkkel. Bruk bare det offentlige sertifikatet.'
    }
    $certFile = (Resolve-Path -LiteralPath $CertificatePath).ProviderPath
    $certificate = [Security.Cryptography.X509Certificates.X509Certificate2]::new($certFile)
    $thumbprint = $certificate.Thumbprint
    if (-not (Get-Command az -ErrorAction SilentlyContinue)) { throw 'Azure CLI mangler.' }

    # ─── Entra ID ───────────────────────────────────────────────────────────
    $accounts = @(Get-AzList account list)
    if (-not ($accounts | Where-Object { $_.isDefault -and $_.tenantId -eq $TenantId })) {
        Write-Log 'Logg inn med administratorkontoen din (1 av 2: Entra ID).'
        Invoke-Az login --tenant $TenantId --allow-no-subscriptions --output none
        $signedInHere = $true
    }

    if (-not $AppId -and (Test-Path -LiteralPath $ResultFile)) {
        $AppId = (Get-Content -LiteralPath $ResultFile -Raw | ConvertFrom-Json).ENTRA_CLIENT_ID
    }
    if ($AppId) {
        $app = Invoke-Az ad app show --id $AppId --output json | Out-String | ConvertFrom-Json
        if ($app.displayName -ne $AppName) { throw "Appen $AppId heter $($app.displayName), ventet $AppName." }
        Write-Log "Bruker appen som finnes: $($app.appId)"
    }
    else {
        # Et navn beviser ikke hvem som laget appen, så den tas ikke i bruk uten app-id.
        $sameName = @(Get-AzList ad app list --filter "displayName eq '$AppName'")
        if ($sameName.Count -gt 0) {
            throw "Det finnes allerede en app med navnet $AppName ($($sameName.appId -join ', ')). Kontroller den i Entra ID. Er den din, kjør igjen med -AppId."
        }
        if (-not $PSCmdlet.ShouldProcess("Entra ID: $AppName", 'Lag app-registrering')) {
            Write-Log 'WhatIf: stopper her, resten trenger appen.'
            return
        }
        $app = Invoke-Az ad app create --display-name $AppName --sign-in-audience AzureADMyOrg --output json | Out-String | ConvertFrom-Json
        Save-Result $false
        Write-Log "Laget app-registrering: $($app.appId)"
    }

    $sps = @(Get-AzList ad sp list --filter "appId eq '$($app.appId)'")
    if ($sps.Count -gt 0) { $sp = $sps[0] }
    elseif ($PSCmdlet.ShouldProcess($AppName, 'Lag service principal')) {
        $sp = Invoke-WithRetry { Invoke-Az ad sp create --id $app.appId --output json | Out-String | ConvertFrom-Json }
        Write-Log "Laget service principal: $($sp.id)"
    }
    else { Write-Log 'WhatIf: stopper her, resten trenger service principal.'; return }

    # ─── Kontroll av appen før den får tilgang ──────────────────────────────
    $app = Invoke-WithRetry { Invoke-Az ad app show --id $app.appId --output json | Out-String | ConvertFrom-Json }
    $sp = Invoke-WithRetry { Invoke-Az ad sp show --id $sp.id --output json | Out-String | ConvertFrom-Json }

    if (@($app.requiredResourceAccess | Where-Object { $_ }).Count -gt 0) {
        throw 'Appen ber om API-tillatelser i Entra ID. Fjern dem først.'
    }
    if (@(Get-GraphValue "servicePrincipals/$($sp.id)/appRoleAssignments").Count -gt 0) {
        throw 'Appen har fått tillatelser i Entra ID, som kan gjelde alle postbokser. Fjern dem under Enterprise applications først.'
    }
    if (@(Get-GraphValue "servicePrincipals/$($sp.id)/transitiveMemberOf").Count -gt 0) {
        throw 'Appen er medlem av en gruppe eller har en rolle i Entra ID. Fjern den derfra først.'
    }

    if (@(@($app.passwordCredentials) + @($sp.passwordCredentials) | Where-Object { $_ }).Count -gt 0) {
        throw 'Appen har en hemmelighet (client secret). Den skal bare bruke sertifikat. Fjern hemmeligheten først.'
    }
    if (@($sp.keyCredentials | Where-Object { $_ }).Count -gt 0) {
        throw 'Appen har sertifikater under Enterprise applications. Fjern dem først.'
    }
    if (@(Get-GraphValue "applications/$($app.id)/federatedIdentityCredentials").Count -gt 0) {
        throw 'Appen har føderert pålogging (federated credentials). Fjern den først.'
    }

    $me = (Invoke-Az ad signed-in-user show --output json | Out-String | ConvertFrom-Json).id
    $owners = @(@(Get-GraphValue "applications/$($app.id)/owners") + @(Get-GraphValue "servicePrincipals/$($sp.id)/owners") | Where-Object { $_ -and $_.id -ne $me })
    if ($owners.Count -gt 0) {
        throw "Appen har andre eiere enn deg: $($owners.displayName -join ', '). En eier kan legge inn egne sertifikater. Fjern dem først."
    }
    Write-Log 'OK: appen har ingen tillatelser, roller, hemmeligheter eller andre eiere'

    # Uten --append erstattes alle sertifikater på appen, så et ukjent sertifikat overlever ikke.
    # Uten --years varer oppføringen bare ett år. Azure CLI korter den ned til sertifikatets utløpsdato.
    if ($PSCmdlet.ShouldProcess($AppName, "Erstatt alle sertifikater med $thumbprint")) {
        Invoke-WithRetry { Invoke-Az ad app credential reset --id $app.appId --cert "@$certFile" --years 2 --output none }
        $entry = Invoke-WithRetry {
            $all = @(Get-AzList ad app credential list --id $app.appId --cert)
            if ($all.Count -ne 1 -or $all[0].customKeyIdentifier -ne $thumbprint) { throw 'Entra ID viser ikke bare det nye sertifikatet ennå.' }
            $all[0]
        }
        $expires = ([datetime]$entry.endDateTime).ToUniversalTime()
        Write-Log "Sertifikatet $thumbprint virker til $($expires.ToString('yyyy-MM-dd'))"
        if ($expires -lt $certificate.NotAfter.ToUniversalTime().AddDays(-2)) {
            Write-Log 'Oppføringen i Entra ID går ut før selve sertifikatet.' -Level WARN
        }
    }

    # ─── Exchange Online ────────────────────────────────────────────────────
    if (-not (Get-Module -ListAvailable ExchangeOnlineManagement)) {
        if (-not $PSCmdlet.ShouldProcess('ExchangeOnlineManagement', 'Installer modul for denne brukeren')) { return }
        Write-Log 'Installerer ExchangeOnlineManagement fra PowerShell Gallery (Microsoft).'
        Install-Module ExchangeOnlineManagement -Repository PSGallery -Scope CurrentUser -Force -AllowClobber
    }
    Import-Module ExchangeOnlineManagement
    Write-Log 'Logg inn med administratorkontoen din (2 av 2: Exchange Online).'
    Connect-ExchangeOnline -ShowBanner:$false
    $exchangeConnected = $true
    $connectedTenant = (Get-ConnectionInformation | Select-Object -First 1).TenantID
    if ($connectedTenant -ne $TenantId) { throw "Innlogget i feil tenant: $connectedTenant" }

    $target = Get-Mailbox -Identity $Mailbox
    Write-Log "Fant postboksen $Mailbox ($($target.RecipientTypeDetails))"

    # Uten dette kan Exchange ikke lagre egne roller. Gjelder hele organisasjonen og kan ikke angres.
    if ((Get-OrganizationConfig).IsDehydrated) {
        $question = 'Exchange må åpnes for egne roller (Enable-OrganizationCustomization). Det gjelder hele organisasjonen, endrer ingen postbokser og kan ikke angres. Fortsette?'
        if ($WhatIfPreference -or -not $PSCmdlet.ShouldContinue($question, 'Exchange Online')) { throw 'Stoppet før Enable-OrganizationCustomization.' }
        Enable-OrganizationCustomization
        Write-Log 'Kjørte Enable-OrganizationCustomization'
    }

    $filter = "EmailAddresses -eq 'smtp:$Mailbox'"
    $found = @(Get-Recipient -Filter $filter)
    if ($found.Count -ne 1) { throw "Filteret treffer $($found.Count) mottakere, ventet 1." }

    if (-not (Get-ServicePrincipal | Where-Object { $_.AppId -eq $app.appId }) -and
        $PSCmdlet.ShouldProcess($AppName, 'Registrer appen i Exchange')) {
        $null = Invoke-WithRetry { New-ServicePrincipal -AppId $app.appId -ObjectId $sp.id -DisplayName $AppName -ErrorAction Stop }
        Write-Log 'Registrerte appen i Exchange'
    }

    $scope = Get-ManagementScope | Where-Object { $_.Name -eq $AppName }
    if ($scope -and $scope.RecipientFilter -notlike "*smtp:$Mailbox'*") {
        throw "Omfanget $AppName finnes, men gjelder noe annet: $($scope.RecipientFilter)"
    }
    if (-not $scope -and $PSCmdlet.ShouldProcess($Mailbox, 'Lag omfang for bare denne postboksen')) {
        $null = Invoke-WithRetry { New-ManagementScope -Name $AppName -RecipientRestrictionFilter $filter -ErrorAction Stop }
        Write-Log "Laget omfang: $filter"
    }

    if (-not (Get-ManagementRoleAssignment | Where-Object { $_.Name -eq $AppName }) -and
        $PSCmdlet.ShouldProcess($Mailbox, 'Gi appen rollen Application Mail.Send')) {
        $null = Invoke-WithRetry {
            New-ManagementRoleAssignment -Name $AppName -App $sp.id -Role 'Application Mail.Send' -CustomResourceScope $AppName -ErrorAction Stop
        }
        Write-Log 'Ga appen rollen Application Mail.Send'
    }
    if ($WhatIfPreference) { return }

    # ─── Kontroll ───────────────────────────────────────────────────────────
    $allowed = @(Invoke-WithRetry { Test-ServicePrincipalAuthorization -Identity $sp.id -Resource $Mailbox -ErrorAction Stop })
    if (-not ($allowed | Where-Object { $_.RoleName -eq 'Application Mail.Send' -and "$($_.InScope)" -eq 'True' })) {
        throw "Appen har ikke tilgang til $Mailbox."
    }
    Write-Log "OK: appen kan sende fra $Mailbox"

    # Systempostbokser mangler id i Entra ID og kan ikke brukes i kontrollen.
    $other = Get-Mailbox -ResultSize 50 -WarningAction SilentlyContinue |
        Where-Object { $_.ExternalDirectoryObjectId -and $_.ExternalDirectoryObjectId -ne $target.ExternalDirectoryObjectId } |
        Select-Object -First 1
    if ($other) {
        # Alle roller teller, ikke bare Mail.Send: appen skal ikke ha noen tilgang her.
        $all = @(Test-ServicePrincipalAuthorization -Identity $sp.id -Resource $other.ExternalDirectoryObjectId -ErrorAction Stop)
        $denied = @($all | Where-Object { $_.RoleName -eq 'Application Mail.Send' })
        if ($all | Where-Object { "$($_.InScope)" -eq 'True' }) { throw 'Appen har tilgang til flere postbokser enn den skal.' }
        # Bare et tydelig nei teller som OK.
        if ($denied.Count -gt 0 -and -not ($denied | Where-Object { "$($_.InScope)" -ne 'False' })) {
            Write-Log "OK: appen kan ikke sende fra $($other.PrimarySmtpAddress)"
        }
        else { Write-Log 'Sperren mot andre postbokser er IKKE bekreftet: Exchange ga ikke noe klart svar.' -Level WARN }
    }
    else { Write-Log 'Sperren mot andre postbokser er IKKE bekreftet: fant ingen annen postboks å teste mot.' -Level WARN }

    Save-Result $true
    Write-Log 'Ferdig. Tilgangen kan bruke opptil to timer på å virke.'
}
catch {
    Add-Content -Path $LogFile -Encoding UTF8 -WhatIf:$false -Value "[ERROR] $_"
    throw
}
finally {
    if ($exchangeConnected) { Disconnect-ExchangeOnline -Confirm:$false }
    if ($signedInHere) { & az logout --only-show-errors }
    Write-Log "Logg: $LogFile"
}
