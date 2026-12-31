// Le haut du règlement légal, en temps réel : la scène du policier, de nuit, sous la pluie, avec les gyrophares et le projecteur de l'hélico.
// Le projecteur suit la souris ou le doigt ; seul, il cherche. Pendant l'entrée, torche.js le tient (window.LAMPE).
// Les gyrophares tournent lentement et en douceur : moins de deux éclats par seconde, jamais de flash.
{
const bloc = document.querySelector('.ombre'), toile = document.getElementById('nuit'), photo = bloc?.querySelector('.scene'), marque = bloc?.querySelector('.large img');
const gl = toile && !matchMedia('(prefers-reduced-motion:reduce)').matches && toile.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const COULEUR = `precision highp float;varying vec2 p;uniform sampler2D photo,plan,logo;uniform vec2 taille,lampe;uniform vec4 cadre,place;uniform float t,force;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float bruit(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float nuage(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*bruit(q);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}return s;}
vec4 lire(vec2 u,float flou){vec2 d=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(logo,clamp(u,0.,1.),flou)*d.x*d.y;}
// Une goutte par colonne, penchée par le vent.
float pluie(vec2 w,float large,float vite){w.x+=w.y*.16;w.x*=large;float c=floor(w.x),n=h(vec2(c,large)),y=w.y*1.3+t*-vite*(.8+.4*n)+n*17.,k=floor(y);return step(.55,h(vec2(c,k)))*smoothstep(.42,.05,abs(fract(w.x)-.5))*smoothstep(.55,.95,fract(y))*step(fract(y),.985);}
void main(){
 vec2 px=p*taille,u=cadre.xy+p*cadre.zw,q=clamp(u,.002,.998),w=px/taille.y;
 float dedans=smoothstep(.0,.34,u.x)*smoothstep(1.02,.97,u.x);
 vec3 ph=texture2D(photo,q).rgb;float l=dot(ph,vec3(.3,.5,.2)),agent=texture2D(plan,q).g;
 // Les gyrophares, sur la rampe de la voiture : un bleu, un rouge, qui balaient la rue.
 vec2 s1=(vec2(.79,.43)-cadre.xy)/cadre.zw*taille,s2=(vec2(.9,.41)-cadre.xy)/cadre.zw*taille;s1.x=min(s1.x,taille.x*1.02);s2.x=min(s2.x,taille.x*1.06);
 float d1=length(px-s1)/taille.y,d2=length(px-s2)/taille.y,a=t*4.2;
 float b=pow(.5+.5*cos(a-d1*1.5),3.),r=pow(.5+.5*cos(a+3.1416-d2*1.5),3.);
 vec3 bleu=vec3(.10,.34,1.)*b/(1.+d1*d1*.55),rouge=vec3(1.,.07,.13)*r/(1.+d2*d2*.8),gyro=(bleu*1.5+rouge)*(.25+.75*force);
 // Le projecteur : sa tache au sol, et son faisceau dans la pluie.
 float dl=length((px-lampe)/(taille.y*vec2(.4,.36))),rond=smoothstep(1.,.45,dl)*.8+.4*exp(-dl*dl*2.6);
 vec2 o=vec2(mix(lampe.x,taille.x*.62,.35),-taille.y*.9),v=lampe-o;float k=clamp(dot(px-o,v)/dot(v,v),0.,1.05);float fx=length(px-o-v*k)/(taille.y*.36*k+1.);float faisceau=smoothstep(1.,.1,fx)*smoothstep(1.05,.8,k)*(.35+.65*k);
 // La scène : bleu nuit, puis ses vraies couleurs sous le projecteur.
 vec3 c=vec3(.26,.4,.85)*pow(l,1.25)*.34+ph*rond*1.25+(l*.8+.05)*gyro*mix(1.7,.55,agent);
 float bord=agent*(1.-texture2D(plan,q+vec2(.0055,-.003)).g);c+=bord*gyro*1.6;
 c*=dedans;
 // La brume et la pluie prennent la lumière
 float fu=smoothstep(.3,.95,nuage(w*1.5+vec2(-t*.06,t*.02)+1.2*nuage(w*1.1-t*.04)));
 vec3 lum=gyro*.9+vec3(.8,.9,1.)*(faisceau*.42+rond*.22);
 c+=vec3(.012,.02,.045)+lum*(.05+.34*fu);
 c+=(pluie(w,70.,2.6)*.55+pluie(w+3.7,120.,2.)*.3)*(lum*.9+vec3(.03,.045,.08));
 c+=(vec3(.3,.55,1.)*b*exp(-d1*d1*26.)+vec3(1.,.2,.22)*r*exp(-d2*d2*26.))*1.1*force;
 // Le logo : son halo, puis lui, avec le reflet des gyrophares sur ses tubes
 vec2 g=(px-place.xy)/place.zw;vec4 net=lire(g,0.),flou=lire(g,5.);float jus=(.94+.06*bruit(vec2(t*3.,2.)))*(.12+.88*force);
 c+=flou.rgb*.5*jus;c=mix(c,vec3(0.),net.a);
 float tube=smoothstep(.45,.95,max(net.r,net.b)),onde=exp(-pow((fract(t*.13)*2.6-.8-g.x-g.y*.35)*7.,2.));
 c+=net.rgb*(jus*1.04+rond*.25)+tube*net.a*(gyro*.55+onde*.5*force*vec3(.8,.9,1.));
 c+=(h(px+fract(t)*91.)-.5)*.03;c=c/(1.+.16*c);
 gl_FragColor=vec4(mix(c,vec3(.0275,.043,.0784),smoothstep(.76,1.,p.y)),1.);}`;

const plan = new Image(); plan.src = toile?.dataset.plan ?? '';
if (gl) Promise.all([photo, marque, plan].map(i => i.decode())).then(() => {
    const g = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;p.y=1.-p.y;gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, COULEUR]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(g, x); }
    gl.bindAttribLocation(g, 0, 'a'); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g)); gl.useProgram(g);
    const u = Object.fromEntries(['photo', 'plan', 'logo', 'taille', 'lampe', 'cadre', 'place', 't', 'force'].map(n => [n, gl.getUniformLocation(g, n)]));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // Le logo est posé au milieu d'un carré, avec de la marge pour son halo.
    const M = .14, c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(marque, 1024 * M, 1024 * M, 1024 * (1 - 2 * M), 1024 * (1 - 2 * M));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    [photo, plan, c].forEach((i, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, i === c ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); if (i === c) gl.generateMipmap(gl.TEXTURE_2D); });
    gl.uniform1i(u.photo, 0); gl.uniform1i(u.plan, 1); gl.uniform1i(u.logo, 2);
    let w, he, qualite = 1, lent = 12, avant = 0, visible = true, souris = null, lx = 0, ly = 0, force = 0, agent = 0;
    const tailler = () => {
        w = toile.clientWidth; he = toile.clientHeight; const e = Math.min(devicePixelRatio, 1.5) * qualite; toile.width = Math.round(w * e); toile.height = Math.round(he * e); gl.viewport(0, 0, toile.width, toile.height); gl.uniform2f(u.taille, w, he);
        // Le policier se tient à droite du titre, jamais derrière. Sur téléphone, à droite du logo.
        const b = toile.getBoundingClientRect(), ratio = photo.naturalWidth / photo.naturalHeight, petit = w < 820, large = petit ? he * ratio * 1.05 : Math.max(w * .8, he * ratio * 1.3), haut = large / ratio;
        agent = petit ? w * .78 : Math.min(w * .86, Math.max(w * .75, bloc.querySelector('h1').getBoundingClientRect().right - b.left + large * .085));
        gl.uniform4f(u.cadre, .492 - agent / large, petit ? 0 : .025, w / large, he / haut);
        const m = marque.getBoundingClientRect(), k = 1 / (1 - 2 * M); gl.uniform4f(u.place, m.left - b.left - m.width * M * k, m.top - b.top - m.height * M * k, m.width * k, m.height * k);
    };
    bloc.classList.add('vivant'); tailler(); lx = agent; ly = he * .4; addEventListener('resize', tailler); document.fonts?.ready.then(tailler);
    bloc.addEventListener('pointermove', v => { if (v.pointerType === 'mouse') { const b = toile.getBoundingClientRect(); souris = [v.clientX - b.left, v.clientY - b.top]; } }, { passive: true });
    bloc.addEventListener('pointerleave', v => { if (v.pointerType === 'mouse') souris = null; });
    let repos; for (const n of ['touchstart', 'touchmove']) bloc.addEventListener(n, v => { const b = toile.getBoundingClientRect(), d = v.touches[0]; souris = [d.clientX - b.left, d.clientY - b.top]; clearTimeout(repos); repos = setTimeout(() => souris = null, 1800); }, { passive: true });
    new IntersectionObserver(l => visible = l.at(-1).isIntersecting).observe(toile);
    const image = ms => {
        requestAnimationFrame(image); if (!visible || document.hidden) { avant = 0; return; }
        const d = avant ? Math.min(ms - avant, 60) : 16; avant = ms; lent = lent * .95 + d * .05;
        if (window.TEMPS === undefined && lent > 24 && qualite > .4) { qualite *= .8; lent = 12; tailler(); }
        const t = window.TEMPS ?? ms / 1000, tenue = window.LAMPE;
        const but = tenue ? [tenue[0], tenue[1] - toile.getBoundingClientRect().top] : souris ?? [agent + w * .1 * Math.sin(t * .41), he * (.42 + .16 * Math.sin(t * .63 + 1))], k = tenue ? 1 : 1 - Math.exp(-d / (souris ? 90 : 420));
        lx += (but[0] - lx) * k; ly += (but[1] - ly) * k; force = tenue ? tenue[2] : Math.min(1, force + d / 500);
        gl.uniform1f(u.t, t % 3600); gl.uniform1f(u.force, force); gl.uniform2f(u.lampe, lx, ly); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    requestAnimationFrame(image);
}).catch(v => { bloc.classList.remove('vivant'); console.warn('Scène coupée :', v.message); });
}
