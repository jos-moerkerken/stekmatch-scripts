# Kennis delen: contactfunctie

`worker.js` mailt een vraag van het ene lid naar het andere zonder adressen in de browser te tonen.
"Geweest", de opt-in en tips staan in de Memberstack member-JSON onder `kennis`.

## Aanzetten (eerst testmodus)
1. Maak een account bij Cloudflare en bij Resend (maildienst).
2. Resend: voeg het domein `stekmatch.nl` toe en zet de getoonde DNS-records bij TransIP. Pas de bestaande MX/SPF van Zoho niet aan.
3. Cloudflare: Worker `stekmatch-contact` met de code uit `worker.js`, KV-namespace gekoppeld als `KV`, variabelen uit `wrangler.toml`.
4. Geheimen in Cloudflare (nooit in de repo of in een chat): `MS_KEY` (Memberstack secret key, `sk_sb_` voor testmodus) en `MAIL_KEY` (Resend).
5. Zet in `src/swipe/swipe-app.js` de URL van de Worker in `CONTACT_API`.
6. Test met twee accounts met een actief plan.

## Live
Pas na akkoord: privacyverklaring aanpassen, `LIVE = true`, live Memberstack-key, en `VERSIE` bijwerken.

## Concepttekst privacyverklaring (niet juridisch getoetst)
> Als je bij een water "Geweest" aanklikt of tips kiest, bewaren we dat bij je account (Memberstack). Tips tonen we zonder naam aan andere leden. Zet je "Andere leden mogen mij een vraag stellen" aan, dan kunnen leden je via StekMatch een mail sturen over wateren waar je geweest bent. Je e-mailadres zien zij pas als je antwoordt. Stel je zelf een vraag, dan gaat jouw e-mailadres mee als antwoordadres. De mail versturen we via Resend; de functie draait bij Cloudflare. Uitzetten kan altijd op de pagina Bewaarde stekken.

## Grenzen
- 5 vragen per afzender per dag, 3 per ontvanger per week, zelfde water eens per 14 dagen.
- Het overzicht wordt 10 minuten bewaard. De tellers in KV zijn niet waterdicht bij gelijktijdige verzoeken.
- Tot ongeveer 4000 leden; daarboven is een database nodig.
- Blokkeren van een specifiek lid bestaat nog niet; melden gaat via info@stekmatch.nl.
