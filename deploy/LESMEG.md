# Nettsiden på egen server

Vercel leverer www.seccloudpath.com til DNS byttes i siste steg. Ingenting her endrer DNS eller Vercel.

GitHub Actions bygger containeren ved hver merge til `main` og legger den i GitHub Container Registry som `ghcr.io/pouyasab/seccloudpath`. Taggen er hele commit-id-en. Serveren bygger ingenting selv, og ny versjon tas i bruk manuelt.

## Første gang

1. Kjør `Container`-jobben på `main` én gang (skjer ved merge). En ny pakke kan være privat. Gjør den i så fall offentlig under pakkens innstillinger på GitHub, eller logg inn på serveren med `docker login ghcr.io`. Containeren inneholder ingen hemmeligheter.
2. Lag en **ny** tunnel i Cloudflare (Zero Trust, Networks, Tunnels). Ikke bruk tunnelen til PathVault.
3. Legg til et testnavn i tunnelen, for eksempel `test.seccloudpath.com`, med tjenesten `http://web:3000`. Beskytt testnavnet med Cloudflare Access, slik at det ikke havner i søkemotorer.
4. Legg filene på serveren:

   ```bash
   mkdir -p ~/apps/seccloudpath && cd ~/apps/seccloudpath
   # kopier compose.yml og eksempelfilene hit
   umask 077
   cp env.example .env && cp web.env.example web.env && cp tunnel.env.example tunnel.env
   ```

5. Fyll inn `IMAGE_TAG`, `ENTRA_CLIENT_ID` og `TUNNEL_TOKEN` direkte på serveren. Ikke legg dem i git eller chat.
6. Start: `docker compose up -d --wait web && docker compose up -d`

## E-post fra kontaktskjemaet

Skjemaet sender gjennom Microsoft Graph med en egen app i Entra ID. Appen logger inn med sertifikat og kan bare sende fra `post@seccloudpath.com`.

1. Lag nøkkel og sertifikat på serveren. Den private nøkkelen skal aldri forlate den:

   ```bash
   cd ~/apps/seccloudpath && umask 077 && mkdir -p entra
   openssl req -x509 -newkey rsa:3072 -sha256 -days 730 -nodes -subj "/CN=seccloudpath-kontaktskjema" \
     -keyout entra/key.pem -out entra/cert.pem
   ```

2. Kopier bare `cert.pem` til PC-en, og kjør `opprett-epostapp.ps1 -CertificatePath cert.pem` som administrator i Microsoft 365.
3. Fyll inn `ENTRA_CLIENT_ID` i `web.env`, og kjør `docker compose up -d`.

Ikke gi appen `Mail.Send` i Entra ID. Den tillatelsen gjelder alle postbokser og opphever begrensningen i Exchange.

Sertifikatet varer i to år. Se utløpsdatoen med `openssl x509 -in entra/cert.pem -noout -enddate`. Lag et nytt og kjør skriptet igjen før det går ut. Skriptet erstatter det gamle sertifikatet, så skjemaet er nede til den nye nøkkelen er på serveren.

## Overvåking

Ikke satt opp ennå. En ekstern tjeneste, for eksempel UptimeRobot, kan sjekke at:

- `https://www.seccloudpath.com/no` viser riktig innhold.
- `https://www.seccloudpath.com/api/health` svarer.
- `https://seccloudpath.com` sender til `www`.
- `https://www.seccloudpath.com/api/health/email` svarer. Den prøver innloggingen mot Microsoft hver sjette time uten å sende e-post, og feiler også når sertifikatet har under 30 dager igjen. Den oppdager ikke om appen mister tilgangen til postboksen. Årsaken til en feil står i `docker compose logs web`.

Cloudflare kan i tillegg varsle på e-post når tunnelen faller ut (Tunnel health alert).

## Kontroll før bytte

- Forsiden, begge språk, artikler og kontaktskjemaet virker på testnavnet.
- Seks raske innsendinger fra samme nett gir feilmeldingen om for mange meldinger. Fem av dem sender ekte e-post.
- Overvåking varsler når `/api/health` ikke svarer. Beskyttes testnavnet av Access, må overvåkingen få eget unntak eller settes opp etter byttet.
- «Always Use HTTPS» er på i Cloudflare for domenet.

## Bytte og tilbakerulling

Noter dagens DNS-oppføringer for `www` og `seccloudpath.com` først. Legg så begge navnene i den nye tunnelen med tjenesten `http://web:3000`. Behold videresendingen fra `seccloudpath.com` til `www`; i dag kan den ligge i Vercel og må da lages i Cloudflare.

- **Tilbake til Vercel:** sett DNS-oppføringene tilbake. La Vercel-prosjektet stå til den nye løsningen har gått stabilt.
- **Tilbake til forrige versjon:** sett forrige commit-id i `IMAGE_TAG` og kjør `docker compose up -d`.

## Ny versjon

Sett ny commit-id i `IMAGE_TAG`, og kjør `docker compose pull && docker compose up -d`. Siden er nede noen sekunder mens containeren byttes.
