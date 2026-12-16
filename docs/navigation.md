# Navigatie vanaf 30 november 2026

De hoofdnavigatie heeft zes ingangen: Home, Over ons, Producten & Diensten, Rekentools, Blog en Intranet. De twee submenu's gebruiken native HTML-details: Enter/Spatie opent het menu, Tab volgt de links en Escape sluit het menu. Buiten klikken, navigeren en wisselen tussen mobiel en desktop sluiten open submenu's.

| Onderdeel | Pagina's |
|---|---|
| Over ons | over-ons.html (overzicht), voor-wie.html, missie-visie-strategie.html, duurzaamheidsstrategie.html, team.html |
| Producten & Diensten | diensten.html (overzicht), tarieven.html, hypotheekadvies.html, beleggen.html, partners.html, werkwijze.html (Customer journey), vergelijkingskaart.html |
| Overige hoofditems | index.html, rekentools.html, blog.html, intranet.html |

De vier persoonlijke verhalen en originele foto's staan op team.html. Oude links naar personen of de missie op over-ons.html worden doorgestuurd; er blijven ook bruikbare ankers beschikbaar zonder JavaScript. De actieve rekentools zijn Maximaal lenen en Box 3. Oude budget- en spaarverwijzingen sturen door naar de vernieuwde tools; de berekening voor Maximaal lenen en de intranetversleuteling zijn behouden.

De gebruiker heeft op 3 december 2026 een financieel plan aangeleverd. De tariefpagina en relevante klantreizen gebruiken nu de voorgenomen bedragen voor 2027: hypotheekadvies € 3.000 per dossier, financiële planning € 450 per opdracht, een afzonderlijke jaarlijkse evaluatie € 350 per opdracht en beleggingsadvies 1,0% per jaar over het belegde vermogen. Btw en definitieve opdrachtvoorwaarden blijven open. Het percentage is een adviesfee, geen huisfonds- of beheertarief. Partnernamen, productkosten en fondsdocumenten zijn nog niet bevestigd. De Vergelijkingskaart-pagina legt de huidige status uit en biedt geen fictieve PDF-download. Zie [bron en afbakening](revenue-model.md).

Bewerk src/pages en templates; `node scripts/build.mjs` genereert de 24 pagina's en de sitemap met 23 openbare pagina's. Een deterministische hash van bronpagina's, templates en runtimebestanden ververst lokale navigatie en CSS/JS samen via een versieparameter. Canonical-URL's en sitemap behouden hun vaste adressen.

`node --test tests/*.test.mjs` controleert de bestaande rekentools, contact en intranet plus submenu-interactie en oude profiel-/missielinks. De GitHub Pages-workflow gebruikt een unieke artifactnaam per poging en controleert of het artifact beschikbaar is vóór publicatie.
