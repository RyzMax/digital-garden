const paths = {
  sprout:'<path d="M12 21v-9M12 15C5 15 3 10 3 5c6 0 9 3 9 10ZM12 12c0-6 4-9 9-9 0 6-3 9-9 9Z"/>',
  overview:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  notes:'<path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 12h7M8 16h7"/>',
  graph:'<circle cx="5" cy="12" r="2.5"/><circle cx="17" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m7 11 8-5M7 13l9 5M17 8l1 8"/>',
  star:'<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3-4.6-4.5 6.4-.9Z"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M9 13h6"/>',
  settings:'<path d="m9 3-.7 2.5-2.2 1.3-2.4-.7-2 3.5 1.8 1.8v2.6l-1.8 1.8 2 3.5 2.4-.7 2.2 1.3L9 22h4l.7-2.6 2.2-1.3 2.4.7 2-3.5-1.8-1.8v-2.6l1.8-1.8-2-3.5-2.4.7-2.2-1.3L13 3Z" transform="translate(1 -1) scale(.98)"/><circle cx="12" cy="12" r="3"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  moon:'<path d="M20 15.2A8.7 8.7 0 0 1 8.8 4a8.8 8.8 0 1 0 11.2 11.2Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  pen:'<path d="m4 20 4.5-1 11-11a2.2 2.2 0 0 0-3.2-3.2l-11 11L4 20ZM14.5 6.5l3 3"/>',
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  upRight:'<path d="M7 17 17 7M8 7h9v9"/>',
  seed:'<path d="M5 18c0-6 5-12 14-13 0 8-4 14-11 14-2 0-3-1-3-1Z"/><path d="m4 21 10-10"/>',
  tree:'<path d="m12 2-6 8h3l-5 7h7v5h2v-5h7l-5-7h3Z"/>',
  book:'<path d="M12 6c-3-2-6-3-10-2v14c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2Zm0 0v14"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  disk:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 15h18m-5 3h2"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  link:'<path d="m10 14 4-4m-6 6-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/>'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || '') + '</svg>';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = value => String(value || '').toLocaleLowerCase('ru').trim().replace(/\s+/g, ' ');
const statusInfo = {seed:['Семя','seed'],sprout:['Росток','sprout'],tree:['Дерево','tree']};
const $ = selector => document.querySelector(selector);
let data = {notes:[], links:[], collections:[]};
let route = {page:'home'}, draft = null, editorMode = 'write', timer, saveChain = Promise.resolve(), dirty = false;
let searchTerm = '', filters = {status:'', tag:'', date:'', sort:'updated'}, modal = '', selectedGraph = '', graphOrphans = false, graphQuery = '';
let listLimit = 60;
let theme = localStorage.getItem('garden-theme') || 'light';
document.documentElement.dataset.theme = theme;
async function api(path, method = 'GET', body) {
  const response = await fetch('/api/' + path, {method, headers:body ? {'Content-Type':'application/json'} : {}, body:body ? JSON.stringify(body) : undefined});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Ошибка загрузки');
  return result;
}
async function refresh() { data = await api('state'); }
let toastTimer;
function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('visible'), 3500);
}
function localDate(d = new Date()) {
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function dateLabel(date, full = false) {
  const d = new Date(date);
  if (full) return d.toLocaleDateString('ru-RU', {weekday:'long', day:'numeric', month:'long'}).replace(/^./, c => c.toUpperCase());
  if (localDate(d) === localDate()) return 'Сегодня';
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1);
  if (localDate(d) === localDate(yesterday)) return 'Вчера';
  return d.toLocaleDateString('ru-RU', {day:'numeric', month:'short'});
}
let indexedNotes, noteIndex = new Map();
const noteById = id => {
  if (indexedNotes !== data.notes) { indexedNotes = data.notes; noteIndex = new Map(data.notes.map(n => [n.id,n])); }
  return noteIndex.get(id);
};
const noteByTitle = title => data.notes.find(n => norm(n.title) === norm(title));
const allTags = () => [...new Set(data.notes.flatMap(n => n.tags))].sort((a,b) => a.localeCompare(b,'ru'));
function linkCounts() {
  const counts = new Map();
  for (const l of data.links) {
    counts.set(l.source_id,(counts.get(l.source_id) || 0)+1);
    counts.set(l.target_id,(counts.get(l.target_id) || 0)+1);
  }
  return counts;
}
const backlinks = id => data.links.filter(l => l.target_id === id).map(l => noteById(l.source_id)).filter(Boolean);
function button(action, label, ico, cls = 'secondary', extra = '') {
  return '<button class="' + cls + '" data-action="' + action + '" ' + extra + '>' + (ico ? icon(ico) : '') + esc(label) + '</button>';
}
function navItem(page, label, ico, count = '', id = '') {
  const active = route.page === page && (page !== 'collection' || route.id === id);
  return '<button class="nav-item ' + (active ? 'active' : '') + (page === 'collection' ? 'collection-nav' : '') + '" data-page="' + page + '" data-id="' + esc(id) + '" title="' + esc(label) + '">' +
    (ico ? icon(ico) : '<span class="dot ' + esc(data.collections.find(c => c.id === id)?.color || '') + '"></span>') +
    '<span class="nav-text">' + esc(label) + '</span>' + (count !== '' ? '<span class="count">' + count + '</span>' : '') + '</button>';
}
function sidebar() {
  return '<aside class="sidebar"><button class="brand" data-page="home"><span class="brand-mark">' + icon('sprout') +
    '</span><span class="brand-text"><span class="brand-name">Цифровой сад</span><span class="brand-caption" style="display:block">Личное пространство</span></span></button>' +
    '<div class="side-label">Пространство</div><div class="side-group">' +
    navItem('home','Обзор','overview') + navItem('notes','Все заметки','notes',data.notes.filter(n => !n.archived).length) +
    navItem('graph','Граф связей','graph') + navItem('favorites','Избранное','star') + navItem('archive','Архив','archive') + '</div>' +
    '<div class="side-divider"></div><div class="side-label">Грядки <button class="side-plus" data-action="collection-new" title="Создать грядку" aria-label="Создать грядку">' + icon('plus') + '</button></div>' +
    '<div class="side-group">' + data.collections.map(c => navItem('collection',c.title,'','',c.id)).join('') + '</div>' +
    '<div class="side-bottom">' + navItem('settings','Настройки','settings') +
    '<div class="local-box">' + icon('disk') + '<div><div class="local-title">Локальный сад</div><div class="local-caption"><span class="dot"></span> Данные на устройстве</div></div></div></div></aside>';
}
function pageName() {
  return ({home:'Обзор',notes:'Все заметки',graph:'Граф связей',favorites:'Избранное',archive:'Архив',settings:'Настройки',editor:draft?.id ? 'Заметка' : 'Новая заметка',collection:data.collections.find(c => c.id === route.id)?.title || 'Грядка'})[route.page] || 'Обзор';
}
function header() {
  return '<header class="topbar"><div class="crumb"><button class="icon-btn mobile-menu" data-action="menu" aria-label="Меню">' + icon('menu') + '</button>' +
    '<span>Рабочее пространство</span>' + icon('chevron') + '<strong>' + esc(pageName()) + '</strong></div>' +
    '<div class="top-actions"><button class="search-trigger" data-action="search" aria-label="Поиск по саду">' + icon('search') +
    '<span>Поиск по саду</span><kbd>Ctrl K</kbd></button><button class="icon-btn" data-action="theme" title="Сменить тему" aria-label="Сменить тему">' +
    icon(theme === 'light' ? 'moon' : 'sun') + '</button></div></header>';
}
function statusBadge(status) {
  const [label, ico] = statusInfo[status] || statusInfo.seed;
  return '<span class="status ' + esc(status) + '">' + icon(ico) + esc(label) + '</span>';
}
function card(note) {
  const excerpt = note.content.replace(/\[\[([^\]]+)\]\]/g,'$1').replace(/[#*_\x60>]/g,'').replace(/\s+/g,' ').trim();
  const term = searchTerm.trim().split(/\s+/)[0] || '';
  const match = term ? norm(excerpt).indexOf(norm(term)) : -1;
  const snippet = match > 100 ? '…' + excerpt.slice(match-55) : excerpt;
  return '<button class="note-card" data-page="editor" data-id="' + esc(note.id) + '">' +
    '<div class="card-top">' + statusBadge(note.status) + icon('upRight') + '</div><h3>' + highlight(note.title,term) + '</h3>' +
    '<p class="excerpt">' + highlight(snippet || 'Пустая заметка',term) + '</p><div class="card-bottom"><span class="tags">' +
    note.tags.slice(0,2).map(t => '<span class="tag">' + esc(t) + '</span>').join('') +
    '</span><span class="card-date">' + esc(dateLabel(note.updated_at)) + '</span></div></button>';
}
function grid(notes) {
  return notes.length ? '<div class="note-grid">' + notes.map(card).join('') + '</div>' : '<div class="empty">Здесь пока нет заметок</div>';
}
function collectionCard(c) {
  const count = data.notes.filter(n => n.collection_ids.includes(c.id) && !n.archived).length;
  const ico = ({ochre:'book',sage:'eye',rose:'folder',blue:'folder'})[c.color] || 'folder';
  return '<button class="garden-card" data-page="collection" data-id="' + esc(c.id) + '"><span class="garden-icon ' + esc(c.color) + '">' +
    icon(ico) + '</span><span><span class="garden-name">' + esc(c.title) + '</span><span class="garden-count" style="display:block">' +
    count + ' ' + plural(count) + '</span></span>' + icon('chevron') + '</button>';
}
function plural(n) { return n % 10 === 1 && n % 100 !== 11 ? 'заметка' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'заметки' : 'заметок'; }
function home() {
  const recent = data.notes.filter(n => !n.archived).slice(0,3);
  return '<section class="hero"><div class="hero-art" aria-hidden="true"></div><div class="hero-copy">' +
    '<div class="eyebrow">' + icon('calendar') + esc(dateLabel(new Date(),true)) + '</div><h1>Сад идей</h1>' +
    '<p>Место для мыслей, заметок и связей. Выращивайте идеи в своём ритме.</p><div class="hero-actions">' +
    button('daily','Заметка дня','calendar','primary') + button('new','Новая заметка','plus') + '</div></div></section>' +
    '<form class="capture" id="capture"><span class="capture-icon">' + icon('pen') +
    '</span><input name="title" aria-label="Быстрый ввод" placeholder="Запишите мысль или идею…" maxlength="180" autocomplete="off" required>' +
    '<button class="secondary" type="submit">Добавить ' + icon('arrow') + '</button></form>' +
    '<section class="section"><div class="section-head"><h2>Недавние заметки</h2>' +
    '<button class="plain-btn" data-page="notes">Все заметки ' + icon('arrow') + '</button></div>' + grid(recent) + '</section>' +
    '<section class="section"><div class="section-head"><h2>Ваши грядки</h2>' +
    button('collection-new','Создать','plus','plain-btn') + '</div>' +
    (data.collections.length ? '<div class="garden-grid">' + data.collections.map(collectionCard).join('') + '</div>' : '<div class="empty">Создайте первую тематическую подборку</div>') + '</section>';
}
function filteredNotes() {
  let list = data.notes.filter(n => route.page === 'archive' ? n.archived : !n.archived);
  if (route.page === 'favorites') list = list.filter(n => n.favorite);
  if (route.page === 'collection') list = list.filter(n => n.collection_ids.includes(route.id));
  const terms = norm(searchTerm).split(/\s+/).filter(Boolean);
  if (terms.length) list = list.filter(n => terms.every(t => norm(n.title + ' ' + n.content + ' ' + n.tags.join(' ')).includes(t)));
  if (filters.status) list = list.filter(n => n.status === filters.status);
  if (filters.tag) list = list.filter(n => n.tags.includes(filters.tag));
  if (filters.date) list = list.filter(n => localDate(new Date(n.updated_at)) >= filters.date);
  const counts = filters.sort === 'links' ? linkCounts() : null;
  return list.sort((a,b) => filters.sort === 'title' ? a.title.localeCompare(b.title,'ru') : counts ? (counts.get(b.id)||0)-(counts.get(a.id)||0) : b.updated_at.localeCompare(a.updated_at));
}
function options(values, selected) {
  return values.map(([value,label]) => '<option value="' + esc(value) + '" ' + (value === selected ? 'selected' : '') + '>' + esc(label) + '</option>').join('');
}
function listPage() {
  const c = data.collections.find(c => c.id === route.id);
  const title = pageName();
  return '<div class="page-head"><div><h1 class="page-title">' + esc(title) + '</h1><p class="page-subtitle">' +
    esc(route.page === 'collection' ? c?.description || 'Тематическая подборка' : 'Заметки вашего сада') + '</p></div><div class="row-actions">' +
    (route.page === 'collection' && c ? button('collection-edit','Изменить','pen') : '') + button('new','Новая заметка','plus','primary') + '</div></div>' +
    '<div class="toolbar"><input class="field" id="list-search" placeholder="Поиск по заголовку и тексту" value="' + esc(searchTerm) + '">' +
    '<select class="select" id="filter-status">' + options([['','Все статусы'],...Object.entries(statusInfo).map(([k,v]) => [k,v[0]])],filters.status) + '</select>' +
    '<select class="select" id="filter-tag">' + options([['','Все теги'],...allTags().map(t => [t,t])],filters.tag) + '</select>' +
    '<input class="field" type="date" id="filter-date" title="Обновлено начиная с" value="' + esc(filters.date) + '">' +
    '<select class="select" id="filter-sort">' + options([['updated','По дате'],['title','По алфавиту'],['links','По связям']],filters.sort) + '</select></div>' +
    '<div id="list-results">' + listResults() + '</div>';
}
function listResults() {
  const list = filteredNotes();
  return grid(list.slice(0,listLimit)) + (list.length > listLimit ? '<div style="margin-top:16px;text-align:center">' +
    button('more','Показать ещё · ' + (list.length-listLimit),null) + '</div>' : '');
}

function inlineMarkdown(text) {
  const pattern = /(\[\[([^\]\n]+)\]\]|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\x60([^\x60]+)\x60|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\))/g;
  let html = '', last = 0;
  for (const m of text.matchAll(pattern)) {
    html += esc(text.slice(last, m.index));
    if (m[2]) {
      const n = noteByTitle(m[2]);
      html += '<button class="wiki ' + (n ? '' : 'missing') + '" data-action="wiki" data-title="' + esc(m[2]) + '">' + esc(m[2]) + '</button>';
    } else if (m[3]) html += '<strong>' + esc(m[3]) + '</strong>';
    else if (m[4]) html += '<em>' + esc(m[4]) + '</em>';
    else if (m[5]) html += '<code>' + esc(m[5]) + '</code>';
    else html += '<a href="' + esc(m[7]) + '" target="_blank" rel="noopener noreferrer">' + esc(m[6]) + '</a>';
    last = m.index + m[0].length;
  }
  return html + esc(text.slice(last));
}
function markdownPreview(text) {
  let html = '', list = '', code = false, codeLines = [];
  for (const line of text.split('\n')) {
    if (/^\x60{3}/.test(line)) {
      if (code) { html += '<pre><code>' + esc(codeLines.join('\n')) + '</code></pre>'; codeLines = []; }
      code = !code; continue;
    }
    if (code) { codeLines.push(line); continue; }
    const li = line.match(/^\s*(?:([-*])|(\d+)\.)\s+(.+)/);
    if (li) {
      const type = li[2] ? 'ol' : 'ul';
      if (list && list !== type) { html += '</' + list + '>'; list = ''; }
      if (!list) { html += '<' + type + '>'; list = type; }
      html += '<li>' + inlineMarkdown(li[3]) + '</li>'; continue;
    }
    if (list) { html += '</' + list + '>'; list = ''; }
    const h = line.match(/^(#{1,3})\s+(.+)/);
    if (h) html += '<h' + h[1].length + '>' + inlineMarkdown(h[2]) + '</h' + h[1].length + '>';
    else if (/^\s*([-*_])\1{2,}\s*$/.test(line)) html += '<hr>';
    else if (/^>\s?/.test(line)) html += '<blockquote>' + inlineMarkdown(line.replace(/^>\s?/,'')) + '</blockquote>';
    else if (line.trim()) html += '<p>' + inlineMarkdown(line) + '</p>';
  }
  if (list) html += '</' + list + '>';
  if (code) html += '<pre><code>' + esc(codeLines.join('\n')) + '</code></pre>';
  return html || '<p class="muted">Предпросмотр появится здесь</p>';
}
function backlinkHTML(id) {
  const links = id ? backlinks(id) : [];
  return '<h3>' + icon('link') + ' Обратные ссылки <span class="muted">· ' + links.length + '</span></h3>' +
    (links.length ? links.map(n => '<button class="result" data-page="editor" data-id="' + esc(n.id) + '">' + icon('notes') + esc(n.title) + '</button>').join('') :
      '<p class="muted">Пока ни одна заметка не ссылается на эту.</p>');
}
function editor() {
  const n = draft;
  if (!n) return '<div class="empty">Заметка не найдена</div>';
  return '<div class="page-head"><div><h1 class="page-title">' + (n.id ? 'Редактор заметки' : 'Новая заметка') +
    '</h1><p class="page-subtitle" id="save-status">' + (n.id ? 'Сохранено · ' + dateLabel(n.updated_at) : 'Черновик') + '</p></div>' +
    '<div class="row-actions" id="note-actions">' + noteActions(n) + '</div></div>' +
    '<div class="editor"><input class="editor-title" id="note-title" placeholder="Название заметки" maxlength="180" value="' + esc(n.title) + '">' +
    '<div class="editor-meta"><label>Статус <select class="select" id="note-status">' +
    options(Object.entries(statusInfo).map(([k,v]) => [k,v[0]]),n.status) + '</select></label>' +
    '<span class="muted">' + (n.created_at ? 'Создано ' + dateLabel(n.created_at) : '') + '</span></div>' +
    '<div class="editor-meta" style="padding-top:0"><div class="tags" id="note-tags">' + tagHTML(n.tags) + '</div>' +
    '<input class="field" id="tag-input" placeholder="Добавить тег" list="tag-list"><datalist id="tag-list">' +
    allTags().map(t => '<option value="' + esc(t) + '"></option>').join('') + '</datalist>' +
    button('tag-add','Добавить',null,'secondary') + '</div>' +
    (data.collections.length ? '<details><summary class="muted" style="cursor:pointer">Грядки</summary><div class="editor-meta">' +
      data.collections.map(c => '<label><input type="checkbox" class="collection-check" value="' + esc(c.id) + '" ' +
        (n.collection_ids.includes(c.id) ? 'checked' : '') + '> ' + esc(c.title) + '</label>').join(' ') + '</div></details>' : '') +
    '<div class="tabs"><button class="tab ' + (editorMode === 'write' ? 'active' : '') + '" data-action="write">Markdown</button>' +
    '<button class="tab ' + (editorMode === 'preview' ? 'active' : '') + '" data-action="preview">Предпросмотр</button></div>' +
    '<div id="editor-pane">' + editorPane() + '</div>' +
    '<p class="muted" style="margin-top:8px">Для связи с другой заметкой используйте [[Название заметки]].</p></div>' +
    '<div class="backlinks" id="backlinks">' + backlinkHTML(n.id) + '</div>';
}
function noteActions(n) {
  return n.id ? button('favorite',n.favorite ? 'В избранном' : 'В избранное','star') +
    button('archive',n.archived ? 'Вернуть из архива' : 'В архив','archive') +
    button('delete','Удалить','trash','secondary danger') : '';
}
function tagHTML(tags) {
  return tags.map((t,i) => '<button class="tag" data-action="tag-remove" data-index="' + i + '" title="Удалить тег">' + esc(t) + ' ×</button>').join('');
}
function editorPane() {
  return editorMode === 'write' ? '<textarea class="editor-body" id="note-content" placeholder="Начните писать…">' + esc(draft.content) + '</textarea>' :
    '<div class="preview">' + markdownPreview(draft.content) + '</div>';
}
function markDirty() {
  dirty = true;
  if ($('#save-status')) $('#save-status').textContent = 'Есть изменения';
  clearTimeout(timer); timer = setTimeout(() => flush().catch(() => {}), 900);
}
async function flush() {
  clearTimeout(timer);
  if (!dirty || !draft) return saveChain;
  if (!draft.title.trim()) {
    let title = 'Без названия', i = 2;
    while (noteByTitle(title) && noteByTitle(title).id !== draft.id) title = 'Без названия ' + i++;
    draft.title = title;
    if ($('#note-title')) $('#note-title').value = title;
  }
  dirty = false;
  const ref = draft, snapshot = {...draft, tags:[...draft.tags], collection_ids:[...draft.collection_ids]};
  saveChain = saveChain.catch(() => {}).then(async () => {
    try {
      const previous = ref.id ? noteById(ref.id) : null;
      const result = await api(ref.id ? 'notes/' + ref.id : 'notes', ref.id ? 'PUT' : 'POST', snapshot);
      ref.id = result.id;
      if (previous && previous.title !== result.note.title) await refresh();
      else {
        data.notes = [result.note,...data.notes.filter(n => n.id !== result.id)];
        data.links = [...data.links.filter(l => l.source_id !== result.id && l.target_id !== result.id),...result.links];
      }
      if (draft === ref && route.page === 'editor') {
        route.id = result.id;
        history.replaceState(null,'','#editor/' + result.id);
        if (!previous && $('#note-actions')) {
          $('#note-actions').innerHTML = noteActions(ref);
          const heading = $('.page-head .page-title'); if (heading) heading.textContent = 'Редактор заметки';
          const count = $('.nav-item[data-page="notes"] .count'); if (count) count.textContent = data.notes.filter(n => !n.archived).length;
        }
        if ($('#save-status') && !dirty) $('#save-status').textContent = 'Сохранено';
        if ($('#backlinks')) $('#backlinks').innerHTML = backlinkHTML(result.id);
      }
    } catch (error) {
      if (draft === ref) { dirty = true; if ($('#save-status')) $('#save-status').textContent = error.message; }
      toast(error.message); throw error;
    }
  });
  return saveChain;
}
function settings() {
  return '<div class="page-head"><div><h1 class="page-title">Настройки</h1><p class="page-subtitle">Внешний вид и данные сада</p></div></div>' +
    '<section class="settings-card"><h3>Тема оформления</h3><p>Выберите светлое или тёмное оформление.</p>' +
    '<div class="row-actions">' + button('theme-light','Светлая','sun',theme === 'light' ? 'primary' : 'secondary') +
    button('theme-dark','Тёмная','moon',theme === 'dark' ? 'primary' : 'secondary') + '</div></section>' +
    '<section class="settings-card"><h3>Экспорт Markdown</h3><p>Скачайте все заметки с тегами и метаданными в ZIP-архиве.</p>' +
    '<a class="primary" href="/api/export" download>' + icon('download') + ' Скачать сад</a></section>' +
    '<section class="settings-card"><h3>Импорт Markdown</h3><p>Добавьте файлы .md. Заметки с совпадающими заголовками будут пропущены.</p>' +
    '<input type="file" id="import-files" accept=".md,.markdown,text/markdown" multiple hidden>' + button('import','Выбрать файлы','upload') + '</section>' +
    '<section class="settings-card"><h3>Резервная копия</h3><p>Создаёт копию базы SQLite в папке data на компьютере с сервером.</p>' +
    button('backup','Создать копию','disk') + '</section>';
}
function render() {
  const body = route.page === 'home' ? home() : route.page === 'editor' ? editor() : route.page === 'settings' ? settings() :
    route.page === 'graph' ? graphPage() : listPage();
  $('#app').innerHTML = '<div class="shell">' + sidebar() + '<main class="workspace">' + header() + '<div class="content">' + body + '</div></main></div>';
  if (route.page === 'graph') initGraph();
}
function parseRoute() {
  const [page,id] = location.hash.slice(1).split('/');
  const valid = ['home','notes','graph','favorites','archive','settings','editor','collection'];
  return {page:valid.includes(page) ? page : 'home', id:id || ''};
}
async function navigate(page, id = '', initial = {}) {
  if (route.page === 'editor') { try { await flush(); } catch { return; } }
  closeModal();
  route = {page,id}; searchTerm = ''; listLimit = 60; filters = {status:'',tag:'',date:'',sort:'updated'};
  draft = page === 'editor' ? (id ? {...(noteById(id) || {})} : {
    id:'', title:initial.title || '', content:initial.content || '', status:'seed', tags:[],
    collection_ids:initial.collection_ids || [], favorite:0, archived:0
  }) : null;
  if (draft && !draft.tags) draft = null;
  dirty = false; editorMode = 'write';
  history.pushState(null,'','#' + page + (id ? '/' + id : ''));
  render(); window.scrollTo(0,0);
  if (page === 'editor' && !id) $('#note-title')?.focus();
}
async function restoreRoute() {
  if (route.page === 'editor') { try { await flush(); } catch { return; } }
  closeModal(); route = parseRoute(); dirty = false; editorMode = 'write';
  draft = route.page === 'editor' ? (route.id ? {...(noteById(route.id) || {})} : {id:'',title:'',content:'',status:'seed',tags:[],collection_ids:[]}) : null;
  if (draft && !draft.tags) draft = null;
  render();
}

function showModal(kind, html) {
  modal = kind;
  $('#overlay').innerHTML = '<div class="overlay-bg"><section class="dialog" role="dialog" aria-modal="true">' + html + '</section></div>';
  $('#overlay .dialog input, #overlay .dialog button')?.focus();
}
function closeModal() { modal = ''; $('#overlay').innerHTML = ''; }
function highlight(text, term) {
  if (!term) return esc(text);
  const at = norm(text).indexOf(norm(term));
  if (at < 0) return esc(text);
  return esc(text.slice(0,at)) + '<mark>' + esc(text.slice(at,at+term.length)) + '</mark>' + esc(text.slice(at+term.length));
}
function searchResults(query) {
  const q = norm(query);
  let found;
  if (q.startsWith('link:')) {
    const target = noteByTitle(q.slice(5));
    found = target ? backlinks(target.id) : [];
  } else {
    const terms = q.split(/\s+/).filter(Boolean);
    found = data.notes.filter(n => !n.archived && terms.every(t => norm(n.title + ' ' + n.content + ' ' + n.tags.join(' ')).includes(t)));
  }
  return found.slice(0,30).map((n,i) => '<button class="result ' + (i === 0 ? 'selected' : '') + '" data-page="editor" data-id="' + esc(n.id) + '">' +
    icon('notes') + '<span>' + highlight(n.title, q.startsWith('link:') ? '' : query.trim()) + '<small>' +
    highlight(n.content.replace(/\s+/g,' ').slice(0,150), q.startsWith('link:') ? '' : query.trim()) + '</small></span></button>').join('') ||
    '<p class="muted" style="padding:12px">Ничего не найдено</p>';
}
function openSearch() {
  showModal('search','<h2>Поиск по саду</h2><input class="field" id="global-search" placeholder="Название, текст или тег…" autocomplete="off">' +
    '<p class="muted">Для обратных ссылок введите link:Название</p><div id="search-results">' + searchResults('') + '</div>');
  $('#global-search').focus();
}
function collectionModal(edit = false) {
  const c = edit ? data.collections.find(c => c.id === route.id) : null;
  showModal('collection','<h2>' + (c ? 'Изменить грядку' : 'Новая грядка') + '</h2><form id="collection-form" data-id="' + esc(c?.id || '') + '">' +
    '<input class="field" name="title" placeholder="Название" required maxlength="100" value="' + esc(c?.title || '') + '">' +
    '<input class="field" name="description" placeholder="Описание" value="' + esc(c?.description || '') + '">' +
    '<select class="field" name="color">' + options([['sage','Зелёный'],['ochre','Охра'],['rose','Розовый'],['blue','Голубой']],c?.color || 'sage') + '</select>' +
    '<div class="dialog-footer">' + (c ? button('collection-delete','Удалить','trash','secondary danger') : '') +
    button('close','Отмена',null) + '<button class="primary" type="submit">Сохранить</button></div></form>');
}
let confirmAction = null;
function confirmDialog(title, message, fn) {
  confirmAction = fn;
  showModal('confirm','<h2>' + esc(title) + '</h2><p class="muted">' + esc(message) + '</p><div class="dialog-footer">' +
    button('close','Отмена',null) + button('confirm','Подтвердить',null,'primary') + '</div>');
}
function setTheme(value) {
  theme = value; localStorage.setItem('garden-theme',theme); document.documentElement.dataset.theme = theme;
  if (route.page !== 'editor') render();
  else { const b = $('.top-actions [data-action="theme"]'); if (b) b.innerHTML = icon(theme === 'light' ? 'moon' : 'sun'); }
}
async function updateFlag(key) {
  if (!draft?.id) return;
  await flush();
  draft[key] = !draft[key]; markDirty(); await flush(); render();
  toast(key === 'favorite' ? 'Избранное обновлено' : 'Архив обновлён');
}
async function daily() {
  const {id} = await api('daily','POST',{date:localDate()});
  await refresh(); await navigate('editor',id);
}
function addTag() {
  const input = $('#tag-input'), tag = input?.value.trim().replace(/^#+/,'');
  if (!tag || !draft) return;
  if (!draft.tags.some(t => norm(t) === norm(tag))) { draft.tags.push(tag); markDirty(); }
  input.value = ''; $('#note-tags').innerHTML = tagHTML(draft.tags); input.focus();
}
let wikiStart = -1;
function wikiSuggestions(input) {
  const before = input.value.slice(0,input.selectionStart), match = before.match(/\[\[([^\]\n]*)$/);
  $('#wiki-suggest')?.remove(); wikiStart = -1;
  if (!match) return;
  wikiStart = before.length - match[0].length;
  const found = data.notes.filter(n => norm(n.title).includes(norm(match[1]))).slice(0,6);
  if (!found.length) return;
  const div = document.createElement('div'); div.id = 'wiki-suggest'; div.className = 'backlinks';
  div.innerHTML = found.map(n => '<button class="result" data-action="wiki-insert" data-title="' + esc(n.title) + '">' + icon('notes') + esc(n.title) + '</button>').join('');
  input.after(div);
}
function insertWiki(title) {
  const input = $('#note-content');
  if (!input || wikiStart < 0) return;
  const end = input.selectionStart;
  input.setRangeText('[[' + title + ']]', wikiStart, end, 'end');
  draft.content = input.value; $('#wiki-suggest')?.remove(); wikiStart = -1; markDirty(); input.focus();
}

let graph = {points:new Map(), zoom:1, x:0, y:0};
function graphPage() {
  return '<div class="page-head"><div><h1 class="page-title">Граф связей</h1><p class="page-subtitle">Карта заметок и связей между ними</p></div>' +
    '<div class="row-actions">' + button('orphans',graphOrphans ? 'Все заметки' : 'Сироты','graph') +
    button('zoom-out','−',null) + button('zoom-in','+',null) + button('graph-reset','Сбросить',null) + '</div></div>' +
    '<div class="toolbar"><input class="field" id="graph-search" placeholder="Найти узлы по названию" value="' + esc(graphQuery) + '"></div>' +
    '<div class="graph-panel">' + graphSVG() + '</div><p class="muted" id="graph-count"></p>' +
    '<p class="muted" style="margin-top:9px">Выберите узел, чтобы увидеть соседей. Перетаскивайте узлы или фон, прокручивайте для масштаба.</p>' +
    '<div id="graph-selection"></div>';
}
function graphSVG() {
  return '<svg id="graph-svg" viewBox="0 0 900 480" aria-label="Граф заметок"><g id="graph-layer"></g></svg>';
}
function initGraph() {
  const incoming = new Set(data.links.map(l => l.target_id));
  const matching = data.notes.filter(n => !n.archived && (!graphOrphans || !incoming.has(n.id)) && norm(n.title).includes(norm(graphQuery)));
  const notes = matching.slice(0,500);
  $('#graph-count').textContent = matching.length > notes.length ? 'Показано ' + notes.length + ' из ' + matching.length + '. Уточните поиск для остальных узлов.' : '';
  graph = {points:new Map(), zoom:1, x:0, y:0};
  notes.forEach((n,i) => {
    const angle = i * 2.399963, radius = 28 * Math.sqrt(i + 1);
    const scale = Math.min(1, 200 / (28 * Math.sqrt(notes.length || 1)));
    graph.points.set(n.id,{x:450 + Math.cos(angle)*radius*scale*1.55,y:240 + Math.sin(angle)*radius*scale,n});
  });
  if (!graph.points.has(selectedGraph)) selectedGraph = '';
  drawGraph();
  const svg = $('#graph-svg');
  let drag = null;
  const point = event => new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.addEventListener('pointerdown', e => {
    const p = point(e), id = e.target.closest('[data-node]')?.dataset.node;
    drag = {id, x:p.x, y:p.y, moved:false};
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = point(e), dx = p.x-drag.x, dy = p.y-drag.y;
    if (Math.abs(dx)+Math.abs(dy)>1) drag.moved = true;
    if (drag.id && graph.points.has(drag.id)) {
      const n = graph.points.get(drag.id); n.x += dx/graph.zoom; n.y += dy/graph.zoom;
    } else { graph.x += dx; graph.y += dy; }
    drag.x = p.x; drag.y = p.y; drawGraph();
  });
  svg.addEventListener('pointerup', () => {
    if (drag?.id && !drag.moved) { selectedGraph = drag.id; drawGraph(); }
    drag = null;
  });
  svg.addEventListener('pointercancel', () => { drag = null; });
  svg.addEventListener('wheel', e => { e.preventDefault(); zoomGraph(e.deltaY < 0 ? 1.15 : 1/1.15); }, {passive:false});
}
function drawGraph() {
  const layer = $('#graph-layer'); if (!layer) return;
  const neighbors = new Set([selectedGraph]);
  for (const l of data.links) {
    if (l.source_id === selectedGraph) neighbors.add(l.target_id);
    if (l.target_id === selectedGraph) neighbors.add(l.source_id);
  }
  layer.setAttribute('transform','translate(' + (450+graph.x) + ' ' + (240+graph.y) + ') scale(' + graph.zoom + ') translate(-450 -240)');
  let html = '';
  for (const l of data.links) {
    const a = graph.points.get(l.source_id), b = graph.points.get(l.target_id);
    if (a && b) html += '<line class="edge" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>';
  }
  for (const [id,p] of graph.points) {
    const active = neighbors.has(id);
    html += '<g opacity="' + (!selectedGraph || active ? 1 : .35) + '"><circle data-node="' + esc(id) + '" class="node ' +
      (id === selectedGraph ? 'selected' : '') + '" cx="' + p.x + '" cy="' + p.y + '" r="9"><title>' + esc(p.n.title) + '</title></circle>' +
      (graph.points.size <= 35 || active ? '<text x="' + (p.x+13) + '" y="' + (p.y+4) + '">' + esc(p.n.title.slice(0,28)) + '</text>' : '') + '</g>';
  }
  layer.innerHTML = html;
  const n = noteById(selectedGraph);
  $('#graph-selection').innerHTML = n ? '<div class="backlinks"><h3>' + esc(n.title) + '</h3>' +
    '<button class="plain-btn" data-page="editor" data-id="' + esc(n.id) + '">Открыть заметку ' + icon('arrow') + '</button></div>' : '';
}
function zoomGraph(factor) { graph.zoom = Math.max(.4,Math.min(4,graph.zoom*factor)); drawGraph(); }

document.addEventListener('click', async event => {
  const page = event.target.closest('[data-page]'), action = event.target.closest('[data-action]');
  try {
    if (page) { event.preventDefault(); await navigate(page.dataset.page,page.dataset.id || ''); return; }
    if (!action) { if (event.target.classList.contains('overlay-bg')) closeModal(); return; }
    const a = action.dataset.action;
    if (a === 'menu') { $('.sidebar').classList.toggle('open'); return; }
    if (a === 'theme') return setTheme(theme === 'light' ? 'dark' : 'light');
    if (a === 'theme-light' || a === 'theme-dark') return setTheme(a.slice(6));
    if (a === 'search') return openSearch();
    if (a === 'close') return closeModal();
    if (a === 'new') return await navigate('editor','',{collection_ids:route.page === 'collection' ? [route.id] : []});
    if (a === 'daily') return await daily();
    if (a === 'write' || a === 'preview') {
      if (!draft) return;
      editorMode = a; $('#editor-pane').innerHTML = editorPane();
      document.querySelectorAll('.tab').forEach(el => el.classList.toggle('active',el.dataset.action === a)); return;
    }
    if (a === 'wiki') {
      const title = action.dataset.title, n = noteByTitle(title);
      if (n) return await navigate('editor',n.id);
      return await navigate('editor','',{title});
    }
    if (a === 'wiki-insert') return insertWiki(action.dataset.title);
    if (a === 'tag-add') return addTag();
    if (a === 'tag-remove' && draft) {
      draft.tags.splice(Number(action.dataset.index),1); $('#note-tags').innerHTML = tagHTML(draft.tags); markDirty(); return;
    }
    if (a === 'favorite') return await updateFlag('favorite');
    if (a === 'archive') return await updateFlag('archived');
    if (a === 'delete' && draft?.id) {
      const id = draft.id;
      return confirmDialog('Удалить заметку?','Заметка будет удалена без возможности восстановления.',async () => {
        await flush(); await api('notes/' + id,'DELETE'); dirty = false; draft = null; route = {page:'home'}; await refresh(); await navigate('home'); toast('Заметка удалена');
      });
    }
    if (a === 'collection-new') return collectionModal();
    if (a === 'collection-edit') return collectionModal(true);
    if (a === 'collection-delete') {
      const id = route.id;
      return confirmDialog('Удалить грядку?','Заметки останутся в саду.',async () => {
        await api('collections/' + id,'DELETE'); await refresh(); await navigate('home'); toast('Грядка удалена');
      });
    }
    if (a === 'confirm') { const fn = confirmAction; closeModal(); if (fn) await fn(); return; }
    if (a === 'import') return $('#import-files').click();
    if (a === 'backup') { const r = await api('backup','POST',{}); toast('Копия создана · ' + r.name); return; }
    if (a === 'orphans') { graphOrphans = !graphOrphans; selectedGraph = ''; render(); return; }
    if (a === 'zoom-in') return zoomGraph(1.25);
    if (a === 'zoom-out') return zoomGraph(.8);
    if (a === 'graph-reset') { selectedGraph = ''; render(); return; }
    if (a === 'more') { listLimit += 60; $('#list-results').innerHTML = listResults(); return; }
  } catch (error) { toast(error.message); }
});
document.addEventListener('input', event => {
  const el = event.target;
  if (el.id === 'note-title' && draft) { draft.title = el.value; markDirty(); }
  if (el.id === 'note-content' && draft) { draft.content = el.value; markDirty(); wikiSuggestions(el); }
  if (el.id === 'global-search') $('#search-results').innerHTML = searchResults(el.value);
  if (el.id === 'list-search') { searchTerm = el.value; listLimit = 60; $('#list-results').innerHTML = listResults(); }
  if (el.id === 'graph-search') {
    graphQuery = el.value; selectedGraph = '';
    $('.graph-panel').innerHTML = graphSVG(); initGraph();
  }
});
document.addEventListener('change', async event => {
  const el = event.target;
  try {
    if (el.id === 'note-status' && draft) { draft.status = el.value; markDirty(); }
    if (el.classList.contains('collection-check') && draft) {
      draft.collection_ids = [...document.querySelectorAll('.collection-check:checked')].map(c => c.value); markDirty();
    }
    const key = ({'filter-status':'status','filter-tag':'tag','filter-date':'date','filter-sort':'sort'})[el.id];
    if (key) { filters[key] = el.value; listLimit = 60; $('#list-results').innerHTML = listResults(); }
    if (el.id === 'import-files' && el.files.length) {
      const files = await Promise.all([...el.files].map(async f => ({name:f.name,content:await f.text()})));
      const result = await api('import','POST',{files}); await refresh();
      toast('Импортировано: ' + result.imported + (result.skipped.length ? ' · Пропущено: ' + result.skipped.length : '')); el.value = '';
    }
  } catch (error) { toast(error.message); }
});
document.addEventListener('submit', async event => {
  const form = event.target;
  if (form.id !== 'capture' && form.id !== 'collection-form') return;
  event.preventDefault();
  try {
    const values = Object.fromEntries(new FormData(form));
    if (form.id === 'capture') {
      const {id} = await api('notes','POST',{title:values.title,content:''}); await refresh(); await navigate('editor',id);
    } else {
      const id = form.dataset.id;
      await api(id ? 'collections/' + id : 'collections',id ? 'PUT' : 'POST',values);
      await refresh(); closeModal(); render(); toast('Грядка сохранена');
    }
  } catch (error) { toast(error.message); }
});
document.addEventListener('keydown', async event => {
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && key === 'k') { event.preventDefault(); openSearch(); return; }
  if (key === 'escape') { closeModal(); $('#wiki-suggest')?.remove(); $('.sidebar')?.classList.remove('open'); return; }
  if (event.altKey && key === 'n') { event.preventDefault(); await navigate('editor'); return; }
  if (event.altKey && key === 'd') { event.preventDefault(); try { await daily(); } catch (e) { toast(e.message); } return; }
  if (event.target.id === 'tag-input' && key === 'enter') { event.preventDefault(); addTag(); return; }
  if (modal === 'search') {
    const results = [...document.querySelectorAll('#search-results .result')];
    let i = results.findIndex(el => el.classList.contains('selected'));
    if (key === 'arrowdown' || key === 'arrowup') {
      event.preventDefault(); i = Math.max(0,Math.min(results.length-1,i+(key === 'arrowdown' ? 1 : -1)));
      results.forEach((el,j) => el.classList.toggle('selected',i === j)); results[i]?.scrollIntoView({block:'nearest'});
    }
    if (key === 'enter' && results[i]) { event.preventDefault(); results[i].click(); }
  }
});
window.addEventListener('popstate',restoreRoute);
window.addEventListener('beforeunload', event => {
  if (dirty) { event.preventDefault(); event.returnValue = ''; }
});
try { await refresh(); await restoreRoute(); }
catch (error) { $('#app').innerHTML = '<div class="empty">Не удалось открыть сад. Проверьте локальный сервер.</div>'; }
