// Le haut du règlement illégal, en temps réel : la scène du braquage, la lampe torche, la fumée, et le logo comme un tube au néon qui meurt.
// La lampe suit la souris ; sans souris, elle fouille toute seule. Pendant l'entrée, torche.js la tient (window.LAMPE).
{
const bloc = document.querySelector('.ombre'), toile = document.getElementById('nuit'), photo = bloc?.querySelector('.scene'), marque = bloc?.querySelector('.large img');
const gl = toile && !matchMedia('(prefers-reduced-motion:reduce)').matches && toile.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const COULEUR = `precision highp float;varying vec2 p;uniform sampler2D photo,logo;uniform vec2 taille,lampe,decale;uniform vec4 cadre,place;uniform float t,force;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float bruit(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float nuage(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*bruit(q);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}return s;}
// Le courant : il ronfle, faiblit, lâche, revient. Tout est continu, rien ne saute d'une image à l'autre.
float courant(float x){float n=bruit(vec2(x*1.5,3.)),m=bruit(vec2(x*6.5,9.));return clamp(1.-.93*smoothstep(.64,.74,n)*smoothstep(.16,.42,m)-.3*smoothstep(.7,.86,m)+.05*sin(x*55.),.05,1.05);}
float fureur(float x){return .03+.97*smoothstep(.54,.76,bruit(vec2(x*1.9,21.)));}
// Le logo dans sa texture, ramené à 0 hors du cadre. r = lumière, g = forme.
vec2 lire(vec2 u,float flou){vec2 d=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(logo,clamp(u,0.,1.),flou).rg*d.x*d.y;}
vec2 dechirer(vec2 u,float f){
 float fines=(bruit(vec2(floor(u.y*46.),t*13.))-.5),larges=(bruit(vec2(floor(u.y*9.+t*.7),t*7.)+40.)-.5);
 u.x+=(larges*.3*smoothstep(.12,.42,abs(larges))+fines*.07)*f*f;
 float barre=fract(t*.42)*1.5-.25;u.x+=.06*exp(-pow((u.y-barre)*26.,2.))*f;                       // l'onde qui descend
 u.x+=.006*sin(u.y*70.+t*9.)*f;u.y+=.02*(bruit(vec2(t*9.,5.))-.5)*f*f;return u;}
void main(){
 vec2 px=p*taille,u=cadre.xy+p*cadre.zw;float f=fureur(t)*force,jus=courant(t)*force;
 vec2 v=(px-place.xy)/place.zw,g=dechirer(v,f);
 // La scène
 vec2 q=clamp(u+decale,.002,.998);q.x+=(bruit(vec2(floor(p.y*60.),t*11.))-.5)*.012*smoothstep(.75,1.,f);
 float l=dot(texture2D(photo,q).rgb,vec3(.33));l=pow(l,1.35);
 float dl=length((px-lampe)/(min(taille.x*.62,taille.y*.5)+24.)),rond=smoothstep(1.,.5,dl)*.75+.5*exp(-dl*dl*3.2),bague=.1*exp(-pow((dl-.82)*9.,2.));
 vec2 cl=place.xy+place.zw*.5;float dn=length((px-cl)/(place.zw*vec2(.9,1.)));float neon=jus*exp(-dn*dn*1.15);
 float c=l*(.1+1.55*rond+bague+.5*neon);
 // Fumée et poussière, prises dans la lumière
 vec2 w=px/taille.y;float fu=nuage(w*1.7+vec2(-t*.07,t*.035)+1.3*nuage(w*1.2-t*.05));fu=smoothstep(.34,.9,fu);
 c+=fu*(.012+.12*rond+.13*neon);
 vec2 e=w*17.+vec2(t*.28,-t*.17),ei=floor(e);float gr=h(ei);c+=step(.8,gr)*smoothstep(.09,.0,length(fract(e)-.5-.3*vec2(sin(t+gr*40.),cos(t*.8+gr*30.))))*rond*.85;
 // Le logo : son halo, ses fantômes, puis lui
 float dc=.004+.06*f*f;vec2 a=lire(g,0.),b1=lire(g+vec2(dc,0.),1.),b2=lire(g-vec2(dc,.004),1.);
 float halo=lire(v,5.5).g*.55+lire(v,4.).r*.5;c+=halo*jus*.42;
 c=mix(c,0.,a.g*.97);
 float ligne=.86+.14*sin(px.y*2.1+t*22.);float bande=.72+.28*bruit(vec2(g.y*7.,t*8.));
 c+=(a.r*1.12*ligne*mix(1.,bande,f)+(b1.r+b2.r)*.36*f*(1.-a.g*.55))*mix(.07,1.12,jus);
 c+=a.r*rond*.16;
 // Des étincelles quand le tube claque
 for(int i=0;i<9;i++){float n=float(i),k=t/1.6+h(vec2(n,1.)),s=floor(k),d=fract(k)*1.6;if(h(vec2(s,n+5.))<.45)continue;
  vec2 o=place.xy+place.zw*vec2(.18+.64*h(vec2(n,s)),.3+.45*h(vec2(s,n+2.))),vi=vec2(h(vec2(s,n+7.))-.5,-.28-.35*h(vec2(n,s+3.)))*place.w;
  vec2 r=px-(o+vi*d+vec2(0.,.62*place.w)*d*d);vec2 sens=normalize(vi+vec2(0.,1.24*place.w)*d);float lo=dot(r,sens),la=length(r-sens*lo);
  c+=exp(-la*la*.5)*smoothstep(13.,0.,abs(lo))*smoothstep(.85,.1,d)*1.5*force;}
 c+=(h(px+fract(t)*91.)-.5)*.045;c*=smoothstep(0.,.12,1.-p.y)*.5+.5;
 vec3 r=vec3(1.,.985,.955)*c;r=mix(r,vec3(.0196),smoothstep(.78,1.,p.y));gl_FragColor=vec4(r/(1.+.18*c),1.);}`;

if (gl) Promise.all([photo, marque].map(i => i.decode())).then(() => {
    const g = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;p.y=1.-p.y;gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, COULEUR]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(g, x); }
    gl.bindAttribLocation(g, 0, 'a'); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g)); gl.useProgram(g);
    const u = Object.fromEntries(['photo', 'logo', 'taille', 'lampe', 'decale', 'cadre', 'place', 't', 'force'].map(n => [n, gl.getUniformLocation(g, n)]));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // Le logo est posé au milieu d'un carré, avec de la marge pour son halo et ses déchirures.
    const c = document.createElement('canvas'), x = c.getContext('2d'), M = .16; c.width = c.height = 1024; x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024);
    const zone = [1024 * M, 1024 * M, 1024 * (1 - 2 * M), 1024 * (1 - 2 * M)]; x.drawImage(marque, ...zone); const lu = x.getImageData(0, 0, 1024, 1024); x.clearRect(0, 0, 1024, 1024); x.drawImage(marque, ...zone); const forme = x.getImageData(0, 0, 1024, 1024);
    for (let i = 0; i < lu.data.length; i += 4) lu.data[i + 1] = forme.data[i + 3]; x.putImageData(lu, 0, 0);
    const texture = (n, i, mip) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); if (mip) gl.generateMipmap(gl.TEXTURE_2D); };
    texture(0, photo); texture(1, lu, true); gl.uniform1i(u.photo, 0); gl.uniform1i(u.logo, 1);
    let w, he, e, qualite = 1, lent = 12, avant = 0, visible = true, souris = null, lx = 0, ly = 0, force = 0, dx = 0;
    const tailler = () => {
        w = toile.clientWidth; he = toile.clientHeight; e = Math.min(devicePixelRatio, 1.5) * qualite; toile.width = Math.round(w * e); toile.height = Math.round(he * e); gl.viewport(0, 0, toile.width, toile.height);
        const r = w / he / (photo.naturalWidth / photo.naturalHeight), larg = Math.min(1, r), haut = Math.min(1, 1 / r); gl.uniform4f(u.cadre, (1 - larg) * (w < 820 ? .9 : .5), (1 - haut) * .3, larg, haut); gl.uniform2f(u.taille, w, he);
        const b = toile.getBoundingClientRect(), m = marque.getBoundingClientRect(), k = 1 / (1 - 2 * M); gl.uniform4f(u.place, m.left - b.left - m.width * M * k, m.top - b.top - m.height * M * k, m.width * k, m.height * k);
    };
    bloc.classList.add('vivant'); tailler(); lx = w * .8; ly = he * .4; addEventListener('resize', tailler);
    bloc.addEventListener('pointermove', v => { if (v.pointerType === 'mouse') { const b = toile.getBoundingClientRect(); souris = [v.clientX - b.left, v.clientY - b.top]; } }, { passive: true });
    bloc.addEventListener('pointerleave', v => { if (v.pointerType === 'mouse') souris = null; });
    // Au doigt : la lampe le suit sans gêner le défilement, puis reprend sa ronde.
    let repos; for (const n of ['touchstart', 'touchmove']) bloc.addEventListener(n, v => { const b = toile.getBoundingClientRect(), d = v.touches[0]; souris = [d.clientX - b.left, d.clientY - b.top]; clearTimeout(repos); repos = setTimeout(() => souris = null, 1800); }, { passive: true });
    new IntersectionObserver(l => visible = l.at(-1).isIntersecting).observe(toile);
    const image = ms => {
        requestAnimationFrame(image); if (!visible || document.hidden) { avant = 0; return; }
        const d = avant ? Math.min(ms - avant, 60) : 16; avant = ms; lent = lent * .95 + d * .05;
        if (window.TEMPS === undefined && lent > 24 && qualite > .4) { qualite *= .8; lent = 12; tailler(); }
        const t = window.TEMPS ?? ms / 1000, tenue = window.LAMPE;
        // Sans personne pour la tenir, la lampe balaie lentement la pièce.
        const but = tenue ? [tenue[0], tenue[1] - toile.getBoundingClientRect().top] : souris ?? [w * (.64 + .27 * Math.sin(t * .43)), he * (.42 + .2 * Math.sin(t * .67 + 1))], k = tenue ? 1 : 1 - Math.exp(-d / (souris ? 70 : 420));
        lx += (but[0] - lx) * k; ly += (but[1] - ly) * k; dx += ((lx / w - .5) * .012 - dx) * .06;
        force = tenue ? tenue[2] : Math.min(1, force + d / 500);
        gl.uniform1f(u.t, t % 3600); gl.uniform1f(u.force, force); gl.uniform2f(u.lampe, lx, ly); gl.uniform2f(u.decale, dx, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    requestAnimationFrame(image);
}).catch(v => { bloc.classList.remove('vivant'); console.warn('Néon coupé :', v.message); });
}
