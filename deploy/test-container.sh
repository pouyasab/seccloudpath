#!/usr/bin/env bash
# Starter containeren med samme begrensninger som i compose.yml og tester den.
set -euo pipefail

name=seccloudpath-test
base=http://127.0.0.1:3000
docker run -d --name "$name" -p 127.0.0.1:3000:3000 --read-only --tmpfs /tmp \
  --tmpfs /app/.next/cache:uid=1000,gid=1000 --cap-drop ALL \
  --security-opt no-new-privileges:true --memory 512m --pids-limit 200 "$1" >/dev/null
trap 'docker logs "$name"; docker rm -f "$name" >/dev/null' EXIT

for _ in $(seq 30); do
  curl -fs "$base/api/health" >/dev/null && break
  sleep 1
done

expect() { # beskrivelse, forventet, faktisk
  if [ "$2" != "$3" ]; then echo "FEIL: $1: ventet $2, fikk $3"; exit 1; fi
  echo "OK: $1"
}
status() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
contact() { # ip fra Cloudflare, x-forwarded-for som klienten kan forfalske
  status "$base/api/contact" -H "Origin: $base" -H 'Content-Type: application/json' \
    -H "cf-connecting-ip: $1" -H "x-forwarded-for: $2" -H "x-real-ip: $2" \
    -d '{"name":"Test","email":"test@example.com","message":"Dette er en test av skjemaet."}'
}

for path in /no /en /no/blog /no/blog/sms-koder-entra-id /no/contact /icon.svg /sitemap.xml; do
  expect "$path" 200 "$(status "$base$path")"
done
expect "ukjent side" 404 "$(status "$base/no/finnes-ikke")"
expect "/ sender til /no" "https://www.seccloudpath.com/no" "$(curl -s -o /dev/null -w '%{redirect_url}' \
  --connect-to www.seccloudpath.com:80:127.0.0.1:3000 -H 'x-forwarded-proto: https' http://www.seccloudpath.com/ | sed 's#^http:#https:#')"
expect "e-postsjekk uten oppsett" 503 "$(status "$base/api/health/email")"
expect "CSP-header" 1 "$(curl -sI "$base/no" | grep -ci '^content-security-policy:')"

# Uten e-postoppsett svarer skjemaet 503 når sperren slipper forsøket gjennom.
for i in 1 2 3 4 5; do expect "innsending $i" 503 "$(contact 203.0.113.7 "198.51.100.$i")"; done
expect "innsending 6 stoppes med falsk adresse" 429 "$(contact 203.0.113.7 198.51.100.6)"
expect "annen besøkende slipper gjennom" 503 "$(contact 203.0.113.8 198.51.100.1)"
