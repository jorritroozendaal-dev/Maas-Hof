const destinations = {"#hypotheek-berekenen":"rekentools.html#hypotheek-berekenen","#eerste-inzicht":"rekentools.html#eerste-inzicht","#over-ons":"over-ons.html","#onze-overtuiging":"missie-visie-strategie.html#onze-overtuiging","#onze-aanpak":"werkwijze.html#onze-aanpak","#vragen":"veelgestelde-vragen.html#vragen","#contact":"contact.html"};
const aboutDestinations = {"#ons-team":"team.html#ons-team","#onze-overtuiging":"missie-visie-strategie.html#onze-overtuiging"};
for (const person of ['jorrit-roozendaal', 'megan-breumelhof', 'lars-groen', 'wessel-stolk']) aboutDestinations[`#${person}`] = `team.html#${person}`;
function followLegacyAnchor() {
  const map = location.pathname.endsWith('/over-ons.html') ? aboutDestinations : destinations;
  const destination = map[location.hash];
  if (!destination) return;
  const target = new URL(destination, location.href);
  const version = new URL(location.href).searchParams.get('v');
  if (version) target.searchParams.set('v', version);
  location.replace(target.href);
}
followLegacyAnchor();
window.addEventListener('hashchange', followLegacyAnchor);
