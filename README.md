> Actuele dienstverlening: Maas & Hof is een financieel advieskantoor. De tarieven zijn € 3.000 per hypotheekdossier, 1,0% per jaar voor doorlopend beleggingsadvies en € 350 voor een afzonderlijke jaarlijkse financiële evaluatie. Financiële planning is uit het aanbod verwijderd. De afspraakaanvraag ondersteunt een voorkeursdatum en -tijd; rechtstreekse formulierverzending wacht nog op een geactiveerde formulierkoppeling. Zie [contact en SEO](docs/contact-and-seo.md) en [actuele tarieven](docs/revenue-model.md).

# Maas & Hof

Website voor Maas & Hof, gericht op jonge professionals en ondernemers van 25 tot 40 jaar. De missie, visie en slogan **Voor jou. Met jou. Voor later.** zijn verwerkt in de teksten en opbouw.

## Website aanpassen

De volledige website staat in de hoofdmap van deze repository:

- `index.html`: inhoud en paginaopbouw.
- `style.css`: vormgeving en mobiele layouts.
- `app.js`: spaarplanner, dienstenvensters, mobiel menu en kennismakingsmail.
- `mortgage-tool.mjs` en `mortgage.css`: hypotheekrekentool en bijbehorende vormgeving.
- `mortgage-math.mjs`: onafhankelijke rekenlogica voor annuïtaire en lineaire hypotheken.
- `mortgage-income.mjs` en `mortgage-income-data.mjs`: inkomensindicatie met officiële financieringslastpercentages van 2026.
- `mortgage-maximum.mjs`: vaste uitgangspunten voor Maximaal lenen en de aankoopruimte per energielabel voor 2026.
- `tests/*.test.mjs`: automatische tests voor de financiële berekeningen en inkomensnormen.
- `assets/`: lokale fotografie, lettertypen en favicon. Bronnen staan in `assets/SOURCES.txt`.

Dit is een statische website zonder buildstap of externe JavaScript-afhankelijkheden. Alle assetpaden zijn relatief, zodat de website ook werkt op een GitHub Pages-projectadres met een repositorynaam in het pad.

## Publiceren met GitHub Pages

GitHub Pages is ingeschakeld voor deze repository. De websitebestanden en `.nojekyll` staan in de hoofdmap, zodat zowel publicatie via GitHub Actions als via de ingestelde bronbranch `main` dezelfde homepage oplevert. Bij een nieuwe inrichting kun je bij **Settings → Pages → Build and deployment → Source** kiezen voor **GitHub Actions**. De workflow in `.github/workflows/pages.yml` publiceert de website na wijzigingen op `main`. Je kunt hem ook handmatig starten via **Actions → Publish website to GitHub Pages → Run workflow**.

Het definitieve websiteadres verschijnt bij de geslaagde Pages-deployment en in **Settings → Pages**. Het standaardadres voor deze repository is `https://jorritroozendaal-dev.github.io/Maas-Hof/`.

## Contact en privacy

Het contactformulier opent een voorbereid bericht in het e-mailprogramma van de bezoeker. Het verstuurt of bewaart geen gegevens automatisch. De spaarplanner rekent lokaal in de browser, zonder rente of rendement, en geeft geen persoonlijk financieel advies. Ook de hypotheekrekentool verwerkt en bewaart geen gegevens op een server.

De externe hypotheekberekening opent op de website van Nationale Hypotheek. Er zijn geen analysetrackers of advertentiecookies toegevoegd.

## Controle

Controleer na een wijziging de ankers, relatieve assetpaden, mobiele weergave en contactgegevens. JavaScript-syntax is lokaal te controleren met:

```sh
node --check app.js
```

## Hypotheekrekentool

De tool berekent een indicatie van de maximale hypotheek op bruto jaarinkomen en energielabel, bruto maandlasten bij een leningbedrag of een theoretisch leningbedrag bij een zelfgekozen bruto maandbudget. Maximaal lenen vraagt alleen eigen bruto inkomen, optioneel partnerinkomen en het energielabel. De uitkomst toont het leningbedrag, de bijbehorende bruto maandlast en de vaste uitgangspunten onder “Op basis van:”. In de twee andere standen blijven annuïtair en lineair aflossen, een instelbare rente en looptijd beschikbaar, met een uitsplitsing en jaarlijkse restschuld.

Dit is een rekenvoorbeeld met één leningdeel en een constante rekenrente voor de hele looptijd. Maximaal lenen rekent vast met 4,00%, 10 jaar rentevast en 30 jaar annuïtair aflossen, zonder overige verplichtingen. De 4,00% is een illustratie, geen actuele bankrente of aanbieding; NHG en kortingen zijn niet getoetst. De stand gebruikt de officiële financieringslastpercentages en labelruimte van 2026. Instellingen uit de andere standen beïnvloeden deze vaste berekening niet. Die andere twee standen toetsen geen leencapaciteit. Een geldverstrekker moet bestendigheid van inkomsten, persoonlijke verplichtingen, woningwaarde en acceptatievoorwaarden apart beoordelen. Bij de budgetmodus wordt voor lineair aflossen de hoogste, eerste maandlast gebruikt. Maximaal lenen rondt het totale leningbedrag naar beneden af op hele euro’s en berekent de getoonde maandlast bij precies dat bedrag. De budgetmodus rondt het leningbedrag alleen bij weergave naar beneden af.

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
- `rekentools.html`: hypotheekindicatie op inkomen, maandlasten en spaarplanner.
- `veelgestelde-vragen.html`: antwoorden over kennismaken, kosten en advies.
- `contact.html`: contactgegevens en het kennismakingsformulier.

De paginas delen `app.js`, `style.css` en `pages.css`. Alleen de rekentoolpagina laadt de hypotheekmodules. `navigation.js` stuurt oudere homepage-links zoals `#hypotheek-berekenen` door naar de passende nieuwe pagina. Relatieve paden blijven werken onder het GitHub Pages-projectpad.

## Beheer na de website-analyse

Bewerk pagina-inhoud in `src/pages/`. De gedeelde navigatie en footer staan in `templates/`. Voer daarna `node scripts/build.mjs` uit en commit zowel bron als gegenereerde HTML. GitHub Actions controleert dat de build geen onopgeslagen verschillen oplevert. Er zijn geen extra npm-afhankelijkheden nodig.

Nieuwe dienstenpagina’s: `hypotheekadvies.html` en `beleggen.html`. Privacy is rechtstreeks beschikbaar op `privacy.html`. De ongebruikte service-, contact- en privacydialogs zijn verwijderd; contact verloopt alleen op de contactpagina, via een mailconcept of het kopiëren van het bericht. Er is geen formulierbackend toegevoegd.

Zie [verwerking van de analyse](docs/analysis-implementation.md), [gebruikersonderzoek dat nog uitgevoerd moet worden](docs/usability-testplan.md) en [normbeheer](docs/norm-maintenance.md). De voorgenomen tarieven zijn op 3 december 2026 ingevuld uit het door de gebruiker aangeleverde financiële plan voor 2027: hypotheekadvies € 3.000 per dossier, financiële planning € 450, een afzonderlijke jaarlijkse evaluatie € 350 en beleggingsadvies 1,0% per jaar over het belegde vermogen. Btw-behandeling en definitieve opdrachtvoorwaarden blijven open; de adviesfee is geen all-in fondsvergoeding. Zie [de bronverwerking en afbakening](docs/revenue-model.md). Onbevestigde bedrijfsgegevens en partnernamen zijn niet ingevuld.

De build genereert sitemap.xml en robots.txt. Op een GitHub Pages-projectsite staat dat robots-bestand onder het projectpad; de hostbrede robots-URL op `/robots.txt` valt buiten deze repository. De sitemap gebruikt de canonical-URL’s van dit project. Lighthouse en echte gebruikers-/schermlezertests zijn nog niet uitgevoerd.

## Intranet

De footer bevat `intranet.html`. De interne inhoud staat alleen versleuteld in `intranet-payload.json`; het wachtwoord staat niet in de repository. Zie [de toegangsopzet en grenzen](docs/intranet.md) voordat interne informatie wordt toegevoegd. Het intranet is niet opgenomen in de sitemap en heeft een noindex-instructie; vertrouwelijkheid komt van versleuteling, niet van die zoekmachine-instructie.

## Blogs

`blog.html` is het overzicht; vier losse `blog-*.html` pagina’s bevatten de artikelen. Bewerk de inhoud in `src/pages/` en voer daarna `node scripts/build.mjs` uit. De gedeelde navigatie markeert Blog ook als actieve rubriek op artikelpagina’s.

De eerste artikelen zijn op 18 november 2026 namens Team Maas & Hof geschreven. Ze bevatten eigen redactionele tekst, bronverwijzingen voor feitelijke informatie, datum en vervolgstappen. Er zijn geen verzonnen klantverhalen, persoonlijke praktijkervaringen of rendementen gebruikt. Controleer bij inhoudelijke updates de primaire bronnen en pas de zichtbare en gestructureerde datums alleen aan als het artikel werkelijk is bijgewerkt. Voeg nieuwe artikelen ook toe aan het overzicht en de gerelateerde links.
