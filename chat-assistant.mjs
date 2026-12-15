// Local, curated website answers. No remote model, storage or message delivery.
const answers = {
  welcome: {
    text: ['Hoi! Ik ben de automatische websitehulp van Maas & Hof. Ik help je informatie te vinden over ondernemen, hypotheken, beleggen en kosten. Kies een onderwerp of stel een algemene vraag.'],
    links: [],
  },
  contact: {
    text: ['Een eerste kennismaking is gratis en vrijblijvend. Vertel welke keuze je wilt bespreken. Op de contactpagina kun je zelf een e-mail opstellen of de contactgegevens bekijken. De website verstuurt geen bericht voor je.', 'Telefonisch contact: 06 4913 4208. Vermelde contacturen: maandag tot en met vrijdag, 09.00–17.30 uur.'],
    links: [['contact.html#contactformulier', 'Naar kennismaken en contact']],
  },
  costs: {
    text: ['Een eerste kennismaking is gratis en vrijblijvend. Het financieel plan voor de start in 2027 noemt € 3.000 per hypotheekdossier, € 450 voor een losse financiële planning en € 350 voor een afzonderlijke jaarlijkse evaluatie.', 'Voor doorlopend beleggingsadvies is het uitgangspunt 1,0% per jaar over het belegde vermogen, geen percentage van de winst. Btw, de precieze opdrachtvoorwaarden en afzonderlijke productkosten moeten nog worden vastgesteld. Dit zijn voorgenomen tarieven, geen actuele offerte.'],
    links: [['tarieven.html#verdienmodel', 'Bekijk tarieven en verdienmodel'], ['contact.html', 'Bespreek je vraag over kosten']],
  },
  mortgage: {
    text: ['Als ondernemer kan je inkomen wisselen. Een losse jaaromzet is daarom geen bedrag dat je zomaar als persoonlijk toetsinkomen kunt gebruiken. Bij een hypotheek moeten onder meer je inkomenshistorie, verplichtingen, eigen geld en de voorwaarden van de geldverstrekker worden beoordeeld.', 'Begin met een indicatie en je maandbudget. Wat je maximaal kunt lenen, is niet automatisch wat prettig of verantwoord is om te besteden.'],
    links: [['hypotheekadvies.html', 'Bekijk onze hypotheekaanpak'], ['rekentools.html#hypotheek-berekenen', 'Bereken een eerste indicatie']],
  },
  entrepreneur: {
    text: ['We richten ons in het bijzonder op jonge ondernemers van 25 tot 40 jaar. Je onderneming, privéleven en vermogen beïnvloeden elkaar. We willen je inkomen, vaste lasten, buffer en plannen in samenhang bekijken, zodat keuzes bij je leven passen en financieel verantwoord blijven.', 'Maas & Hof is een adviesconcept in ontwikkeling. Lees hoe we de begeleiding willen opbouwen.'],
    links: [['voor-wie.html', 'Herken jouw situatie'], ['werkwijze.html', 'Bekijk onze beoogde aanpak']],
  },
  whole: {
    text: ['Een investering in je bedrijf, een huis kopen en geld voor later opbouwen horen bij hetzelfde financiële overzicht. Geld dat je in je onderneming nodig hebt, wil je niet onbedoeld vastleggen in een woning of beleggingen. Begin daarom bij je doelen, verplichtingen en de buffer die beschikbaar moet blijven.'],
    links: [['diensten.html', 'Bekijk wonen en vermogen'], ['werkwijze.html', 'Zo willen we meedenken']],
  },
  investment: {
    text: ['Begin bij je doel, wanneer je het geld nodig hebt en welk verlies je kunt dragen. Beleggen brengt risico’s mee: je kunt een deel van je inleg verliezen. Geld voor je buffer of uitgaven op korte termijn vraagt om een andere afweging.', 'Ons beoogde model is beleggingsadvies. Je neemt en voert de beslissingen zelf uit; Maas & Hof beheert je portefeuille niet zelfstandig.'],
    links: [['beleggen.html#vermogen-aanpak', 'Lees over beleggen en vermogen'], ['blog-sparen-of-beleggen.html', 'Sparen of beleggen: de afweging']],
  },
  fund: {
    text: ['Het Groen & Roozendaal fonds is het huisfonds van Maas & Hof en is in ontwikkeling. Er is nog geen fondsaanbod waarop je via deze website kunt inschrijven. Productvoorwaarden, fondsdocumentatie en afzonderlijke productkosten zijn niet vastgesteld. De voorgenomen adviesfee is geen all-in fondstarief.'],
    links: [['beleggen.html#huisfonds', 'Bekijk het Groen & Roozendaal fonds'], ['tarieven.html', 'Lees over het verdienmodel']],
  },
  tools: {
    text: ['Je kunt een hypotheekindicatie en bruto maandlasten bekijken, werken aan een spaardoel of je eigen maandbudget invullen. De tools rekenen lokaal in je browser. Ze geven inzicht en indicaties, geen persoonlijk advies of toezegging van een geldverstrekker.'],
    links: [['rekentools.html', 'Bekijk de rekentools'], ['budgetplanner.html#budgetplanner', 'Vul je maandbudget in']],
  },
  budget: {
    text: ['In de budgetplanner vul je netto inkomsten en uitgaven in, zoals wonen, gas, water, licht, boodschappen en vervoer. Neem ook reserveringen voor onderhoud en onregelmatige uitgaven mee. Zo zie je welke ruimte overblijft. De invoer blijft in je browser en wordt niet naar ons verstuurd.'],
    links: [['budgetplanner.html#budgetplanner', 'Open de budgetplanner'], ['hypotheekadvies.html', 'Bekijk de samenhang met wonen']],
  },
  calculation: {
    text: ['Ik reken hier niet met persoonlijke bedragen en kan niet beoordelen hoeveel jij verantwoord kunt lenen of beleggen. Gebruik voor een eerste berekening de rekentools. Een adviseur moet de uitkomst daarna beoordelen in de context van je volledige situatie. Deel hier geen inkomensgegevens, rekeningnummers of documenten.'],
    links: [['rekentools.html#hypotheek-berekenen', 'Naar de hypotheekindicatie'], ['contact.html', 'Bespreek je persoonlijke vraag']],
  },
  rates: {
    text: ['Ik geef geen actuele rentetarieven of hypotheekoffertes. De hypotheektool gebruikt vaste rekenuitgangspunten die bij de uitkomst onder “Op basis van” staan. Je werkelijke rente en leenruimte hangen onder meer af van je situatie, de woning en de geldverstrekker.'],
    links: [['rekentools.html#hypotheek-berekenen', 'Bekijk de tool en uitgangspunten'], ['contact.html', 'Stel je vraag over een hypotheek']],
  },
  sustainability: {
    text: ['Bij wonen willen we kijken naar energiezuinigheid, kosten en betaalbaarheid. Bij beleggen gaat het om je duurzame voorkeuren én om risico, spreiding en kosten. Een duurzaam label is geen garantie op rendement of een passend product.'],
    links: [['duurzaamheidsstrategie.html', 'Lees onze duurzaamheidsstrategie']],
  },
  team: {
    text: ['Jorrit Roozendaal, Megan Breumelhof, Lars Groen en Wessel Stolk vormen het team achter Maas & Hof. Op de teampagina lees je ieders persoonlijke verhaal en kijk op financieel advies.'],
    links: [['team.html#ons-team', 'Maak kennis met het team']],
  },
  mission: {
    text: ['Voor jou. Met jou. Voor later. We willen je helpen vandaag financiële keuzes te maken die bijdragen aan de vrijheid en toekomst die jij morgen wilt. Jouw leven, financiële ruimte en ambities geven richting; we willen kosten, risico’s en mogelijkheden begrijpelijk maken.'],
    links: [['missie-visie-strategie.html#onze-overtuiging', 'Lees onze missie en visie']],
  },
  journey: {
    text: ['Begin met oriënteren en een gratis kennismaking. Voor een eventuele betaalde vervolgstap moeten de opdracht, werkzaamheden en kosten duidelijk zijn. De customer journey laat per fase zien wat jij kunt voorbereiden, welke hulp beoogd is en welke afspraken nodig zijn. Betaalde dienstverlening is nog in ontwikkeling.'],
    links: [['werkwijze.html', 'Bekijk de customer journey']],
  },
  status: {
    text: ['Maas & Hof is een financieel adviesconcept in ontwikkeling. Deze website bevestigt geen operationeel gereguleerd adviesbedrijf. Bedrijfsregistraties en een eventuele vergunning of aansluiting zijn niet als aanwezig bevestigd. Ook de eigen Vergelijkingskaart is nog niet beschikbaar.'],
    links: [['over-ons.html#bedrijfsinformatie', 'Bekijk de status en bedrijfsinformatie'], ['vergelijkingskaart.html', 'Lees over de Vergelijkingskaart']],
  },
  privacy: {
    text: ['Deze chat zoekt in vooraf geschreven websiteantwoorden. Je tekst blijft tijdelijk op deze pagina: er is geen verzending, opslag of koppeling met een externe AI-dienst. “Wis gesprek” of de pagina verlaten maakt de chat leeg. Deel geen wachtwoorden, BSN, rekeningnummers of financiële documenten. Voor het intranet kan ik geen toegang geven.'],
    links: [['privacy.html#privacy-chat', 'Lees hoe de chat met gegevens omgaat'], ['contact.html', 'Naar contact']],
  },
  advice: {
    text: ['Ik kan geen persoonlijk beleggings-, hypotheek- of belastingadvies geven en geen rendement garanderen. Wat past, hangt af van je volledige situatie, doelen, buffer en risico’s. Bespreek een persoonlijke keuze met een bevoegde adviseur. Deze website biedt algemene informatie.'],
    links: [['contact.html', 'Bespreek welke hulp je zoekt'], ['beleggen.html#vermogen-aanpak', 'Lees eerst over doelen en risico']],
  },
  blog: {
    text: ['Onze blogs geven algemene uitleg over je eerste huis, samen kopen, sparen of beleggen en duurzaam wonen. Je kunt op de blogpagina op onderwerp filteren. De artikelen helpen je vragen te formuleren; ze vervangen geen persoonlijk advies.'],
    links: [['blog.html', 'Ontdek de blogs']],
  },
  fallback: {
    text: ['Daar heb ik geen betrouwbaar websiteantwoord op. Ik kan helpen met hypotheken, ondernemen, beleggen, kosten, rekentools en kennismaken. Kies een onderwerp hieronder of stel je vraag via de contactpagina.'],
    links: [['veelgestelde-vragen.html', 'Bekijk veelgestelde vragen'], ['contact.html', 'Naar persoonlijk contact']],
  },
};

export function getChatAnswer(question) {
  if (typeof question !== 'string' || question.length > 250) return answers.fallback;
  const q = question.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  if (!q) return answers.welcome;
  if (/\b(bsn|iban|paspoort|wachtwoord|intranet|privacy|persoonsgegevens|gegevens|opslaan|opgeslagen|bewaren|bewaard)\b|@/.test(q)) return answers.privacy;
  if (/welk(e)? (aandelen?|fonds|etf|belegging)|moet ik .*(kopen|beleggen)|gegarandeerd|garandeer|zeker rendement|belastingadvies|fiscaal advies/.test(q)) return answers.advice;
  if (/\d|hoeveel (kan|kunnen|mag|mogen) (ik|we|wij)|wat kan ik lenen/.test(q)) return answers.calculation;
  if (/rente|rentepercentage/.test(q)) return answers.rates;
  if (/hypothe|woning|huis kopen/.test(q) && /beleg|vermogen/.test(q)) return answers.whole;
  if (/huisfonds|fondsaanbod|inschrijven|instappen|groen\s*(?:&|en)?\s*roozendaal/.test(q)) return answers.fund;
  if (/budget|boodschappen|gas.water|netto|uitgaven|maandbudget/.test(q)) return answers.budget;
  if (/kosten|kost |tarie|verdien|vergoeding|provisie|btw|adviesfee|betaal|prijs|prijzen/.test(q)) return answers.costs;
  if (/reken|tool|calculator|spaardoel/.test(q)) return answers.tools;
  if (/hypothe|woning|huis kopen|maandlast|lenen/.test(q)) return answers.mortgage;
  if (/duurza|energ|groen/.test(q)) return answers.sustainability;
  if (/beleg|vermogen|sparen|rendement|risico/.test(q)) return answers.investment;
  if (/ondernem|zzp|zakelijk|doelgroep/.test(q)) return answers.entrepreneur;
  if (/team|jorrit|megan|lars|wessel|wie zijn/.test(q)) return answers.team;
  if (/missie|visie|slogan|strategie|voor later/.test(q)) return answers.mission;
  if (/journey|werkwijze|aanpak|stappen|traject/.test(q)) return answers.journey;
  if (/vergunning|afm|kifid|registr|vergelijkingskaart|status/.test(q)) return answers.status;
  if (/blog|artikel/.test(q)) return answers.blog;
  if (/contact|kennismak|afspraak|telefoon|bellen|bereikbaar|openingstijd|mail|gratis|vrijblijvend|medewerker|adviseur spreken/.test(q)) return answers.contact;
  if (/^(hoi|hallo|hey|goedemorgen|goedemiddag|goedenavond|bedankt|dank je)[!.\s]*$/.test(q)) return answers.welcome;
  return answers.fallback;
}

export function initializeChat(doc = document) {
  const find = id => doc.getElementById(id);
  const root = find('site-chat');
  if (!root || root.dataset.initialized) return;
  const panel = find('chat-panel');
  const launcher = find('chat-launcher');
  const input = find('chat-input');
  const form = find('chat-form');
  const history = find('chat-history');
  const version = new URL(find('chat-contact').getAttribute('href'), 'https://local.invalid/').searchParams.get('v');

  function localLink(href) {
    const [page, hash] = href.split('#');
    return `${page}${version ? `?v=${encodeURIComponent(version)}` : ''}${hash ? `#${hash}` : ''}`;
  }

  function append(texts, links = [], user = false) {
    const message = doc.createElement('div');
    message.className = `chat-message ${user ? 'chat-message-user' : 'chat-message-help'}`;
    const speaker = doc.createElement('span');
    speaker.className = 'chat-speaker';
    speaker.textContent = user ? 'Jij' : 'Websitehulp';
    message.append(speaker);
    for (const text of texts) {
      const paragraph = doc.createElement('p');
      paragraph.textContent = text;
      message.append(paragraph);
    }
    for (const [href, label] of links) {
      const link = doc.createElement('a');
      link.setAttribute('href', localLink(href));
      link.textContent = `${label} ↗`;
      message.append(link);
    }
    history.append(message);
    // Keep at most eight exchanges in the current page's DOM.
    while (history.children.length > 16) history.firstElementChild.remove();
    history.scrollTop = history.scrollHeight;
  }

  function reset() {
    history.replaceChildren();
    input.value = '';
    append(answers.welcome.text);
  }

  function setOpen(open, returnFocus = true) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Stel je vraag: sluit de websitehulp' : 'Stel je vraag: open de automatische websitehulp');
    if (open) { input.focus(); history.scrollTop = history.scrollHeight; }
    else if (returnFocus) launcher.focus();
  }

  function send(question) {
    const text = question.trim();
    if (!text || text.length > 250) return;
    append([text], [], true);
    const answer = getChatAnswer(text);
    append(answer.text, answer.links);
    input.value = '';
  }

  launcher.addEventListener('click', event => { event.preventDefault(); setOpen(panel.hidden); });
  launcher.addEventListener('keydown', event => {
    if (event.key === ' ') { event.preventDefault(); setOpen(panel.hidden); }
  });
  find('chat-close').addEventListener('click', () => setOpen(false));
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setOpen(false); }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    send(input.value);
  });
  for (const button of root.querySelectorAll('[data-chat-question]')) {
    button.addEventListener('click', () => send(button.dataset.chatQuestion));
  }
  find('chat-reset').addEventListener('click', () => { reset(); input.focus(); });
  doc.defaultView?.addEventListener('pagehide', () => { reset(); setOpen(false, false); });
  reset();
  launcher.setAttribute('role', 'button');
  root.dataset.initialized = 'true';
}

if (typeof document !== 'undefined') initializeChat();
