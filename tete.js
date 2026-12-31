// Le haut de l'accueil : la voiture en drift, un anneau de néon qui passe derrière puis devant elle, la fumée.
// La vidéo porte l'image en haut, et en bas le détourage de la voiture (net à gauche, flou à droite).
{
const video = document.querySelector('.tete video'), toile = document.getElementById('neon');
const gl = toile && !matchMedia('(prefers-reduced-motion:reduce)').matches && toile.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });

const SOMMET = 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;p.y=1.-p.y;gl_Position=vec4(a,0.,1.);}';
const COULEUR = `precision highp float;
varying vec2 p;uniform sampler2D film,mots;uniform vec4 cadre;uniform float t,feu;uniform vec2 souris;
const vec3 ROSE=vec3(1.,.16,.56),CYAN=vec3(.1,.88,1.);
vec3 image(vec2 u){u=clamp(u,.001,.999);return texture2D(film,vec2(u.x,min(u.y*.66667,.6655))).rgb;}
float auto_(vec2 u){u=clamp(u,.002,.998);return texture2D(film,vec2(u.x*.5,.66667+u.y*.33333)).r;}
float halo(vec2 u){u=clamp(u,.003,.997);return texture2D(film,vec2(.5+u.x*.5,.66667+u.y*.33333)).r;}
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float bruit(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float nuage(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*bruit(q);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}return s;}
vec3 nuit(vec3 c,float y){float g=dot(c,vec3(.3,.59,.11))*(.9-.3*clamp(y*1.6-.5,0.,1.));
 vec3 k=mix(vec3(.05,.02,.1),vec3(.17,.05,.27),smoothstep(0.,.16,g));k=mix(k,vec3(.45,.1,.46),smoothstep(.13,.38,g));k=mix(k,vec3(.95,.27,.56),smoothstep(.36,.64,g));k=mix(k,vec3(1.,.62,.5),smoothstep(.62,.95,g));return mix(k,c*vec3(.9,.7,1.),.08)*mix(.6,.78,y);}
// L'anneau : un vrai cercle penché, vu en perspective. sens = 1 : le fond, lu à l'endroit ; -1 : le devant. Rend plein, tube, lueur.
const float R=.86,H=.262,LOIN=5.;
vec3 anneau(vec2 q,float sens){
 float a=.2+.055*sin(t*.55),b=.05+.055*sin(t*.41+1.);vec2 e=vec2(q.x-.1,q.y-.385);
 e=mat2(cos(b),-sin(b),sin(b),cos(b))*e;
 vec3 o=vec3(0.,-sin(a)*LOIN,-cos(a)*LOIN),d=vec3(e.x,e.y*cos(a)+sin(a)*LOIN,-e.y*sin(a)+cos(a)*LOIN);
 float A=dot(d.xz,d.xz),B=dot(o.xz,d.xz),D=B*B-A*(dot(o.xz,o.xz)-R*R);if(D<0.)return vec3(0.);
 vec3 z=o+d*(-B+sens*sqrt(D))/A;float y=z.y/H+.5;if(y<0.||y>1.)return vec3(0.);
 float g=atan(z.x,-z.z*-sens);
 // Vers les bords, la lettre se présente de profil : on calcule sa finesse à la main, sans couture.
 return texture2D(mots,vec2(g*3./6.28318-sens*t*.075,y)).rgb*mix(.55,1.,smoothstep(0.,.25,abs(z.z)/R));}
// L'anneau s'allume en grésillant une fois l'ouverture finie.
// Le faux contact, sur toute la boucle : de petites baisses au hasard, et une vraie panne toutes les cinq secondes.
float panne(float n){float k=mod(t-n*.04,5.),b=floor(t*2.5);return (1.-.94*(step(3.3,k)*step(k,3.38)+step(3.6,k)*step(k,4.15)))*(1.-.6*step(.62,h(vec2(b,n)))*step(fract(t*2.5),.2));}
// L'image se déchire : des tranches glissent sur le côté, une secousse sur deux environ.
float secousse(){return step(.42,h(vec2(floor(t*1.7),7.)))*step(fract(t*1.7),.38);}
vec2 tranche(vec2 q){float v=floor(t*16.),b=floor(q.y*19.+h(vec2(v,1.))*5.);return q+vec2((h(vec2(b,v))-.5)*.2*step(.45,h(vec2(b,v+3.))),0.)*secousse();}
// Le fantôme rose et cyan, décalé, pendant les secousses.
vec3 fantome(vec2 q,float sens){if(secousse()<.5)return vec3(0.);vec3 g=anneau(q+vec2(.022,0.),sens),d=anneau(q-vec2(.022,0.),sens);return (ROSE*(g.g+g.r*.35)+CYAN*(d.g+d.r*.35))*.8;}
float saute(float n){float x=feu*2.2-n*.12;return (x<=0.?0.:x<.8?step(.5,h(vec2(floor(x*15.),n))):1.)*(.9+.1*sin(t*47.+n)*step(.86,bruit(vec2(t*2.3,n))))*panne(n);}
void main(){
 vec2 u=cadre.xy+p*cadre.zw;vec2 q=vec2((u.x-.42)*1.7778,u.y)+souris*vec2(.012,.006);
 float m=smoothstep(.28,.82,auto_(u)),f=halo(u);
 vec3 brut=image(u),c=nuit(brut,u.y);
 // Derrière la voiture
 vec2 qg=tranche(q);vec3 a=anneau(qg,1.);float s=saute(1.);
 c=mix(c,vec3(1.,.93,.97),a.r*.97*s);c+=ROSE*(a.b*1.25*s)*(1.-a.r)+ROSE*a.g*.25*s+fantome(qg,1.)*s;
 // Son reflet sur le sol mouillé
 float sol=smoothstep(.58,.68,u.y);vec2 z=vec2(q.x+(bruit(vec2(q.x*26.,u.y*70.-t))-.5)*.03,1.34-u.y+(bruit(vec2(q.x*9.,u.y*40.+t*.6))-.5)*.05);
 float e=.008+.05*max(0.,u.y-.66);vec3 re=(anneau(z,-1.)+anneau(z+vec2(e),-1.)+anneau(z-vec2(e,-e),-1.))*.333,rf=anneau(vec2(z.x,z.y-.22),1.);
 float gris=.45+.75*bruit(vec2(q.x*7.,u.y*22.));c+=(CYAN*(re.g*.35+re.b*.3)+ROSE*rf.b*.3)*gris*s*sol*(1.-smoothstep(.72,1.,u.y));
 // La voiture, avec le néon qui accroche ses bords
 vec3 car=brut*vec3(1.04,.95,1.03);car=mix(car,car*car*1.25+.02,.35);
 float bord=m*(1.-smoothstep(.45,.98,f));car+=s*ROSE*bord*.75*smoothstep(.62,.12,u.y)+s*CYAN*bord*.45*smoothstep(.36,.62,u.y);
 car+=ROSE*.07*(1.-smoothstep(.1,.5,u.y));
 c=mix(c,car,m);
 // Un peu de fumée, au ras des deux roues
 vec2 w=vec2(q.x*3.2-t*.42,u.y*5.2+t*.34);float n2=nuage(w+1.5*nuage(w*.8-t*.15));
 vec2 r1=(q-vec2(.05,.6))*vec2(1.,2.4),r2=(q-vec2(.47,.545))*vec2(1.25,3.2);
 float fv=smoothstep(.34,.8,n2)*(exp(-dot(r1,r1)*22.)+.7*exp(-dot(r2,r2)*26.));
 c=mix(c,mix(vec3(1.,.66,.84),vec3(.66,.82,1.),smoothstep(0.,.5,q.x)),clamp(fv*.95,0.,.8));
 // Devant la voiture : le tube cyan
 vec3 d=anneau(qg,-1.);float s2=saute(5.);c+=fantome(qg,-1.)*s2*.7;
 c*=1.-d.b*.3-d.r*.12;c+=CYAN*d.b*mix(.8,.42,d.r)*s2;c=mix(c,vec3(.9,1.,1.),clamp(d.g*1.15,0.,1.)*s2);
 c=mix(c,vec3(.72,.5,.95),fv*.28*d.g);
 // Un voile en bas, pour le texte de la page
 c=mix(c,vec3(.055,.043,.063),max(smoothstep(.74,1.,p.y)*.97,smoothstep(.72,.98,u.y)));
 c+=(h(p*vec2(1931.,1097.)+fract(t))-.5)*.018;
 gl_FragColor=vec4(c,1.);}`;

// Les lettres : rouge = pleines, vert = tube, bleu = lueur. Une largeur de texture = un texte.
function lettres() {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 4096; c.height = 512;
    x.fillStyle = '#000'; x.fillRect(0, 0, 4096, 512); x.globalCompositeOperation = 'lighter';
    x.font = '700 300px Poppins'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; if ('letterSpacing' in x) x.letterSpacing = '-8px';
    const T = 'VICE HORIZON', m = x.measureText(T), l = 3500 / m.width, k = 316 / m.actualBoundingBoxAscent;
    const tracer = f => { x.save(); x.translate(90, 414); x.scale(l, k); f(); x.restore(); };
    const soleil = f => { x.save(); x.beginPath(); for (let i = 0; i < 7; i++) x.rect(3640, 112 + i * 44, 460, 33 - i * 2.5); x.clip(); x.beginPath(); x.ellipse(3840, 256, 158, 146, 0, 0, 7); f(); x.restore(); };
    for (const [flou, fois] of [[70, 1], [28, 1]]) { x.shadowColor = '#0000ff'; x.shadowBlur = flou; x.fillStyle = '#000001'; for (let i = 0; i < fois; i++) { tracer(() => x.fillText(T, 0, 0)); x.beginPath(); x.ellipse(3840, 256, 152, 141, 0, 0, 7); x.fill(); } }
    x.shadowBlur = 0; x.shadowColor = 'transparent';
    x.fillStyle = '#f00'; tracer(() => x.fillText(T, 0, 0)); soleil(() => x.fill());
    x.strokeStyle = '#0f0'; x.lineWidth = 11; tracer(() => x.strokeText(T, 0, 0)); x.fillStyle = '#0f0'; soleil(() => x.fill());
    return c;
}

function lancer() {
    const programme = gl.createProgram();
    for (const [genre, code] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, COULEUR]]) { const s = gl.createShader(genre); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(programme, s); }
    gl.linkProgram(programme); if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programme));
    gl.useProgram(programme);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(programme, 'a')); gl.vertexAttribPointer(gl.getAttribLocation(programme, 'a'), 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(programme, n), [film, mots, cadre, temps, souris] = ['film', 'mots', 'cadre', 't', 'souris'].map(u), braise = u('feu');
    const texture = (n, bord, filtre) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, bord); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtre); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); };
    texture(1, gl.REPEAT, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, lettres());
    texture(0, gl.CLAMP_TO_EDGE, gl.LINEAR); gl.uniform1i(film, 0); gl.uniform1i(mots, 1);
    let feu = 0, qualite = 1, lent = 0, avant = 0, visible = true, sx = 0, sy = 0, cx = 0, cy = 0;
    const tailler = () => {
        const w = toile.clientWidth, h = toile.clientHeight, e = Math.min(devicePixelRatio, 2560 / w) * qualite;
        toile.width = Math.round(w * e); toile.height = Math.round(h * e); gl.viewport(0, 0, toile.width, toile.height);
        // Remplir sans déformer, en gardant la voiture (x = 0.40) au milieu quand l'écran est étroit. Sur un téléphone, la scène est en haut et le texte dessous.
        const r = w / h / (16 / 9), haut = r < .7, lx = haut ? .62 : Math.min(1, r), ly = haut ? lx / r : Math.min(1, 1 / r);
        gl.uniform4f(cadre, haut ? .05 : Math.max(0, Math.min(1 - lx, .4 - lx / 2)), haut ? -.04 : (1 - ly) * .12, lx, ly);
    };
    tailler(); addEventListener('resize', tailler);
    addEventListener('pointermove', e => { sx = e.clientX / innerWidth * 2 - 1; sy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(l => visible = l.at(-1).isIntersecting).observe(toile);
    let arret = false;
    const image = ms => {
        if (arret) return;
        requestAnimationFrame(image);
        if (!visible || document.hidden || video.readyState < 2) { avant = 0; return; }
        // Un ordinateur qui peine : on baisse la finesse, pas la fluidité.
        if (avant) { lent = lent * .95 + Math.min(ms - avant, 90) * .05; if (window.TEMPS === undefined && lent > 24 && qualite > .45) { qualite *= .8; lent = 12; tailler(); }
            // Vraiment trop lent : l'image fixe.
            else if (qualite <= .45 && lent > 45) { arret = true; video.pause(); toile.classList.remove('pret'); return; } }
        const racine = document.documentElement.classList; if (!racine.contains('ouvre') || racine.contains('ouvert')) feu = Math.min(1, feu + (avant ? Math.min(ms - avant, 90) : 16) / 1500);
        avant = ms;
        cx += (sx - cx) * .05; cy += (sy - cy) * .05;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        gl.uniform1f(braise, feu); gl.uniform1f(temps, (window.TEMPS ?? ms / 1000) % 3600); gl.uniform2f(souris, cx, cy);
        gl.drawArrays(gl.TRIANGLES, 0, 3); if (!toile.classList.contains('pret')) { toile.classList.add('pret'); const r = document.documentElement; if (!r.classList.contains('ouvre') || r.dataset.trou) feu = 1; }
    };
    requestAnimationFrame(image);
}
if (gl) { video.src = matchMedia('(max-width:820px)').matches ? video.dataset.petit : video.dataset.film; video.play().catch(() => {}); }
if (gl) document.fonts.load('700 300px Poppins', 'VICE HORIZON').then(lancer).catch(e => console.warn('Néon coupé :', e.message));
}
