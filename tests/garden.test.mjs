import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openGarden, wikiTitles } from '../garden.mjs';
import { markdown, parseMarkdown, zipNotes } from '../export.mjs';

test('notes, links, tags and renaming remain consistent', () => {
  const g = openGarden(':memory:', {seed:false});
  try {
    const a = g.save({title:'Первая',content:'См. [[Вторая]]',tags:['Книги','книги']});
    const b = g.save({title:'Вторая',content:'Ответ',status:'tree'});
    assert.deepEqual(wikiTitles('[[Вторая]] и [[Вторая]]'), ['Вторая']);
    assert.equal(g.state().links.length,1);
    assert.deepEqual(g.detail(a).note.tags,['Книги']);
    g.save({title:'Новая вторая'},b);
    assert.equal(g.detail(a).note.content,'См. [[Новая вторая]]');
    assert.equal(g.detail(b).links[0].source_id,a);
    g.save({content:'Без ссылки'},a);
    assert.equal(g.state().links.length,0);
    assert.throws(() => g.save({title:'первая'}), /существует/);
    g.remove(b);
    assert.equal(g.state().notes.length,1);
  } finally { g.close(); }
});

test('daily notes are idempotent and collections retain membership', () => {
  const g = openGarden(':memory:', {seed:false});
  try {
    const id = g.daily('2026-12-18');
    assert.equal(g.daily('2026-12-18'),id);
    const c = g.saveCollection({title:'Книги',color:'ochre'});
    g.save({collection_ids:[c],favorite:true,archived:true},id);
    assert.deepEqual(g.detail(id).note.collection_ids,[c]);
    assert.equal(g.detail(id).note.archived,1);
    g.removeCollection(c);
    assert.deepEqual(g.detail(id).note.collection_ids,[]);
  } finally { g.close(); }
});

test('database survives a restart', () => {
  const dir = mkdtempSync(join(tmpdir(),'garden-test-'));
  try {
    const path = join(dir,'garden.sqlite');
    let g = openGarden(path,{seed:false});
    const id = g.save({title:'Проверка',content:'Сохраняется'});
    g.close();
    g = openGarden(path,{seed:false});
    assert.equal(g.detail(id).note.content,'Сохраняется'); g.close();
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test('Markdown metadata and ZIP entries round trip', () => {
  const g = openGarden(':memory:',{seed:false});
  try {
    const c = g.saveCollection({title:'Чтение',description:'Книги',color:'ochre'});
    const id = g.save({title:'Мысль',content:'Текст [[Связь]]',tags:['Тег'],collection_ids:[c]});
    const state = g.state(), n = g.detail(id).note;
    const parsed = parseMarkdown('file.md',markdown(n,state.collections));
    assert.equal(parsed.title,n.title); assert.equal(parsed.content,n.content);
    assert.deepEqual(parsed.tags,['Тег']); assert.equal(parsed.collections[0].title,'Чтение');
    const zip = zipNotes(state.notes,state.collections);
    assert.equal(zip.readUInt32LE(0),0x04034b50);
    assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);
    assert.equal(zip.readUInt16LE(zip.length-12),1);
    assert.equal(parseMarkdown('example.md','---\ntitle: Книга\ntags: [чтение, идеи]\n---\nТекст').title,'Книга');
  } finally { g.close(); }
});
