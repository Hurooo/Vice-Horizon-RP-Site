{
const $ = i => document.getElementById(i);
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
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
// L'en-tête devient du verre dès qu'on descend.
const entete = document.querySelector('header'), verre = () => entete.classList.toggle('verre', scrollY > 40);
addEventListener('scroll', verre, { passive: true }); verre();
const menu = $('menu');
menu.addEventListener('click', e => { if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover(); });

// La vidéo d'accueil : la bonne taille, seulement si on peut la montrer, arrêtée quand on ne la voit pas.
const heros = document.querySelector('.heros video'), bouton = $('pause');
if (heros && !calme && !navigator.connection?.saveData) {
    let voulue = true;
    const l = innerWidth * Math.min(devicePixelRatio, 2);
    heros.src = innerWidth < 900 ? heros.dataset.petit : l > 2000 ? heros.dataset.grand : heros.dataset.moyen;
    heros.addEventListener('playing', () => { heros.classList.add('pret'); bouton.hidden = false; }, { once: true });
    new IntersectionObserver(x => { if (x.at(-1).isIntersecting && voulue) heros.play().catch(() => {}); else heros.pause(); }).observe(heros);
    bouton.onclick = () => { voulue = !voulue; if (voulue) heros.play(); else heros.pause(); bouton.textContent = voulue ? 'Arrêter la vidéo' : 'Relancer la vidéo'; };
}

// Ce qui est plus bas que l'écran arrive en douceur quand on y descend. Sans JavaScript, tout est déjà visible.
if (!calme && 'IntersectionObserver' in window) {
    const voir = new IntersectionObserver(l => l.filter(x => x.isIntersecting).forEach((x, i) => {
        voir.unobserve(x.target);
        x.target.style.transitionDelay = `${Math.min(i, 5) * 90}ms`;
        x.target.classList.remove('attend');
        setTimeout(() => { x.target.classList.remove('vient'); x.target.style.transitionDelay = ''; }, 1300);
    }), { rootMargin: '0px 0px -8% 0px' });
    const cibles = [...document.querySelectorAll('.univers h2, .univers p, .services dl > div, .illegal h2, .illegal li, .fiche, .deux > div, .enseignes dl > div, .loisirs dl > div, .touche, .actus li, .entrer li, .bloc h2, .rayons li, .etapes li')];
    for (const x of cibles.filter(x => x.getBoundingClientRect().top > innerHeight)) { x.classList.add('vient', 'attend'); voir.observe(x); }
}

// Le chapitre qu'on lit est marqué dans le sommaire.
const liens = [...document.querySelectorAll('.regles aside a')];
if (liens.length) {
    const sections = liens.map(a => $(a.hash.slice(1)));
    const marquer = () => {
        const n = Math.max(0, sections.findLastIndex(x => x.getBoundingClientRect().top < innerHeight * .3));
        liens.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    addEventListener('scroll', marquer, { passive: true }); marquer();
}
}
