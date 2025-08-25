// main.js (header + nav enhanced)
// Ждать готовности layout (header/footer)
function afterLayout(fn){
  if (document.querySelector('.site-header')) fn();
  else document.addEventListener('layout:ready', fn, { once: true });
}



afterLayout(async () => {
  const lang = getParam('lang') === 'th' ? 'th' : 'en';
  const select = document.getElementById('language-select');
  if (select) select.value = lang;
  if (select) select.onchange = () => {
    const val = select.value; const url = new URL(window.location);
    url.searchParams.set('lang', val); window.location = url;
  };

// Hamburger / drawer
const hamburger = document.getElementById('hamburger');
const drawer    = document.getElementById('mobile-drawer');
const backdrop  = document.getElementById('drawer-backdrop');

function toggleMenu(force){
  const willOpen = force !== undefined ? force : !document.body.classList.contains('menu-open');
  document.body.classList.toggle('menu-open', willOpen);
  if (hamburger) hamburger.setAttribute('aria-expanded', String(willOpen));
  if (drawer)    drawer.setAttribute('aria-hidden', String(!willOpen));
  if (backdrop)  backdrop.setAttribute('aria-hidden', String(!willOpen));
}

hamburger?.addEventListener('click', () => toggleMenu());
backdrop?.addEventListener('click',  () => toggleMenu(false));
window.addEventListener('resize', () => { if (window.innerWidth >= 900) toggleMenu(false); });

  // Load data
  const data = await fetch(`data/data-${lang}.json`).then(res => res.json());
  const postParam = getParam('post');
  let currentCategory = 'all';
  const mainStory = postParam ? data.find(s => s.id == postParam) : data[data.length - 1];

// Build categories for desktop & mobile as LINKS
const categories = [...new Set(data.map(i => i.category))];
const desktopMenu = document.getElementById('category-menu');
const mobileMenu  = document.getElementById('mobile-category-menu');
const allLabel = lang === 'th' ? 'ทั้งหมด' : 'All';
const catMarkup = (list) =>
  [`<a href="#" data-cat="all">${allLabel}</a>`, ...list.map(c => `<a href="#" data-cat="${c}">${c}</a>`)].join('');

if (desktopMenu) desktopMenu.innerHTML = catMarkup(categories);
if (mobileMenu)  mobileMenu.innerHTML  = catMarkup(categories);

// Click handling for both menus (links or buttons — не важно)
function bindCatClicks(root){
  root.addEventListener('click', (e)=>{
    const el = e.target.closest('[data-cat]');
    if(!el) return; e.preventDefault();
    currentCategory = el.dataset.cat;
    resetAndRender();
    // Закрыть дровер после выбора в мобильном меню
    if (root === mobileMenu) toggleMenu(false);
  });
}
if (desktopMenu) bindCatClicks(desktopMenu);
if (mobileMenu)  bindCatClicks(mobileMenu);

  // DOM targets
  const mainStoryEl = document.getElementById('main-story');
  const storyListEl = document.getElementById('story-list');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const hasListUI = !!(mainStoryEl && storyListEl); // индексная страница
  if (loadMoreBtn) loadMoreBtn.textContent = loadMoreBtn?.dataset[lang] || 'Load more';

  // Paging
  let offset = 0; const limit = 20; const chunk = 6; let filtered = [];

  function resetAndRender(){
    offset = 0;
    filtered = data.filter(s => s.id !== mainStory.id);
    if (currentCategory !== 'all') filtered = filtered.filter(s => s.category === currentCategory);
    filtered = shuffle(filtered);
    storyListEl.innerHTML = '';
    renderNext();
  }

  function renderMain(){
    if (!mainStoryEl || !mainStory) return;
    mainStoryEl.innerHTML = `
      <div class="card">
        <img src="${mainStory.image}" alt="">
        <h2>${mainStory.title}</h2>
        <p>${mainStory.content}</p>
      </div>`;
  }

function renderNext(){
  // если мы не на index (нет списка) — выходим
  if (!storyListEl) return;

  const slice = filtered.slice(offset, offset + chunk);
  slice.forEach(s => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<img src="${s.image}" alt=""><h3>${s.title}</h3>`;
    card.onclick = () => {
      const url = new URL(window.location);
      url.searchParams.set('post', s.id);
      url.searchParams.set('lang', lang);
      window.location = url;
    };
    storyListEl.appendChild(card);
  });

  // увеличиваем offset ровно на фактически добавленное
  offset += slice.length;

  // прячем кнопку, если всё догрузили или достигли лимита
  if (loadMoreBtn) {
    const done = (offset >= filtered.length) || (offset >= limit);
    loadMoreBtn.style.display = done ? 'none' : 'block';
  }
}

  function loadMoreDelay(delay=3000){
    loadMoreBtn.classList.add('loading'); loadMoreBtn.disabled = true;
    setTimeout(()=>{ renderNext(); loadMoreBtn.classList.remove('loading'); loadMoreBtn.disabled = false; }, delay);
  }

  window.addEventListener('scroll', function onScroll(){
    if (offset >= limit) return;
    if (window.scrollY + window.innerHeight >= document.body.scrollHeight - 100){
      window.removeEventListener('scroll', onScroll);
      setTimeout(()=>{ renderNext(); window.addEventListener('scroll', onScroll); }, 5000);
    }
  });

  if (loadMoreBtn) loadMoreBtn.onclick = ()=> loadMoreDelay(3000);

  // Рендер
  renderMain();
  resetAndRender();

  // --- ФУТЕР: домен + год (сразу, без DOMContentLoaded) ---
  {
    const domainEl = document.getElementById("footer-domain");
    const yearEl   = document.getElementById("footer-year");
    if (domainEl) domainEl.textContent = window.location.hostname.replace(/^www\./,'');
    if (yearEl)   yearEl.textContent   = new Date().getFullYear();
  }

  // --- ЛОГО: всегда уводим в корень домена ---
  {
    const logo = document.querySelector('.logo-link');
    if (logo) {
      logo.addEventListener('click', (e)=>{
        e.preventDefault();
        window.location.href = window.location.origin + '/';
      });
    }
  }
}); // конец afterLayout
