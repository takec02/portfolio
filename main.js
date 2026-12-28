// 名前の一覧・件数・絞り込みを、HTML の <article class="app"> から作る
const groups = [...document.querySelectorAll('.group')];
const apps = [...document.querySelectorAll('.app')];
const filters = [...document.querySelectorAll('.filters button')];
const canHover = matchMedia('(hover: hover) and (min-width: 801px)');
const buttonOf = new Map();

function select(app) {
  const group = app.closest('.group');
  if (app.classList.contains('on')) return;
  group.querySelectorAll('.app').forEach((a) => {
    a.classList.toggle('on', a === app);
    buttonOf.get(a).setAttribute('aria-pressed', a === app);
  });
  app.querySelector('.shots').scrollLeft = 0;
  group.style.backgroundColor = app.style.getPropertyValue('--bg');
  group.style.color = app.style.getPropertyValue('--fg');
}

apps.forEach((app) => {
  const shots = app.querySelector('.shots');
  const h3 = app.querySelector('h3');
  const name = h3.firstChild.textContent.trim();
  if (!shots.children.length) app.classList.add('bare');
  else {
    shots.tabIndex = 0;
    shots.setAttribute('role', 'region');
    shots.setAttribute('aria-label', `${name}の画面`);
  }
  if (app.dataset.status === 'soon') h3.insertAdjacentHTML('beforeend', '<em>準備中</em>');

  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-pressed', 'false');
  const img = app.querySelector('.icon').cloneNode();
  img.removeAttribute('class');
  img.alt = '';
  const span = document.createElement('span');
  // 長い名前は「AI」の手前で折る
  name.split(/(?=AI(?:サポート|メールソフト))/).forEach((t, i) => {
    if (i) span.append(document.createElement('wbr'));
    span.append(t);
  });
  b.append(img, span);
  b.addEventListener('click', () => select(app));
  // 通りすがりに触れただけでは切り替えない
  let timer;
  b.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && canHover.matches) timer = setTimeout(() => select(app), 70);
  });
  b.addEventListener('pointerleave', () => clearTimeout(timer));
  buttonOf.set(app, b);
});

groups.forEach((g) => {
  const side = document.createElement('div');
  side.className = 'side';
  const names = document.createElement('div');
  names.className = 'names';
  const own = [...g.querySelectorAll('.app')];
  names.append(...own.map((a) => buttonOf.get(a)));
  side.append(g.querySelector('h2'), names);
  g.prepend(side);
  g.classList.add('ready');
  select(own[0]);
});

// 近づいたら、ほかのアプリの1〜3枚目を先に読んでおく（切り替えたときに待たせない）
const ahead = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => {
    ahead.unobserve(e.target);
    e.target.querySelectorAll('.shots img:nth-child(-n+3)').forEach((i) => { new Image().src = i.src; });
  });
}, { rootMargin: '200px' });
groups.forEach((g) => ahead.observe(g));

filters.forEach((f) => {
  const kind = f.dataset.filter;
  const match = (a) => kind === 'all' || a.dataset.status === kind;
  f.querySelector('b').textContent = apps.filter(match).length;
  f.addEventListener('click', () => {
    filters.forEach((x) => x.setAttribute('aria-pressed', x === f));
    apps.forEach((a) => { buttonOf.get(a).hidden = !match(a); });
    groups.forEach((g) => {
      const shown = [...g.querySelectorAll('.app')].filter(match);
      g.hidden = !shown.length;
      document.querySelector(`.jump a[href="#${g.id}"]`).hidden = g.hidden;
      if (shown.length && !shown.some((a) => a.classList.contains('on'))) select(shown[0]);
    });
  });
});
