# Blogvoorbeelden op de homepage — 3 december 2026

Het kleine tekstblok “Een vraag. Een helder begin.” is op verzoek vervangen door een grotere sectie met drie blogkaarten. De bestaande kop blijft behouden. Iedere kaart toont een foto, onderwerp, echte titel, een doorlopend fragment uit het artikel, auteur, bestaande leestijd en “Lees het hele artikel”. De hele kaart is één normale link; er zijn geen geneste links of knoppen en geen JavaScript-afhankelijkheden.

| Artikel | Afbeelding |
|---|---|
| Je eerste huis. Wat past bij jou? | Bestaande foto van een stel met woningplannen |
| Samen kopen. Maak duidelijke afspraken. | Bestaande foto van notities naast een laptop |
| Sparen of beleggen? Begin bij je doel. | Bestaande foto van financiële voorbereiding |

“Bekijk alle blogs” verwijst naar het blogoverzicht. De drie voorproefjes bevatten bestaande artikeltekst, zonder nieuwe financiële claims of tarieven. De artikelen zelf zijn niet gewijzigd. De foto's waren al lokaal beschikbaar; bronnen en licenties staan in `assets/SOURCES.txt`.

De kaarten staan op desktop met gelijke hoogte naast elkaar. Op schermen tot 800 pixels staan ze onder elkaar. Tekst gebruikt minimaal 16px en secundaire labels 14px. Alle drie foto's hebben intrinsieke afmetingen, alt-tekst, lazy loading en asynchrone decodering. Focusmarkering en verminderde beweging worden ondersteund.

De styling staat onder `.home-blog` in `site-content.css`; `blog.css` wordt niet aan de homepage toegevoegd. Zo blijven de artikelpagina's, het blogoverzicht en de gedeelde navigatie gelijk. De homepage-intro, slogan, witruimte, bestaande ondersteunende foto en financiële tools blijven intact.

Technische controle: structuur en links, exacte artikelverwijzingen en tekstfragmenten, beeldbestanden, deterministische build en de bestaande tests. Een visuele browsercontrole is in deze omgeving niet beschikbaar.
