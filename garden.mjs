import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';

const statuses = new Set(['seed', 'sprout', 'tree']);
const normalize = value => String(value).trim().toLocaleLowerCase('ru').replace(/\s+/g, ' ');
export const wikiTitles = content => [...new Set([...String(content).matchAll(/\[\[([^\]\n]+)\]\]/g)].map(m => m[1].trim()).filter(Boolean))];
export function openGarden(path, { seed = true } = {}) {
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY, title TEXT NOT NULL, title_key TEXT NOT NULL UNIQUE,
      content TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0,
      favorite INTEGER NOT NULL DEFAULT 0, daily_date TEXT UNIQUE
    );
    CREATE TABLE IF NOT EXISTS links (
      source_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      target_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      PRIMARY KEY(source_id, target_id)
    );
    CREATE TABLE IF NOT EXISTS tags (id TEXT PRIMARY KEY, name TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS note_tags (
      note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY(note_id, tag_id)
    );
    CREATE TABLE IF NOT EXISTS collections (id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, color TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS collection_notes (
      collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
      note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      PRIMARY KEY(collection_id, note_id)
    );
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);
  const get = id => db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
  const byTitle = title => db.prepare('SELECT * FROM notes WHERE title_key = ?').get(normalize(title));
  function transaction(fn) {
    db.exec('BEGIN');
    try { const result = fn(); db.exec('COMMIT'); return result; }
    catch (error) { db.exec('ROLLBACK'); throw error; }
  }
  function rebuildLinks() {
    db.exec('DELETE FROM links');
    const rows = db.prepare('SELECT id, title_key, content FROM notes').all();
    const targets = new Map(rows.map(n => [n.title_key, n.id]));
    const insert = db.prepare('INSERT OR IGNORE INTO links VALUES (?, ?)');
    for (const note of rows) for (const title of wikiTitles(note.content)) {
      const target = targets.get(normalize(title));
      if (target && target !== note.id) insert.run(note.id, target);
    }
  }
  function updateOutgoing(id, content) {
    db.prepare('DELETE FROM links WHERE source_id=?').run(id);
    const insert = db.prepare('INSERT OR IGNORE INTO links VALUES (?, ?)');
    for (const title of wikiTitles(content)) {
      const target = byTitle(title);
      if (target && target.id !== id) insert.run(id, target.id);
    }
  }
  function setTags(id, tags) {
    db.prepare('DELETE FROM note_tags WHERE note_id = ?').run(id);
    const seen = new Set();
    for (let name of Array.isArray(tags) ? tags : []) {
      name = String(name).trim().replace(/^#+/, '').slice(0, 60);
      const key = normalize(name);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      db.prepare('INSERT OR IGNORE INTO tags VALUES (?, ?, ?)').run(randomUUID(), name, key);
      const tag = db.prepare('SELECT id FROM tags WHERE name_key = ?').get(key);
      db.prepare('INSERT OR IGNORE INTO note_tags VALUES (?, ?)').run(id, tag.id);
    }
  }
  function save(input, id) {
    return transaction(() => {
      const old = id ? get(id) : null;
      if (id && !old) throw new Error('Заметка не найдена');
      const title = String(input.title ?? old?.title ?? '').trim().slice(0, 180);
      if (!title || /[\[\]\n]/.test(title)) throw new Error('Введите заголовок без квадратных скобок');
      const duplicate = byTitle(title);
      if (duplicate && duplicate.id !== id) throw new Error('Заметка с таким заголовком уже существует');
      const noteId = id || randomUUID();
      const now = new Date().toISOString();
      const status = statuses.has(input.status) ? input.status : old?.status || 'seed';
      const content = String(input.content ?? old?.content ?? '');
      const archived = Number(Boolean(input.archived ?? old?.archived ?? false));
      const favorite = Number(Boolean(input.favorite ?? old?.favorite ?? false));
      const daily = input.daily_date ?? old?.daily_date ?? null;
      if (old) {
        db.prepare('UPDATE notes SET title=?, title_key=?, content=?, status=?, updated_at=?, archived=?, favorite=? WHERE id=?')
          .run(title, normalize(title), content, status, now, archived, favorite, noteId);
        if (old.title !== title) {
          const rows = db.prepare('SELECT id, content FROM notes WHERE id != ?').all(noteId);
          const update = db.prepare('UPDATE notes SET content=?, updated_at=? WHERE id=?');
          for (const row of rows) {
            const changed = row.content.replace(/\[\[([^\]\n]+)\]\]/g, (full, label) => normalize(label) === old.title_key ? `[[${title}]]` : full);
            if (changed !== row.content) update.run(changed, now, row.id);
          }
        }
      } else {
        db.prepare('INSERT INTO notes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .run(noteId, title, normalize(title), content, status, input.created_at || now, input.updated_at || now, archived, favorite, daily);
      }
      if (input.tags !== undefined) setTags(noteId, input.tags);
      if (input.collection_ids !== undefined) {
        db.prepare('DELETE FROM collection_notes WHERE note_id=?').run(noteId);
        const add = db.prepare('INSERT OR IGNORE INTO collection_notes VALUES (?, ?)');
        for (const cid of input.collection_ids) if (db.prepare('SELECT id FROM collections WHERE id=?').get(cid)) add.run(cid, noteId);
      }
      if (!old || old.title !== title) rebuildLinks();
      else updateOutgoing(noteId, content);
      return noteId;
    });
  }
  function remove(id) {
    if (!get(id)) throw new Error('Заметка не найдена');
    transaction(() => { db.prepare('DELETE FROM notes WHERE id=?').run(id); rebuildLinks(); });
  }
  function state() {
    const notes = db.prepare('SELECT * FROM notes ORDER BY updated_at DESC').all();
    const tags = db.prepare('SELECT nt.note_id, t.name FROM note_tags nt JOIN tags t ON t.id=nt.tag_id ORDER BY t.name').all();
    const members = db.prepare('SELECT * FROM collection_notes').all();
    const links = db.prepare('SELECT * FROM links').all();
    const tagMap = new Map(), collectionMap = new Map();
    for (const t of tags) { if (!tagMap.has(t.note_id)) tagMap.set(t.note_id, []); tagMap.get(t.note_id).push(t.name); }
    for (const m of members) { if (!collectionMap.has(m.note_id)) collectionMap.set(m.note_id, []); collectionMap.get(m.note_id).push(m.collection_id); }
    return {
      notes: notes.map(({ title_key, ...n }) => ({ ...n, tags: tagMap.get(n.id) || [], collection_ids: collectionMap.get(n.id) || [] })),
      links, collections: db.prepare('SELECT * FROM collections ORDER BY rowid').all()
    };
  }
  function detail(id) {
    const row = get(id);
    if (!row) return null;
    const { title_key, ...note } = row;
    note.tags = db.prepare('SELECT t.name FROM tags t JOIN note_tags nt ON nt.tag_id=t.id WHERE nt.note_id=? ORDER BY t.name').all(id).map(t => t.name);
    note.collection_ids = db.prepare('SELECT collection_id FROM collection_notes WHERE note_id=?').all(id).map(c => c.collection_id);
    const links = db.prepare('SELECT * FROM links WHERE source_id=? OR target_id=?').all(id,id);
    return { note, links };
  }
  function saveCollection(input, id) {
    const title = String(input.title || '').trim().slice(0, 100);
    if (!title) throw new Error('Введите название грядки');
    const color = ['sage', 'ochre', 'rose', 'blue'].includes(input.color) ? input.color : 'sage';
    if (id) db.prepare('UPDATE collections SET title=?, description=?, color=? WHERE id=?').run(title, String(input.description || ''), color, id);
    else { id = randomUUID(); db.prepare('INSERT INTO collections VALUES (?, ?, ?, ?)').run(id, title, String(input.description || ''), color); }
    return id;
  }
  function removeCollection(id) { db.prepare('DELETE FROM collections WHERE id=?').run(id); }
  function daily(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Некорректная дата');
    const existing = db.prepare('SELECT id FROM notes WHERE daily_date=?').get(date);
    if (existing) return existing.id;
    const [y, m, d] = date.split('-');
    let title = `Дневник · ${d}.${m}.${y}`;
    if (byTitle(title)) title += ' (день)';
    return save({ title, content: '## Мысли\n\n', daily_date: date, status: 'seed', tags: ['Дневник'] });
  }
  if (seed && !db.prepare("SELECT value FROM settings WHERE key='initialized'").get()) {
    const collections = [
      saveCollection({ title: 'Книги', description: 'Прочитанное, цитаты и заметки на полях', color: 'ochre' }),
      saveCollection({ title: 'Наблюдения', description: 'Небольшие открытия в повседневности', color: 'sage' }),
      saveCollection({ title: 'Проекты', description: 'Идеи для будущих начинаний', color: 'rose' })
    ];
    const examples = [
      ['Идеи для тихих прогулок', 'Прогулка без маршрута помогает заметить привычный город заново.\n\nМожно собирать [[Город как источник идей]] и наблюдать за сменой света.', 'sprout', ['Прогулки', 'Наблюдения'], [1], 2],
      ['Заметки о глубокой работе', 'Концентрация начинается с пространства без лишних отвлечений.\n\nКнига: [[Глубокая работа]]. Попробовать выделить утро для сложных задач.', 'tree', ['Книги', 'Фокус'], [0], 5],
      ['Музыка и память', 'Иногда одна мелодия возвращает целый день. Интересно записывать, какие места связаны с музыкой.', 'seed', ['Музыка', 'Наблюдения'], [1], 9],
      ['Город как источник идей', 'Вывески, дворы и случайные разговоры — материал для [[Идеи для тихих прогулок]].', 'sprout', ['Прогулки'], [1], 20],
      ['Глубокая работа', 'Заметки по книге Кэла Ньюпорта. Главная тема — внимание как навык, который можно развивать.', 'sprout', ['Книги', 'Фокус'], [0], 32],
      ['Личный атлас мест', 'Собрать карту любимых мест и связать её с [[Город как источник идей]].', 'seed', ['Проекты'], [2], 48]
    ];
    for (const [title, content, status, tags, groups, hours] of examples) {
      const date = new Date(Date.now() - hours * 3600000).toISOString();
      save({ title, content, status, tags, collection_ids: groups.map(i => collections[i]), created_at: date, updated_at: date });
    }
    db.prepare("INSERT INTO settings VALUES ('initialized', '1')").run();
  }
  return { db, save, remove, state, detail, daily, saveCollection, removeCollection, close: () => db.close() };
}
