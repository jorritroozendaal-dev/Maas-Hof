# Navigatie vanaf 30 november 2026

De hoofdnavigatie heeft zes ingangen: Home, Over ons, Producten & Diensten, Rekentools, Blog en Intranet. De twee submenu's gebruiken native HTML-details: Enter/Spatie opent het menu, Tab volgt de links en Escape sluit het menu. Buiten klikken, navigeren en wisselen tussen mobiel en desktop sluiten open submenu's.

| Onderdeel | Pagina's |
|---|---|
| Over ons | over-ons.html (overzicht), voor-wie.html, missie-visie-strategie.html, duurzaamheidsstrategie.html, team.html |
| Producten & Diensten | diensten.html (overzicht), tarieven.html, hypotheekadvies.html, beleggen.html, partners.html, werkwijze.html (Customer journey), vergelijkingskaart.html |
| Overige hoofditems | index.html, rekentools.html, blog.html, intranet.html |

De vier persoonlijke verhalen en originele foto's staan op team.html. Oude links naar personen of de missie op over-ons.html worden doorgestuurd; er blijven ook bruikbare ankers beschikbaar zonder JavaScript. Bestaande hypotheek-, spaar- en budgettools en de intranetversleuteling blijven intact.

Tarieven, fondsvergoedingen en partnernamen mogen volgens de gebruiker later worden aangeleverd. Er staan geen verzonnen bedragen, samenwerkingen of fondsdocumenten op de nieuwe pagina's. De Vergelijkingskaart-pagina legt de huidige status uit en biedt geen fictieve PDF-download.

Bewerk src/pages en templates; `node scripts/build.mjs` genereert de 24 pagina's en de sitemap met 23 openbare pagina's. Een deterministische hash van bronpagina's, templates en runtimebestanden ververst lokale navigatie en CSS/JS samen via een versieparameter. Canonical-URL's en sitemap behouden hun vaste adressen.

`node --test tests/*.test.mjs` controleert de bestaande rekentools, contact en intranet plus submenu-interactie en oude profiel-/missielinks. De GitHub Pages-workflow gebruikt een unieke artifactnaam per poging en controleert of het artifact beschikbaar is vóór publicatie.
