// Le haut des règlements général, légal et « Morts RP et wipe », en temps réel. La classe du body choisit la scène ; l'illégal a la sienne dans illegal.js.
// vice : la voiture au coucher du soleil, phares allumés. azur : le policier sous la pluie, les gyrophares, le projecteur de l'hélico. cendre : la rue vide, et le cœur qui s'arrête.
// La lumière suit la souris ou le doigt ; seule, elle cherche. Pendant l'entrée, torche.js la tient (window.LAMPE).
// Les gyrophares tournent lentement et en douceur : moins de deux éclats par seconde, jamais de flash.
{
const bloc = document.querySelector('.ombre'), toile = document.getElementById('nuit'), photo = bloc?.querySelector('.scene'), marque = bloc?.querySelector('.large img');
const gl = toile && !matchMedia('(prefers-reduced-motion:reduce)').matches && toile.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const COMMUN = `precision highp float;varying vec2 p;uniform sampler2D photo,plan,logo;uniform vec2 taille,lampe;uniform vec4 cadre,place;uniform float t,force,coeur;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float bruit(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float nuage(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*bruit(q);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}return s;}
vec4 lire(vec2 u,float flou){vec2 d=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(logo,clamp(u,0.,1.),flou)*d.x*d.y;}
// Le logo : son halo, puis lui, avec le reflet des lumières sur ses tubes. ENCRE change ses couleurs.
#define LOGO(REFLET) vec2 g=(px-place.xy)/place.zw;vec4 net=lire(g,0.),flou=lire(g,5.);net.rgb=ENCRE(net.rgb);flou.rgb=ENCRE(flou.rgb);float jus=(.94+.06*bruit(vec2(t*3.,2.)))*(.12+.88*force);c+=flou.rgb*.5*jus;c=mix(c,vec3(0.),net.a);float tube=smoothstep(.45,.95,max(net.r,net.b)),onde=exp(-pow((fract(t*.13)*2.6-.8-g.x-g.y*.35)*7.,2.));c+=net.rgb*(jus*1.04+rond*.25)+tube*net.a*((REFLET)+onde*.5*force*vec3(.8,.9,1.));
`;
// Chaque scène : son dessin, et cadrer(largeur, hauteur, bord droit du titre, téléphone) qui rend [largeur de la photo, x du sujet dans la photo, x du sujet à l'écran, haut de la photo].
const SCENES = {
    azur: {
        cadrer: (w, h, titre, petit) => { const l = petit ? h * 2.45 : Math.max(w * .8, h * 3.03); return [l, .492, petit ? w * .78 : Math.min(w * .86, Math.max(w * .75, titre + l * .085)), petit ? 0 : .025]; },
        dessin: `#define ENCRE(x) (x)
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
 LOGO(gyro*.55)
 c+=(h(px+fract(t)*91.)-.5)*.03;c=c/(1.+.16*c);
 gl_FragColor=vec4(mix(c,vec3(.0275,.043,.0784),smoothstep(.76,1.,p.y)),1.);}`,
    },
    vice: {
        cadrer: (w, h, titre, petit) => { const l = petit ? h * 1.75 : Math.max(h * 2.4, Math.min(w - titre, 640) * 2.02); return [l, .63, petit ? w * .74 : Math.max(titre + l * .225, w - l * .27), petit ? -.12 : .025]; },
        dessin: `#define ENCRE(x) (x)
float lueur(vec2 px,vec2 q,float r){float d=length(px-(q-cadre.xy)/cadre.zw*taille)/(taille.x/cadre.z);return exp(-d*d/(r*r));}
void main(){
 vec2 px=p*taille,u=cadre.xy+p*cadre.zw+vec2(0.,.0016)*(bruit(vec2(t*14.,1.))-.5),q=clamp(u,.002,.998);
 float bas=smoothstep(.27,.3,u.y),dedans=smoothstep(.02,.4,u.x)*smoothstep(1.,.93,u.x)*smoothstep(0.,.03,u.y);
 vec3 ph=texture2D(photo,q).rgb;float l=dot(ph,vec3(.35,.5,.15)),auto_=texture2D(plan,q).r*step(0.,u.x)*step(u.x,1.);
 float dl=length((px-lampe)/(taille.y*vec2(.42,.36))),rond=smoothstep(1.,.4,dl)*.7+.45*exp(-dl*dl*2.4);
 // Le ciel et la route qui continuent hors de la photo : coucher de soleil, étoiles, grille au néon.
 float haut=clamp((.29-u.y)/.42,0.,1.);vec3 ciel=mix(vec3(.62,.13,.36),vec3(.055,.03,.12),smoothstep(0.,.75,haut));
 vec2 et=px/7.,ei=floor(et);ciel+=step(.985,h(ei))*smoothstep(.35,0.,length(fract(et)-.5))*haut*(.5+.5*sin(t*2.+h(ei+3.)*40.));
 vec2 fuite=vec2(.21,.285),v=(u-fuite)*vec2(2.33,1.);float z=1./max(v.y,.004);
 vec2 gr=vec2(v.x*z*1.5,z*.55+t*1.7),fg=abs(fract(gr)-.5),ep=vec2(.0032*z+.004,.0014*z*z+.006);
 float loin=exp(-z*.16),grille=max(smoothstep(.5-ep.x*2.2,.5,fg.x),smoothstep(.5-ep.y*2.2,.5,fg.y))*loin;
 vec3 sol=vec3(.035,.012,.045)+vec3(1.,.18,.58)*grille*.62*bas;
 vec3 decor=mix(ciel*(.35+.65*smoothstep(0.,.5,p.x+.25)),sol,bas);
 // La photo, passée au crépuscule ; la lumière lui rend ses vraies couleurs.
 vec3 soir=pow(l,1.45)*mix(vec3(.5,.1,.52),vec3(1.05,.36,.36),l)*mix(.62,.85,auto_);
 vec3 c=mix(decor,soir+ph*rond*.6+vec3(1.,.18,.58)*grille*.3*bas*(1.-auto_),dedans);
 c+=(1.-dedans)*rond*vec3(.2,.07,.12);
 // La vitesse : la route file sous les roues
 float an=atan(v.x,v.y),ra=log(length(v)+.02),file=smoothstep(.62,.95,bruit(vec2(an*34.,ra*2.2-t*5.5)))*bas*(1.-auto_);c+=file*vec3(1.,.42,.55)*.2*smoothstep(.02,.4,v.y);
 // Les phares de la voiture, et les gyrophares loin derrière
 float ph1=lueur(px,vec2(.502,.67),.05)+lueur(px,vec2(.79,.7),.05),ph2=lueur(px,vec2(.502,.67),.17)+lueur(px,vec2(.79,.7),.17),feu=(.95+.05*sin(t*23.)*sin(t*7.))*(.1+.9*force);
 c+=(vec3(1.,.88,.7)*ph1*.75+vec3(1.,.5,.28)*ph2*.36)*feu;
 float a=t*4.2;c+=(vec3(.1,.35,1.)*lueur(px,vec2(.193,.24),.022)*pow(.5+.5*cos(a),3.)+vec3(1.,.08,.15)*lueur(px,vec2(.235,.235),.022)*pow(.5-.5*cos(a),3.))*1.1*force;
 // Poussière dorée dans les phares
 vec2 w=px/taille.y,e=w*15.+vec2(-t*.9,t*.12),fi=floor(e);float n=h(fi);c+=step(.8,n)*smoothstep(.1,0.,length(fract(e)-.5-.28*vec2(sin(t+n*40.),cos(t+n*30.))))*vec3(1.,.7,.5)*(ph2*.9+rond*.6+.04);
 float fu=smoothstep(.35,.95,nuage(w*1.4+vec2(-t*.16,t*.02)));c+=fu*(vec3(1.,.4,.4)*ph2*.22+vec3(.6,.15,.4)*.05*bas);
 LOGO(vec3(1.,.45,.6)*ph2*.4)
 c+=(h(px+fract(t)*91.)-.5)*.03;c=c/(1.+.18*c);
 gl_FragColor=vec4(mix(c,vec3(.055,.043,.063),smoothstep(.8,1.,p.y)),1.);}`,
    },
    cendre: {
        cadrer: (w, h, titre, petit) => { const l = petit ? h * 2 : Math.max(w * .72, h * 2.3); return [l, .72, petit ? w * .7 : w * .8, petit ? 0 : .13]; },
        dessin: `#define ENCRE(x) mix(vec3(dot(x,vec3(.42,.33,.25)))*.8,x,clamp(rond*1.25,0.,1.))
// Un battement : une petite onde, le pic, le creux, puis le retour au calme.
float battre(float x){return .12*exp(-pow((x-.2)*22.,2.))-.16*exp(-pow((x-.36)*60.,2.))+exp(-pow((x-.41)*48.,2.))-.34*exp(-pow((x-.47)*52.,2.))+.2*exp(-pow((x-.68)*15.,2.));}
// Le tracé, d'un bord à l'autre : il s'affaiblit, puis devient plat. La lumière le ranime là où elle passe.
float trace(float x){float vie=max(1.-smoothstep(.38,.72,x/taille.x),coeur*exp(-pow((x-lampe.x)/(taille.y*.42),2.)));return battre(fract(x/(taille.y*.5)))*vie;}
void main(){
 vec2 px=p*taille,u=cadre.xy+p*cadre.zw,q=clamp(u,.002,.998),w=px/taille.y;
 float dedans=smoothstep(.0,.42,u.x)*smoothstep(1.,.94,u.x);
 vec3 ph=texture2D(photo,q).rgb;float l=dot(ph,vec3(.4,.3,.3));
 float dl=length((px-lampe)/(taille.y*vec2(.46,.4))),rond=smoothstep(1.,.35,dl)*.8+.4*exp(-dl*dl*2.4);
 float fu=smoothstep(.25,.95,nuage(w*1.35+vec2(t*.05,-t*.012)+1.3*nuage(w*.9-t*.03))),sol=smoothstep(.15,.95,p.y);
 // La rue sans couleurs, puis vivante sous la lumière
 vec3 c=vec3(.95,.9,.93)*pow(l*1.75,1.2)*.5;c=mix(c,ph*2.3,min(1.,rond*1.05));c*=dedans;
 c+=fu*(vec3(.13,.105,.115)*(.35+.9*sol)+vec3(.34,.2,.4)*rond*.6);
 // Les cendres
 for(int i=0;i<2;i++){float g=9.+7.*float(i);vec2 e=w*g+vec2(sin(t*.3+float(i))*.6,-t*(.55+.25*float(i))),ei=floor(e);float n=h(ei+float(i)*17.);c+=step(.8,n)*smoothstep(.11,.02,length(fract(e)-.5-.3*vec2(sin(t*.8+n*40.),cos(t*.6+n*30.))))*(.13+.55*rond)*vec3(1.,.93,.9);}
 // Le tracé du cœur, sous le titre
 float ha=taille.y*.2,y0=taille.y*(taille.x<820.?.94:.83),tete=fract(t/7.)*1.25*taille.x,age=(tete-px.x)/taille.x;age=age<0.?age+1.25:age;
 float y=y0-trace(px.x)*ha,pente=(trace(px.x+1.)-trace(px.x-1.))*ha*.5,d=abs(px.y-y)/sqrt(1.+pente*pente);
 float passe=exp(-age*1.7)*force;c+=vec3(1.,.13,.2)*(smoothstep(1.9,.5,d)*1.15+exp(-d*.16)*.3)*(.14*force+passe);
 vec2 pt=px-vec2(tete,y0-trace(tete)*ha);c+=vec3(1.,.5,.5)*exp(-dot(pt,pt)*.02)*1.2*force;
 LOGO(vec3(1.,.2,.25)*passe*.2)
 c+=(h(px+fract(t)*91.)-.5)*.035;c=c/(1.+.16*c);
 gl_FragColor=vec4(mix(c,vec3(.043,.031,.035),smoothstep(taille.x<820.?.97:.9,1.,p.y)),1.);}`,
    },
};

const scene = SCENES[document.body.className], plan = new Image(); plan.src = toile?.dataset.plan || photo?.src || '';
if (gl && scene) Promise.all([photo, marque, plan].map(i => i.decode())).then(() => {
    const g = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;p.y=1.-p.y;gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, COMMUN + scene.dessin]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(g, x); }
    gl.bindAttribLocation(g, 0, 'a'); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g)); gl.useProgram(g);
    const u = Object.fromEntries(['photo', 'plan', 'logo', 'taille', 'lampe', 'cadre', 'place', 't', 'force', 'coeur'].map(n => [n, gl.getUniformLocation(g, n)]));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // Le logo est posé au milieu d'un carré, avec de la marge pour son halo.
    const M = .14, c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(marque, 1024 * M, 1024 * M, 1024 * (1 - 2 * M), 1024 * (1 - 2 * M));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    [photo, plan, c].forEach((i, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, i === c ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); if (i === c) gl.generateMipmap(gl.TEXTURE_2D); });
    gl.uniform1i(u.photo, 0); gl.uniform1i(u.plan, 1); gl.uniform1i(u.logo, 2);
    let w, he, qualite = 1, lent = 12, avant = 0, visible = true, souris = null, lx = 0, ly = 0, force = 0, agent = 0, coeur = 0;
    const tailler = () => {
        w = toile.clientWidth; he = toile.clientHeight; const e = Math.min(devicePixelRatio, 1.5) * qualite; toile.width = Math.round(w * e); toile.height = Math.round(he * e); gl.viewport(0, 0, toile.width, toile.height); gl.uniform2f(u.taille, w, he);
        // Le sujet se tient à droite du titre, jamais derrière.
        const b = toile.getBoundingClientRect(), ratio = photo.naturalWidth / photo.naturalHeight, [large, sujet, ou, haut] = scene.cadrer(w, he, bloc.querySelector('h1').getBoundingClientRect().right - b.left, w < 820);
        agent = Math.min(ou, w * .92); gl.uniform4f(u.cadre, sujet - ou / large, haut, w / large, he * ratio / large);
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
        gl.uniform1f(u.t, t % 3600); gl.uniform1f(u.force, force); coeur += ((souris ? 1 : 0) - coeur) * .05; gl.uniform1f(u.coeur, coeur); gl.uniform2f(u.lampe, lx, ly); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    requestAnimationFrame(image);
}).catch(v => { bloc.classList.remove('vivant'); console.warn('Scène coupée :', v.message); });
}
