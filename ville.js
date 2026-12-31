// « Entrer en ville » : la marina de nuit, le titre en néon qui s'allume derrière la tour, son reflet dans l'eau.
{
const toile = document.getElementById('entree');
const gl = toile && !matchMedia('(prefers-reduced-motion:reduce)').matches && toile.getContext('webgl', { alpha: false, antialias: false });
const SOMMET = 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;p.y=1.-p.y;gl_Position=vec4(a,0.,1.);}';
const COULEUR = `precision highp float;
varying vec2 p;uniform sampler2D marina,plans,mots;uniform vec4 cadre,texte;uniform float t,feu;uniform vec2 souris;uniform vec3 bords[14];
const vec3 ROSE=vec3(1.,.16,.56),CYAN=vec3(.1,.88,1.);
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float bruit(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float nuage(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*bruit(q);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}return s;}
// Chaque lettre s'allume à son tour, avec quelques ratés, puis tremble à peine.
float allume(float n){float x=feu*3.4-n*.16-h(vec2(n,3.))*.5;if(x<0.)return 0.;float r=x<.55?step(.45,h(vec2(floor(x*17.),n))):1.;return r*(.94+.06*sin(t*41.+n*9.)*step(.9,bruit(vec2(t*1.7,n*5.))));}
vec3 neon(vec2 u){vec2 q=(u-texte.xy)/texte.zw;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec3(0.);
 vec3 c=texture2D(mots,q).rgb;float f=0.,m=0.;for(int i=0;i<14;i++){vec3 b=bords[i];if(b.y<=b.x)continue;float dl=step(b.z,q.y)*step(q.y,b.z+LIGNE);
  float w=smoothstep(b.x-.05,b.x+.004,q.x)*(1.-smoothstep(b.y-.004,b.y+.05,q.x))*dl;f+=w*allume(float(i));m+=w;}return c*(m>0.?f/max(m,1.):0.);}
void main(){
 vec2 u=cadre.xy+p*cadre.zw,b=clamp(u,.001,.999);vec2 s=souris*.006;
 vec3 im=texture2D(marina,clamp(u+s*.6,.001,.999)).rgb;vec2 pl=texture2D(plans,clamp(u+s*.6,.001,.999)).rg;if(u.y<0.)pl=vec2(0.);
 float feux=0.;for(int i=0;i<14;i+=3)feux+=allume(float(i))*.2;
 // Le ciel, et les étoiles
 vec3 ciel=mix(vec3(.16,.03,.2),vec3(.02,.012,.045),smoothstep(.42,-.2,u.y));ciel+=im*smoothstep(0.,.08,u.y);
 vec2 g=u*vec2(302.,160.),e=floor(g);ciel+=step(.994,h(e))*smoothstep(.22,.02,length(fract(g)-.5+vec2(h(e+1.)-.5,h(e+2.)-.5)*.5))*(.35+.65*bruit(vec2(t*1.5,h(e+4.)*90.)))*smoothstep(.34,.1,u.y)*.55;
 float brume=nuage(vec2(u.x*3.-t*.02,u.y*7.));ciel+=ROSE*brume*smoothstep(-.1,.4,u.y)*(.05+.22*feux);
 vec3 a=neon(u-s*.5);vec3 c=mix(ciel,vec3(1.,.94,.975),clamp(a.r*.94,0.,1.))+ROSE*a.b*1.35*(1.-a.r)+ROSE*a.g*.3;
 // La ville, éclairée par le néon
 vec3 v=im*1.18;float lum=dot(im,vec3(.33));v+=ROSE*lum*feux*1.1*smoothstep(.62,.2,u.y);v+=ROSE*neon(vec2(u.x,u.y*.8-.02)).b*.16;
 float fen=step(.62,lum)*smoothstep(.55,.4,u.y);v*=1.+fen*(.35*sin(t*1.3+h(floor(u*vec2(330.,170.)))*40.));
 c=mix(c,v,pl.x*step(0.,u.y));c=mix(c,v,smoothstep(.41,.45,u.y));
 // L'eau : le titre à l'envers, cassé par les vagues
 float y=u.y-.56;vec2 o=vec2(bruit(vec2(u.x*34.,u.y*120.-t*1.1))-.5,bruit(vec2(u.x*12.,u.y*70.+t*.8))-.5);
 vec2 rq=vec2(u.x+o.x*(.012+y*.07),texte.y+texte.w-(u.y-.58)*(texte.w/.42)*.95+o.y*.05);vec3 r=neon(rq);float cre=.35+.95*smoothstep(.35,.75,bruit(vec2(u.x*22.+t*.2,u.y*150.-t*1.4)));
 float eau=pl.y*step(.44,u.y);c+=(ROSE*(r.b*.62+r.r*.55)+CYAN*.035)*cre*eau*smoothstep(1.02,.62,u.y);c+=ROSE*feux*.05*eau*cre;
 // Un peu de brume au ras de l'eau
 float br=nuage(vec2(u.x*4.-t*.05,u.y*12.+t*.03));c+=mix(ROSE,CYAN,smoothstep(.2,.9,u.x))*smoothstep(.5,.9,br)*exp(-pow((u.y-.63)*9.,2.))*.12;
 c=mix(c,vec3(.031,.031,.039),max(smoothstep(.72,1.,p.y)*.94,smoothstep(.8,1.,u.y)));c=mix(vec3(.031,.031,.039),c,smoothstep(0.,.09,p.y));
 c+=(h(p*vec2(1931.,1097.)+fract(t))-.5)*.016;gl_FragColor=vec4(c,1.);}`;

// Le titre : chaque mot a sa place (gauche, droite, ligne), pour contourner la tour. Rend l'image et la place de chaque lettre.
function lettres(mots) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), nl = mots.at(-1)[3] + 1; c.width = 2048; c.height = nl > 1 ? 1024 : 512;
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter'; x.font = '700 200px Poppins'; x.lineJoin = 'round';
    const h = c.height / nl, bords = [], tracer = f => { for (const [mot, a, b, l] of mots) {
        const m = x.measureText(mot), k = (b - a) * c.width / m.width, v = h * (nl > 1 ? .72 : .6) / m.actualBoundingBoxAscent;
        x.save(); x.translate(a * c.width, h * l + h / 2 + m.actualBoundingBoxAscent * v / 2); x.scale(k, v); f(mot, a, k, l); x.restore(); } };
    tracer((mot, a, k, l) => { for (let n = 0; n < mot.length; n++) if (mot[n] !== ' ') bords.push([a + x.measureText(mot.slice(0, n)).width * k / c.width, a + x.measureText(mot.slice(0, n + 1)).width * k / c.width, l / nl]); });
    for (const f of [64, 26]) { x.shadowColor = '#00f'; x.shadowBlur = f; x.fillStyle = '#000001'; tracer(m => x.fillText(m, 0, 0)); }
    x.shadowBlur = 0; x.shadowColor = 'transparent'; x.fillStyle = '#f00'; tracer(l => x.fillText(l, 0, 0));
    x.strokeStyle = '#0f0'; x.lineWidth = 6; tracer(l => x.strokeText(l, 0, 0));
    while (bords.length < 14) bords.push([0, 0, 0]);
    return [c, bords.slice(0, 14).flat()];
}
const charger = u => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; });

async function lancer() {
    const [im, pl] = await Promise.all([charger(toile.dataset.marina), charger(toile.dataset.plans), document.fonts.load('700 200px Poppins', 'ENTRER')]);
    let u, deux = null;
    const preparer = lignes => {
        const g = gl.createProgram();
        for (const [genre, code] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, COULEUR.replace('LIGNE', lignes > 1 ? '.5' : '1.')]]) { const s = gl.createShader(genre); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(g, s); }
        gl.bindAttribLocation(g, 0, 'a'); gl.linkProgram(g); gl.useProgram(g);
        u = n => gl.getUniformLocation(g, n); u = Object.fromEntries(['marina', 'plans', 'mots', 'cadre', 'texte', 't', 'feu', 'souris', 'bords'].map(n => [n, u(n)]));
        gl.uniform1i(u.marina, 0); gl.uniform1i(u.plans, 1); gl.uniform1i(u.mots, 2);
        const [c, b] = lettres(lignes > 1 ? [['ENTRER', .04, .97, 0], ['EN', .04, .27, 1], ['VILLE', .4, .97, 1]] : [['ENTRER', .035, .435, 0], ['EN VILLE', .52, .97, 0]]); charge(2, c); gl.uniform3fv(u.bords, new Float32Array(b));
    };
    const charge = (n, i) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    charge(0, im); charge(1, pl);
    let qualite = 1, lent = 12, avant = 0, feu = 0, visible = false, sx = 0, sy = 0, cx = 0, cy = 0;
    const tailler = () => {
        const w = toile.clientWidth, h = toile.clientHeight, e = Math.min(devicePixelRatio, 2560 / w) * qualite, r = w / h / (2000 / 1058), haut = r < .8;
        if (haut !== deux) { deux = haut; preparer(haut ? 2 : 1); }
        toile.width = Math.round(w * e); toile.height = Math.round(h * e); gl.viewport(0, 0, toile.width, toile.height);
        // Écran étroit : la ville en bas, le titre sur deux lignes au-dessus.
        const lx = haut ? .56 : 1, ly = lx / r; gl.uniform4f(u.cadre, haut ? .29 : 0, haut ? 1 - ly : Math.max(0, 1 - ly) / 3, lx, ly);
        if (haut) gl.uniform4f(u.texte, .29, 1.03 - ly * .94, lx, ly * .94 - .77); else gl.uniform4f(u.texte, .01, .035, .98, .36);
    };
    tailler(); addEventListener('resize', tailler);
    addEventListener('pointermove', e => { sx = e.clientX / innerWidth * 2 - 1; sy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    new IntersectionObserver(l => visible = l.at(-1).isIntersecting).observe(toile);
    const image = ms => {
        requestAnimationFrame(image);
        if (!visible || document.hidden) { avant = 0; return; }
        const d = avant ? Math.min(ms - avant, 90) : 16; avant = ms; lent = lent * .95 + d * .05;
        if (window.TEMPS === undefined && lent > 24 && qualite > .4) { qualite *= .8; lent = 12; tailler(); }
        const b = toile.getBoundingClientRect(); if (b.top < innerHeight * .55 && b.bottom > innerHeight * .3) feu = Math.min(1.6, feu + d / 1000);
        cx += (sx - cx) * .05; cy += (sy - cy) * .05;
        gl.uniform1f(u.t, (window.TEMPS ?? ms / 1000) % 3600); gl.uniform1f(u.feu, window.FEU ?? feu); gl.uniform2f(u.souris, cx, cy);
        gl.drawArrays(gl.TRIANGLES, 0, 3); toile.classList.add('pret');
    };
    requestAnimationFrame(image);
}
if (gl) lancer().catch(e => console.warn('Néon coupé :', e.message));
}
