// L'entrée du règlement illégal : le noir, une lampe torche qui fouille la page, puis la lumière qui revient en grésillant.
// Les autres pages prennent le même chemin. Légal : le projecteur de l'hélico et les gyrophares. Général : deux phares qui arrivent. Morts : le cœur qui bat, puis la ligne plate.
// Une fois par visite, jamais pour ceux qui ont demandé moins d'animations. Un clic, une touche ou un défilement la passe.
{
const racine = document.documentElement, PAGE = location.pathname.match(/\/reglement\/(\w+)/)?.[1] ?? 'general', LEGAL = PAGE === 'legal', AUTRE = PAGE !== 'illegal', CLE = { illegal: 'torche', legal: 'projecteur' }[PAGE] ?? `entree-${PAGE}`;
const [CHAUD, DOUX] = { illegal: ['255,246,226', '255,240,214'], legal: ['214,232,255', '190,216,255'], general: ['255,214,190', '255,170,150'], morts: ['255,226,228', '255,190,196'] }[PAGE] ?? ['255,255,255', '255,255,255'];
let vue = true; try { vue = sessionStorage[CLE] === '1'; } catch { /* navigation privée stricte : on s'en passe */ }
if (!vue && !location.hash && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    racine.classList.add('torche');
    addEventListener('DOMContentLoaded', () => {
        const toile = document.getElementById('torche'), x = toile.getContext('2d'), FINESSE = 3, gestes = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
        let w, h, etapes, debut = performance.now(), fini = false;
        const milieu = (s, dx = .5, dy = .5) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width * dx, r.top + r.height * dy]; };
        // Où va la lampe : [moment, x, y, rayon]. Les braqueurs, le titre, puis le logo.
        const tailler = () => {
            w = innerWidth; h = innerHeight; toile.width = Math.ceil(w / FINESSE); toile.height = Math.ceil(h / FINESSE);
            const r = Math.max(120, Math.min(w, h) * .24), scene = AUTRE ? milieu('.ombre', w < 820 ? .78 : .77, w < 820 ? .3 : .4) : milieu('.ombre', w < 820 ? .62 : .8, w < 820 ? .55 : .5), titre = milieu('.ombre h1'), logo = milieu('.ombre .large img');
            etapes = [[0, w * 1.1, -r, r], [.55, ...scene, r], [1.05, scene[0] - r * .12, scene[1] + r * .08, r * 1.1], [1.6, ...titre, r * 1.15], [2.1, ...logo, r * 1.35], [2.6, ...logo, r * 1.45]];
        };
        const finir = () => { if (fini) return; fini = true; try { sessionStorage[CLE] = '1'; } catch { /* tant pis */ } racine.classList.remove('torche', 'avant'); delete window.LAMPE; toile.remove(); removeEventListener('resize', tailler); for (const n of gestes) removeEventListener(n, finir); };
        const image = ms => {
            if (fini) return; const t = window.TORCHE ?? (ms - debut) / 1000; if (t > 3.2) return finir();
            racine.classList.toggle('avant', t < 1.15);          // le visage d'abord, le titre ensuite
            // Une courbe qui passe par toutes les étapes sans jamais s'arrêter, et la main qui tremble un peu.
            const n = etapes.length, j = Math.min(n - 2, Math.max(0, etapes.findLastIndex(v => v[0] <= t))), E = m => etapes[Math.min(n - 1, Math.max(0, m))], q = Math.min(1, (t - E(j)[0]) / (E(j + 1)[0] - E(j)[0]));
            const courbe = c => { const A = E(j - 1)[c], B = E(j)[c], C = E(j + 1)[c], D = E(j + 2)[c]; return .5 * (2 * B + (C - A) * q + (2 * A - 5 * B + 4 * C - D) * q * q + (3 * B - A - 3 * C + D) * q * q * q); };
            const lx = courbe(1) + Math.sin(t * 7.1) * 4 + Math.sin(t * 17) * 1.5, ly = courbe(2) + Math.cos(t * 5.9) * 4 + Math.cos(t * 19) * 1.5, r = courbe(3);
            window.LAMPE = [lx, ly, t < 2.35 ? 0 : Math.min(1, (t - 2.35) / .5)];
            // La lampe s'allume avec un raté ; à la fin, le plafonnier grésille deux fois puis tient.
            const lampe = t < .12 ? 1 : t < .2 ? .15 : 1, noir = t < 2.4 ? 1 : Math.max(0, Math.min(1, 1 - (t - 2.4) / .75 + (AUTRE ? 0 : .28) * Math.sin((t - 2.4) * 34) * Math.exp(-(t - 2.4) * 4)));
            x.setTransform(1 / FINESSE, 0, 0, 1 / FINESSE, 0, 0); x.globalCompositeOperation = 'copy'; x.fillStyle = `rgba(0,0,0,${.985 * noir})`; x.fillRect(0, 0, w, h);
            const trou = x.createRadialGradient(lx, ly, 0, lx, ly, r * 1.5); trou.addColorStop(0, `rgba(0,0,0,${lampe})`); trou.addColorStop(.5, `rgba(0,0,0,${.93 * lampe})`); trou.addColorStop(.66, `rgba(0,0,0,${.45 * lampe})`); trou.addColorStop(1, 'rgba(0,0,0,0)');
            x.globalCompositeOperation = 'destination-out'; x.fillStyle = trou; x.fillRect(0, 0, w, h);
            const halo = x.createRadialGradient(lx, ly, 0, lx, ly, r); halo.addColorStop(0, `rgba(${CHAUD},${.2 * lampe * noir})`); halo.addColorStop(.6, `rgba(${DOUX},${.09 * lampe * noir})`); halo.addColorStop(1, `rgba(${DOUX},0)`);
            x.globalCompositeOperation = 'source-over'; x.fillStyle = halo; x.fillRect(0, 0, w, h);
            // Les gyrophares, un bleu puis un rouge, au rythme de legal.js.
            if (LEGAL) for (const [c, dx, a] of [['40,100,255', .86, 0], ['255,30,50', 1, Math.PI]]) {
                const f = (.5 + .5 * Math.cos((window.TEMPS ?? ms / 1000) * 4.2 + a)) ** 3 * noir * .5, cx = w * dx, cy = milieu('.ombre')[1], lueur = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * .6);
                lueur.addColorStop(0, `rgba(${c},${f})`); lueur.addColorStop(.35, `rgba(${c},${f * .3})`); lueur.addColorStop(1, `rgba(${c},0)`); x.fillStyle = lueur; x.fillRect(0, 0, w, h);
            }
            // Les phares : deux points au loin, qui grossissent et s'écartent.
            if (PAGE === 'general') { const pres = Math.min(1, t / 1.5) ** 2, [cx, cy] = milieu('.ombre', w < 820 ? .74 : .8, .62); for (const s of [-1, 1]) { const px = cx + s * (6 + pres * Math.min(w * .1, 170)), r = 14 + pres * Math.max(w, h) * .3, l = x.createRadialGradient(px, cy, 0, px, cy, r); l.addColorStop(0, `rgba(255,240,215,${.95 * noir})`); l.addColorStop(.12, `rgba(255,190,140,${.5 * noir})`); l.addColorStop(.4, `rgba(255,70,120,${.14 * noir})`); l.addColorStop(1, 'rgba(255,46,147,0)'); x.fillStyle = l; x.fillRect(0, 0, w, h); } }
            // Le cœur : trois battements, puis plus rien.
            if (PAGE === 'morts') { const b = document.querySelector('.ombre').getBoundingClientRect(), y0 = b.top + b.height * (w < 820 ? .94 : .83), bout = Math.min(1, t / 2.3) * w, pas = w / 4.2; x.beginPath(); for (let i = 0; i <= bout; i += 2) { const v = i / pas % 1, vie = i < pas * 3 ? 1 : 0; x.lineTo(i, y0 - vie * b.height * .42 * (.12 * Math.exp(-(((v - .2) * 22) ** 2)) - .16 * Math.exp(-(((v - .36) * 60) ** 2)) + Math.exp(-(((v - .41) * 48) ** 2)) - .34 * Math.exp(-(((v - .47) * 52) ** 2)) + .2 * Math.exp(-(((v - .68) * 15) ** 2)))); } x.lineJoin = 'round'; for (const [l, a] of [[14, .12], [7, .22], [2.5, 1]]) { x.lineWidth = l; x.strokeStyle = `rgba(255,${l < 3 ? 90 : 40},${l < 3 ? 100 : 60},${a * noir})`; x.stroke(); } }
            requestAnimationFrame(image);
        };
        tailler(); toile.style.background = 'none'; addEventListener('resize', tailler); for (const n of gestes) addEventListener(n, finir, { passive: true }); requestAnimationFrame(image);
    });
}
}
