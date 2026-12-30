// Les packs de coins, lus chez Tebex au plus toutes les 5 minutes. Le paiement se fait chez Tebex, jamais ici.
// Réglage Vercel : TEBEX_JETON, le « public token » de la boutique. Jamais la clé secrète du serveur.
const API = 'https://headless.tebex.io/api/accounts/'

async function lire(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { Accept: 'application/json' } })
  if (!r.ok) throw new Error(`Tebex répond ${r.status}`)
  return (await r.json()).data
}

async function packs(jeton) {
  const [compte, produits] = await Promise.all([lire(API + jeton), lire(`${API + jeton}/packages`)])
  const site = String(compte.webstore_url || '').replace(/^http:/, 'https:').replace(/\/+$/, '')
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(site) || !Array.isArray(produits)) throw new Error('Réponse de Tebex illisible')
  return produits
    .filter(p => Number.isInteger(p.id) && Number.isFinite(p.total_price) && /^[A-Z]{3}$/.test(p.currency))
    .map(p => ({ nom: String(p.name || ''), prix: p.total_price, devise: p.currency, lien: `${site}/package/${p.id}` }))
    .sort((a, b) => a.prix - b.prix)
}

module.exports = async (req, res) => {
  const jeton = (process.env.TEBEX_JETON || '').trim()
  let r = { etat: 'absent', packs: [] }, garder = 300
  if (/^[\w-]+$/.test(jeton)) {
    try { r = { etat: 'ok', packs: await packs(jeton) } }
    catch (e) { console.error(e.message); r = { etat: 'panne', packs: [] }; garder = 30 }
  }
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Vercel-CDN-Cache-Control', `max-age=${garder}, stale-while-revalidate=600`)
  res.status(200).json(r)
}
