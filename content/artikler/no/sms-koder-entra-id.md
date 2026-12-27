---
tittel: "SMS-koder forsvinner fra Entra ID 1. februar: slik går dere over til passnøkler"
ingress: Ansatte som bare har SMS eller oppringing, må registrere en passnøkkel før de kommer videre i påloggingen. Dette bør dere gjøre i januar.
dato: 2026-12-27
kontrollert: 2026-12-27
tjeneste: identitet
---

Fra 1. februar 2027 slutter Microsoft å levere engangskoder på SMS og telefonoppringing i Entra ID. Ansatte som bare har SMS eller oppringing, må registrere en passnøkkel før de kommer videre i påloggingen. Med litt forberedelse i januar merker de fleste lite til endringen.

## Hva betyr dette for virksomheten?

Ingen mister kontoen sin, men en uforberedt ansatt kan bli stående fast midt i en pålogging. [Microsoft begrunner endringen med sikkerhet](https://learn.microsoft.com/entra/identity/authentication/concept-sms-voice-retirement-faq): SMS og oppringing er blant de svakeste metodene mot phishing og kontoovertakelse.

Erstatningen er passnøkler. Den ansatte bekrefter påloggingen med ansikt, fingeravtrykk eller PIN på sin egen enhet. Det er ingen kode å lure fra noen, og Microsoft tar ikke ekstra betalt for passnøkler i Entra ID.

| Dato | Hva skjer | Hvem |
| --- | --- | --- |
| 1. september 2026 | Passnøkler ble slått på automatisk, med påminnelse om å registrere en | Brukere som er aktivert for SMS eller oppringing |
| 1. februar 2027 | Utrullingen starter, og SMS og oppringing fjernes fra vanlig pålogging | Alle unntatt globale administratorer og eksterne brukere |
| 1. juli 2027 | Samme endring | Globale administratorer og eksterne brukere |

Microsoft [oppgir ikke hvilken dag endringen når den enkelte virksomhet](https://learn.microsoft.com/entra/identity/authentication/concept-sms-voice-retirement-experience). Vær derfor klar til 1. februar.

## Fem steg før 1. februar

### 1. Finn ut hvem som er berørt

Bruk to kilder, fordi de svarer på hvert sitt spørsmål.

**Hvem har lov til å bruke SMS eller oppringing?** Microsoft har et [PowerShell-skript som leser policyene](https://github.com/microsoft/entra-sms-voice-usage-analyzer). Det endrer ingenting. Last ned skriptet, og kjør det med rollen Global Reader, Security Reader eller Authentication Policy Administrator:

```powershell
Install-Module Microsoft.Graph.Authentication -Scope CurrentUser
Install-Module Microsoft.Graph.Identity.SignIns -Scope CurrentUser
Install-Module Microsoft.Graph.Groups -Scope CurrentUser

.\Get-SmsVoicePolicyUsers.ps1 -TenantId "dittfirma.onmicrosoft.com"
```

**Hvem har ikke registrert noe annet?** Skriptet viser grupper og policyer, ikke hva hver enkelt har registrert. Det finner dere i Entra-portalen under **Entra ID > Authentication methods > Activity**. [Rapporten krever Entra ID P1](https://learn.microsoft.com/entra/identity/authentication/howto-authentication-methods-activity), som følger med Microsoft 365 Business Premium.

Start med dem som bare har telefonnummer registrert.

### 2. Velg riktig type passnøkkel

- **Vanlige ansatte:** synkroniserte passnøkler, som lagres i for eksempel iCloud-nøkkelring eller Google Passordbehandling. De følger med når den ansatte bytter telefon.
- **Administratorer:** enhetsbundne passnøkler, for eksempel i Microsoft Authenticator eller på en fysisk sikkerhetsnøkkel.

Dette er også [Microsofts anbefaling](https://learn.microsoft.com/entra/identity/authentication/passkey-faq).

### 3. Sjekk det som ofte blir glemt

- **Conditional Access:** En policy som bare godtar SMS eller oppringing, stenger brukeren ute når endringen trer i kraft. Å registrere en passnøkkel hjelper ikke før policyen også godtar passnøkler.
- **VPN og Remote Desktop Gateway:** Løsninger som bruker NPS-utvidelsen, støtter ikke passnøkler. Brukerne trenger en annen metode som løsningen støtter, ofte push-varsel i Microsoft Authenticator.
- **Glemt passord:** Selvbetjent tilbakestilling av passord har en egen frist, 50 dager etter at endringen når dere. En passnøkkel teller ikke automatisk som metode for å tilbakestille passordet.
- **Pålogging med bare SMS:** Ansatte som logger inn med SMS-kode i stedet for passord, får ingen automatisk påminnelse. Finn dem og følg dem opp direkte.

### 4. Test med noen få først

Velg fem til ti personer med ulike telefoner, PC-er og arbeidsmåter. La dem registrere en passnøkkel og logge inn i alt de bruker til daglig, også VPN og eldre programmer. Test samtidig hva dere gjør når noen mister telefonen. Et [midlertidig tilgangspass](https://learn.microsoft.com/entra/identity/authentication/howto-authentication-temporary-access-pass) lar brukeren registrere en ny metode etter at dere har bekreftet hvem det er.

### 5. Gi beskjed før Microsoft gjør det

En kort melding fra egen ledelse eller IT gjør det lettere å stole på påminnelsen som dukker opp. Dere kan bruke denne:

> Fra 1. februar kan vi ikke lenger bruke SMS-kode når vi logger inn på jobbkontoen. Du skal i stedet bruke en passnøkkel, som du godkjenner med ansikt, fingeravtrykk eller PIN. Gå til aka.ms/mysecurityinfo og velg å legge til en påloggingsmetode innen [dato]. Vi ber deg aldri om å sende oss koder eller passord. Trenger du hjelp, kontakt [navn eller telefon].

## Må dere fortsatt ha SMS?

Det er mulig, men da må dere selv kjøpe tjenesten fra en telefonileverandør gjennom Microsoft Security Store. Leverandøren må være satt opp, og brukerne flyttet over, før endringen når dere. Vi anbefaler det bare for konkrete behov som ikke lar seg løse med passnøkler eller Microsoft Authenticator.

## Sjekkliste før 1. februar

- [ ] Vi vet hvem som bare har SMS eller oppringing registrert
- [ ] Vi har valgt passnøkkeltype for ansatte og administratorer
- [ ] Conditional Access, VPN og tilbakestilling av passord er kontrollert
- [ ] En testgruppe har brukt passnøkler i en vanlig arbeidsuke
- [ ] Alle berørte har fått beskjed og vet hvem de kan spørre
