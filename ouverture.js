// La cinématique d'ouverture : le contour du logo se dessine, le logo s'allume, ses lettres s'ouvrent sur la voiture, et on plonge dedans.
// Une fois par visite, jamais pour ceux qui ont demandé moins d'animations. Un clic, une touche ou un défilement la passe.
{
const racine = document.documentElement;
let vue = true; try { vue = sessionStorage.vue === '1'; } catch { /* navigation privée stricte : on s'en passe */ }
if (!vue && !location.hash && !matchMedia('(prefers-reduced-motion:reduce)').matches && !navigator.connection?.saveData) {
    racine.classList.add('ouvre');
    addEventListener('DOMContentLoaded', () => {
        const toile = document.getElementById('ouverture'), x = toile.getContext('2d'), logo = new Image();
        const forme = new Path2D('M631 85L627 83L621 82L611 82L601 83L550 94L503 105L474 113L462 118L454 124L449 131L440 148L426 168L408 198L366 272L307 383L272 453L240 521L235 527L233 528L230 529L227 528L224 526L223 523L222 518L227 465L230 432L234 413L236 392L243 338L246 303L250 280L253 257L262 183L271 135L278 103L278 96L276 89L273 84L268 80L262 77L255 76L234 76L192 84L162 92L126 103L99 113L76 125L69 130L64 136L62 140L59 146L58 151L57 161L52 220L52 235L54 246L56 249L58 252L61 254L65 255L73 254L92 249L97 249L100 251L102 254L104 257L105 263L105 274L99 374L98 405L98 442L96 494L93 535L93 570L96 598L97 651L99 689L102 713L102 729L107 767L108 772L111 775L113 776L115 776L118 776L123 774L140 763L173 743L194 732L215 723L251 709L257 705L263 699L267 693L273 682L324 580L364 502L380 472L406 425L438 374L456 342L490 289L528 234L579 164L604 130L614 120L628 110L631 107L633 102L635 94L634 88ZM1046 62L1043 60L1039 59L1028 58L1005 61L977 67L943 76L916 84L894 94L886 100L880 106L878 110L870 124L857 149L842 183L829 215L815 253L796 310L789 335L786 343L783 348L777 352L771 355L732 360L671 373L663 372L661 371L658 369L657 366L657 363L659 353L680 291L697 244L722 181L735 148L745 128L746 124L746 120L745 116L742 112L736 105L728 101L722 99L717 98L707 99L680 104L641 114L638 115L636 117L630 128L621 141L609 159L596 183L579 219L568 244L548 296L512 397L484 484L466 542L448 605L431 671L423 708L418 740L418 746L419 750L423 751L427 749L464 724L481 714L497 706L523 695L552 685L557 683L561 679L564 674L571 659L587 615L594 592L616 523L620 515L624 510L632 506L644 502L665 497L683 492L726 482L742 480L747 480L751 482L754 484L756 487L757 491L757 495L756 505L751 520L747 538L726 608L719 635L714 654L706 692L702 716L702 724L703 728L704 731L706 732L708 733L710 733L714 731L738 718L766 704L789 694L817 685L857 675L862 674L865 671L868 667L870 661L877 626L883 608L889 589L898 551L903 528L908 510L912 482L922 441L927 417L945 350L972 267L980 246L991 215L995 205L1005 188L1048 84L1049 79L1050 72L1049 67Z'), W = 1100, H = 831, CX = 193, CY = 619, RAYON = 98, LONG = 6090;
        const entre = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), doux = v => v * v * (3 - 2 * v);
        let w, h, e, debut = 0, fini = false, avance = 0;
        const tailler = () => { e = Math.min(devicePixelRatio, 1.5); w = innerWidth; h = innerHeight; toile.width = w * e; toile.height = h * e; };
        const finir = () => { if (fini) return; fini = true; try { sessionStorage.vue = '1'; } catch { /* tant pis */ } racine.classList.add('ouvert'); setTimeout(() => toile.remove(), 500); for (const n of ['pointerdown', 'keydown', 'wheel', 'touchmove']) removeEventListener(n, passer); };
        // Passer : on saute au plongeon, qui dure moins d'une seconde.
        const passer = () => { avance = Math.max(avance, 2.35 - (performance.now() - debut) / 1000); };
        const image = ms => {
            if (fini) return; const t = window.OUVERTURE ?? (ms - debut) / 1000 + avance;
            const trait = doux(entre(t, .05, .95)), allume = doux(entre(t, .75, 1.35)), ouvre = doux(entre(t, 1.75, 2.35)), z = entre(t, 2.3, 3.25), zoom = z * z * z;
            if (ouvre > 0) racine.dataset.trou = '1';
            const base = Math.min(w * (w < 700 ? .84 : .5) / W, h * .62 / H) * (1 + .05 * entre(t, 0, 2.3)), s = base * Math.pow(Math.hypot(w, h) * 1.25 / (2 * RAYON * base), zoom);
            // Au repos le logo est centré ; en plongeant, c'est le cœur du V qui vient au centre.
            const k = 1 - Math.pow(1 - z, 3), ox = W / 2 + (CX - W / 2) * k, oy = H / 2 + (CY - H / 2) * k;
            x.setTransform(e, 0, 0, e, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#0e0b10'; x.fillRect(0, 0, w, h);
            x.setTransform(e * s, 0, 0, e * s, e * (w / 2 - ox * s), e * (h * (w < 820 ? .31 : .5) - oy * s));
            x.globalCompositeOperation = 'destination-out'; x.globalAlpha = ouvre; x.fill(forme, 'evenodd');
            x.globalCompositeOperation = 'source-over';
            if (allume > 0 && ouvre < 1) { x.globalAlpha = allume * (1 - ouvre); x.drawImage(logo, 0, 0, W, H); }
            const fin = 1 - entre(t, 2.75, 3.1);
            if (fin > 0) {
                x.lineJoin = x.lineCap = 'round'; x.setLineDash([LONG * trait, LONG]);
                for (const [large, couleur, force] of [[16, '#ff2e93', .22], [8, '#ff5aa9', .5], [3, '#fff', 1]]) { x.lineWidth = large / Math.sqrt(s / base); x.strokeStyle = couleur; x.globalAlpha = force * fin * Math.max(1 - allume, ouvre); x.stroke(forme); }
                x.setLineDash([]);
            }
            if (t >= 3.25) return finir();
            requestAnimationFrame(image);
        };
        const partir = () => { if (debut) return; debut = performance.now(); tailler(); toile.style.background = 'none'; addEventListener('resize', tailler); for (const n of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(n, passer, { passive: true }); requestAnimationFrame(image); };
        logo.onload = partir; logo.onerror = finir; logo.src = toile.dataset.logo;
        // Connexion lente : on n'attend pas plus d'une seconde et demie un logo qui ne vient pas.
        setTimeout(() => { if (!debut) finir(); }, 1500);
    });
}
}
