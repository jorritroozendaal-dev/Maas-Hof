# Interactie en speelse accenten — 10 december 2026

De gebruiker wil de website iets speelser en interactiever, met behoud van de rustige groene uitstraling. De wijzigingen bestaan uit twee praktische interacties en subtiele feedback op bestaande links en knoppen.

## Keuzehulp op de homepage

Na het eerste homepageblok en de vertrouwensbalk staat “Waar wil jij mee aan de slag?”. De bezoeker kiest een onderwerp (wonen, ondernemen, vermogen of maandbudget) en daarna of hij zich oriënteert of een concrete vraag heeft. Acht combinaties leiden naar bestaande artikelen, tools en informatiepagina's.

De uitkomst is een route op deze website, met twee voorbereidingsvragen en twee vervolglinks. Er wordt geen persoonlijk financieel advies, risicoprofiel, score of leencapaciteit bepaald. Er worden geen bedragen of persoonsgegevens gevraagd. De keuzes bestaan alleen in de geopende pagina; er is geen opslag, tracking of netwerkverzoek vanuit deze interactie.

De keuzehulp gebruikt native radio's met fieldsets en legends. De tweede vraag wordt pas beschikbaar na een onderwerpkeuze. Resultaatmeldingen zijn beschikbaar voor een schermlezer zonder de toetsenbordfocus weg te nemen. “Begin opnieuw” wist beide keuzes en zet focus op de eerste optie. Dynamische links behouden de versieparameter van de statische build en werken ook zonder versieparameter. Formulierverzending wordt voorkomen.

Zonder JavaScript blijven vier directe onderwerp-links beschikbaar. Het interactieve formulier verschijnt pas nadat de bediening is geïnitialiseerd.

## Blogfilters

Het blogoverzicht heeft filters voor alle onderwerpen, wonen, vermogen en duurzaam wonen. Zowel het uitgelichte artikel als de drie andere kaarten tellen mee. De actieve knop heeft `aria-pressed`; de zichtbare telling wordt bijgewerkt via een statusmelding. Filters wijzigen geen artikelinhoud, links, auteurs of datums.

Zonder JavaScript blijven alle artikelen zichtbaar en worden niet-werkende filterknoppen niet getoond. De filters staan alleen op het blogoverzicht; het recente blogblok op de homepage behoudt zijn drie foto's en leesfragmenten.

## Vormgeving en techniek

`site-interactions.css` voegt afgeronde knoppen, zachte schaduwen en lichte hoverfeedback voor bestaande aanklikbare kaarten toe. De nieuwe bediening past zich aan mobiel aan en respecteert `prefers-reduced-motion`. Er zijn geen automatische carrousels, doorlopende animaties, pop-ups of geluiden toegevoegd.

Het kleine modulebestand `site-interactions.mjs` wordt alleen op Home en Blog geladen. De stylesheet staat op alle pagina's, na de bestaande kleurlaag. De publicatieworkflow luistert ook naar wijzigingen in de nieuwe module.

De bewaarde homepagekop, slogan, witruimte, fotobijschrift, afbeeldingen, persoonlijke biografieën, tarieven en financiële rekenregels blijven intact. Er is geen nieuwe externe afhankelijkheid nodig.

De controles omvatten de acht routes, versies en ankers, opnieuw beginnen, zichtbaarheid en focus, blogtellingen en filterstatus, de statische fallback, de HTML-structuur en de bestaande tests. DOM-adapters zijn technische tests; een echte browser- of schermlezertest wordt hiermee niet geclaimd. Browserbediening is in deze omgeving niet beschikbaar.
