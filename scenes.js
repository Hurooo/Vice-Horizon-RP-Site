// La vitrine en néon : une photo passée en nuit, le mot géant derrière le sujet, et ses lumières. Une seule scène tourne à la fois.
// mots : [texte, gauche, droite] dans la photo. monter : descend la photo pour laisser la place au mot au-dessus du sujet. y : haut et bas du mot. lampes : [x, y, taille, genre], genre 0 = phare, 1 = éclat de la couleur a, 2 = éclat de b.
{
const SCENES = {
    mapping: { ratio: 1920 / 1020, mots: [['MAPPING', .03, .97]], monter: .22, tel: .08, y: [-.3, .085], a: [.62, .2, 1], b: [.1, .8, 1], nuit: [1, .94, 1.06], jour: 2.1, sat: 1, centre: .5, lampes: [[.376, .49, .3, 0], [.757, .232, .08, 0]] },
    police: { mots: [['POL', .03, .445], ['ICE', .575, .97]], y: [-.055, .365], a: [.12, .42, 1], b: [1, .08, .16], nuit: [.4, .5, .92], jour: 1, sat: .22, centre: .505, rouge: 1, lampes: [[.965, .44, 1.5, 1], [.845, .437, 1.5, 2]] },
    braquage: { mots: [['ILLÉGAL', .04, .965]], tel: .42, y: [-.13, .31], a: [1, .06, .12], b: [1, .3, .05], nuit: [.75, .42, .5], jour: .95, sat: .6, centre: .5, gresille: 1, lampes: [[.365, .5, .7, 0]] },
    lowrider: { mots: [['CUSTOM', .03, .97]], tel: .4, y: [-.17, .28], a: [.05, .85, 1], b: [.6, .25, 1], nuit: [.38, .6, .95], jour: .72, sat: .35, centre: .5, lampes: [[.563, .255, .6, 0], [.768, .335, .5, 0]] },
    cafe: { mots: [['COMMERCES', .03, .97]], monter: .24, y: [-.235, .135], a: [1, .42, .08], b: [1, .16, .56], nuit: [.55, .42, .82], jour: .6, sat: .5, centre: .47, enseigne: 1, lampes: [[.9, .3, .9, 1]] },
    route: { mots: [['DÉSERT', .04, .96]], tel: .36, y: [-.1, .29], a: [1, .16, .56], b: [1, .5, .12], nuit: [.85, .45, .72], jour: .72, sat: .7, centre: .55, lampes: [[.5, .67, .8, 0], [.79, .7, .8, 0], [.205, .335, .22, 1], [.235, .335, .22, 2]] },
};
const ville = document.getElementById('vivre'), toile = document.getElementById('scenes');
const gl = toile && !matchMedia('(prefers-reduced-motion:reduce)').matches && toile.getContext('webgl', { alpha: false, antialias: false });
const COULEUR = `precision mediump float;varying vec2 p;uniform sampler2D photo,plan,mot;uniform vec4 cadre,place,lampes[4];uniform vec3 a,b,nuit;uniform vec4 reglage;uniform float t,feu,noir,milieu;uniform vec2 souris;
float h(float n){return fract(sin(n*91.7)*4375.5);}
float allume(float n){float x=feu*3.-n*.2,v=x<0.?0.:x<.5?step(.45,h(floor(x*16.)+n*7.)):1.;return v*(1.-reglage.w*.75*step(.93,h(floor(t*11.)+n*3.)));}
void main(){vec2 u=cadre.xy+p*cadre.zw,d=clamp(u+souris*.005,.002,.998);vec3 c=texture2D(photo,d).rgb;vec2 m=texture2D(plan,d).rg*step(0.,u.y);
 float l=dot(c,vec3(.3,.59,.11));
 // La nuit
 vec3 f=mix(vec3(l),c,reglage.y)*nuit*(.2+l*.65)*reglage.x;f=mix(f,c*1.15,reglage.z*smoothstep(.3,.62,c.r-max(c.g,c.b)*.9)*smoothstep(.5,.8,c.r));
 // Les lampes : ce qu'elles éclairent, et leur halo
 float k=fract(t*.6),ea=min(1.,step(k,.09)+step(.16,k)*step(k,.25)+.16),eb=min(1.,step(.5,k)*step(k,.59)+step(.66,k)*step(k,.75)+.16);vec3 halo=vec3(0.);
 for(int i=0;i<4;i++){vec4 z=lampes[i];if(z.z<=0.)continue;float r=length((u-z.xy)*vec2(1.,.43)),phare=step(z.w,.5);vec3 q=phare>.5?vec3(1.,.86,.66):z.w<1.5?a:b;float e=(phare>.5?.92+.08*sin(t*2.+z.x*30.):z.w<1.5?ea:eb)*feu;
  f+=q*e*(l*1.4+.04)*exp(-r*(phare>.5?9.:3.)/z.z);f=mix(f,c*1.25,phare*feu*smoothstep(.045*z.z,.012*z.z,r));halo+=q*e*(exp(-r*r*(phare>.5?900.:420.)/z.z)*.9+phare*exp(-r*22./z.z)*.22);}
 f*=smoothstep(-.005,.16,u.y);
 // Le mot, derrière le sujet
 vec2 w=(u-place.xy)/place.zw;vec3 n=vec3(0.);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){n=texture2D(mot,w).rgb;n*=allume(floor(n.g*15.94+.5));}
 vec3 teinte=mix(a,b,smoothstep(milieu-.03,milieu+.03,w.x));vec3 g=mix(f,mix(vec3(1.),teinte,.12),n.r*.95)+teinte*n.b*1.5*(1.-n.r);
 f+=mix(a,b,u.x)*l*feu*.35*smoothstep(.7,.25,u.y);c=mix(g,f,m.r);
 float o1=m.g*(1.-texture2D(plan,d+vec2(.0032,-.004)).g),o2=m.g*(1.-texture2D(plan,d+vec2(-.0032,-.004)).g);c+=(b*o1+a*o2)*feu*.75*smoothstep(.8,.25,u.y);
 c+=halo;c=mix(c,vec3(.055,.043,.063),max(smoothstep(.55,1.,p.y)*.82,smoothstep(.85,1.,u.y)));gl_FragColor=vec4(c*noir,1.);}`;

if (gl && ville.classList.contains('vitrine')) (async () => {
    const images = {}, charger = u => images[u] ??= new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; });
    const figures = [...ville.querySelectorAll('figure')], fiche = n => { const f = figures[n % figures.length], nom = f.dataset.scene; return { ...SCENES[nom], nom, photo: f.querySelector('img').getAttribute('src'), plan: f.dataset.plan }; };
    await document.fonts.load('700 200px Poppins', 'POLICEÉ');
    const g = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;p.y=1.-p.y;gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, COULEUR]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(g, x); }
    gl.bindAttribLocation(g, 0, 'a'); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g)); gl.useProgram(g);
    const u = Object.fromEntries(['photo', 'plan', 'mot', 'cadre', 'place', 'lampes', 'a', 'b', 'nuit', 'reglage', 't', 'feu', 'noir', 'milieu', 'souris'].map(n => [n, gl.getUniformLocation(g, n)]));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (let n = 0; n < 3; n++) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(u[['photo', 'plan', 'mot'][n]], n); }
    const poser = (n, i) => { gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); };
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 256;
    const ecrire = mots => {
        x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.shadowBlur = 0; x.fillRect(0, 0, 1024, 256); x.globalCompositeOperation = 'lighter'; x.font = '700 200px Poppins';
        // Un accent demande un peu de place au-dessus.
        const haut = Math.max(...mots.map(m => x.measureText(m[0]).actualBoundingBoxAscent)), tracer = () => { for (const [t, g, d] of mots) { x.save(); x.translate(g * 1024, 218); x.scale((d - g) * 1024 / x.measureText(t).width, 180 / haut); x.fillText(t, 0, 0); x.restore(); } };
        for (const f of [34, 13]) { x.shadowColor = '#00f'; x.shadowBlur = f; x.fillStyle = '#000001'; tracer(); } x.shadowBlur = 0; x.shadowColor = 'transparent'; x.fillStyle = '#f00'; tracer();
        // Le vert dit à quelle lettre on est : elles s'allument et grésillent une par une.
        const bords = mots.flatMap(([t, g, d]) => [...t].map((_, i) => g + (d - g) * x.measureText(t.slice(0, i)).width / x.measureText(t).width));
        bords.forEach((g, i) => { x.fillStyle = `rgb(0,${i * 16},0)`; const a = i ? Math.round(g * 1024) : 0; x.fillRect(a, 0, (i < bords.length - 1 ? Math.round(bords[i + 1] * 1024) : 1024) - a, 256); });
        return c;
    };
    let s = null, voulue = 0, qualite = 1, lent = 16, avant = 0, feu = 0, noir = 0, visible = false, sx = 0, cx = 0, enCours = false;
    const tailler = () => {
        const w = toile.clientWidth, h = toile.clientHeight, e = Math.min(devicePixelRatio, 1.5) * qualite, r = w / h / (s?.ratio || 1600 / 686), haut = r < .5;
        toile.width = Math.round(w * e); toile.height = Math.round(h * e); gl.viewport(0, 0, toile.width, toile.height); if (!s) return;
        const lx = haut ? .5 : Math.min(1, r), ly = lx / r, mot = (s.tel ?? s.y[1]) - .02 - ly * .28, x0 = Math.max(0, Math.min(1 - lx, s.centre - lx / 2)); gl.uniform4f(u.cadre, x0, haut ? Math.min(1.45 - ly, mot - ly * .06) : Math.min(1 - ly - (s.monter || 0), s.y[0] - ly * .03), lx, ly);
        // Téléphone : le mot prend la largeur de l'écran, au-dessus du sujet (tel : son bas dans la photo), et la photo descend pour qu'il tienne en entier.
        const [y1, y2] = s.y; if (haut) gl.uniform4f(u.place, x0 + lx * .01, mot, lx * .98, ly * .28); else gl.uniform4f(u.place, r < 1 ? x0 + lx * .005 : 0, y1, r < 1 ? lx * .99 : 1, y2 - y1);
    };
    const changer = async n => {
        voulue = n; const f = fiche(n), [ph, pl] = await Promise.all([charger(f.photo), charger(f.plan)]); if (voulue !== n) return;
        while (noir > .02 && s) { enCours = true; await new Promise(requestAnimationFrame); if (!visible) break; } if (voulue !== n) return;
        s = f; poser(0, ph); poser(1, pl); poser(2, ecrire(f.mots)); gl.uniform3fv(u.a, f.a); gl.uniform3fv(u.b, f.b); gl.uniform3fv(u.nuit, f.nuit); gl.uniform4f(u.reglage, f.jour, f.sat, f.rouge || 0, f.gresille || (f.enseigne || 0) * .5);
        const l = new Float32Array(16); f.lampes.forEach((v, i) => l.set(v, i * 4)); gl.uniform4fv(u.lampes, l); gl.uniform1f(u.milieu, f.mots.length > 1 ? (f.mots[0][2] + f.mots[1][1]) / 2 : .5);
        tailler(); feu = 0; enCours = false; const p = fiche(n + 1); charger(p.photo); charger(p.plan);
    };
    ville.addEventListener('scene', e => changer(e.detail)); addEventListener('resize', tailler);
    ville.addEventListener('pointermove', e => sx = e.clientX / innerWidth * 2 - 1, { passive: true });
    new IntersectionObserver(l => visible = l.at(-1).isIntersecting, { rootMargin: '60px' }).observe(toile);
    await changer(Number(ville.dataset.n || 0)); ville.classList.add('neons'); tailler();
    const image = ms => {
        requestAnimationFrame(image); if (!visible || document.hidden || !s) { avant = 0; return; }
        const d = avant ? ms - avant : 33; if (avant && d < 30) return; avant = ms; lent = lent * .94 + Math.min(d, 120) * .06;
        if (window.TEMPS === undefined && lent > 48 && qualite > .4) { qualite *= .8; lent = 33; tailler(); }
        const v = Math.min(d, 90) / 1000; noir = enCours ? Math.max(0, noir - v * 4.5) : Math.min(1, noir + v * 3); if (!enCours) feu = Math.min(1, feu + v / 1.3); cx += (sx - cx) * .08;
        gl.uniform1f(u.t, (window.TEMPS ?? ms / 1000) % 3600); gl.uniform1f(u.feu, feu); gl.uniform1f(u.noir, noir); gl.uniform2f(u.souris, cx, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    requestAnimationFrame(image);
})().catch(e => { ville.classList.remove('neons'); console.warn('Néon coupé :', e.message); });
}
