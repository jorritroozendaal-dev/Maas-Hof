# Afspraakaanvragen, contact en SEO

De gebruiker koos voor een aanvraag met zelfgekozen voorkeursdatum en -tijd, zonder live agendakoppeling. Maandag tot en met vrijdag en kantooruren zijn het vertrekpunt. Het formulier noemt de tijdzone Europe/Amsterdam en maakt duidelijk dat het kantoor het moment nog bevestigt. De tijdstippen zijn geen geclaimde agenda-beschikbaarheid.

`contact-form.mjs` valideert contactgegevens en voorkeuren, voorkomt dubbele verzending tijdens een lopend verzoek en onderscheidt een algemene vraag van een afspraakaanvraag. Bij een algemene vraag worden oude datum-/tijdwaarden verwijderd. Verleden dagen, weekenden en verstreken tijdstippen worden afgewezen. De gekozen dag wordt ook rond middernacht en bij zomertijd in Nederlandse tijd beoordeeld.

## Rechtstreekse verzending: koppeling nog nodig

De huidige productieconfiguratie blijft de bestaande mailoptie gebruiken zolang geen echte formulierdienst of server-endpoint is aangeleverd. De `action` van `#contact-form` bepaalt de modus. Een expliciete HTTPS-JSON-endpoint activeert de directe POST-route; de huidige `mailto:`-actie gebruikt de zichtbare, eerlijk beschreven mailfallback. Een Formspree-endpoint is bruikbaar; bij andere diensten moet de vereiste payload/accountconfiguratie worden gecontroleerd. Zet nooit geheime API-sleutels in de frontend.

De directe route is getest met gesimuleerde ontvangers. HTTP 200 alleen is onvoldoende: de client vereist expliciet `ok: true`, `success: true` of `success: "true"`. Mislukking en time-out behouden de invoer en claimen geen verzending. Succes bij een afspraakaanvraag is geen boekingsbevestiging. Er zijn geen echte test- of activeringsmails gestuurd. Voor productie zijn een bevestigde ontvanger en een echte, geactiveerde formulierkoppeling nodig; werk dan ook de privacyverklaring en statische formulieruitleg bij.

## SEO en actuele inhoud

Alle 23 publieke pagina's hebben unieke titels en beschrijvingen, consistente canonical/OG-URLs, passende afbeeldingen en sociale metadata. De belangrijkste zoekonderwerpen staan in leesbare titels en inhoud, zonder keyword-stuffing. De build voegt Organization-, WebSite-, WebPage- en breadcrumb-gegevens toe. Er worden geen adressen, beoordelingen, registraties of vergunningen verzonnen. De sitemap bevat uitsluitend publieke canonical URLs; het intranet blijft noindex en ontbreekt in de sitemap.

`scripts/audit-seo.mjs` controleert titels, beschrijvingen, canonicals, sociale metadata, JSON-LD, sitemap en intranetuitsluiting. Deze controle loopt ook in GitHub Actions. Bestaande blogpublicatiedata worden niet veranderd door een metadata-aanpassing.

De actuele tarieven zijn € 3.000 per hypotheekdossier, 1,0% per jaar over het belegde vermogen en € 350 voor een losse jaarlijkse financiële evaluatie. De verwijzingen naar een afzonderlijke financiële-planningsdienst en een toekomstige start zijn verwijderd uit het publieke aanbod. Persoonlijke biografieën en rekenmodules zijn behouden.

Als een dienst een bevestigings- of activeringsbericht teruggeeft, claimt de client geen geslaagde verzending. Een mogelijke dienst zonder registratie is [FormSubmit](https://formsubmit.co/), dat eenmalige e-mailbevestiging van de ontvanger vereist. Deze koppeling is nog niet geactiveerd; er is geen activeringsmail geïnitieerd. De gebruiker moet eerst de gewenste dienst of deze activeringsstap bevestigen.
