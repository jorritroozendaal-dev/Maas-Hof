> Actuele dienstverlening: Maas & Hof is een financieel advieskantoor. De tarieven zijn € 3.000 per hypotheekdossier, 1,0% per jaar voor doorlopend beleggingsadvies en € 350 voor een afzonderlijke jaarlijkse financiële evaluatie. Financiële planning is uit het aanbod verwijderd. De afspraakaanvraag ondersteunt een voorkeursdatum en -tijd; rechtstreekse formulierverzending wacht nog op een geactiveerde formulierkoppeling. Zie [contact en SEO](docs/contact-and-seo.md) en [actuele tarieven](docs/revenue-model.md).

# Maas & Hof

Website voor Maas & Hof, gericht op jonge professionals en ondernemers van 25 tot 40 jaar. De missie, visie en slogan **Voor jou. Met jou. Voor later.** zijn verwerkt in de teksten en opbouw.

## Website aanpassen

De volledige website staat in de hoofdmap van deze repository:

- `index.html`: inhoud en paginaopbouw.
- `style.css`: vormgeving en mobiele layouts.
- `app.js`: gedeelde bediening van het mobiele menu.
- `mortgage-tool.mjs` en `mortgage.css`: Maximaal lenen en de bijbehorende vormgeving.
- `box3-tool.mjs`, `box3-math.mjs` en `box3.css`: box 3-berekening voor 2026, inclusief fiscale partner en optionele schulden.
- `mortgage-math.mjs`: onafhankelijke rekenlogica voor annuïtaire en lineaire hypotheken.
- `mortgage-income.mjs` en `mortgage-income-data.mjs`: inkomensindicatie met officiële financieringslastpercentages van 2026.
- `mortgage-maximum.mjs`: vaste uitgangspunten voor Maximaal lenen en de aankoopruimte per energielabel voor 2026.
- `tests/*.test.mjs`: automatische tests voor de financiële berekeningen en inkomensnormen.
- `assets/`: lokale fotografie, lettertypen en favicon. Bronnen staan in `assets/SOURCES.txt`.

Dit is een statische website met een templatebuild en zonder externe JavaScript-afhankelijkheden. Alle assetpaden zijn relatief, zodat de website ook werkt op een GitHub Pages-projectadres met een repositorynaam in het pad.

## Publiceren met GitHub Pages

GitHub Pages is ingeschakeld voor deze repository. De websitebestanden en `.nojekyll` staan in de hoofdmap, zodat zowel publicatie via GitHub Actions als via de ingestelde bronbranch `main` dezelfde homepage oplevert. Bij een nieuwe inrichting kun je bij **Settings → Pages → Build and deployment → Source** kiezen voor **GitHub Actions**. De workflow in `.github/workflows/pages.yml` publiceert de website na wijzigingen op `main`. Je kunt hem ook handmatig starten via **Actions → Publish website to GitHub Pages → Run workflow**.

Het definitieve websiteadres verschijnt bij de geslaagde Pages-deployment en in **Settings → Pages**. Het standaardadres voor deze repository is `https://jorritroozendaal-dev.github.io/Maas-Hof/`.

## Contact en privacy

Het contactformulier opent een voorbereid bericht in het e-mailprogramma van de bezoeker. Het verstuurt of bewaart geen gegevens automatisch. Maximaal lenen en de box 3-tool rekenen lokaal in de browser. Ze versturen of bewaren geen inkomens- of vermogensgegevens op een server.

Beide rekentools zijn onderdeel van de eigen website. Er zijn geen analysetrackers of advertentiecookies toegevoegd.

## Controle

Controleer na een wijziging de ankers, relatieve assetpaden, mobiele weergave en contactgegevens. JavaScript-syntax is lokaal te controleren met:

```sh
node --check app.js
```

## Hypotheekrekentool

Maximaal lenen vraagt alleen eigen bruto inkomen, optioneel partnerinkomen en het energielabel. De uitkomst toont het leningbedrag, de bijbehorende bruto maandlast en de vaste uitgangspunten onder “Op basis van:”. De rekenlogica, normen, invoerwaarden en uitgangspunten zijn ongewijzigd bij de vervanging van de andere tools.

De berekening gebruikt 4,00% als voorbeeldrente, 10 jaar rentevast en 30 jaar annuïtair aflossen, zonder overige verplichtingen. De 4,00% is geen actuele bankrente of aanbieding; NHG en kortingen zijn niet getoetst. De officiële financieringslastpercentages en labelruimte van 2026 blijven gelden. Een geldverstrekker moet bestendigheid van inkomsten, persoonlijke verplichtingen, woningwaarde en acceptatievoorwaarden apart beoordelen. Het leningbedrag wordt naar beneden afgerond op hele euro’s; de maandlast hoort bij precies dat bedrag.

## Box 3-berekening

De andere rekentool schat de box 3-belasting over privévermogen op 1 januari 2026. Spaargeld, beleggingen/ander bezit, een fiscale partner en optionele box 3-schulden worden ondersteund. De percentages voor banktegoeden en schulden zijn voorlopig. Werkelijk rendement, bijzondere vrijstellingen en individuele belastingaangiften vallen buiten dit model. Zie [box 3-bronnen, formule en onderhoud](docs/box3.md).

Maandlasten, maandbudget en de spaarplanner zijn uit het actieve aanbod verwijderd. De oude budgetpagina is alleen nog een noindex-doorverwijzing. Menu's, footer, keuzehulp, chatbot en artikelen verwijzen naar de twee huidige tools.

De financiële tests worden ook in GitHub Actions uitgevoerd vóór publicatie:

```sh
node --test tests/*.test.mjs
```

Achtergrondinformatie: [AFM over betaalbaarheid](https://www.afm.nl/nl-nl/consumenten/themas/hypotheken/hypotheek-betalen) en [ABN AMRO over hypotheekvormen](https://www.abnamro.nl/nl/prive/hypotheken/hypotheek-afsluiten/hypotheekvormen/annuiteiten-of-lineair.html).

### Inkomensindicatie — normen 2026

- Eigen bruto toetsinkomen en een eventueel meelenend partnerinkomen tellen voor 100% mee. Een leeg partnerinkomen wordt als nul verwerkt. Geen inkomen wordt als bestendig gevalideerd door de tool. Nul partnerinkomen bewijst geen alleenstaandenstatus.
- Alleen aanvragers die niet binnen tien jaar de AOW-leeftijd bereiken, volledig aftrekbare rente, één leningdeel en dertig jaar annuïtair aflossen vallen binnen dit model.
- De financieringslastpercentages komen integraal uit tabel 1 van de [Wijzigingsregeling hypothecair krediet 2026](https://zoek.officielebekendmakingen.nl/stcrt-2025-36471.html) en zijn vergeleken met de [geconsolideerde regeling](https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0032503/2026-01-01_0/xml/BWBR0032503_2026-01-01_0.xml). Er worden geen inkomensmultiples of geïnterpoleerde percentages gebruikt.
- De lookup gebruikt de hoogste inkomensrij die niet boven het werkelijke gezamenlijke inkomen ligt. Boven €125.000 blijft het percentage uit de laatste tabelrij gelden; het model ondersteunt gezamenlijk maximaal €500.000. Dit sluit aan bij de benaderende MATCH-formule in de oorspronkelijke Nibud-rekenhulp (gespiegeld op [Adviesforum](https://adviesforum.nl/documenten/Bijlage-financieringslastnormen-2026.xlsx)); alle tabelcellen zijn gecontroleerd tegen de primaire overheidspublicatie.
- De publieke inkomensstand gebruikt vast tien jaar rentevast en 4,00% toetsrente. De onderliggende inkomensmodule ondersteunt voor intern gebruik ook kortere rentevaste perioden met de hoogste van de opgegeven rente en de AFM-toetsrente van 5% voor kwartaal 4 van 2026. Die instellingen zijn niet beschikbaar in de eenvoudige interface.
- De publieke inkomensstand rekent zonder verplichtingen en toont dit expliciet. De onderliggende inkomensmodule kan een reeds bepaalde bruto toetslast van overige verplichtingen aftrekken; zij zet geen gewone DUO-, lease- of BKR-maandbetalingen om. Zulke verplichtingen vragen een afzonderlijke toets en waar nodig brutering.
- De aankoopruimte uit artikel 4 lid 3 voor het energielabel wordt eenmaal opgeteld: onbekend/E/F/G €0, C/D €5.000, A/B €10.000, A+/A++ €20.000, A+++ €25.000 en A++++ €30.000. De aanvullende ruimte voor een energieprestatiegarantie, alleenstaandenruimte en financiering voor verduurzaming worden niet meegenomen. De labelbedragen zijn gecontroleerd op 1 december 2026 met de officiële wijzigingsregeling en de geconsolideerde regeling.
- De berekening bevat geen woningwaardetoets, NHG-beoordeling, pensioenberekening of individuele uitzonderingen. De uitkomst is een indicatie op inkomen en label, geen financieringsaanbod.
- Dit is een vast 2026-model; de versie claimt geen actuele normen voor latere jaren. De pagina toont de normversie bij de uitkomst en een extra melding wanneer het browserjaar afwijkt van 2026.

## Paginastructuur

- `index.html`: korte introductie en ingangen naar diensten en tools.
- `diensten.html`: hypotheekadvies, volgende levensfase en vermogensopbouw.
- `werkwijze.html`: kennismaken, inzicht, advies en begeleiding.
- `over-ons.html`: ons verhaal, missie, visie en waarden.
- `rekentools.html`: Maximaal lenen en de box 3-berekening.
- `budgetplanner.html`: uitsluitend een noindex-doorverwijzing voor oude links.
- `veelgestelde-vragen.html`: antwoorden over kennismaken, kosten en advies.
- `contact.html`: contactgegevens en het kennismakingsformulier.

De paginas delen `app.js`, `style.css` en `pages.css`. Alleen de rekentoolpagina laadt de hypotheekmodules. `navigation.js` stuurt oudere homepage-links zoals `#hypotheek-berekenen` door naar de passende nieuwe pagina. Relatieve paden blijven werken onder het GitHub Pages-projectpad.

## Beheer na de website-analyse

Bewerk pagina-inhoud in `src/pages/`. De gedeelde navigatie en footer staan in `templates/`. Voer daarna `node scripts/build.mjs` uit en commit zowel bron als gegenereerde HTML. GitHub Actions controleert dat de build geen onopgeslagen verschillen oplevert. Er zijn geen extra npm-afhankelijkheden nodig.

Nieuwe dienstenpagina’s: `hypotheekadvies.html` en `beleggen.html`. Privacy is rechtstreeks beschikbaar op `privacy.html`. De ongebruikte service-, contact- en privacydialogs zijn verwijderd; contact verloopt alleen op de contactpagina, via een mailconcept of het kopiëren van het bericht. Er is geen formulierbackend toegevoegd.

Zie [verwerking van de analyse](docs/analysis-implementation.md), [gebruikersonderzoek dat nog uitgevoerd moet worden](docs/usability-testplan.md) en [normbeheer](docs/norm-maintenance.md). De actuele dienstverlening en tarieven staan in [het verdienmodel](docs/revenue-model.md). Alleen door de gebruiker aangeleverde partnernamen worden vermeld.

De build genereert sitemap.xml en robots.txt. Op een GitHub Pages-projectsite staat dat robots-bestand onder het projectpad; de hostbrede robots-URL op `/robots.txt` valt buiten deze repository. De sitemap gebruikt de canonical-URL’s van dit project. Lighthouse en echte gebruikers-/schermlezertests zijn nog niet uitgevoerd.

## Intranet

De footer bevat `intranet.html`. De interne inhoud staat alleen versleuteld in `intranet-payload.json`; het wachtwoord staat niet in de repository. Zie [de toegangsopzet en grenzen](docs/intranet.md) voordat interne informatie wordt toegevoegd. Het intranet is niet opgenomen in de sitemap en heeft een noindex-instructie; vertrouwelijkheid komt van versleuteling, niet van die zoekmachine-instructie.

## Blogs

`blog.html` is het overzicht; vier losse `blog-*.html` pagina’s bevatten de artikelen. Bewerk de inhoud in `src/pages/` en voer daarna `node scripts/build.mjs` uit. De gedeelde navigatie markeert Blog ook als actieve rubriek op artikelpagina’s.

De eerste artikelen zijn op 18 november 2026 namens Team Maas & Hof geschreven. Ze bevatten eigen redactionele tekst, bronverwijzingen voor feitelijke informatie, datum en vervolgstappen. Er zijn geen verzonnen klantverhalen, persoonlijke praktijkervaringen of rendementen gebruikt. Controleer bij inhoudelijke updates de primaire bronnen en pas de zichtbare en gestructureerde datums alleen aan als het artikel werkelijk is bijgewerkt. Voeg nieuwe artikelen ook toe aan het overzicht en de gerelateerde links.
