# Artikler

Hver artikkel er én Markdown-fil: `content/artikler/<språk>/<adresse>.md`.
Filnavnet blir adressen, så `no/sms-koder-entra-id.md` havner på
`/no/blog/sms-koder-entra-id`. Bruk små bokstaver, tall og bindestrek.

Øverst i filen:

```yaml
---
tittel: Tittelen på siden og i Google
ingress: Én til to setninger som vises i oversikten og ved deling.
dato: 2027-01-15
kontrollert: 2027-01-15
tjeneste: identitet
---
```

- `kontrollert` er datoen innholdet sist ble sjekket mot kildene.
- `tjeneste` er en id fra `src/lib/services.ts`, for eksempel `identitet`,
  `enheter`, `beskyttelse`, `samhandling`, `grunnmur` eller `overvaking`.
- Start med `##` i teksten. Tittelen settes inn automatisk.
- Bilder legges i `public/artikler/` og skrives `![Beskrivelse](/artikler/bilde.png)`.

Mangler et felt, eller er en verdi ugyldig, stopper bygget med en feilmelding.
Repoet er offentlig, så ikke legg uferdige utkast her.
