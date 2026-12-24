// Función serverless de Vercel: imagen real del sobre (booster pack) de una expansión.
// Fuente: catálogo de TCGplayer a través de tcgcsv.com (se actualiza 1 vez al día),
// así que se cachea 24 h en memoria y 7 días en la CDN de Vercel.
//   GET /api/pack?name=Surging%20Sparks[&group=23651]  -> { group, packs:[{id,name}] }
//   GET /api/pack?img=<productId>                         -> imagen JPG (mismo origen, para el canvas)
const UA = 'PokemonPackOpenerFanSite/1.0';
const DAY = 24 * 60 * 60 * 1000;
const MEM = new Map();

async function cached(key, url, kind = 'json') {
  const hit = MEM.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Object.assign(new Error('upstream'), { status: r.status });
  const value = kind === 'json' ? await r.json() : Buffer.from(await r.arrayBuffer());
  MEM.set(key, { expires: Date.now() + DAY, value });
  return value;
}

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
// "SV08: Surging Sparks" -> "Surging Sparks"; "SWSH12: Silver Tempest" -> "Silver Tempest"
const strip = s => String(s || '').replace(/^[A-Za-z0-9&. -]{1,12}:\s*/, '');

const ALIAS = { sunandmoon: 'smbaseset', '30th': '30thcelebration', heartgoldandsoulsilver: 'heartgoldsoulsilver' };
const PARENT = /\s+(trainer gallery|galarian gallery|shiny vault|classic collection|unown collection)$/i;

function findOne(groups, name) {
  const t = norm(name);
  if (!t) return null;
  const wantsPromo = t.includes('promo');
  const pool = groups.filter(g => wantsPromo || !/promo|trainer kit|jumbo|deck/i.test(g.name));
  const same = x => pool.find(g => norm(strip(g.name)) === x) || pool.find(g => norm(g.name) === x);
  const exact = same(t) || same(t + 'baseset') || (ALIAS[t] && same(ALIAS[t]));
  if (exact) return exact;
  const ends = pool.filter(g => norm(strip(g.name)).endsWith(t) || t.endsWith(norm(strip(g.name))) && norm(strip(g.name)).length > 4);
  return ends.sort((a, b) => a.name.length - b.name.length)[0] || null;
}

// Devuelve los grupos candidatos en orden: el propio set y, si es un subset (Shiny Vault, Trainer Gallery...), su set padre.
function candidateGroups(groups, name) {
  const out = [];
  const own = findOne(groups, name);
  if (own) out.push(own);
  const parentName = String(name || '').replace(PARENT, '');
  if (parentName !== name) {
    const parent = findOne(groups, parentName);
    if (parent && !out.includes(parent)) out.push(parent);
  }
  return out;
}

function pickPacks(products, groupName = '') {
  const own = new RegExp(String(strip(groupName)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const bad = /\b(box|bundle|case|display|blister|lot|code|collection|tin|\d+\s*-?\s*pack|bulk|sealed set|sticker|coin)\b/i;
  const isPack = p => {
    const rest = p.name.replace(own, '').replace(/booster pack/i, '');
    return (/booster pack/i.test(p.name) || /^pop series \d+ pack$/i.test(p.name.trim())) && !bad.test(rest);
  };
  const plain = products.filter(p => isPack(p) && !/sleeved/i.test(p.name));
  const sleeved = products.filter(p => isPack(p) && /sleeved/i.test(p.name));
  const list = plain.length ? plain : sleeved;
  return list.slice(0, 8).map(p => ({ id: p.productId, name: p.name }));
}

function pickBox(products, groupName = '') {
  const own = new RegExp(String(strip(groupName)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const bad = /\b(case|half|display|bundle|elite|trainer|sleeved|mini|pokemon center|enhanced|build|battle|tin|blister|premium|lot)\b/i;
  const list = products.filter(p => /booster box/i.test(p.name) && !bad.test(p.name.replace(own, '')));
  list.sort((a, b) => a.name.length - b.name.length);
  return list[0] ? { id: list[0].productId, name: list[0].name } : null;
}


// ---- Productos sellados (ETB, latas, blisters, colecciones): contenido sacado de la descripción oficial de TCGplayer.
const PROD_SKIP = /\b(costco|sam's club|bj's|case|display|sleeved|art bundle|set of|booster box|booster pack|code card|half|build\s*&\s*battle|fun pack|single pack|checklane|energy|surprise)\b/i;
const PROD_NAME = /elite trainer box|\btin\b|blister|booster bundle|collection|\bbox\b|battle deck|hanger/i;
const extOf = (p, n) => ((p.extendedData || []).find(e => e.name === n) || {}).value || '';
const clean = t => String(t || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

function kindOf(name) {
  if (/pokemon center elite trainer/i.test(name)) return 'etb-pc';
  if (/elite trainer box/i.test(name)) return 'etb';
  if (/mini tin/i.test(name)) return 'minitin';
  if (/\btin\b/i.test(name)) return 'tin';
  if (/blister/i.test(name)) return 'blister';
  if (/booster bundle/i.test(name)) return 'bundle';
  if (/hanger/i.test(name)) return 'hanger';
  return 'collection';
}

function parseProduct(p, year) {
  const text = clean(extOf(p, 'CardText'));
  const lines = text.split(/\r?\n|•/).map(x => x.trim()).filter(Boolean);
  let packs = 0, est = false;
  for (const l of lines) {
    const m = l.match(/^\(?(\d+)\)?\s+(?![^\n]*promo)[^\n]*?booster packs?/i);
    if (m) { packs = Number(m[1]); break; }
  }
  const kind = kindOf(p.name);
  if (!packs) {
    const n = p.name.match(/\b(\d+)[ -]pack/i);
    if (n) packs = Number(n[1]);
    else if (kind === 'bundle') packs = 6;
    else if (kind === 'etb' && year >= 2020) { packs = year >= 2023 ? 9 : 8; est = true; }
    else if (kind === 'etb-pc' && year >= 2020) { packs = year >= 2023 ? 11 : 10; est = true; }
  }
  if (packs < 1 || packs > 20) return null;
  const bracket = (p.name.match(/\[([^\]]+)\]/) || [])[1] || '';
  const promos = [], seen = new Set();
  for (const l of lines) {
    const m = l.length < 140 && !/booster pack/i.test(l) && l.match(/promo(?: cards?)?\b[^\n]*?featuring\s+(.+)$/i);
    if (!m || /of\s+\d+\s+(unique|alternate)/i.test(l)) continue;
    let list = m[1].replace(/\.$/, '').replace(/\s+with a Pok[eé]mon Center logo/i, '');
    let names = list.split(/,\s*(?:and\s+|or\s+)?|\s+and\s+|\s+or\s+/).map(x => x.trim()).filter(Boolean);
    if (/\bor\b/i.test(list)) names = names.filter(n => bracket && norm(bracket).includes(norm(n)));
    for (const n of names) if (!seen.has(norm(n))) { seen.add(norm(n)); promos.push({ name: n }); }
  }
  return { id: p.productId, name: p.name.replace(/\s*\((?:International Version|Exclusive|LGS|Retail)\)/gi, '').trim(), kind, packs, est, promos };
}

function findPromoCard(products, name) {
  const t = norm(name);
  const cards = products.filter(p => extOf(p, 'Number'));
  const hit = cards.filter(p => norm(p.name.replace(/\s*-\s*\S+\s*$/, '')) === t || norm(p.name).startsWith(t));
  hit.sort((a, b) => (extOf(b, 'Rarity') === 'Promo') - (extOf(a, 'Rarity') === 'Promo') || a.name.length - b.name.length);
  return hit[0] ? hit[0].productId : null;
}

function listProducts(products, year) {
  const out = [];
  for (const p of products) {
    if (extOf(p, 'Number') || PROD_SKIP.test(p.name) || !PROD_NAME.test(p.name)) continue;
    const r = parseProduct(p, year);
    if (!r) continue;
    r.promos = r.promos.map(x => ({ name: x.name, id: findPromoCard(products, x.name) }));
    if (out.some(o => o.name === r.name && o.packs === r.packs)) continue;
    out.push(r);
  }
  const order = { etb: 0, 'etb-pc': 1, tin: 2, minitin: 3, blister: 4, hanger: 5, collection: 6, bundle: 7 };
  out.sort((a, b) => order[a.kind] - order[b.kind] || a.name.length - b.name.length);
  if (year >= 2026) out.push({ id: 668590, name: 'Pokémon Day 2026 Collection', kind: 'collection', packs: 3, est: false, mixed: true, promos: [{ name: 'Pikachu (sello Pokémon Day 2026)', id: 673358 }] });
  return out.slice(0, 41);
}

function sendJSON(res, status, payload, cacheable) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheable ? 'public, s-maxage=604800, stale-while-revalidate=2592000' : 'no-store');
  res.status(status).send(JSON.stringify(payload));
}

module.exports = async (req, res) => {
  const img = String(req.query.img || '');
  if (img) {
    if (!/^\d{1,9}$/.test(img)) return sendJSON(res, 400, { error: 'Invalid product id' });
    try {
      const buf = await cached(`img:${img}`, `https://tcgplayer-cdn.tcgplayer.com/product/${img}_in_1000x1000.jpg`, 'buffer');
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000, immutable');
      return res.status(200).send(buf);
    } catch (e) {
      return sendJSON(res, e.status === 404 ? 404 : 502, { error: 'Pack image unavailable' });
    }
  }


  if (req.query.prod) {
    const pname = String(req.query.name || '').slice(0, 80);
    if (!pname || PARENT.test(pname)) return sendJSON(res, 200, { group: null, products: [] }, true);
    try {
      const groups = (await cached('groups', 'https://tcgcsv.com/tcgplayer/3/groups')).results || [];
      const g = findOne(groups, pname);
      if (!g) return sendJSON(res, 200, { group: null, products: [] }, true);
      const products = (await cached(`p:${g.groupId}`, `https://tcgcsv.com/tcgplayer/3/${g.groupId}/products`)).results || [];
      const year = Number(String(g.publishedOn || '').slice(0, 4)) || 0;
      return sendJSON(res, 200, { group: { id: g.groupId, name: g.name }, products: listProducts(products, year) }, true);
    } catch {
      return sendJSON(res, 502, { error: 'Product catalog unavailable' });
    }
  }

  if (req.query.box) {
    // Caja de refuerzos (Booster Box) del propio set; los subsets (Shiny Vault, Trainer Gallery...) no tienen caja.
    const bname = String(req.query.name || '').slice(0, 80);
    if (!bname || PARENT.test(bname)) return sendJSON(res, 200, { group: null, box: null }, true);
    try {
      const groups = (await cached('groups', 'https://tcgcsv.com/tcgplayer/3/groups')).results || [];
      const g = findOne(groups, bname);
      if (!g) return sendJSON(res, 200, { group: null, box: null }, true);
      const products = (await cached(`p:${g.groupId}`, `https://tcgcsv.com/tcgplayer/3/${g.groupId}/products`)).results || [];
      return sendJSON(res, 200, { group: { id: g.groupId, name: g.name }, box: pickBox(products, g.name) }, true);
    } catch {
      return sendJSON(res, 502, { error: 'Box catalog unavailable' });
    }
  }

  const jp = String(req.query.jp || '');
  if (/^[A-Za-z0-9.-]{1,12}$/.test(jp)) {
    // Sets chinos (tradicional): se usa el sobre del set japonés con el mismo código (categoría "Pokemon Japan" de TCGplayer).
    try {
      const groups = (await cached('groups85', 'https://tcgcsv.com/tcgplayer/85/groups')).results || [];
      const g = groups.find(x => String(x.abbreviation || '').toLowerCase() === jp.toLowerCase() && !x.isSupplemental) || groups.find(x => String(x.abbreviation || '').toLowerCase() === jp.toLowerCase());
      if (!g) return sendJSON(res, 200, { group: null, packs: [] }, true);
      const products = (await cached(`p85:${g.groupId}`, `https://tcgcsv.com/tcgplayer/85/${g.groupId}/products`)).results || [];
      return sendJSON(res, 200, { group: { id: g.groupId, name: g.name }, packs: pickPacks(products, g.name) }, true);
    } catch {
      return sendJSON(res, 502, { error: 'Pack catalog unavailable' });
    }
  }
  const name = String(req.query.name || '').slice(0, 80);
  const groupParam = String(req.query.group || '');
  if (!name && !/^\d+$/.test(groupParam)) return sendJSON(res, 400, { error: 'Missing set name' });
  try {
    const groups = (await cached('groups', 'https://tcgcsv.com/tcgplayer/3/groups')).results || [];
    const forced = /^\d+$/.test(groupParam) && groups.find(g => String(g.groupId) === groupParam);
    const cands = forced ? [forced] : candidateGroups(groups, name);
    if (!cands.length) return sendJSON(res, 200, { group: null, packs: [] }, true);
    let payload = { group: { id: cands[0].groupId, name: cands[0].name }, packs: [] };
    for (const group of cands) {
      const products = (await cached(`p:${group.groupId}`, `https://tcgcsv.com/tcgplayer/3/${group.groupId}/products`)).results || [];
      const packs = pickPacks(products, group.name);
      if (req.query.debug) payload.candidates = products.filter(p => /pack/i.test(p.name)).map(p => p.name).slice(0, 40);
      if (packs.length) { payload = { group: { id: group.groupId, name: group.name }, packs }; break; }
    }
    return sendJSON(res, 200, payload, true);
  } catch {
    return sendJSON(res, 502, { error: 'Pack catalog unavailable' });
  }
};
