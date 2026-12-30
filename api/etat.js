// Les joueurs en ville et l'heure. Le serveur de jeu est lu au plus toutes les 30 secondes, quel que soit le nombre de visiteurs.
// Réglage Vercel : SERVEUR, adresse et port, ex. 1.2.3.4:30120
const heure = m => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} en ville`
const entier = v => Math.max(0, Math.trunc(Number(v)) || 0)

async function lire(adresse) {
  for (const chemin of ['/vh_site/etat', '/dynamic.json']) {
    try {
      const r = await fetch(`http://${adresse}${chemin}`, { signal: AbortSignal.timeout(3000), redirect: 'error' })
      if (!r.ok) continue
      const d = await r.json()
      if (d.joueurs !== undefined) return { joueurs: entier(d.joueurs), max: entier(d.max), heure: Number.isFinite(d.minute) ? heure(entier(d.minute) % 1440) : '' }
      if (d.clients !== undefined) return { joueurs: entier(d.clients), max: entier(d.sv_maxclients), heure: '' }
    } catch { /* l'adresse suivante */ }
  }
}

module.exports = async (req, res) => {
  const adresse = (process.env.SERVEUR || '').replace(/[\s"'`]/g, '').replace(/^https?:\/\//i, '').replace(/\/+$/, '')
  const regle = /^[a-z0-9.-]+:\d{2,5}$/i.test(adresse)
  const s = regle ? await lire(adresse) : null
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Vercel-CDN-Cache-Control', 'max-age=30, stale-while-revalidate=60')
  // reglage : dit ce qui ne va pas, jamais l'adresse.
  res.status(200).json({ reglage: regle ? 'ok' : adresse ? 'illisible' : 'absent', regle, ouvert: !!s, joueurs: 0, max: 0, heure: '', ...s })
}
