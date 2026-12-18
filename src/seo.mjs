export const SITE_BASE = 'https://jorritroozendaal-dev.github.io/Maas-Hof/';
const LABELS = {
  'over-ons.html': 'Over ons', 'waarom-maas-hof.html': 'Waarom Maas & Hof?', 'voor-wie.html': 'Voor wie?', 'missie-visie-strategie.html': 'Missie en visie',
  'duurzaamheidsstrategie.html': 'Duurzaamheidsstrategie', 'team.html': 'Het team', 'diensten.html': 'Producten & diensten',
  'tarieven.html': 'Diensten en tarieven', 'hypotheekadvies.html': 'Hypotheekadvies', 'beleggen.html': 'Beleggen en vermogen',
  'partners.html': 'Partners', 'werkwijze.html': 'Hoe gaan wij te werk?', 'vergelijkingskaart.html': 'Vergelijkingskaart',
  'rekentools.html': 'Rekentools', 'blog.html': 'Blog',
  'contact.html': 'Contact', 'privacy.html': 'Privacy', 'veelgestelde-vragen.html': 'Veelgestelde vragen', 'klachten.html': 'Klachtenregeling',
};
export const canonicalFor = name => SITE_BASE + (name === 'index.html' ? '' : name);
export function decodeHtml(value) {
  return value.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&(amp|quot|apos|lt|gt);/g, (_, key) => ({ amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' })[key]);
}
export function createPageSchema(name, { title, description, image, parent = null }) {
  const url = canonicalFor(name);
  const office = {
    '@type': 'Organization', '@id': SITE_BASE + '#organization', name: 'Maas & Hof', url: SITE_BASE,
    description: 'Hypotheekadvies, bemiddeling en beleggingsadvies voor jonge ondernemers van 25 tot 40 jaar, met aandacht voor financieel verantwoorde keuzes.',
    telephone: '+31649134208', email: 'Contact@maasenhof.nl',
    image: SITE_BASE + 'assets/team-maas-hof-groepsfoto.png',
    knowsAbout: ['Hypotheekadvies en bemiddeling', 'Beleggingsadvies', 'Jaarlijkse financiële evaluatie'],
  };
  const site = { '@type': 'WebSite', '@id': SITE_BASE + '#website', name: 'Maas & Hof', url: SITE_BASE, inLanguage: 'nl-NL', publisher: { '@id': office['@id'] } };
  const page = {
    '@type': name === 'contact.html' ? 'ContactPage' : ['over-ons.html', 'waarom-maas-hof.html', 'team.html'].includes(name) ? 'AboutPage' : 'WebPage',
    '@id': url + '#webpage', url, name: title, description, inLanguage: 'nl-NL',
    isPartOf: { '@id': site['@id'] }, about: { '@id': office['@id'] },
  };
  if (image) page.primaryImageOfPage = { '@type': 'ImageObject', url: image };
  const graph = [office, site, page];
  if (name !== 'index.html') {
    const items = [{ name: 'Home', item: SITE_BASE }];
    if (parent && parent !== name) items.push({ name: LABELS[parent], item: canonicalFor(parent) });
    items.push({ name: LABELS[name] ?? title.split(' | ')[0], item: url });
    const breadcrumb = { '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, ...item })) };
    page.breadcrumb = { '@id': breadcrumb['@id'] }; graph.push(breadcrumb);
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
