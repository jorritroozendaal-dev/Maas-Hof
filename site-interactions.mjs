const TOPICS = {
  wonen: {
    questions: ['Welke maandlast wil je kunnen dragen?', 'Welke buffer wil je na de aankoop houden?'],
    verkennen: {
      title: 'Breng je woonruimte in beeld.',
      description: 'Leg je woonwensen naast je maandbudget. Een hypotheekindicatie helpt om de vragen voor je volgende stap concreet te maken.',
      primary: ['rekentools.html#hypotheek-berekenen', 'Verken je hypotheek'],
      secondary: ['blog-eerste-huis-kopen.html', 'Lees over je eerste huis'],
    },
    concreet: {
      title: 'Bereid je hypotheekgesprek voor.',
      description: 'Bekijk welke stappen bij een hypotheekvraag horen en welke afspraken je vooraf wilt maken over begeleiding en kosten.',
      primary: ['werkwijze.html#hypotheektraject', 'Bekijk het hypotheektraject'],
      secondary: ['tarieven.html#tarieven', 'Bekijk onze tarieven'],
    },
  },
  ondernemen: {
    questions: ['Wat heb je maandelijks voor privé nodig?', 'Welke ruimte wil je in je onderneming houden?'],
    verkennen: {
      title: 'Breng werk en privé samen.',
      description: 'Lees hoe ondernemerschap, wisselend inkomen en woonplannen samenhangen. Breng je vragen en de benodigde gegevens voor een adviesgesprek in beeld.',
      primary: ['hypotheekadvies.html#onze-aanpak', 'Verken je hypotheek als ondernemer'],
      secondary: ['blog-hypotheek-als-ondernemer.html', 'Lees over je hypotheek als ondernemer'],
    },
    concreet: {
      title: 'Maak je ondernemersvraag concreet.',
      description: 'Gaat je vraag over wonen, je privébudget of geld voor later? Schrijf op wat je wilt begrijpen en bespreek welke begeleiding daarbij mogelijk is.',
      primary: ['contact.html#contactformulier', 'Bespreek je vraag'],
      secondary: ['contact.html#documenten-ondernemers', 'Bekijk de documenten voor ondernemers'],
    },
  },
  vermogen: {
    questions: ['Wanneer wil je bij het geld kunnen?', 'Welke buffer houd je apart?'],
    verkennen: {
      title: 'Geef je geld een bestemming.',
      description: 'Begin bij je doel, beschikbare buffer en termijn. Lees welke afwegingen bij sparen en beleggen horen en verken de belasting over je privévermogen.',
      primary: ['blog-sparen-of-beleggen.html', 'Verken sparen en beleggen'],
      secondary: ['rekentools.html#box-3-berekenen', 'Bereken je box 3-indicatie'],
    },
    concreet: {
      title: 'Bereid je vermogensvraag voor.',
      description: 'Bekijk onze aanpak voor doelen, risico en kosten. Noteer wat je wilt laten uitzoeken voordat je een vervolgstap kiest.',
      primary: ['beleggen.html#vermogen-aanpak', 'Bekijk onze vermogensaanpak'],
      secondary: ['tarieven.html#beleggingsadviesfee', 'Lees over de adviesvergoeding'],
    },
  },
  box3: {
    questions: ['Wat waren je spaargeld en beleggingen op 1 januari?', 'Neem je een fiscale partner of schulden in box 3 mee?'],
    verkennen: {
      title: 'Krijg inzicht in box 3.',
      description: 'Verken de belasting over je spaargeld, beleggingen en ander privébezit. De rekentool laat zien met welke uitgangspunten wordt gerekend.',
      primary: ['rekentools.html#box-3-berekenen', 'Bereken je box 3-indicatie'],
      secondary: ['beleggen.html', 'Lees over beleggen en vermogen'],
    },
    concreet: {
      title: 'Bereid je vermogensvraag voor.',
      description: 'Maak een indicatie en noteer welke vragen je hebt over je vermogen. De tool vervangt geen belastingaangifte of persoonlijke beoordeling.',
      primary: ['rekentools.html#box-3-berekenen', 'Bekijk je box 3-indicatie'],
      secondary: ['contact.html#contactformulier', 'Bespreek je vermogensvraag'],
    },
  },
};

export function getStartRoute(topic, stage) {
  if (!Object.hasOwn(TOPICS, topic) || !['verkennen', 'concreet'].includes(stage)) return null;
  return { ...TOPICS[topic][stage], questions: [...TOPICS[topic].questions] };
}

function versionedHref(target, version) {
  const url = new URL(target, 'https://route.invalid/');
  if (version) url.searchParams.set('v', version);
  return url.pathname.slice(1) + url.search + url.hash;
}

export function initializeStartRoute(doc = document) {
  const form = doc.querySelector('#start-route-form');
  if (!form) return;
  const find = (selector) => doc.querySelector(selector);
  const stageField = find('#route-stage');
  const result = find('#route-result');
  const reset = find('#route-reset');
  const primary = find('#route-primary');
  const secondary = find('#route-secondary');
  const announcement = find('#route-announcement');
  const version = new URL(primary.getAttribute('href'), 'https://route.invalid/').searchParams.get('v');

  function update() {
    const topic = form.querySelector('input[name="route-topic"]:checked')?.value;
    const stage = form.querySelector('input[name="route-stage"]:checked')?.value;
    const hasTopic = Object.hasOwn(TOPICS, topic);
    const route = hasTopic ? getStartRoute(topic, stage) : null;
    stageField.hidden = !hasTopic;
    stageField.disabled = !hasTopic;
    reset.hidden = !hasTopic;
    result.hidden = !route;
    find('#route-progress').textContent = route ? 'Je route staat klaar' : hasTopic ? 'Nog een keuze' : 'Twee korte keuzes';
    announcement.textContent = '';
    if (!route) return;

    find('#route-result-title').textContent = route.title;
    find('#route-result-description').textContent = route.description;
    const questions = route.questions.map((question) => {
      const item = doc.createElement('li');
      item.textContent = question;
      return item;
    });
    find('#route-questions').replaceChildren(...questions);
    primary.textContent = route.primary[1];
    primary.setAttribute('href', versionedHref(route.primary[0], version));
    secondary.textContent = route.secondary[1];
    secondary.setAttribute('href', versionedHref(route.secondary[0], version));
    announcement.textContent = `Je route staat klaar. ${route.title} Hieronder vind je twee vervolglinks.`;
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('change', update);
  reset.addEventListener('click', () => {
    form.reset();
    update();
    form.querySelector('input[name="route-topic"]').focus();
  });
  update();
  form.hidden = false;
  find('#route-fallback').hidden = true;
}

export function initializeBlogFilters(doc = document) {
  const controls = doc.querySelector('#blog-filters');
  if (!controls) return;
  const buttons = [...controls.querySelectorAll('[data-blog-filter]')];
  const articles = [...doc.querySelectorAll('[data-blog-topic]')];
  const sections = [...doc.querySelectorAll('[data-blog-section]')];
  if (!buttons.length || !articles.length) return;
  const labels = { all: 'alle onderwerpen', ondernemen: 'ondernemen', wonen: 'wonen', vermogen: 'vermogen', duurzaam: 'duurzaam wonen' };

  function select(topic) {
    if (!Object.hasOwn(labels, topic)) return;
    let count = 0;
    for (const article of articles) {
      article.hidden = topic !== 'all' && article.dataset.blogTopic !== topic;
      if (!article.hidden) count += 1;
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.blogFilter === topic));
    for (const section of sections) {
      section.hidden = section.dataset.blogSection === 'ondernemen' ? topic !== 'all' && topic !== 'ondernemen' : topic === 'ondernemen';
    }
    doc.querySelector('#blog-filter-count').textContent = `${count} ${count === 1 ? 'artikel' : 'artikelen'} · ${labels[topic]}`;
    doc.querySelector('#blog-list-title').textContent = topic === 'all' ? 'Meer om over na te denken.' : `Artikelen over ${labels[topic]}.`;
  }

  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.blogFilter));
  select('all');
  controls.hidden = false;
}

if (typeof document !== 'undefined') {
  initializeStartRoute();
  initializeBlogFilters();
}
