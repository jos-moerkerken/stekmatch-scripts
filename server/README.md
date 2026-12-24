# Portier voor kennis delen

`portier.js` geeft alleen betalende leden het aantal vissers per water en de tips. Namen en e-mailadressen
krijgt alleen wie zelf ook openstaat. De browser leest nooit rechtstreeks gegevens van anderen.

## Aanzetten (eerst testmodus)
1. Maak een account bij Cloudflare.
2. Workers & Pages: maak een Worker `stekmatch-portier`, plak de inhoud van `portier.js` in de editor en kies Deploy.
3. Instellingen van de Worker, Variables and Secrets: `MS_KEY` als **Secret** (`sk_sb_...` voor testmodus) en
   `ORIGINS` als tekst, bijvoorbeeld `https://stekmatch.webflow.io,https://www.stekmatch.nl`.
4. Zet de URL van de Worker in `PORTIER` in `src/swipe/swipe-app.js`.
5. Test met twee accounts met een actief plan en één gratis account.

## Live
Pas na akkoord: privacyverklaring aanpassen, `LIVE = true` in `swipe-app.js` en `onboarding.js`,
de live secret key bij de Worker en `VERSIE` bijwerken.

## Concepttekst privacyverklaring (niet juridisch getoetst)
> Als je bij een water "Ik heb hier gevist" aanklikt of tips kiest, bewaren we dat bij je account (Memberstack).
> Tips tonen we zonder naam. Zet je kennis delen aan, dan zien betalende leden die dat ook aan hebben staan je
> voornaam, eventuele foto en e-mailadres bij de wateren waar je gevist hebt. Uitzetten kan altijd bij
> Bewaarde stekken. De controle op lidmaatschap draait bij Cloudflare.
