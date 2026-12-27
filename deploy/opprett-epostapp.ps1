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
    Skriptet kan kjøres flere ganger. Det gjenbruker det som finnes fra før.

.PARAMETER CertificatePath
    Offentlig sertifikat (PEM) fra serveren. Den private nøkkelen skal aldri hit.

.PARAMETER Mailbox
    Postboksen appen skal kunne sende fra. Kan være en delt postboks.

.PARAMETER TenantId
    Tenant-id i Entra ID.

.PARAMETER AppName
    Navnet på appen i Entra ID og Exchange.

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
    [string]$AppName = 'seccloudpath-kontaktskjema'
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

$signedInHere = $false
$exchangeConnected = $false
try {
    if ((Get-Content -LiteralPath $CertificatePath -Raw) -match 'PRIVATE KEY') {
        throw 'Filen inneholder en privat nøkkel. Bruk bare det offentlige sertifikatet.'
    }
    $certFile = (Resolve-Path -LiteralPath $CertificatePath).ProviderPath
    $thumbprint = ([Security.Cryptography.X509Certificates.X509Certificate2]::new($certFile)).Thumbprint
    if (-not (Get-Command az -ErrorAction SilentlyContinue)) { throw 'Azure CLI mangler.' }

    # ─── Entra ID ───────────────────────────────────────────────────────────
    $accounts = @(Invoke-Az account list --output json | Out-String | ConvertFrom-Json | ForEach-Object { $_ })
    if (-not ($accounts | Where-Object { $_.isDefault -and $_.tenantId -eq $TenantId })) {
        Write-Log 'Logg inn med administratorkontoen din (1 av 2: Entra ID).'
        Invoke-Az login --tenant $TenantId --allow-no-subscriptions --output none
        $signedInHere = $true
    }

    $apps = @(Invoke-Az ad app list --filter "displayName eq '$AppName'" --output json | Out-String | ConvertFrom-Json | ForEach-Object { $_ })
    if ($apps.Count -gt 1) { throw "Fant flere apper med navnet $AppName. Rydd opp i Entra ID først." }
    if ($apps.Count -eq 1) {
        $app = $apps[0]
        Write-Log "Bruker appen som finnes: $($app.appId)"
    }
    elseif ($PSCmdlet.ShouldProcess("Entra ID: $AppName", 'Lag app-registrering')) {
        $app = Invoke-Az ad app create --display-name $AppName --sign-in-audience AzureADMyOrg --output json | Out-String | ConvertFrom-Json
        Write-Log "Laget app-registrering: $($app.appId)"
    }
    else { Write-Log 'WhatIf: stopper her, resten trenger appen.'; return }

    if (@($app.requiredResourceAccess).Count -gt 0) {
        Write-Log 'Appen har API-tillatelser i Entra ID. Kontroller at Mail.Send ikke er blant dem.' -Level WARN
    }

    $keys = @(Invoke-Az ad app credential list --id $app.appId --cert --output json | Out-String | ConvertFrom-Json | ForEach-Object { $_ })
    if ($keys | Where-Object { $_.customKeyIdentifier -eq $thumbprint }) {
        Write-Log 'Sertifikatet ligger allerede på appen.'
    }
    elseif ($PSCmdlet.ShouldProcess($AppName, "Legg til sertifikat $thumbprint")) {
        Invoke-WithRetry { Invoke-Az ad app credential reset --id $app.appId --cert "@$certFile" --append --output none }
        Write-Log "La til sertifikat $thumbprint"
    }

    $sps = @(Invoke-Az ad sp list --filter "appId eq '$($app.appId)'" --output json | Out-String | ConvertFrom-Json | ForEach-Object { $_ })
    if ($sps.Count -gt 0) { $sp = $sps[0] }
    elseif ($PSCmdlet.ShouldProcess($AppName, 'Lag service principal')) {
        $sp = Invoke-WithRetry { Invoke-Az ad sp create --id $app.appId --output json | Out-String | ConvertFrom-Json }
        Write-Log "Laget service principal: $($sp.id)"
    }
    else { Write-Log 'WhatIf: stopper her, resten trenger service principal.'; return }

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

    $other = Get-Mailbox -ResultSize 5 -WarningAction SilentlyContinue |
        Where-Object { $_.ExternalDirectoryObjectId -ne $target.ExternalDirectoryObjectId } | Select-Object -First 1
    if ($other) {
        $denied = @(Test-ServicePrincipalAuthorization -Identity $sp.id -Resource $other.ExternalDirectoryObjectId)
        if ($denied | Where-Object { "$($_.InScope)" -eq 'True' }) { throw 'Appen har tilgang til flere postbokser enn den skal.' }
        Write-Log 'OK: appen kan ikke sende fra en annen postboks'
    }
    else { Write-Log 'Fant ingen annen postboks å teste sperren mot.' -Level WARN }

    # Ingen hemmeligheter: dette er bare id-er.
    $result = [ordered]@{ ENTRA_TENANT_ID = $TenantId; ENTRA_CLIENT_ID = $app.appId; CONTACT_MAILBOX = $Mailbox }
    $result | ConvertTo-Json | Set-Content -Path (Join-Path $PSScriptRoot 'epostapp.json') -Encoding UTF8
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
