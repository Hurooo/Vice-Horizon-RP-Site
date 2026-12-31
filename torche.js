// L'entrée du règlement illégal : le noir, une lampe torche qui fouille la page, puis la lumière qui revient en grésillant.
// Une fois par visite, jamais pour ceux qui ont demandé moins d'animations. Un clic, une touche ou un défilement la passe.
{
const racine = document.documentElement;
let vue = true; try { vue = sessionStorage.torche === '1'; } catch { /* navigation privée stricte : on s'en passe */ }
if (!vue && !location.hash && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    racine.classList.add('torche');
    addEventListener('DOMContentLoaded', () => {
        const toile = document.getElementById('torche'), x = toile.getContext('2d'), FINESSE = 3, gestes = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
        let w, h, etapes, debut = performance.now(), fini = false;
        const milieu = (s, dx = .5, dy = .5) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width * dx, r.top + r.height * dy]; };
        // Où va la lampe : [moment, x, y, rayon]. Les braqueurs, le titre, puis le logo.
        const tailler = () => {
            w = innerWidth; h = innerHeight; toile.width = Math.ceil(w / FINESSE); toile.height = Math.ceil(h / FINESSE);
            const r = Math.max(120, Math.min(w, h) * .24), scene = milieu('.ombre', w < 820 ? .62 : .8, w < 820 ? .55 : .5), titre = milieu('.ombre h1'), logo = milieu('.ombre .large img');
            etapes = [[0, w * 1.1, -r, r], [.55, ...scene, r], [1.05, scene[0] - r * .12, scene[1] + r * .08, r * 1.1], [1.6, ...titre, r * 1.15], [2.1, ...logo, r * 1.35], [2.6, ...logo, r * 1.45]];
        };
        const finir = () => { if (fini) return; fini = true; try { sessionStorage.torche = '1'; } catch { /* tant pis */ } racine.classList.remove('torche', 'avant'); toile.remove(); removeEventListener('resize', tailler); for (const n of gestes) removeEventListener(n, finir); };
        const image = ms => {
            if (fini) return; const t = window.TORCHE ?? (ms - debut) / 1000; if (t > 3.2) return finir();
            const i = Math.max(1, etapes.findIndex(e => e[0] > t)), a = etapes[(i || 1) - 1], b = t >= 2.6 ? etapes[5] : etapes[i], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0] || 1))), d = k * k * (3 - 2 * k);
            racine.classList.toggle('avant', t < 1.1);          // le visage d'abord, le titre ensuite
            // La main tremble un peu.
            const lx = a[1] + (b[1] - a[1]) * d + Math.sin(t * 9) * 5, ly = a[2] + (b[2] - a[2]) * d + Math.cos(t * 7.3) * 5, r = a[3] + (b[3] - a[3]) * d;
            // La lampe s'allume avec un raté ; à la fin, le plafonnier grésille deux fois puis tient.
            const lampe = t < .12 ? 1 : t < .2 ? .15 : 1, noir = t < 2.35 ? 1 : t < 2.43 ? .35 : t < 2.58 ? .95 : t < 2.65 ? .25 : t < 2.78 ? .8 : Math.max(0, .45 * (1 - (t - 2.78) / .4));
            x.setTransform(1 / FINESSE, 0, 0, 1 / FINESSE, 0, 0); x.globalCompositeOperation = 'copy'; x.fillStyle = `rgba(0,0,0,${.985 * noir})`; x.fillRect(0, 0, w, h);
            const trou = x.createRadialGradient(lx, ly, 0, lx, ly, r * 1.5); trou.addColorStop(0, `rgba(0,0,0,${lampe})`); trou.addColorStop(.5, `rgba(0,0,0,${.93 * lampe})`); trou.addColorStop(.66, `rgba(0,0,0,${.45 * lampe})`); trou.addColorStop(1, 'rgba(0,0,0,0)');
            x.globalCompositeOperation = 'destination-out'; x.fillStyle = trou; x.fillRect(0, 0, w, h);
            const halo = x.createRadialGradient(lx, ly, 0, lx, ly, r); halo.addColorStop(0, `rgba(255,246,226,${.2 * lampe * noir})`); halo.addColorStop(.6, `rgba(255,240,214,${.09 * lampe * noir})`); halo.addColorStop(1, 'rgba(255,240,214,0)');
            x.globalCompositeOperation = 'source-over'; x.fillStyle = halo; x.fillRect(0, 0, w, h);
            requestAnimationFrame(image);
        };
        tailler(); toile.style.background = 'none'; addEventListener('resize', tailler); for (const n of gestes) addEventListener(n, finir, { passive: true }); requestAnimationFrame(image);
    });
}
}
