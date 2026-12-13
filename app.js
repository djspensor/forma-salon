const page = document.body.dataset.page;
const main = document.querySelector('#main');
const root = document.documentElement;
const darkQuery = matchMedia('(prefers-reduced-motion: reduce)');
const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const monthLabel = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayLabel = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const services = [
  { id: 'cut', name: 'Женская стрижка', price: 3500, detail: 'Консультация, мытьё и укладка', time: 'от 60 мин' },
  { id: 'color', name: 'Окрашивание в один тон', price: 6500, detail: 'Подбор оттенка, окрашивание и укладка', time: 'от 120 мин' },
  { id: 'light', name: 'Сложное окрашивание', price: 10500, detail: 'Мягкая растяжка цвета и тонирование', time: 'от 180 мин' },
  { id: 'style', name: 'Укладка', price: 2800, detail: 'Объём, гладкость или локоны', time: 'от 45 мин' },
  { id: 'care', name: 'Уход за волосами', price: 3200, detail: 'Подбор ухода по состоянию и типу волос', time: 'от 45 мин' }
];

const heroPhoto = {
  file: 'studio-hero.webp',
  grade: 'warm',
  alt: 'Длинные светло-русые волосы с мягкими волнами, вид со спины'
};

const visitPhoto = {
  file: 'studio-visit.webp',
  grade: 'neutral',
  alt: 'Волнистая укладка на волосах до плеч в кресле студии'
};

const works = [
  {
    file: 'journal-layered-waves.webp', grade: 'cool',
    title: 'Мягкие слои', category: 'Стрижка',
    alt: 'Стрижка слоями на тёмных волосах со светлыми прядями',
    detail: 'Слои подчёркивают объём по длине. Светлые пряди выделяют изгибы укладки.'
  },
  {
    file: 'journal-short-volume.webp', grade: 'neutral',
    title: 'Короткая стрижка с объёмом', category: 'Стрижка',
    alt: 'Короткая светлая стрижка с приподнятыми прядями на макушке',
    detail: 'Приподнятые пряди на макушке и открытая линия шеи.'
  },
  {
    file: 'journal-berry-waves.webp', grade: 'berry',
    title: 'Ягодные акценты', category: 'Окрашивание',
    alt: 'Малиновые пряди в волнистой укладке на тёмной базе',
    detail: 'Малиновые пряди заметнее на изгибах волны и ближе к концам.'
  },
  {
    file: 'studio-copper-waves.webp', grade: 'copper',
    title: 'Медные волны', category: 'Укладка',
    alt: 'Длинные медные волосы в волнистой укладке со спины',
    detail: 'Длинные волны подчёркивают медный оттенок и фактуру прядей.'
  },
  {
    file: 'journal-ash-blend.webp', grade: 'cool',
    title: 'Холодные светлые пряди', category: 'Окрашивание',
    alt: 'Гладкие волосы со светлыми прядями на более тёмной базе',
    detail: 'Тонкие светлые пряди на более тёмной базе хорошо видны на гладкой длине.'
  },
  {
    file: 'journal-golden-waves.webp', grade: 'warm',
    title: 'Золотистые локоны', category: 'Укладка',
    alt: 'Золотистые светлые волосы с объёмными локонами на концах',
    detail: 'Мягкий объём на концах подчёркивает золотистый оттенок.'
  },
  {
    file: 'journal-blonde-cut.webp', grade: 'warm',
    title: 'Ровная линия до плеч', category: 'Стрижка',
    alt: 'Гладкие светлые волосы с ровным срезом до плеч',
    detail: 'Гладкая укладка показывает ровный срез и светлый тон по всей длине.'
  },
  {
    file: 'journal-rounded-bob.webp', grade: 'warm',
    title: 'Округлый боб', category: 'Стрижка',
    alt: 'Короткий светлый боб с округлым силуэтом со спины',
    detail: 'Округлая линия и объём на затылке задают силуэт стрижки.'
  }
];

const posts = [
  { id: 'consultation', photo: visitPhoto, category: 'О студии', title: 'Что происходит на первой консультации', summary: 'Обсуждаем ваш привычный уход, время на укладку и то, как будет отрастать стрижка.', body: ['Можно прийти с фотографиями или просто рассказать, что хочется изменить. Нам важно узнать, как вы обычно носите волосы и сколько времени тратите на укладку.', 'На консультации обсуждаем длину, форму и уход. Перед окрашиванием уточняем историю цвета и оцениваем, получится ли достичь нужного оттенка за один визит.'] },
  { id: 'color-care', photo: works[4], category: 'Уход', title: 'Как сохранить оттенок после окрашивания', summary: 'Что делать дома, чтобы цвет дольше оставался таким, как вы задумали.', body: ['Дайте волосам остыть после укладки и снижайте температуру фена, когда это возможно. При использовании горячих инструментов наносите термозащиту.', 'Уточните у мастера, как часто стоит обновлять оттенок. График зависит от техники, исходного цвета и того, насколько заметны отрастающие корни.'] },
  { id: 'layers', photo: works[0], category: 'Стрижки', title: 'Кому подойдёт стрижка слоями', summary: 'Как длина слоёв меняет силуэт и влияет на повседневную укладку.', body: ['Длинные слои помогают сохранить длину и сделать движение волос заметнее. Более короткие пряди у лица могут подчеркнуть скулы и добавить объёма.', 'Расскажите мастеру, как вы сушите волосы и часто ли собираете их. Эти привычки помогают выбрать длину передних прядей и форму среза.'] }
];

const studioPosts = [
  {
    id: 'hair-in-motion',
    category: 'Видеодневник',
    title: 'Волосы в движении',
    summary: 'Пять планов из студии: свободные волны, объём короткой стрижки и ровный срез на светлых волосах.',
    body: [
      'В движении хорошо видно, как ведут себя концы. На длинных волосах мягкая волна собирается в пряди, а у стрижки средней длины движение заметнее на концах.',
      'В ролике камера приближается к волосам и снова показывает силуэт целиком. На короткой стрижке видно направление прядей, на гладкой укладке — линию среза.'
    ],
    video: true,
    photos: [
      { file: 'journal-soft-wave.webp', alt: 'Мягкие волны на тёмных волосах средней длины со спины', caption: 'Мягкая волна на средней длине', grade: 'neutral' },
      { file: 'journal-layered-waves.webp', alt: 'Слои и светлые пряди в волнистой укладке крупным планом', caption: 'Светлые пряди подчёркивают слои', grade: 'cool' },
      { file: 'journal-long-waves.webp', alt: 'Длинные русые волосы с мягкими локонами со спины', caption: 'Свободные волны на длинных волосах', grade: 'warm' },
      { file: 'journal-golden-waves.webp', alt: 'Золотистый блонд с объёмной укладкой на концах', caption: 'Объём и золотистый оттенок на концах', grade: 'warm' }
    ]
  },
  {
    id: 'light-length',
    category: 'Окрашивание',
    title: 'Светлые оттенки на гладких волосах',
    summary: 'Три работы на прямых волосах, где хорошо видны переходы оттенков и линия среза.',
    body: [
      'Гладкая укладка оставляет цвет на виду. На первом снимке тонкие холодные пряди выделяются на более тёмной базе. На втором светлый оттенок выглядит ровнее, а акцент смещается к линии среза.',
      'На длинных волосах с жемчужным оттенком особенно заметно, как свет ложится ближе к концам. Эти ракурсы удобно сравнить перед визитом, если вы выбираете, насколько выраженным сделать переход цвета.'
    ],
    photos: [
      { file: 'journal-ash-blend.webp', alt: 'Гладкие волосы со светлыми холодными прядями и тёмной глубиной', caption: 'Тонкие светлые пряди на более тёмной базе', grade: 'cool' },
      { file: 'journal-blonde-cut.webp', alt: 'Прямые светлые волосы с ровной линией до плеч', caption: 'Светлый тон и ровная линия до плеч', grade: 'warm' },
      { file: 'journal-pearl-length.webp', alt: 'Длинные прямые волосы жемчужного оттенка со спины', caption: 'Жемчужный оттенок на длинных волосах', grade: 'warm' }
    ]
  },
  {
    id: 'short-silhouettes',
    category: 'Стрижки',
    title: 'Три силуэта короткой стрижки',
    summary: 'Объём на макушке, короткий затылок и округлый боб. Смотрим, как разные формы выглядят со спины.',
    body: [
      'Со спины легче увидеть, где сосредоточен объём. На первом фото пряди приподняты на макушке. На втором короткий затылок подчёркивает силуэт и оставляет шею открытой.',
      'У короткого боба на третьем фото объём распределён по более округлой линии. Такие снимки хорошо дополняют снимок анфас, если важно показать мастеру желаемую форму со всех сторон.'
    ],
    photos: [
      { file: 'journal-short-volume.webp', alt: 'Короткая светлая стрижка с объёмной макушкой со спины', caption: 'Объём на макушке', grade: 'neutral' },
      { file: 'journal-pixie-nape.webp', alt: 'Короткая светлая стрижка с открытым затылком', caption: 'Короткий затылок и открытая шея', grade: 'cool' },
      { file: 'journal-rounded-bob.webp', alt: 'Короткий светлый боб с округлой линией со спины', caption: 'Округлый силуэт короткого боба', grade: 'warm' }
    ]
  },
  {
    id: 'berry-accents',
    category: 'Окрашивание',
    title: 'Ягодные акценты на тёмной базе',
    summary: 'Одна работа с двух ракурсов, чтобы рассмотреть цвет по длине и на концах.',
    body: [
      'У корней сохраняется тёмная база, а по длине появляются малиновые пряди. Самые насыщенные участки видны на изгибах локонов и ближе к концам.',
      'На снимке сбоку заметно, где начинаются яркие пряди. Со спины лучше видно, как цвет распределён по всей укладке.'
    ],
    photos: [
      { file: 'journal-berry-waves.webp', alt: 'Тёмные волнистые волосы с малиновыми прядями на концах', caption: 'Ягодный цвет по длине и на концах', grade: 'berry' },
      { file: 'journal-berry-contrast.webp', alt: 'Волнистая укладка с малиновыми прядями в ракурсе сбоку', caption: 'Граница тёмной и яркой частей сбоку', grade: 'berry' }
    ]
  }
];

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function safe(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function studioImage(photo, { priority = false, alt = photo.alt } = {}) {
  return `<img class="studio-grade-${photo.grade}" src="assets/${photo.file}" alt="${safe(alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function studioFrame(photo, options) {
  return `<div class="studio-photo-frame">
    ${studioImage(photo, options)}
    <span class="studio-watermark" aria-hidden="true">HAIR FORMA</span>
  </div>`;
}

function servicePrice(service) {
  return read('forma-prices', {})[service.id] ?? service.price;
}

function button(label, href, variant = '') {
  return `<a class="button ${variant}" href="${href}">${label}</a>`;
}

function themeButton() {
  return '<button type="button" class="theme" id="theme" aria-label="Включить тёмную тему" title="Сменить тему"><span aria-hidden="true"></span></button>';
}

function renderLayout() {
  const links = [
    ['home', 'index.html', 'Главная'], ['works', 'works.html', 'Наши работы'],
    ['journal', 'journal.html', 'Журнал'], ['visit', 'visit.html', 'Адрес и запись']
  ];
  document.querySelector('#header').innerHTML = page === 'admin'
    ? `<header class="masthead"><div class="bar wrap"><a class="brand" href="index.html">HAIR FORMA<span aria-hidden="true">.</span></a><div class="admin-header">Управление студией</div><div class="header-actions">${themeButton()}${button('На сайт', 'index.html', 'outline')}</div></div></header>`
    : `<header class="masthead"><div class="bar wrap"><a class="brand" href="index.html" aria-label="HAIR FORMA — главная">HAIR FORMA<span aria-hidden="true">.</span></a><nav aria-label="Основное меню">${links.map(([id, to, label]) => `<a href="${to}" ${id === page ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav><div class="header-actions">${themeButton()}${button('Записаться', 'visit.html#booking')}</div></div></header>`;
  if (page !== 'admin') {
    document.querySelector('#footer').innerHTML = `<footer class="footer"><div class="wrap footer-inner">
      <div><a class="brand" href="index.html">HAIR FORMA<span aria-hidden="true">.</span></a><p>Студия волос · демонстрационный сайт</p></div>
      <div class="footer-links"><a href="visit.html">Адрес и запись</a><a href="${safe(SalonBooking.staffUrl())}">${SalonBooking.endpoint() ? 'Кабинет мастера' : 'Демо-админка'}</a></div>
    </div></footer>`;
  }

  const theme = document.querySelector('#theme');
  const update = () => {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    theme.setAttribute('aria-pressed', String(dark));
  };
  theme.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    function applyTheme() {
      root.dataset.theme = next;
      try { localStorage.setItem('forma-theme', next); } catch {}
      update();
    }
    if (!document.startViewTransition || darkQuery.matches) {
      applyTheme();
      return;
    }
    const box = theme.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(applyTheme);
    transition.ready.then(() => root.animate({
      clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
    }, { duration: 530, easing: 'cubic-bezier(.22,.72,.25,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  });
  update();
}

function renderHome() {
  main.innerHTML = `<section class="hero wrap">
    <div class="hero-copy">
      <p class="eyebrow"><span></span> Студия волос</p>
      <h1>Ваши<br>волосы<br>в&nbsp;<em>форме</em></h1>
      <p class="intro">Женские стрижки, окрашивание и укладки, которые легко носить каждый день.</p>
      <div class="actions">${button('Записаться', 'visit.html#booking')}${button('Наши работы', 'works.html', 'outline')}</div>
    </div>
    <figure class="hero-picture">${studioFrame(heroPhoto, { priority: true })}</figure>
  </section>
  <section class="service-band">
    <div class="wrap section service-grid"><div><p class="eyebrow">Услуги и цены</p><h2>Стрижка,<br>цвет и уход</h2><p class="intro">Точную стоимость мастер уточнит на консультации с учётом длины и выбранной техники.</p></div>
    <div class="price-list">${services.map(service => `<a href="visit.html?service=${service.id}#booking"><span><strong>${service.name}</strong><small>${service.detail}</small></span><span class="price" data-service="${service.id}">${SalonBooking.endpoint() ? 'Загружаем…' : 'от ' + currency.format(servicePrice(service))}</span></a>`).join('')}</div></div>
  </section>
  <section class="section wrap"><div class="section-top"><h2>Из портфолио</h2>${button('Все работы', 'works.html', 'outline')}</div><div class="portfolio-preview">
    ${works.slice(0, 3).map((work, index) => `<a href="works.html?slide=${index}"><figure>${studioFrame(work)}<figcaption><strong>${work.title}</strong><span>${work.category}</span></figcaption></figure></a>`).join('')}
  </div></section>`;
}

function renderWorks() {
  const requested = Number(new URLSearchParams(location.search).get('slide'));
  let current = Number.isInteger(requested) && requested >= 0 && requested < works.length ? requested : 0;
  main.innerHTML = `<section class="wrap page-section">
    <div class="page-heading"><p class="eyebrow">Портфолио</p><h1>Наши <em>работы.</em></h1><p class="intro">Идеи для следующей стрижки, окрашивания или укладки.</p></div>
    <div class="gallery" role="region" aria-label="Слайдшоу причёсок" tabindex="0">
      <div class="slide-image" id="slide-image"></div>
      <div class="gallery-navigation" role="group" aria-label="Управление слайдшоу">
        <div class="gallery-controls">
          <button class="round" type="button" id="previous" aria-label="Предыдущее фото">‹</button>
          <span id="counter"></span>
          <button class="round" type="button" id="next" aria-label="Следующее фото">›</button>
        </div>
        <div class="thumbnails">${works.map((work, index) => `<button type="button" data-slide="${index}" aria-label="${work.title}">${studioImage(work, { alt: '' })}</button>`).join('')}</div>
      </div>
      <div class="slide-panel"><div id="slide-text" aria-live="polite"></div></div>
    </div>
  </section>`;
  const thumbnails = [...main.querySelectorAll('[data-slide]')];
  function show(index) {
    current = (index + works.length) % works.length;
    const work = works[current];
    document.querySelector('#slide-image').innerHTML = studioFrame(work, { priority: true });
    document.querySelector('#slide-text').innerHTML = `<p class="eyebrow">${work.category}</p><h2>${work.title}</h2><p>${work.detail}</p>`;
    document.querySelector('#counter').textContent = `${current + 1} / ${works.length}`;
    thumbnails.forEach((thumb, position) => thumb.setAttribute('aria-pressed', String(position === current)));
  }
  thumbnails.forEach((thumb, index) => thumb.addEventListener('click', () => show(index)));
  document.querySelector('#previous').addEventListener('click', () => show(current - 1));
  document.querySelector('#next').addEventListener('click', () => show(current + 1));
  const gallery = main.querySelector('.gallery');
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  let startX = null;
  gallery.querySelector('.slide-image').addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') startX = event.clientX;
  });
  gallery.querySelector('.slide-image').addEventListener('pointerup', event => {
    if (startX !== null && Math.abs(event.clientX - startX) > 40) show(current + (event.clientX < startX ? 1 : -1));
    startX = null;
  });
  gallery.querySelector('.slide-image').addEventListener('pointercancel', () => { startX = null; });
  show(current);
}

function journalPhoto(photo, { caption = false, priority = false } = {}) {
  return `<figure class="journal-photo">
    ${studioFrame(photo, { priority })}
    ${caption ? `<figcaption>${safe(photo.caption)}</figcaption>` : ''}
  </figure>`;
}

function journalVideo() {
  return `<figure class="journal-film">
    <video controls playsinline preload="none" width="540" height="960" poster="assets/journal-motion-poster.webp" aria-label="Волосы в движении. Видео студии без речи">
      <source src="assets/journal-motion.mp4" type="video/mp4">
      <a href="assets/journal-motion.mp4">Скачать видео</a>
    </video>
    <figcaption>Около 23 секунд · инструментальная музыка</figcaption>
  </figure>`;
}

function renderJournal() {
  const postId = new URLSearchParams(location.search).get('post');
  const studioPost = studioPosts.find(item => item.id === postId);
  if (studioPost) {
    document.title = `${studioPost.title} — HAIR FORMA`;
    main.innerHTML = `<article class="wrap page-section journal-entry">
      <a class="text-link" href="journal.html">К журналу</a>
      <header class="page-heading"><p class="eyebrow">${studioPost.category}</p><h1>${studioPost.title}</h1><p class="intro">${studioPost.summary}</p></header>
      <div class="journal-entry-intro${studioPost.video ? ' with-film' : ''}">
        <div class="journal-entry-copy">${studioPost.body.map(text => `<p>${text}</p>`).join('')}</div>
        ${studioPost.video ? journalVideo() : ''}
      </div>
      <div class="journal-gallery${studioPost.photos.length === 3 ? ' three-up' : ''}">
        ${studioPost.photos.map((photo, index) => journalPhoto(photo, { caption: true, priority: index === 0 && !studioPost.video })).join('')}
      </div>
    </article>`;
    return;
  }

  const post = posts.find(item => item.id === postId);
  if (post) {
    document.title = `${post.title} — HAIR FORMA`;
    main.innerHTML = `<article class="wrap page-section article">
      <a class="text-link" href="journal.html">К журналу</a><header class="page-heading"><p class="eyebrow">${post.category}</p><h1>${post.title}</h1><p class="intro">${post.summary}</p></header>
      <figure>${studioFrame(post.photo, { priority: true })}</figure><div class="article-copy">${post.body.map(text => `<p>${text}</p>`).join('')}</div>
    </article>`;
    return;
  }

  const [featured, ...photoPosts] = studioPosts;
  main.innerHTML = `<div class="wrap page-section journal-page">
    <header class="page-heading"><p class="eyebrow">Блог студии</p><h1>Журнал <em>о волосах.</em></h1><p class="intro">Работы HAIR FORMA в деталях: форма стрижки, оттенки и укладки в движении.</p></header>
    <section class="journal-feature" aria-labelledby="journal-feature-title">
      <div class="journal-feature-copy">
        <p class="eyebrow">${featured.category}</p>
        <h2 id="journal-feature-title">${featured.title}</h2>
        <p>${featured.summary}</p>
        ${button('Читать и смотреть фото', `journal.html?post=${featured.id}`, 'outline')}
      </div>
      ${journalVideo()}
    </section>
    <section class="journal-stories" aria-labelledby="journal-stories-title">
      <h2 id="journal-stories-title">Из кресла мастера</h2>
      <div class="post-grid">${photoPosts.map(item => `<article>
        <a class="journal-cover" href="journal.html?post=${item.id}" aria-label="${item.title}">${journalPhoto(item.photos[0])}</a>
        <p class="eyebrow">${item.category}</p>
        <h3><a href="journal.html?post=${item.id}">${item.title}</a></h3>
        <p>${item.summary}</p>
      </article>`).join('')}</div>
    </section>
    <section class="journal-guides" aria-labelledby="journal-guides-title">
      <h2 id="journal-guides-title">Советы студии</h2>
      <ul>${posts.map(item => `<li><a class="text-link" href="journal.html?post=${item.id}">${item.title}</a></li>`).join('')}</ul>
    </section>
  </div>`;
}

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function seedVisits() {
  const now = new Date();
  return Array.from({ length: 3 }, (_, offset) => {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return [
      ['Анна К.', 'cut', 3500, 3900, '03'],
      ['Мария Л.', 'color', 6500, 7200, '05'],
      ['Вера П.', 'style', 2800, 2800, '07'],
      ['София М.', 'light', 10500, offset ? 11000 : null, '08']
    ].map(([name, service, plan, actual, day], index) => ({
      id: `demo-${offset}-${index}`, name, phone: `+7 (000) 000-00-0${index + 1}`,
      date: `${month}-${offset ? day : String(Math.min(Number(day), now.getDate())).padStart(2, '0')}`, service, plan, actual, source: 'Пример'
    }));
  }).flat();
}

function getVisits() {
  return read('forma-visits', seedVisits());
}

function serviceOptions(selected) {
  return services.map(service => `<option value="${service.id}" ${service.id === selected ? 'selected' : ''}>${service.name} · ${currency.format(servicePrice(service))}</option>`).join('');
}

function contactDetails() {
  const { address, hours, phone, email, telegram } = window.SALON_CONFIG?.contacts ?? {};
  const phoneNumber = phone?.replace(/[^+\d]/g, '');
  const telegramHandle = telegram?.replace(/^@/, '');
  return `<div class="visit-info" id="contacts"><h2>Контакты</h2>
    ${address ? `<p>${safe(address)}</p>` : ''}
    ${hours ? `<p>${safe(hours)}</p>` : ''}
    ${phoneNumber ? `<p><a class="text-link" href="tel:${safe(phoneNumber)}">${safe(phone)}</a></p>` : ''}
    ${email ? `<p><a class="text-link" href="mailto:${safe(email)}">${safe(email)}</a></p>` : ''}
    ${telegramHandle && /^[a-zA-Z0-9_]+$/.test(telegramHandle) ? `<p><a class="text-link" href="https://t.me/${telegramHandle}">Telegram</a></p>` : ''}
    ${!address && !hours && !phone && !email && !telegram ? '<p>Адрес и контакты студии появятся здесь.</p>' : ''}
  </div>`;
}

function renderVisit() {
  const connected = SalonBooking.endpoint();
  const configuredUrl = window.SALON_CONFIG?.bookingUrl;
  const bookingUrl = URL.canParse(configuredUrl) && new URL(configuredUrl).protocol === 'https:' ? configuredUrl : '';
  const service = new URLSearchParams(location.search).get('service');
  main.innerHTML = `<section class="wrap page-section">
    <div class="page-heading"><p class="eyebrow">Визит в студию</p><h1>Адрес <em>и запись.</em></h1></div>
    <div class="visit-grid"><div class="visit-location">${studioFrame(visitPhoto, { priority: true })}${contactDetails()}</div>
    <div class="form-panel" id="booking"><h2>Записаться</h2>
      ${connected ? '<div id="calendar-booking"></div>' : bookingUrl ? `<p>Выберите услугу, мастера и время в виджете YCLIENTS.</p>${button('Открыть YCLIENTS', safe(bookingUrl))}` : `
      <p>Тестовая запись попадёт в демо-админку в этом браузере. Используйте вымышленные имя и телефон.</p>
      <form id="booking-form"><label>Услуга<select name="service">${serviceOptions(service)}</select></label>
      <label>Дата визита<input type="date" name="date" value="${today()}" min="${today()}" required></label>
      <label>Имя<input name="name" required maxlength="60" placeholder="Анна"></label>
      <label>Тестовый телефон<input name="phone" type="tel" required minlength="5" maxlength="30" placeholder="+7 (000) 000-00-00"></label>
      <button class="button" type="submit">Создать тестовую запись</button><p class="notice" role="status" id="booking-status"></p></form>`}
    </div></div>
  </section>`;
  if (connected) SalonBooking.renderPublic(main.querySelector('#calendar-booking'), service);
  document.querySelector('#booking-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = values.get('name').trim();
    const phone = values.get('phone').trim();
    const status = document.querySelector('#booking-status');
    if (!name || !phone) {
      status.textContent = 'Введите тестовые имя и телефон.';
      return;
    }
    const selected = services.find(item => item.id === values.get('service'));
    const visits = getVisits();
    visits.push({ id: crypto.randomUUID(), name, phone, date: values.get('date'), service: selected.id, plan: servicePrice(selected), actual: null, source: 'Демо-запись' });
    try {
      write('forma-visits', visits);
      form.reset();
      status.textContent = 'Тестовая запись сохранена. Она появилась в журнале визитов.';
    } catch {
      status.textContent = 'Браузер не смог сохранить запись.';
    }
  });
  if (location.hash === '#booking') requestAnimationFrame(() => document.querySelector('#booking').scrollIntoView());
}

function renderAdmin() {
  const connected = SalonBooking.endpoint();
  if (connected) {
    if (connected.origin === location.origin) SalonBooking.renderStaff(main);
    else {
      const target = new URL(SalonBooking.staffUrl());
      target.search = location.search;
      location.replace(target.href);
    }
    return;
  }
  const sections = { overview: 'Статистика', visits: 'Журнал визитов', prices: 'Прайс' };
  const requested = new URLSearchParams(location.search).get('section');
  const section = Object.hasOwn(sections, requested) ? requested : 'overview';
  const currentMonth = today().slice(0, 7);
  const visits = getVisits().sort((first, second) => second.date.localeCompare(first.date));
  const months = [...new Set([currentMonth, ...visits.map(visit => visit.date.slice(0, 7))])].sort().reverse();
  const requestedMonth = new URLSearchParams(location.search).get('month');
  const month = months.includes(requestedMonth) ? requestedMonth : currentMonth;
  const selected = visits.filter(visit => visit.date.startsWith(month));
  const filters = `<form id="month-form"><input type="hidden" name="section" value="${section}"><label>Месяц<select name="month">${months.map(value => `<option value="${value}" ${value === month ? 'selected' : ''}>${monthLabel.format(new Date(`${value}-01T00:00:00Z`))}</option>`).join('')}</select></label></form>`;
  main.innerHTML = `<section class="wrap admin-shell"><aside><p class="eyebrow">Демо-админка</p><nav aria-label="Разделы админки">${Object.entries(sections).map(([id, name]) => `<a href="admin.html?section=${id}&month=${month}" ${id === section ? 'aria-current="page"' : ''}>${name}</a>`).join('')}</nav></aside>
    <div class="admin-content"><div class="section-top"><h1>${sections[section]}</h1>${section === 'prices' ? '' : filters}</div>
    <p class="admin-note">Тестовые данные хранятся в этом браузере. Синхронизация с YCLIENTS не подключена.</p>
    <div id="admin-body"></div><p class="notice" role="status" id="admin-status"></p></div></section>`;
  document.querySelector('#month-form select')?.addEventListener('change', event => event.currentTarget.form.requestSubmit());
  const body = document.querySelector('#admin-body');
  const status = document.querySelector('#admin-status');

  if (section === 'prices') {
    body.innerHTML = `<form id="prices" class="admin-card admin-form">
      <p>Изменения появятся в публичном прайсе в этом браузере. Цены в уже созданных записях сохранятся.</p>
      ${services.map(service => `<label class="price-input"><span>${service.name}</span><span><input type="number" name="${service.id}" min="0" max="1000000" step="0.01" required value="${servicePrice(service)}"> ₽</span></label>`).join('')}
      <button class="button">Сохранить цены</button>
    </form>`;
    body.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      const prices = Object.fromEntries(services.map(service => [service.id, Number(values.get(service.id))]));
      try {
        write('forma-prices', prices);
        status.textContent = 'Прайс обновлён.';
      } catch {
        status.textContent = 'Браузер не смог сохранить прайс.';
      }
    });
    return;
  }

  if (section === 'visits') {
    body.innerHTML = `<div class="section-top"><h2>Записи за месяц</h2><button class="button" type="button" id="add-visit">Добавить визит</button></div>
      ${selected.length ? `<div class="table-wrap admin-card"><table><thead><tr><th>Дата</th><th>Клиент</th><th>Услуга</th><th>План</th><th>Факт</th><th><span class="sr-only">Действия</span></th></tr></thead><tbody>
      ${selected.map(visit => `<tr><td><time datetime="${safe(visit.date)}">${dayLabel.format(new Date(visit.date))}</time></td><td><strong>${safe(visit.name)}</strong><small>${safe(visit.phone)}</small></td><td>${services.find(service => service.id === visit.service)?.name ?? 'Услуга'}<small>${safe(visit.source)}</small></td><td>${currency.format(visit.plan)}</td><td>${visit.actual === null ? '—' : currency.format(visit.actual)}</td><td><button type="button" class="text-button" data-visit="${safe(visit.id)}">Изменить</button></td></tr>`).join('')}
      </tbody></table></div>` : '<p>В этом месяце нет записей.</p>'}
      <dialog id="visit-dialog"><section><div class="section-top"><h2 id="dialog-title">Визит</h2><button class="round" id="close-dialog" aria-label="Закрыть" type="button">×</button></div><form id="edit-visit" class="admin-form"></form></section></dialog>`;
    const dialog = body.querySelector('dialog');
    const form = dialog.querySelector('form');
    const title = dialog.querySelector('#dialog-title');
    dialog.setAttribute('aria-labelledby', title.id);
    let editing;
    function showEditor(visit) {
      editing = visit;
      const chosen = visit?.service ?? services[0].id;
      title.textContent = visit ? 'Изменить визит' : 'Добавить визит';
      form.innerHTML = `
        <label>Имя клиента<input name="name" required maxlength="60" value="${safe(visit?.name)}"></label>
        <label>Тестовый телефон<input name="phone" type="tel" minlength="5" maxlength="30" required value="${safe(visit?.phone)}"></label>
        <label>Дата визита<input type="date" name="date" required value="${visit?.date ?? today()}"></label>
        <label>Услуга<select name="service">${serviceOptions(chosen)}</select></label>
        <div class="amounts"><label>План, ₽<input name="plan" type="number" min="0" max="1000000" step="0.01" required value="${visit?.plan ?? servicePrice(services[0])}"></label>
        <label>Факт, ₽<input name="actual" type="number" min="0" max="1000000" step="0.01" value="${visit?.actual ?? ''}" placeholder="Ожидает оплаты"></label></div>
        <button class="button">Сохранить визит</button><p role="status" id="edit-status"></p>`;
      form.elements.service.addEventListener('change', () => {
        if (editing) return;
        form.elements.plan.value = servicePrice(services.find(service => service.id === form.elements.service.value));
      });
      dialog.showModal();
    }
    body.querySelector('#add-visit').addEventListener('click', () => showEditor());
    body.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
    body.querySelectorAll('[data-visit]').forEach(button => button.addEventListener('click', () => showEditor(visits.find(visit => visit.id === button.dataset.visit))));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(form);
      const name = values.get('name').trim();
      const phone = values.get('phone').trim();
      const editStatus = document.querySelector('#edit-status');
      if (!name || !phone) {
        editStatus.textContent = 'Введите тестовые имя и телефон.';
        return;
      }
      const record = {
        id: editing?.id ?? crypto.randomUUID(), source: editing?.source ?? 'Вручную',
        name, phone, date: values.get('date'), service: values.get('service'),
        plan: Number(values.get('plan')), actual: values.get('actual') === '' ? null : Number(values.get('actual'))
      };
      const updated = getVisits().filter(visit => visit.id !== record.id).concat(record);
      try {
        write('forma-visits', updated);
      } catch {
        editStatus.textContent = 'Браузер не смог сохранить визит.';
        return;
      }
      if (record.date.slice(0, 7) !== month) {
        location.href = `admin.html?section=visits&month=${record.date.slice(0, 7)}`;
        return;
      }
      dialog.close();
      renderAdmin();
      document.querySelector('#admin-status').textContent = 'Визит сохранён.';
    });
    return;
  }

  const planned = selected.reduce((sum, visit) => sum + visit.plan, 0);
  const actual = selected.reduce((sum, visit) => sum + (visit.actual ?? 0), 0);
  const received = selected.filter(visit => visit.actual !== null).length;
  const maximum = Math.max(planned, actual, 1);
  const difference = actual - planned;
  body.innerHTML = `<div class="metrics">
    <div class="admin-card metric"><span>Плановая выручка</span><strong>${currency.format(planned)}</strong><small>По всем записям за месяц</small></div>
    <div class="admin-card metric"><span>Фактическая выручка</span><strong>${currency.format(actual)}</strong><small>По внесённым суммам</small></div>
    <div class="admin-card metric"><span>Факт минус план</span><strong>${difference > 0 ? '+' : ''}${currency.format(difference)}</strong><small>По выбранному месяцу</small></div>
    <div class="admin-card metric"><span>Визиты</span><strong>${selected.length}</strong><small>С внесённой суммой: ${received}</small></div>
  </div><section class="admin-card revenue"><h2>Выручка за месяц</h2>
  ${[['План', planned, 'planned'], ['Факт', actual, 'actual']].map(([label, value, variant]) => `<div class="bar-label"><span>${label}</span><strong>${currency.format(value)}</strong></div><div class="bar-track" aria-hidden="true"><span class="${variant}" style="width:${value / maximum * 100}%"></span></div>`).join('')}
  <a class="text-link" href="admin.html?section=visits&month=${month}">Открыть журнал визитов</a></section>`;
}

renderLayout();
({ home: renderHome, works: renderWorks, journal: renderJournal, visit: renderVisit, admin: renderAdmin })[page]();
if (page === 'home' && SalonBooking.endpoint()) SalonBooking.updatePublicPrices();
