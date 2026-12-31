// La page d'accueil. Tout ce qui est écrit ici existe sur le serveur (README de ViceHorizonRP et règlement) : ne rien ajouter sans vérifier.
module.exports = ({ e, marque, discord, C, FILM, actualites }) => {
const photo = (nom, alt, tailles, h = 686) => `<img src="${marque(`img/${nom}-1600.webp`)}" srcset="${marque(`img/${nom}-900.webp`)} 900w, ${marque(`img/${nom}-1600.webp`)} 1600w" sizes="${tailles}" alt="${e(alt)}" width="1600" height="${h}" loading="lazy" decoding="async">`
const liste = l => `<dl>${l.map(([n, t]) => `<div><dt>${e(n)}</dt><dd>${e(t)}</dd></div>`).join('')}</dl>`

const SERVICES = [
  ['Police et shérif', "Patrouilles, contrôles et enquêtes. Un tir laisse des douilles, une plaie laisse du sang, un crochetage laisse des empreintes : la scène parle à qui sait la lire."],
  ['Secours', "Une jambe touchée fait boiter, un bras blessé fait trembler la visée. Une blessure grave reste tant qu'un médecin ne l'a pas soignée."],
  ['Pompiers', 'Incendies, accidents, conducteurs coincés. Les appels des joueurs passent toujours en premier.'],
  ['Justice', "Plaintes, gardes à vue et avocats. C'est aussi elle qui célèbre les mariages, où vous voulez."],
  ['Gouvernement', 'Les habitants votent. La personne élue dirige la ville jusqu\'à la prochaine élection.'],
  ['Intérim', "Pas encore de métier ? L'agence propose des missions, à faire seul ou en équipe."],
]
const COUPS = ['Braquages', 'Cambriolages', 'Go Fast', 'Conteneurs', 'Laboratoires', 'Territoires']
const ENSEIGNES = [
  ['Restaurants', 'Une carte, une cuisine, un comptoir et des livraisons en ville.'],
  ['Vignoble', 'Du raisin à la bouteille, en passant par le tonneau.'],
  ['Fonderie', 'Fer, cuivre, aluminium : le métal passe au four, la pièce part chez le client.'],
  ['Boîte de nuit', 'Des platines, une piste et un carré VIP.'],
  ['Agence immobilière', 'Des visites, des baux à signer et des logements à meubler.'],
  ['Weazel News', 'La rédaction de la ville. Un journal paraît chaque matin.'],
  ['Pawn shop', 'Il achète, il prête sur gage et remplit sa vitrine.'],
  ['Taxis et stations', 'Des clients à conduire, des citernes à livrer.'],
]
const LOISIRS = [
  ['Pêche', 'Côte, lac, rivière ou large : les espèces changent.'],
  ['Chasse et camping', 'Un permis, un fusil, une tente et la nuit dehors.'],
  ['Maze Bank Arena', 'La grande salle de la ville.'],
  ['Cinéma', 'Trois cinémas où regarder un film ensemble.'],
  ['Paintball', 'Sous terre, à Grapeseed.'],
  ['Bars', 'Billard, fléchettes, poker et bras de fer.'],
  ['Visites hantées', 'Menées par une agence de joueurs.'],
  ['Événements', 'Courses, chasses au trésor, tournois et concerts.'],
]
const TOUCHES = [
  [['F1'], 'Un vrai téléphone', "Appels, messages, banque, petites annonces, demandes aux entreprises. On marche en le regardant, on choisit son fond et ses icônes."],
  [['F4'], 'Une tablette de travail', 'Équipe, factures, contrats, dossiers : elle montre à chacun ce que son métier et son grade permettent.'],
  [['Alt', 'clic'], 'Aucune commande à retenir', "Cliquez sur une personne, un véhicule ou un objet : ce que vous pouvez en faire s'affiche."],
]

return `<main id="contenu">
<section class="heros">
 <div class="ecran"><img src="${marque('img/heros.webp')}" alt="Une voiture part en glisse sur le port, à la tombée de la nuit" width="1920" height="1080" fetchpriority="high">
  <video muted loop playsinline aria-hidden="true" tabindex="-1" data-moyen="${marque('img/anneau.mp4')}" data-petit="${marque('img/anneau-petit.mp4')}"></video><canvas id="neon" aria-hidden="true"></canvas></div>
 <div class="large"><div><h1>Faites vivre quelqu'un.</h1>
  <p>Vice Horizon est un serveur FiveM français de roleplay sérieux. Une ville d'aujourd'hui, un téléphone, un travail, et des ennuis.</p></div>
  <div class="actions"><a class="btn rose" href="#ville">Découvrir la ville</a>${discord('Rejoindre le Discord', 'btn verre')}${FILM ? '<button class="btn verre" id="voir">Bande-annonce</button>' : ''}</div></div>
 <button class="pause" id="pause" type="button" hidden>Arrêter la vidéo</button>
</section>

<section class="univers" id="ville"><div class="large">
 <h2>Une ville inspirée de Miami, en 2027.</h2>
 <p>Les institutions, les entreprises, les organisations et les habitants y écrivent l'histoire ensemble. Elle a ses figures, ses événements et sa mémoire. Il y manque votre personnage.</p></div>
 <figure class="fenetre">${photo('mapping', 'Un carrefour bordé de palmiers, éclairé en violet la nuit', '100vw', 850)}</figure>
</section>

<section class="services" id="metiers"><div class="large">
 <figure>${photo('police', 'Un policier de dos devant sa voiture, sous un échangeur', '(max-width:900px) 100vw, 45vw')}</figure>
 <div><h2>Servir la ville</h2>${liste(SERVICES)}</div></div>
</section>

<section class="illegal" id="illegal"><div class="fond">${photo('braquage', '', '100vw')}</div><div class="large">
 <div><h2>Ou vivre contre elle</h2><p>Gangs, clubs de motards et organisations tiennent leur quartier, leur laboratoire et leur parole. Pirater, percer, crocheter : chaque coup se joue à la main, jamais au hasard.</p>
  <a class="fleche" href="/reglement/illegal/">Lire le règlement illégal</a></div>
 <ul>${COUPS.map(c => `<li>${c}</li>`).join('')}</ul></div>
</section>

<section class="auto" id="automobile"><div class="large">
 <h2>L'automobile, jusqu'au carnet d'entretien</h2>
 <figure>${photo('lowrider', 'Un lowrider qui saute, les roues avant en l\'air', '(max-width:1280px) 100vw, 1200px')}
  <div class="fiche"><h3>Carnet d'entretien</h3><table><tbody><tr><th scope="row">Vidange</th><td>tous les 900 km</td></tr><tr><th scope="row">Pneus</th><td>tous les 1 200 km</td></tr><tr><th scope="row">Plaquettes</th><td>tous les 2 000 km</td></tr></tbody></table></div></figure>
 <div class="deux"><div><h3>En concession</h3><p>Le vendeur vous prête un essai, vous choisissez votre plaque, et vous payez en une, quatre ou huit fois. Des véhicules importés sont au catalogue.</p></div>
  <div><h3>À l'atelier</h3><p>Le mécano vous tend sa tablette : vous essayez les pièces sur votre voiture avant de payer. Il les monte ensuite une par une.</p></div></div></div>
</section>

<section class="enseignes" id="entreprises"><div class="large">
 <div class="titre"><h2>Chaque enseigne a un patron</h2><p>Une équipe à recruter, une caisse à tenir, des factures et des contrats à signer.</p>
  <figure>${photo('cafe', 'Un homme en survêtement devant les boutiques du front de mer', '(max-width:900px) 100vw, 40vw')}</figure></div>
 ${liste(ENSEIGNES)}</div>
</section>

<section class="loisirs" id="activites"><figure class="fenetre">${photo('route', 'Une voiture rouge poursuivie sur une route du désert', '100vw')}</figure><div class="large">
 <h2>Et quand la journée est finie</h2>${liste(LOISIRS)}</div>
</section>

<section class="touches" id="systemes"><div class="large">
 <h2>Des systèmes écrits pour cette ville</h2>
 ${TOUCHES.map(([k, n, t]) => `<div class="touche"><div aria-hidden="true">${k.map(x => `<kbd>${x}</kbd>`).join('<span>+</span>')}</div><h3>${n}</h3><p>${e(t)}</p></div>`).join('')}</div>
</section>

${actualites.length ? `<section class="actus" id="actualites"><div class="large"><h2>Ce qui vient de changer</h2><ul>${actualites.map(a => `<li><time datetime="${a.iso}">${a.jour}</time><h3>${e(a.titre)}</h3>${a.detail ? `<p>${e(a.detail)}</p>` : ''}</li>`).join('')}</ul></div></section>` : ''}

<section class="entrer" id="rejoindre">
 <div class="marina"><picture><source media="(max-aspect-ratio:3/2)" srcset="${marque('img/entree-haute.jpg')}"><img src="${marque('img/entree.jpg')}" alt="La marina de nuit, avec « Entrer en ville » en néon dans le ciel" width="1920" height="1000" loading="lazy"></picture>
  <canvas id="entree" aria-hidden="true" data-marina="${marque('img/marina-nette.webp')}" data-plans="${marque('img/marina-plans.webp')}"></canvas>
  <h2 class="lu">Entrer en ville</h2>${discord('Rejoindre le Discord', 'btn rose') || '<p><strong>Le lien du Discord arrive bientôt.</strong></p>'}</div>
 <div class="large"><ol>
  <li><h3>Rejoignez le Discord</h3><p>C'est là que sont le staff, les annonces et les tickets.</p></li>
  <li><h3>Acceptez le <a href="/reglement/">règlement</a></h3><p>Dans le salon « devenir-citoyen ». Le rôle Citoyen arrive tout de suite et ouvre le serveur.</p></li>
  <li><h3>Connectez-vous</h3>${C.connexion ? `<p>Dans FiveM, touche F8, puis collez cette ligne&nbsp;:</p><div class="adresse"><code id="cx">${e(C.connexion)}</code><button class="btn" id="copier">Copier</button></div>` : "<p>Lancez Discord, puis FiveM, avec l'adresse donnée sur le Discord.</p>"}</li></ol>
  <div class="prevoir"><h3>À prévoir</h3><ul><li>GTA V sur PC et FiveM</li><li>Un micro correct, sans bruit de fond</li><li>Parler français en jeu</li></ul></div></div>
</section>
</main>${FILM ? '<dialog id="film" aria-label="Bande-annonce"><video controls playsinline preload="none" src="/img/bande-annonce.mp4"></video><button class="btn rose" id="fermer">Fermer</button></dialog>' : ''}`
}
