# Box 3-berekening en het actuele toolaanbod

De gebruiker heeft gevraagd om alleen Maximaal lenen en Box 3 aan te bieden. Maandlasten, maandbudget en de spaarplanner zijn uit de interface verwijderd. De oude budgetpagina is alleen een noindex-doorverwijzing naar Box 3. Alle actieve links, de footer, homepagekeuzehulp, chatbot en artikelen verwijzen naar de twee huidige tools. De maximale hypotheek houdt dezelfde drie invoervelden, rekenrente, looptijd, normen, labelbedragen en rekenmodules. De bruto maandlast bij de maximale lening blijft zichtbaar.

## Bronnen en jaarkeuze

Gecontroleerd op 16 december 2026:

- [MH Capital: Vermogenscan](https://www.mhcapital.nl/rekentools/box-3): opbouw met spaargeld, beleggingen/ander bezit, een fiscale partner en een resultaatvak. Alleen de opbouw is als inspiratie gebruikt. Eigen code, toelichting en Maas & Hof-huisstijl; geen overgenomen merkgegevens of claims.
- [Belastingdienst: berekening box 3-inkomen voorlopige aanslag 2026](https://www.belastingdienst.nl/wps/wcm/connect/nl/box-3/content/berekening-box-3-inkomen-2026): peildatum, vermogenscategorieën, rendementspercentages, schuldendrempel, berekeningsstappen en rekenvoorbeelden.
- [Belastingdienst: heffingsvrij vermogen](https://www.belastingdienst.nl/wps/wcm/connect/nl/box-3/content/heffingsvrij-vermogen): vrijstelling en verdubbeling bij een fiscale partner voor het volledige jaar, of een daartoe gemaakte keuze.

De referentie en het actuele belastingjaar zijn 2026. De tool kiest niet automatisch andere normen bij een kalenderjaarwisseling. In een ander browserjaar verschijnt een zichtbare melding dat de tool nog met 2026 rekent.

| Parameter 2026 | Waarde |
| --- | --- |
| Peildatum | 1 januari 2026 |
| Heffingsvrij vermogen | € 59.357 per persoon |
| Schuldendrempel | € 3.800 per persoon |
| Fictief rendement banktegoeden | 1,28%, voorlopig |
| Fictief rendement beleggingen/ander bezit | 6,00% |
| Fictief rendement aftrekbare schulden | 2,70%, voorlopig |
| Belastingtarief | 36% |

De Belastingdienst stelt de percentages voor banktegoeden en schulden begin 2027 definitief vast. De tool vermeldt de voorlopige status bij het formulier en de uitkomst. Dit is broncontrole en technische implementatie; er is geen afzonderlijke beoordeling door een fiscaal deskundige geclaimd.

## Formule

1. Aftrekbare schulden = opgegeven box 3-schulden minus de schuldendrempel, met een minimum van 0.
2. Rendementsgrondslag = spaargeld + beleggingen/ander bezit minus aftrekbare schulden, met een minimum van 0.
3. Grondslag sparen en beleggen = rendementsgrondslag minus heffingsvrij vermogen, met een minimum van 0.
4. Belastbaar aandeel = grondslag sparen en beleggen / rendementsgrondslag; bij een grondslag van 0 gebruiken we aandeel 0.
5. Fictief rendement = spaargeld × 1,28% + beleggingen × 6,00% − aftrekbare schulden × 2,70%. Een negatieve totale uitkomst geeft in dit model geen belasting.
6. Box 3-inkomen = fictief rendement × belastbaar aandeel. De belasting is 36% daarvan.

Bij een fiscale partner zijn de ingevoerde bedragen gezamenlijk. Vrijstelling en schuldendrempel worden eenmaal verdubbeld; bezittingen worden niet verdubbeld. Er wordt een gezamenlijke indicatie berekend, geen persoonlijke verdeling of afzonderlijke aanslagen.

Bedragen worden met maximaal twee decimalen ingelezen. Tussenstappen behouden volledige precisie. De berekende belasting wordt in centen geretourneerd en in de hoofdweergave op hele euro's afgerond. De voorbeelden van de Belastingdienst ronden ook tussentijds en per partner af. Daardoor kan onze indicatie enkele euro's verschillen. Bijvoorbeeld € 150.000 spaargeld geeft € 417,68 vóór afronding (hoofdweergave € 418); het Belastingdienstvoorbeeld vermeldt € 417. Die afrondingsgrens en de gezamenlijke aanpak staan bij de uitleg in de tool.

## Afbakening en privacy

De tool berekent fictief rendement. Een lager werkelijk rendement kan de uiteindelijke heffing verlagen; dat rendement wordt hier niet berekend. Bijzondere vrijstellingen, heffingskortingen, buitenlandse verminderingen, individuele verdelingen en andere aangiftegegevens vallen buiten dit model. De eigen woning en eigenwoningschuld in box 1 horen niet in de invoer. Dit is een indicatie en geen belastingaangifte of persoonlijk fiscaal advies.

De berekening draait lokaal, zonder netwerkverzoeken voor invoer, tracking, opslag of doorgeven via contactlinks. Lege invoer toont geen fictieve nuluitkomst: ten minste één bedrag moet zijn ingevuld, waarbij expliciet 0 geldig is. Wijzigingen verbergen oude resultaten. Ongeldige optionele schulden worden zichtbaar gemaakt. Wissen verwijdert bedragen, de partnerkeuze en berekende waarden.

## Onderhoud

Werk model, UI-uitleg, jaartallen, bronmetadata en tests samen bij. Controleer in 2027 de definitieve percentages voor 2026 en gebruik nieuwe jaarnormen alleen na controle tegen de primaire bron. Pas niet uitsluitend het jaartal aan. De financiële tests omvatten officiële voorbeelden met afrondingstolerantie, de proportionele vrijstelling, drempels, fiscale partners, schulden, ongeldige invoer en nulgevallen. De UI-tests controleren lege invoer, opnieuw berekenen, wissen, fouten en jaarwaarschuwing. Er zijn ook controles op oude verwijzingen en op behoud van de maximale hypotheek.

De complete suite van 98 tests en de SEO-audit slagen. Chromium-controles op 1440, 1024, 390 en 320 pixels controleren beide tools, dezelfde maximale hypotheekuitkomsten, fiscale partners, schulden, ongeldige invoer, wissen, de zichtbaarheid van het mobiele resultaat, oude links, de keuzehulp en chatbot. De maximale-hypotheekmodules zijn met de vorige versie byte voor byte vergeleken; zeven opgeslagen complete rekenuitkomsten zijn identiek. De versleutelde intranetinhoud is ongewijzigd.
