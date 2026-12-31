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
// Pas de vidéo qui tourne pour ceux qui ont demandé moins d'animations.
const fond = document.querySelector('.tete video');
if (fond && calme) { fond.autoplay = false; fond.pause(); }

// La vitrine : une scène à la fois. Flèches, clic sur la suivante, clavier ou doigt. Elle avance seule jusqu'au premier geste.
const ville = $('vivre');
if (ville) {
    const scenes = [...ville.querySelectorAll('figure')], barre = ville.querySelector('.tourner');
    let n = 0, visible = false, seule = !calme, depart = null;
    const montrer = i => {
        n = (i + scenes.length) % scenes.length;
        scenes.forEach((x, k) => {
            const d = (k - n + scenes.length) % scenes.length;
            x.className = d === 0 ? 'la' : d === 1 ? 'apres' : d === scenes.length - 1 ? 'avant' : '';
            x.querySelector('img').loading = 'eager';
        });
        ville.style.setProperty('--scene', scenes[n].dataset.fond);
        barre.lastElementChild.textContent = `${n + 1} / ${scenes.length}`;
    };
    const geste = i => { seule = false; montrer(i); };
    ville.classList.add('vitrine'); barre.hidden = false; montrer(0);
    barre.onclick = e => e.target.dataset.pas && geste(n + +e.target.dataset.pas);
    scenes.forEach((x, k) => x.querySelector('.vue').onclick = () => k !== n && geste(k));
    ville.onkeydown = e => { const p = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (p) geste(n + p); };
    ville.addEventListener('pointerdown', e => depart = e.pointerType === 'mouse' ? null : e.clientX);
    ville.addEventListener('pointerup', e => { const d = depart === null ? 0 : e.clientX - depart; depart = null; if (Math.abs(d) > 45) geste(n + (d < 0 ? 1 : -1)); });
    if (!calme) ville.addEventListener('pointermove', e => {
        ville.style.setProperty('--x', (e.clientX / innerWidth - .5) * 2); ville.style.setProperty('--y', ((e.clientY - ville.getBoundingClientRect().top) / ville.offsetHeight - .5) * 2);
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(l => visible = l[0].isIntersecting, { threshold: .5 }).observe(ville);
    setInterval(() => { if (seule && visible && !document.hidden && !ville.matches(':focus-within')) montrer(n + 1); }, 5000);
}

// Ce qui est plus bas que l'écran arrive en douceur quand on y descend. Sans JavaScript, tout est déjà visible.
if (!calme && 'IntersectionObserver' in window) {
    const voir = new IntersectionObserver(l => l.filter(x => x.isIntersecting).forEach((x, i) => {
        voir.unobserve(x.target);
        x.target.style.transitionDelay = `${Math.min(i, 5) * 90}ms`;
        x.target.classList.remove('attend');
        setTimeout(() => { x.target.classList.remove('vient'); x.target.style.transitionDelay = ''; }, 1300);
    }), { rootMargin: '0px 0px -8% 0px' });
    const cibles = [...document.querySelectorAll('.entrer li, .regles section, .bloc h2, .rayons li, .etapes li, footer .large > div')];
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
