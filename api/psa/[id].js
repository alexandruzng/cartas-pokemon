// Función serverless de Vercel: equivalente a /api/psa/<id> de server.py.
// Consulta precios graduados PSA en PokeInvest con caché de 6 h y límite diario.
const CACHE = new Map();
const DAILY = { day: '', count: 0 };
const DAILY_LIMIT = 40; // Margen bajo las 50 consultas diarias sin clave del proveedor.
const TTL_MS = 6 * 60 * 60 * 1000;

function send(res, status, payload, cacheable = false) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  // Con 200, la CDN de Vercel guarda la respuesta 6 h y así se ahorran consultas.
  res.setHeader('Cache-Control', cacheable ? 'public, s-maxage=21600, stale-while-revalidate=86400' : 'no-store');
  res.status(status).send(JSON.stringify(payload));
}

module.exports = async (req, res) => {
  const id = String(req.query.id || '');
  if (!/^\d+$/.test(id)) return send(res, 400, { error: 'Invalid card product ID' });

  const cached = CACHE.get(id);
  if (cached && cached.expires > Date.now()) return send(res, 200, cached.payload, true);

  const today = new Date().toISOString().slice(0, 10);
  if (DAILY.day !== today) { DAILY.day = today; DAILY.count = 0; }
  if (DAILY.count >= DAILY_LIMIT) return send(res, 429, { error: 'Daily PSA price lookup limit reached' });

  try {
    const r = await fetch(`https://www.pokeinvest.io/api/prices/${id}`, {
      headers: { 'User-Agent': 'PokemonPackSimulator/1.0', Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) return send(res, r.status, { error: 'Graded price data is unavailable' });
    const payload = await r.json();
    DAILY.count += 1;
    CACHE.set(id, { expires: Date.now() + TTL_MS, payload });
    return send(res, 200, payload, true);
  } catch {
    return send(res, 502, { error: 'Could not reach graded price data' });
  }
};
