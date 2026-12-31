// Écrit les pages du site dans sortie/. Lancé par Vercel à chaque publication. À la main : node construire.js
const fs = require('fs'), path = require('path'), crypto = require('crypto')
const ici = f => path.join(__dirname, f), sortie = ici('sortie')
const lire = f => { try { return fs.readFileSync(f, 'utf8') } catch { return '' } }
// Échappe, et colle les « : ; ! ? $ % » au mot d'avant.
const e = t => String(t).replace(/ ([:;!?»$%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

// reglages.json. Un réglage Vercel du même nom, en majuscules, passe devant : DISCORD, CONNEXION...
const C = JSON.parse(lire(ici('reglages.json')))
for (const k in C) C[k] = String(process.env[k.toUpperCase()] ?? C[k]).trim()
// Chez Vercel, l'adresse est celle du projet : vercel.app, puis le vrai domaine une fois ajouté.
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) C.site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
for (const k of ['site', 'discord']) if (C[k] && !C[k].startsWith('https://')) throw new Error(`${k} : le lien doit commencer par https://`)
const FILM = fs.existsSync(ici('img/bande-annonce.mp4'))
const marque = f => `/${f}?${crypto.createHash('sha1').update(fs.readFileSync(ici(f))).digest('hex').slice(0, 8)}`

const ICONES = {
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  'paw-print': '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z"/>',
  'rectangle-ellipsis': '<rect width="20" height="12" x="2" y="6" rx="2"/><path d="M12 12h.01"/><path d="M17 12h.01"/><path d="M7 12h.01"/>',
}
const icone = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[n]}</svg>`

// Les textes --------------------------------------------------------------------------------

// reglement.txt : « # Chapitre », « ## Règle », « - » liste, « | » ligne de tableau (la première est le titre), « ! » phrase mise en avant.
// Avant le premier chapitre : l'introduction. Un article cité (« article 4.2 ») devient un lien.
function reglement() {
  const l = [{ nom: '', html: '', regles: 0 }], numero = t => t.match(/^(\d+)\.(\d+) /)
  let bloc = '', article = false
  const texte = t => e(t).replace(/article (\d+)\.(\d+)/g, '<a href="#a$1-$2">$&</a>')
  const ajouter = h => { l.at(-1).html += h }
  const ouvrir = b => {
    if (b === bloc) return
    if (bloc) ajouter(bloc === 'ul' ? '</ul>' : '</tbody></table></div>')
    bloc = b
    if (b === 'ul') ajouter('<ul>')
  }
  const finir = () => { ouvrir(''); if (article) ajouter('</article>'); article = false }
  for (const t of lire(ici('reglement.txt')).split(/\r?\n/).map(x => x.trim()).filter(Boolean)) {
    if (t.startsWith('## ')) {
      finir(); article = true; l.at(-1).regles++
      const n = numero(t.slice(3))
      ajouter(`<article${n ? ` id="a${n[1]}-${n[2]}"` : ''}><h3>${n ? `<span>${n[1]}.${n[2]}</span> ` : ''}${e(n ? t.slice(3 + n[0].length) : t.slice(3))}</h3>`)
    } else if (t.startsWith('# ')) { finir(); l.push({ nom: t.slice(2), html: '', regles: 0 }) }
    else if (t.startsWith('- ')) { ouvrir('ul'); ajouter(`<li>${texte(t.slice(2))}</li>`) }
    else if (t.startsWith('| ')) {
      const c = t.slice(2).split(' | '), titre = bloc !== 'table'
      ouvrir('table')
      ajouter(titre ? `<div class="tableau"><table><thead><tr>${c.map(x => `<th scope="col">${texte(x)}</th>`).join('')}</tr></thead><tbody>` : `<tr>${c.map(x => `<td>${texte(x)}</td>`).join('')}</tr>`)
    } else { ouvrir(''); ajouter(t.startsWith('! ') ? `<p class="fort">${texte(t.slice(2))}</p>` : `<p>${texte(t)}</p>`) }
  }
  finir()
  return l
}
// Le cadre ----------------------------------------------------------------------------------

const MENU = [['/', 'Accueil'], ['/reglement/', 'Règlement'], ['/boutique/', 'Boutique']]
const LEGAL = [['/mentions-legales/', 'Mentions légales'], ['/conditions/', "Conditions d'utilisation"], ['/confidentialite/', 'Confidentialité'], ['/cookies/', 'Cookies']]
const lien = ([u, n], ici) => `<a href="${u}"${u === ici || (u !== '/' && ici?.startsWith(u)) ? ' aria-current="page"' : ''}>${n}</a>`
const discord = (texte, classe) => C.discord ? `<a class="${classe}" href="${e(C.discord)}" rel="noopener">${texte}</a>` : ''

// Les entrées animées, chargées avant l'affichage de la page.
const OUVERTURES = { '/': 'ouverture.js', '/reglement/illegal/': 'torche.js', '/reglement/legal/': 'torche.js' }
const FONDS = { sombre: '#050505', azur: '#070b14' }

// allure : « sombre » pour l'illégal, « azur » pour le légal, rien pour le reste.
function page(url, titre, texte, corps, allure) {
  const sombre = allure === 'sombre'
  const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<title>${e(titre)}</title>
<meta name="description" content="${e(texte)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${FONDS[allure] || '#0e0b10'}">
<meta property="og:title" content="${e(titre)}"><meta property="og:description" content="${e(texte)}">
<meta property="og:type" content="website"><meta property="og:image" content="${e(C.site)}/img/neon.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${marque('img/icone.png')}"><link rel="apple-touch-icon" href="${marque('img/icone.png')}">
<link rel="preload" href="/police/poppins-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${marque('style.css')}">${OUVERTURES[url] ? `
<script src="${marque(OUVERTURES[url])}"></script>` : ''}
</head><body${allure ? ` class="${allure}"` : ''}>
${url === '/' ? `<canvas id="ouverture" aria-hidden="true" data-logo="${marque('img/logo-grand.webp')}"></canvas>` : ''}${allure ? '<canvas id="torche" aria-hidden="true"></canvas>' : ''}<header><div class="large">
 <a href="/" aria-label="Accueil"><img src="${marque(sombre ? 'img/logo-illegal.webp' : 'img/logo.png')}" alt="Vice Horizon" width="74" height="52"></a>
 <nav>${MENU.map(l => lien(l, url)).join('')}</nav>
 ${discord('Discord', 'btn rose')}
</div></header>
${corps}
<footer>${url === '/' ? '' : `<div class="ville-nuit"><img src="${marque('img/marina.webp')}" alt="" width="2000" height="980" loading="lazy"></div>`}<div class="large">
 <div class="marque"><a href="/" aria-label="Accueil"><img src="${marque(sombre ? 'img/logo-illegal.webp' : 'img/logo.png')}" alt="Vice Horizon" width="137" height="96" loading="lazy"></a><p>Serveur FiveM français, roleplay sérieux.</p></div>
 <div><h2>Le serveur</h2>${[MENU[0], MENU[1], ['/reglement/legal/', 'Règlement légal'], ['/reglement/illegal/', 'Règlement illégal'], ['/reglement/morts/', 'Morts RP et wipe'], MENU[2]].map(l => lien(l)).join('')}</div>
 <div><h2>Informations</h2>${LEGAL.map(l => lien(l)).join('')}</div>
 <div class="venir"><h2>Nous rejoindre</h2>${discord('Rejoindre le Discord', 'btn rose')}<a href="mailto:vicehorizonroleplay@gmail.com">vicehorizonroleplay@gmail.com</a></div>
 <p class="legal">Vice Horizon RP est un projet de joueurs. Il n'est ni approuvé, ni sponsorisé, ni endossé par Rockstar Games, Take-Two Interactive ou Cfx.re.</p></div></footer>
<script src="${marque('site.js')}"></script>${url === '/' ? ['tete.js', 'ville.js', 'scenes.js'].map(f => `<script src="${marque(f)}"></script>`).join('') : allure ? `<script src="${marque(sombre ? 'illegal.js' : 'legal.js')}"></script>` : ''}
</body></html>
`
  const f = path.join(sortie, url.endsWith('/') ? `${url}index.html` : url)
  fs.mkdirSync(path.dirname(f), { recursive: true })
  fs.writeFileSync(f, html)
}

// Les pages ---------------------------------------------------------------------------------

fs.rmSync(sortie, { recursive: true, force: true })
for (const f of ['img', 'police', 'style.css', 'site.js', 'tete.js', 'ville.js', 'scenes.js', 'ouverture.js', 'torche.js', 'illegal.js', 'legal.js']) fs.cpSync(ici(f), path.join(sortie, f), { recursive: true })

const PLANS = [
  ['mapping', 'Mapping et imports', 'Des dizaines de lieux ajoutés à la carte et de véhicules importés, à conduire et à préparer en atelier.', '#33186e'],
  ['police', 'Police et secours', 'LSPD, BCSO, SAMS et pompiers. Patrouilles, dispatch, interventions et enquêtes.', '#12397f'],
  ['braquage', 'Illégal', 'Gangs, territoires et braquages à préparer en équipe.', '#7d1322'],
  ['lowrider', 'Custom', 'Un atelier tenu par des joueurs : peinture, moteur, suspensions.', '#07626b'],
  ['cafe', 'Commerces', 'Restaurants, concession, salon de coiffure, tatoueur : chaque patron gère son affaire.', '#b2480f'],
  ['route', 'Hors de la ville', 'Pêche, chasse, camping et postes de contrôle sur les routes du désert.', '#8a2446'],
]
page('/', 'Vice Horizon RP, serveur FiveM français', 'Serveur FiveM français. Roleplay sérieux, entrée par notre Discord.', `<main>
 <section class="tete">
  <img src="${marque('img/neon.jpg')}" alt="Une voiture en plein drift, dans la fumée, entourée du nom Vice Horizon en néon" width="1920" height="1080">
  <video muted loop playsinline aria-hidden="true" data-film="${marque('img/neon.mp4')}" data-petit="${marque('img/neon-petit.mp4')}"></video><canvas id="neon" aria-hidden="true"></canvas>
  <div class="large"><h1 class="lu">Vice Horizon RP</h1><p>Serveur FiveM français.<br>Roleplay sérieux, entrée par notre Discord.</p>
   <div class="actions"><a class="btn rose" href="#entrer">Rejoindre la ville</a>${FILM ? '<button class="btn clair" id="voir">Bande-annonce</button>' : ''}</div></div>
 </section>
 <section class="ville" id="vivre" aria-label="Ce qu'on peut y vivre"><canvas id="scenes" aria-hidden="true"></canvas><div class="large"><h2>Ce qu'on peut y vivre</h2></div>
  <div class="plans">${PLANS.map(p => `
   <figure data-fond="${p[3]}" data-scene="${p[0]}" data-plan="${marque(`img/${p[0]}-plan.webp`)}"><div class="vue"><img src="${marque(`img/${p[0]}.${p[0] === 'mapping' ? 'webp' : 'jpg'}`)}" alt="" width="1600" height="686" loading="lazy"></div><figcaption><h3>${p[1]}</h3><p>${p[2]}</p></figcaption></figure>`).join('')}
  </div>
  <div class="tourner" hidden><button type="button" data-pas="-1" aria-label="Scène précédente">←</button><button type="button" data-pas="1" aria-label="Scène suivante">→</button><span aria-hidden="true"></span></div>
 </section>
 <section class="entrer" id="entrer">
  <div class="marina"><picture><source media="(max-aspect-ratio:3/2)" srcset="${marque('img/entree-haute.jpg')}"><img src="${marque('img/entree.jpg')}" alt="La marina de nuit, avec « Entrer en ville » en néon dans le ciel" width="1920" height="1000" loading="lazy"></picture>
   <canvas id="entree" aria-hidden="true" data-marina="${marque('img/marina-nette.webp')}" data-plans="${marque('img/marina-plans.webp')}"></canvas>
   <h2 class="lu">Entrer en ville</h2>${discord('Ouvrir le Discord <span aria-hidden="true">→</span>', 'btn rose') || '<p><strong>Le lien du Discord arrive bientôt.</strong></p>'}</div>
  <ol class="large">
   <li><h3>Rejoignez le Discord</h3><p>C'est là que sont le staff, les annonces et les tickets. Il vous faut GTA V sur PC et FiveM.</p></li>
   <li><h3>Acceptez le <a href="/reglement/">règlement</a></h3><p>Dans le salon « devenir-citoyen ». Vous recevez le rôle Citoyen.</p></li>
   <li><h3>Connectez-vous</h3>${C.connexion ? `<p>Dans FiveM, touche F8, puis collez cette ligne&nbsp;:</p><div class="adresse"><code id="cx">${e(C.connexion)}</code><button class="btn" id="copier">Copier</button></div>` : "<p>Dans FiveM, avec l'adresse donnée sur le Discord.</p>"}</li>
  </ol></section>
 <div class="vide"></div>
</main>${FILM ? '<dialog id="film" aria-label="Bande-annonce"><video controls playsinline preload="none" src="/img/bande-annonce.mp4"></video><button class="btn rose" id="fermer">Fermer</button></dialog>' : ''}`)

// Les deux règlements, l'un à côté de l'autre.
const ongletsRegles = u => `<div class="onglets">${[['/reglement/', 'Général'], ['/reglement/legal/', 'Légal'], ['/reglement/illegal/', 'Illégal'], ['/reglement/morts/', 'Morts RP et wipe']].map(([l, n]) => `<a href="${l}"${l === u ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div>`
const [DEBUT, ...R] = reglement()
page('/reglement/', 'Règlement, Vice Horizon RP', "Le règlement complet de Vice Horizon RP. En entrant en ville, vous l'acceptez.", `<main class="large page general">${ongletsRegles('/reglement/')}<h1>Règlement</h1><div class="intro">${DEBUT.html}</div>
<div class="regles"><aside>${R.map((x, i) => `<a href="#c${i}">${e(x.nom)}</a>`).join('')}</aside>
<div>${R.map((x, i) => `<section id="c${i}"><h2>${e(x.nom)}</h2>${x.html}</section>`).join('')}</div></div>
</main>`)

// legal.txt, illegal.txt et morts.txt : « # Chapitre », « - » règle, « -- » détail de la règle du dessus, « ! » phrase mise en avant.
// Un article cité (« article 4.4 ») mène au règlement général.
function regles(fichier) {
  const texte = t => e(t).replace(/article (\d+)\.(\d+)/g, '<a href="/reglement/#a$1-$2">$&</a>')
  const l = [{ nom: '', html: '' }]
  let puce = 0
  const fermer = n => { while (puce > n) { l.at(-1).html += '</li></ul>'; puce-- } }
  for (const t of lire(ici(fichier)).split(/\r?\n/).map(x => x.trim()).filter(Boolean)) {
    const n = t.startsWith('-- ') ? 2 : t.startsWith('- ') ? 1 : 0
    if (!n) {
      fermer(0)
      if (t.startsWith('# ')) l.push({ nom: t.slice(2), html: '' })
      else l.at(-1).html += t.startsWith('! ') ? `<p class="fort">${texte(t.slice(2))}</p>` : `<p>${texte(t)}</p>`
      continue
    }
    fermer(n)
    l.at(-1).html += puce === n ? `</li><li>${texte(t.slice(n + 1))}` : `<ul><li>${texte(t.slice(n + 1))}`
    puce = n
  }
  fermer(0)
  return l
}
const corpsRegles = ([debut, ...l]) => `<div class="intro">${debut.html}</div>
<div class="regles"><aside>${l.map((x, i) => `<a href="#c${i}">${e(x.nom)}</a>`).join('')}</aside>
<div>${l.map((x, i) => `<section id="c${i}"><h2>${e(x.nom)}</h2>${x.html}</section>`).join('')}</div></div>`
// Une page avec sa scène animée en haut : illegal.js ou legal.js.
const pageScene = (url, fichier, titre, phrase, texte, allure, image, logo, plan) => page(url, `${titre}, Vice Horizon RP`, texte, `<main>
<section class="ombre"><img class="scene" src="${marque(image)}" alt=""><canvas id="nuit" aria-hidden="true"${plan ? ` data-plan="${marque(plan)}"` : ''}></canvas><div class="large"><img src="${marque(logo)}" alt="" width="${allure === 'azur' ? 1100 : 440}" height="${allure === 'azur' ? 831 : 302}"><div><h1>${titre}</h1><p>${phrase}</p></div></div></section>
<div class="large page">${ongletsRegles(url)}${corpsRegles(regles(fichier))}</div>
</main>`, allure)
pageScene('/reglement/legal/', 'legal.txt', 'Règlement légal', 'Au service de la ville.', 'Entreprises, police, secours, véhicules : les règles du légal sur Vice Horizon RP.', 'azur', 'img/police.jpg', 'img/logo-grand.webp', 'img/police-plan.webp')
pageScene('/reglement/illegal/', 'illegal.txt', 'Règlement illégal', 'RP is RP.', "Braquages, gangs, laboratoires, conflits : les règles de l'illégal sur Vice Horizon RP.", 'sombre', 'img/illegal.jpg', 'img/logo-illegal.webp')
page('/reglement/morts/', 'Morts RP et wipe, Vice Horizon RP', 'Quand un personnage meurt pour de bon, et comment repartir de zéro sur Vice Horizon RP.', `<main class="large page general">${ongletsRegles('/reglement/morts/')}<h1>Morts RP et wipe</h1>${corpsRegles(regles('morts.txt'))}
</main>`)

// Les rayons de la boutique en jeu. À changer si elle vend autre chose.
const RAYONS = [
  ['car', 'Véhicules', 'Couleur au choix. Chacun s\'essaie gratuitement avant de payer.'],
  ['house', 'Logements', 'À vous, sans loyer.'],
  ['paw-print', 'Animaux', 'Un compagnon à vos côtés, avec le nom que vous voulez.'],
  ['rectangle-ellipsis', 'Plaques', 'Vos lettres sur un de vos véhicules.'],
]
page('/boutique/', 'Boutique, Vice Horizon RP', 'Les packs de coins de Vice Horizon RP, à dépenser en jeu.', `<main class="large page"><h1>Boutique</h1><p class="gris">Prenez des coins ici, dépensez-les en ville.</p>
<section id="packs" class="packs" aria-live="polite"><p class="gris">Chargement des packs…</p></section>
<noscript><p>Activez JavaScript pour voir les packs.</p></noscript>
<section class="bloc"><h2>Ce que vos coins achètent</h2><ul class="rayons">${RAYONS.map(r => `<li>${icone(r[0])}<div><h3>${r[1]}</h3><p>${r[2]}</p></div></li>`).join('')}</ul></section>
<section class="bloc"><h2>Comment ça marche</h2><ol class="etapes">
 <li><h3>Choisissez un pack</h3><p>Le paiement se fait sur Tebex. Connectez-vous avec le compte Cfx.re qui vous sert à jouer.</p></li>
 <li><h3>Recevez vos coins</h3><p>Ils arrivent tout seuls. Le solde suit votre compte, pas votre personnage.</p></li>
 <li><h3>Dépensez-les en jeu</h3><p>Écrivez <code>/boutique</code>, ou Alt + clic sur vous, puis Boutique.</p></li>
</ol></section>
<section class="bloc texte"><h2>Bon à savoir</h2>
<p>Un véhicule, un logement ou un animal de la boutique ne se revend pas contre l'argent du jeu.</p>
<p>Si un paiement est remboursé, les coins du pack sont repris, même déjà dépensés.</p>
<p>Un souci avec un achat ? Ouvrez un ticket sur ${discord('notre Discord', '') || 'notre Discord'}.</p></section>
</main>`)

// legal/*.txt : « # Titre », « - » pour une liste, [texte](/page/) pour un lien. Les adresses deviennent des liens toutes seules.
const riche = t => e(t)
  .replace(/\[([^\]]+)\]\((\/[a-z-]*\/)\)/g, '<a href="$2">$1</a>')
  .replace(/https:\/\/[\w./-]*[\w/]/g, '<a href="$&" rel="noopener">$&</a>')
  .replace(/[\w.]+@[\w.]+\w/g, '<a href="mailto:$&">$&</a>')
function legal(url, titre, resume) {
  let html = '', liste = false
  for (const t of lire(ici(`legal${url.slice(0, -1)}.txt`)).split(/\r?\n/).map(x => x.trim()).filter(Boolean)) {
    const puce = t.startsWith('- ')
    if (puce !== liste) { html += puce ? '<ul>' : '</ul>'; liste = puce }
    html += puce ? `<li>${riche(t.slice(2))}</li>` : t.startsWith('# ') ? `<h2>${e(t.slice(2))}</h2>` : `<p>${riche(t)}</p>`
  }
  if (!html) throw new Error(`Texte absent : legal${url}`)
  page(url, `${titre}, Vice Horizon RP`, resume, `<main class="large page texte"><h1>${titre}</h1>${html}${liste ? '</ul>' : ''}</main>`)
}
legal('/mentions-legales/', 'Mentions légales', 'Éditeur, hébergeur et responsabilités.')
legal('/conditions/', "Conditions générales d'utilisation", "Les règles d'utilisation du site, du serveur et des espaces de Vice Horizon RP.")
legal('/confidentialite/', 'Politique de confidentialité', 'Les données utilisées par Vice Horizon RP, et vos droits.')
legal('/cookies/', 'Politique relative aux cookies', 'Les cookies sur le site de Vice Horizon RP.')

page('/404.html', 'Page introuvable, Vice Horizon RP', "Cette page n'existe pas.", `<main class="large page"><h1>Page introuvable</h1><p class="gris">L'adresse a changé ou n'existe pas.</p><p><a class="btn rose" href="/">Revenir à l'accueil</a></p></main>`)

console.log(`Site écrit dans sortie/ : ${R.reduce((n, c) => n + c.regles, 0)} règles.`)
