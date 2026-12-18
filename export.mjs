const crcTable = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
export function markdown(note, collections = []) {
  const metadata = { title: note.title, status: note.status, tags: note.tags, created_at: note.created_at,
    updated_at: note.updated_at, favorite: Boolean(note.favorite), archived: Boolean(note.archived), daily_date: note.daily_date,
    collections: collections.filter(c => note.collection_ids.includes(c.id)).map(({title,description,color}) => ({title,description,color})) };
  return `---\n${JSON.stringify(metadata, null, 2)}\n---\n\n${note.content}\n`;
}
export function zipNotes(notes, collections = []) {
  const parts = [], directory = [];
  let offset = 0;
  for (const note of notes) {
    const clean = note.title.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[. ]+$/, '') || 'Заметка';
    const short = [...clean].reduce((acc, ch) => Buffer.byteLength(acc + ch) <= 180 ? acc + ch : acc, '');
    const name = Buffer.from(`${short}-${note.id.slice(0, 8)}.md`);
    const data = Buffer.from(markdown(note, collections)), crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x800, 6);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x800, 8);
    central.writeUInt32LE(crc, 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28); central.writeUInt32LE(offset, 42);
    parts.push(local, name, data); directory.push(central, name); offset += local.length + name.length + data.length;
  }
  const dir = Buffer.concat(directory), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(notes.length, 8); end.writeUInt16LE(notes.length, 10);
  end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, dir, end]);
}
export function parseMarkdown(filename, text) {
  let content = String(text).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'), metadata = {};
  const match = content.match(/^---\n([\s\S]*?)\n---\n?/);
  if (match) {
    try { metadata = JSON.parse(match[1]); }
    catch {
      // Read common scalar fields and inline tag lists from YAML front matter.
      for (const line of match[1].split('\n')) {
        const field = line.match(/^(title|status|tags|created_at|updated_at|daily_date|favorite|archived):\s*(.*)$/);
        if (!field) continue;
        const [,key,value] = field;
        if (key === 'tags') metadata.tags = value.replace(/^\[|\]$/g,'').split(',').map(v => v.trim().replace(/^['"]|['"]$/g,'')).filter(Boolean);
        else if (key === 'favorite' || key === 'archived') metadata[key] = value.trim() === 'true';
        else metadata[key] = value.trim().replace(/^['"]|['"]$/g,'');
      }
    }
    content = content.slice(match[0].length).replace(/^\n/, '');
  }
  const title = metadata.title || filename.replace(/\.md(?:own)?$/i, '').replace(/^.*[\\/]/, '');
  return { ...metadata, title, content: content.replace(/\n$/, '') };
}
