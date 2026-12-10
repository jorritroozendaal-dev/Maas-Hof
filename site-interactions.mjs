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
      secondary: ['tarieven.html#tarieven', 'Bekijk de voorgenomen tarieven'],
    },
  },
  ondernemen: {
    questions: ['Wat heb je maandelijks voor privé nodig?', 'Welke ruimte wil je in je onderneming houden?'],
    verkennen: {
      title: 'Breng werk en privé samen.',
      description: 'Begin bij je privé-uitgaven en het bedrag dat je daarvoor beschikbaar hebt. Bekijk daarna welke vragen je ondernemerschap en woonplannen met elkaar verbinden.',
      primary: ['budgetplanner.html#budgetplanner', 'Breng je maandbudget in beeld'],
      secondary: ['voor-wie.html', 'Lees over ondernemen en privé'],
    },
    concreet: {
      title: 'Maak je ondernemersvraag concreet.',
      description: 'Gaat je vraag over wonen, je privébudget of geld voor later? Schrijf op wat je wilt begrijpen en bespreek welke begeleiding daarbij mogelijk is.',
      primary: ['contact.html#contactformulier', 'Bespreek je vraag'],
      secondary: ['werkwijze.html', 'Bekijk onze beoogde aanpak'],
    },
  },
  vermogen: {
    questions: ['Wanneer wil je bij het geld kunnen?', 'Welke buffer houd je apart?'],
    verkennen: {
      title: 'Geef je geld een bestemming.',
      description: 'Begin bij je doel, beschikbare buffer en termijn. Lees welke afwegingen bij sparen en beleggen horen en maak een spaardoel concreet.',
      primary: ['blog-sparen-of-beleggen.html', 'Verken sparen en beleggen'],
      secondary: ['rekentools.html#eerste-inzicht', 'Maak je spaardoel concreet'],
    },
    concreet: {
      title: 'Bereid je vermogensvraag voor.',
      description: 'Bekijk onze beoogde aanpak voor doelen, risico en kosten. Noteer wat je wilt laten uitzoeken voordat je een vervolgstap kiest.',
      primary: ['beleggen.html#vermogen-aanpak', 'Bekijk onze vermogensaanpak'],
      secondary: ['tarieven.html#beleggingsadviesfee', 'Lees over de adviesvergoeding'],
    },
  },
  budget: {
    questions: ['Welke uitgaven komen niet iedere maand terug?', 'Hoeveel ruimte wil je voor sparen houden?'],
    verkennen: {
      title: 'Ontdek wat er maandelijks overblijft.',
      description: 'Zet inkomsten, uitgaven en je spaardoel naast elkaar. Een eerste overzicht helpt om te zien welke kosten je nog wilt uitzoeken.',
      primary: ['budgetplanner.html#budgetplanner', 'Open de budgetplanner'],
      secondary: ['blog-sparen-of-beleggen.html', 'Geef je buffer een plek'],
    },
    concreet: {
      title: 'Vergelijk je huidige en nieuwe situatie.',
      description: 'Een andere woning of verandering in werk? Maak beide situaties concreet in je maandbudget en neem de verschillen mee naar een gesprek.',
      primary: ['budgetplanner.html#budgetplanner', 'Maak je maandbudget'],
      secondary: ['contact.html#contactformulier', 'Bespreek je volgende stap'],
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
    find('#route-progress').textContent = route ? 'Je route staat klaar' : hasTopic ? 'Nog één keuze' : 'Twee korte keuzes';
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
  if (!buttons.length || !articles.length) return;
  const labels = { all: 'alle onderwerpen', wonen: 'wonen', vermogen: 'vermogen', duurzaam: 'duurzaam wonen' };

  function select(topic) {
    if (!Object.hasOwn(labels, topic)) return;
    let count = 0;
    for (const article of articles) {
      article.hidden = topic !== 'all' && article.dataset.blogTopic !== topic;
      if (!article.hidden) count += 1;
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.blogFilter === topic));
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
