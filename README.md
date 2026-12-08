# StekMatch scripts

Alle eigen JavaScript van [stekmatch.nl](https://www.stekmatch.nl). Webflow laadt de bestanden via [jsDelivr](https://www.jsdelivr.com), met één laadscript in **Site settings → Custom code → Footer code** (zie [`webflow/footer-code.html`](webflow/footer-code.html)).

## Mappen

| Map | Inhoud |
| --- | --- |
| `src/algemeen/` | Draait op elke pagina: navigatie, animaties, splash, video, Lenis, conversiemeting |
| `src/swipe/` | De swipe-app en de uitbreidingen erop (beet, vergunning, media, drukte…) |
| `src/paginas/` | Code die alleen op één pagina draait (`home`, `abonnement`, `bewaard`, `onboarding`) |
| `webflow/` | Wat er in Webflow zelf staat |

De volgorde waarin bestanden draaien staat in `webflow/footer-code.html`. Een nieuw bestand toevoegen betekent ook dat je het daar in de lijst zet.

## Staging en productie

- **Staging** (`stekmatch.webflow.io`) laadt altijd de **nieuwste commit op `main`**. Je hoeft Webflow niet opnieuw te publiceren.
- **Productie** (`stekmatch.nl`) laadt de vaste versie in `VERSIE`: een release-tag (`v1.0.1`) of de volledige commit-hash van de versie die live moet.
- Testen op productie zonder iets te veranderen: zet `?sm-dev` achter de URL (nieuwste `main`) of `?sm-versie=v1.0.1` (een bepaalde release).

## Werkwijze

1. Pas een bestand aan in `src/` en commit naar `main`.
2. Controleer het op `stekmatch.webflow.io`.
3. Kopieer de commit-hash van die versie (of maak in GitHub een release, bijvoorbeeld `v1.0.1`).
4. Zet in Webflow in de Footer code `VERSIE` op die hash of dat nummer en publiceer.

## Regels voor de code

- Ieder bestand staat in een `try { … } catch` binnen een eigen functie. Zo stopt een fout in één bestand de rest niet. Laat die omhulling staan.
- `document.addEventListener('DOMContentLoaded', …)` mag gewoon blijven staan, zoals in kant-en-klare scripts van Osmo. Het laadscript zorgt dat die code ook draait als de pagina al klaar is.
- Een nieuw kant-en-klaar script toevoegen: zet de JavaScript in een nieuw bestand in `src/`, voeg het toe aan de lijst in `webflow/footer-code.html`, en laat de HTML en CSS gewoon in Webflow staan.
- GSAP en ScrollTrigger komen van Webflow (Site settings → GSAP). `CustomEase`, `Draggable` en `SplitText` laadt het laadscript bij als Webflow ze niet al aanbiedt.
- Zet nooit geheime sleutels in deze repo. Hij is openbaar, net als alle JavaScript van een website.
