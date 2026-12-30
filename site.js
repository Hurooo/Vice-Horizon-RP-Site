{
const $ = i => document.getElementById(i);
const direct = $('direct');
const voirEtat = async () => {
    if (document.hidden) return;
    try {
        const s = await (await fetch('/api/etat')).json();
        direct.hidden = !s.regle;
        direct.classList.toggle('ferme', !s.ouvert);
        $('nb').textContent = s.joueurs; $('mot').textContent = s.joueurs > 1 ? 'joueurs' : 'joueur';
        $('jauge').max = Math.max(1, s.max); $('jauge').value = s.joueurs; $('heure').textContent = s.heure;
    } catch { /* on garde ce qui est affiché */ }
};
if (direct) { voirEtat(); setInterval(voirEtat, 60000); }

const packs = $('packs');
const el = (nom, texte, classe) => { const x = document.createElement(nom); x.textContent = texte; if (classe) x.className = classe; return x; };
if (packs) (async () => {
    let r = { etat: 'panne', packs: [] };
    try { r = await (await fetch('/api/boutique')).json(); } catch { /* dit plus bas */ }
    if (!r.packs.length) return packs.replaceChildren(el('p', r.etat === 'panne' ? 'Les packs ne répondent pas pour le moment. Réessayez dans quelques minutes.' : 'Les packs de coins arrivent bientôt. Ils seront annoncés sur le Discord.', 'attente'));
    packs.replaceChildren(...r.packs.map(p => {
        const a = el('article', ''), l = el('a', 'Acheter', 'btn rose');
        l.href = p.lien; l.rel = 'noopener'; l.setAttribute('aria-label', `Acheter ${p.nom} sur Tebex`);
        a.append(el('h2', p.nom), el('p', new Intl.NumberFormat('fr-FR', { style: 'currency', currency: p.devise }).format(p.prix), 'prix'), l);
        return a;
    }));
})();

const film = $('film'), video = film && film.querySelector('video');
if (film) {
    $('voir').onclick = () => { film.showModal(); video.play().catch(() => {}); };
    $('fermer').onclick = () => film.close();
    film.onclick = e => e.target === film && film.close();
    film.onclose = () => video.pause();
}
const copier = $('copier');
if (copier) copier.onclick = async () => {
    try { await navigator.clipboard.writeText($('cx').textContent); copier.textContent = 'Copié'; }
    catch { getSelection().selectAllChildren($('cx')); copier.textContent = 'Sélectionné'; }
    setTimeout(() => copier.textContent = 'Copier', 1800);
};
// Pas de vidéo qui tourne pour ceux qui ont demandé moins d'animations.
const fond = document.querySelector('.tete video');
if (fond && matchMedia('(prefers-reduced-motion:reduce)').matches) { fond.autoplay = false; fond.pause(); }
}
