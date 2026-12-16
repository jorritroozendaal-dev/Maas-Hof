# Beeld, figuren en websitehulp — 10 december 2026

De gebruiker vroeg om meer beelden en figuren voor jonge ondernemers, inspiratie uit andere websites en een chatbot rechtsonder. De bestaande groene huisstijl, homepagekop en slogan, witruimte rond de hero, fotobijschrift en persoonlijke teamteksten zijn behouden.

## Opbouw en beeld

Bekeken via de openbare HTML op 10 december 2026:

- https://www.mhcapital.nl/: samenhang tussen financiële onderwerpen, keuzes per behoefte, inhoudelijke beelden en contact na de uitleg. De pensioendoelgroep is niet overgenomen.
- https://www.fisherinvestments.com/nl-nl: beginnen bij doelen van de bezoeker, gevolgd door uitleg over de aanpak en inhoudelijke artikelen. Cijfers, bevoegdheden en resultaatclaims zijn niet overgenomen.

Deze referenties zijn voor de inhoudelijke opbouw bekeken; er was geen beschikbare browser voor een visuele vergelijking. Er zijn geen teksten, beeldbestanden, teamfoto's, logo's, beoordelingen of bedrijfsclaims van beide websites gekopieerd.

- Homepage: een oorspronkelijke klikbare figuur verbindt onderneming, woning en vermogen met het leven van de bezoeker. De verwijzingen openen bestaande inhoudspagina's. Het is geen financieel model of grafiek met resultaten.
- Over ons: een ondersteunende werkfoto en uitleg over het verschil tussen omzet en privéruimte. Geen portretten in het openingsblok.
- Missie, visie en strategie: een werkbeeld bij concrete afwegingen rond woning, onderneming en buffer.
- Producten & diensten: een werkfoto in de intro en foto's bij de twee dienstkaarten.
- Customer journey: drie geïllustreerde ingangen naar zelf verkennen, kennismaken en afspraken over het vervolg. De bestaande volledige trajecten blijven staan.

Eén nieuwe foto van Pavel Danilyuk is als lokale WebP van 62,6 kB toegevoegd; bestaande beelden worden passend hergebruikt. De bron, licentie en herkomst van de figuren staan in `assets/SOURCES.txt`. Ondersteunende foto's laden vertraagd en hebben afmetingen en alt-teksten. De foto in de dienstenintro laadt met voorrang.

## Chatfunctionaliteit

`templates/chat.html`, `chat-assistant.mjs` en `chat-assistant.css` leveren een lokale FAQ-chat op alle 23 openbare pagina's. Het intranet krijgt geen chat. De build neemt het gedeelde sjabloon mee in de versiehash; de workflow reageert ook op losse wijzigingen aan de chatmodule.

De chat is een automatische websitehulp met vooraf geschreven antwoorden en onderwerpknoppen. Het is geen generatief AI-model of livegesprek met een medewerker. De bezoeker ziet dat in de kop. Antwoorden verwijzen naar bestaande pagina's en gebruiken de actuele kantoorstatus en tarieven, met het onderscheid tussen adviesfee en fonds-/productkosten en de beperkingen van de tools. Bij onbekende vragen verschijnt een korte terugval naar FAQ en contact. Persoonlijke berekeningen en productaanbevelingen worden niet uitgevoerd.

De bezoeker kan vrij typen, openen/sluiten, met Escape sluiten en met ‘Nieuw gesprek’ opnieuw beginnen. Bij openen gaat de focus naar de sluitknop, zodat het toetsenbord op mobiel niet meteen het gesprek bedekt. Bij sluiten gaat de focus terug naar de launcher. De chat is niet modaal en blokkeert de rest van de website niet. Zonder JavaScript blijft de launcher een contactlink; het chatpaneel blijft verborgen. De breedte en hoogte passen zich aan de beschikbare ruimte aan. Bij weinig schermhoogte verdwijnt de launcher zolang het paneel open is, zodat meer ruimte voor het gesprek overblijft. Invoer en sluiten blijven zichtbaar; de inhoud kan scrollen.

## Rustige start

De start toont een korte begroeting en drie hoofdkeuzes: Hypotheek, Beleggen en Kennismaken. Kosten, Rekentools, Diensten, Jaarlijkse evaluatie en Huisfonds staan achter de native uitklapknop ‘Meer onderwerpen’. Na een geldige vraag verdwijnen de onderwerpkeuzes en krijgt het gesprek de beschikbare ruimte. Alle inhoudelijke antwoorden en hun verwijzingen blijven beschikbaar. Nieuwe antwoorden komen vanaf het begin in beeld. Een onderwerpkeuze verplaatst de focus naar het scrollbare gespreksgebied; zelf een vraag typen blijft mogelijk.

‘Nieuw gesprek’ verschijnt pas na de eerste vraag. Het wist de berichten, klapt extra onderwerpen dicht en herstelt de drie hoofdkeuzes. Sluiten en opnieuw openen bewaart het gesprek binnen de huidige pagina. De privacyregel bij de invoer is ingekort tot ‘Deel geen privégegevens’, met een link naar de volledige uitleg over deze chat.

Er zijn geen netwerkverzoeken, cookies, browseropslag, externe scripts, sleutels of transcriptdoorgifte toegevoegd. Vrije tekst wordt uitsluitend met `textContent` weergegeven. De huidige pagina onthoudt maximaal acht vraag-en-antwoordparen in het DOM. Wissen, herladen en de pagina verlaten maken het gesprek leeg. De privacyverklaring en een korte toelichting bij de invoer leggen dit uit. De chat verstuurt geen contactbericht en vraagt niet om persoonsgegevens of financiële bedragen.

## Controle

Node-tests controleren de belangrijkste onderwerpen, bestaande doelpagina's en ankers, tariefstatus, onbekende en persoonlijke vragen, keyboard-/focusgedrag, invoer als tekst, geschiedenislimiet, wissen, vertrek en versiebehoud in links. De bestaande financiële, contact-, keuzehulp- en intranettests blijven onderdeel van de controle. Statische controles bekijken HTML-structuur, verwijzingen, SEO en herhaalbaarheid van de build.

De rustigere chat is daarnaast in headless Chromium gecontroleerd op 1440 × 1100, 390 × 844, 320 × 568 en 844 × 390. Die browsercontrole omvat de drie zichtbare hoofdkeuzes, de overige vijf onderwerpen achter de uitklapknop, native toetsenbordbediening, vraaginvoer, antwoorden en versielinks, opnieuw openen, opnieuw beginnen, focus, scrollpositie en afwezigheid van de chat op het intranet. De start en een antwoord zijn visueel bekeken. Er is geen test met een schermlezer uitgevoerd.
