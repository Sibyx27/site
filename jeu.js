import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const $=i=>document.getElementById(i),PI=Math.PI;
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ---------- Sauvegarde (sur ce téléphone) ---------- */
const S={mus:1,bru:1,dep:0,part:0,mi:null,niv:0,rec:0,cau:0,own:[0,1],per:0,son:1,vu:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('boli-bamako')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('boli-bamako',JSON.stringify(S))}catch(e){}};

/* ---------- Réglages faciles à changer ---------- */
const VITESSE=12.5,VITESSE_MAX=28,VOIES=[-2.35,0,2.35],SAUT=11.2,GRAV=28,ZONE=288;
const PERSOS=[{f:'modibo',n:'Modibo',d:'Le plus rapide du quartier',p:0},{f:'awa',n:'Awa',d:'Personne ne la rattrape',p:0},{f:'seydou',n:'Tonton Seydou',d:'Court en grand boubou',p:300},{f:'foot',n:'Le Footballeur',d:'Il dribble les Sotrama',p:800}];
const NOMS=['Route de l’aéroport','Tour de l’Afrique','Pont des Martyrs','Place de l’Indépendance','Grand Marché','Boulevard du centre','ACI 2000','Les collines'];
/* les lieux connus : numéro du bloc dans le quartier (0 à 11) */
const LIEU=[{5:'hospi',9:'arche'},{5:'tour',10:'sogolon'},{},{5:'indep',10:'pyramide'},{4:'mosquee',10:'gare'},{4:'alqoods',10:'cathedrale'},{3:'can',7:'paix',11:'obelisque'},{6:'sofa'},{0:'porte8',5:'biton'},{0:'porte9',6:'djenne'},{0:'porte10'},{0:'porte11',6:'toguna'},{0:'porte12',5:'sankore'},{0:'porte13',6:'askia'},{0:'porte14',6:'fort'}];
const DIT={biton:'Biton Coulibaly, fondateur du royaume de Ségou',djenne:'La Grande Mosquée de Djenné',toguna:'Le toguna, case à palabres',sankore:'La mosquée de Sankoré',askia:'Le tombeau des Askia',fort:'Le vieux fort de Tessalit',hospi:'Monument de l’Hospitalité',arche:'Bienvenue à Bamako !',tour:'La Tour de l’Afrique',sogolon:'Place Sogolon',indep:'Monument de l’Indépendance',pyramide:'Pyramide du Souvenir',mosquee:'La Grande Mosquée',gare:'La gare de Bamako',alqoods:'Monument Al Qoods',cathedrale:'La cathédrale',can:'Place de la CAN',paix:'Monument de la Paix',obelisque:'L’obélisque de Hamdallaye',sofa:'Le Sofa de Samory'};
/* hauteur en mètres ; x : centre (sinon collé au trottoir) */
const TAILLE={hospi:8.2,tour:23,sogolon:11,indep:17,pyramide:14,mosquee:11,gare:11,alqoods:15,cathedrale:14,can:6,obelisque:19,sofa:16};
/* salons des clients, par quartier */
const SALQ=[{2:'balila'},{6:'balila'},{},{6:'balila'},{6:'balila'},{6:'balila'},{5:'balila'},{2:'balila'}];
/* chaque partie commence dans un autre quartier */
const SUITE=[1,3,6,1,4,0,1,7,5];if(S.k===undefined){S.k=0;S.dep=1;S.part=1}
const BABER="Baber";
/* a haut du ciel, b horizon, t teinte des photos, h/d lumières, n nuages, l lampes */
const CIELS=[
 {a:'#4a5f92',b:'#f0ae7e',t:'#ecc3a6',g:'#a8694a',s:'#ffc08c',h:1.6,d:1.7,n:.7,l:.8},
 {a:'#6fa3cf',b:'#e9d9bd',t:'#ffffff',g:'#c98f62',s:'#fff3da',h:2.1,d:2.3,n:.35,l:.1},
 {a:'#87a4bf',b:'#f1d3a0',t:'#fff0d6',g:'#c4814f',s:'#ffe0a8',h:1.9,d:2.4,n:.6,l:.3},
 {a:'#131c40',b:'#5a4c6c',t:'#8d88ab',g:'#4a4160',s:'#a9b8ff',h:1.25,d:.9,n:.25,l:1},
 {a:'#8fa9c9',b:'#f6c9a4',t:'#fbe0cd',g:'#b07a5c',s:'#ffd9bd',h:1.8,d:1.9,n:.6,l:.3}];
const AT={"A":{"tour":[0.00146,0.00125,0.13965,0.29058,0.409],"f5":[0.14404,0.00125,0.43945,0.21586,1.731],"arche":[0.00146,0.29431,0.75342,0.21586,2.967],"f2":[0.75781,0.29431,0.20117,0.19095,0.896],"f6":[0.00146,0.51266,0.27344,0.19095,1.217],"f1":[0.27783,0.51266,0.47852,0.17435,2.333],"f3":[0.75928,0.51266,0.12012,0.16604,0.615],"arbre1":[0.00146,0.7061,0.1709,0.15899,0.914],"f4":[0.17529,0.7061,0.31152,0.13699,1.933],"f7":[0.48975,0.7061,0.29883,0.13699,1.855],"bceao":[0.7915,0.7061,0.12549,0.13699,0.779],"arbre2":[0.00146,0.86758,0.20752,0.13117,1.345],"colline":[0.21191,0.86758,0.39502,0.09963,3.371],"palmier":[0.60986,0.86758,0.08789,0.04898,1.525]},"B":{"s_toit":[0.00195,0.00145,0.16667,0.2483,0.5],"kata":[0.17253,0.00145,0.40365,0.20369,1.476],"s_cote":[0.00195,0.25267,0.66667,0.19399,2.56],"paille":[0.67253,0.25267,0.28451,0.19399,1.093],"moto1":[0.00195,0.44956,0.12044,0.18623,0.482],"moto3":[0.1263,0.44956,0.16341,0.18429,0.661],"ane1":[0.29362,0.44956,0.44661,0.17459,1.906],"s_arr":[0.74414,0.44956,0.20833,0.15519,1.0],"s_av2":[0.00195,0.6387,0.20833,0.15519,1.0],"van_arr":[0.21419,0.6387,0.19531,0.15519,0.938],"v_arr":[0.41341,0.6387,0.19531,0.14549,1.0],"moto2":[0.61263,0.6387,0.08659,0.14549,0.443],"moto4":[0.70312,0.6387,0.09961,0.14549,0.51],"pickup":[0.80664,0.6387,0.17057,0.13579,0.936],"merc_arr":[0.00195,0.7968,0.19531,0.11154,1.304],"taxi_arr":[0.20117,0.7968,0.19531,0.11154,1.304],"cote":[0.40039,0.7968,0.36263,0.10281,2.627],"pneus":[0.76693,0.7968,0.21875,0.09699,1.68],"sac":[0.00195,0.91125,0.19076,0.08729,1.628],"gravats":[0.19661,0.91125,0.39258,0.07274,4.02]},"profil":[[0.005,0.476],[0.045,0.656],[0.084,0.679],[0.124,0.689],[0.163,0.712],[0.203,0.755],[0.242,0.797],[0.282,0.849],[0.321,0.892],[0.361,0.925],[0.4,0.967],[0.44,0.981],[0.479,0.991],[0.519,1.0],[0.558,1.0],[0.598,1.0],[0.637,1.0],[0.677,0.991],[0.716,0.981],[0.756,0.967],[0.795,0.948],[0.835,0.934],[0.874,0.877],[0.914,0.816],[0.953,0.722],[0.993,0.524]],"L":{"obelisque":[0.0,0.0,0.25049,0.23055,0.802],"indep":[0.25244,0.0,0.15088,0.23055,0.483],"paix":[0.40527,0.0,0.28906,0.23055,0.925],"alqoods":[0.69629,0.0,0.18799,0.21614,0.642],"cathedrale":[0.0,0.23199,0.2876,0.21614,0.982],"sofa":[0.28955,0.23199,0.33789,0.22334,1.116],"sogolon":[0.0,0.45677,0.37402,0.22334,1.235],"gare":[0.37598,0.45677,0.46484,0.20173,1.7],"pyramide":[0.0,0.68156,0.31641,0.16571,1.409],"hospi":[0.31836,0.68156,0.47998,0.1549,2.286],"mosquee":[0.0,0.8487,0.27734,0.1513,1.352],"can":[0.2793,0.8487,0.13379,0.09366,1.054]},"M":{"djenne":[0.00073,0.0005,0.39209,0.21037,1.259],"sankore":[0.39722,0.0005,0.29297,0.23018,0.861],"askia":[0.00073,0.23365,0.34033,0.17074,1.346],"falaise":[0.34546,0.23365,0.49854,0.19122,1.759],"djfull":[0.00073,0.42784,0.46191,0.09808,3.163],"fatma":[0.46704,0.42784,0.46143,0.10799,2.873],"biton":[0.00073,0.5388,0.28516,0.13771,1.398],"toguna":[0.29028,0.5388,0.34717,0.1179,1.983],"rive":[0.00073,0.67949,0.49854,0.03435,9.57],"fort":[0.00073,0.71681,0.53418,0.17074,2.11],"oasis":[0.00073,0.89052,0.57422,0.10799,3.573]}};

/* ---------- Son ---------- */
let AC,gain,fx,mu,moteur,step=0,nextT=0;
function sonInit(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();gain=AC.createGain();gain.gain.value=S.son?.5:0;gain.connect(AC.destination);fx=AC.createGain();fx.gain.value=S.bru?.42:0;fx.connect(gain);mu=AC.createGain();mu.gain.value=S.mus?.72:0;mu.connect(gain)}catch(e){}}
function note(f,t,d,v,type='triangle',f2,ou=fx){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ou);o.start(t);o.stop(t+d)}
let bruitB;function bruit(t,d,v,f,ou=fx){if(!AC)return;if(!bruitB){bruitB=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate);const a=bruitB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=bruitB;q.type='bandpass';q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(ou);s.start(t);s.stop(t+d)}
/* grondement de la circulation */
function ronron(on){if(!AC)return;if(!moteur){const o=AC.createOscillator(),q=AC.createBiquadFilter(),l=AC.createOscillator(),lg=AC.createGain();moteur=AC.createGain();o.type='sawtooth';o.frequency.value=46;l.frequency.value=7;lg.gain.value=5;l.connect(lg).connect(o.frequency);q.type='lowpass';q.frequency.value=170;moteur.gain.value=0;o.connect(q).connect(moteur).connect(fx);o.start();l.start()}moteur.gain.setTargetAtTime(on?.05:0,AC.currentTime,.3)}
const klax=(v=.05)=>{if(!AC)return;const t=AC.currentTime,f=pick([392,440,494,349]),n=pick([1,2,2,3]);for(let i=0;i<n;i++)for(const k of[1,1.26])note(f*k*.75,t+i*.19,n===1?.35:.14,v*.8,'triangle')};
/* Kora posée : cordes pincées calculées par le téléphone (rien à télécharger, aucun droit à payer).
   Morceau original en fa majeur, lent, avec beaucoup d'air. Les couches arrivent peu à peu pendant la course :
   kora seule, puis voix douces, puis calebasse à peine touchée. */
const DEG=[0,2,4,5,7,9,11],freq=d=>87.31*2**((DEG[((d%7)+7)%7]+12*Math.floor(d/7))/12),CORDES={};let bus,salle,voix;
function corde(d){if(CORDES[d])return CORDES[d];const sr=AC.sampleRate,f=freq(d),n=Math.max(8,Math.round(sr/f-.5)),L=Math.floor(sr*(d<7?3.6:3)),b=AC.createBuffer(1,L,sr),y=b.getChannelData(0),e=new Float32Array(n);
 /* attaque douce : le doigt, pas l'ongle */
 let lp=0,l2=0;const br=d<7?.16:.26;for(let i=0;i<n*3;i++){lp+=(Math.random()*2-1-lp)*br;l2+=(lp-l2)*br*1.4;if(i>=n*2)e[i-n*2]=l2}let m0=0;for(const v of e)m0+=v/n;const pp=Math.max(1,Math.round(n*.23));let mx=0;for(let i=0;i<n;i++){y[i]=(e[i]-m0)-(e[(i+pp)%n]-m0)*.7;mx=Math.max(mx,Math.abs(y[i]))}for(let i=0;i<n;i++)y[i]/=mx;
 const g=Math.pow(.001,1/(f*(d<7?4.2:3.4))),c=d<7?.46:.38;for(let i=n;i<L;i++)y[i]=g*((1-c)*y[i-n]+c*y[i-n+1]);
 const at=sr*.004;for(let i=0;i<at;i++)y[i]*=i/at;for(let i=0;i<L;i++)y[i]*=Math.min(1,(L-i)/(sr*.6));return CORDES[d]=[b,f*(n-c)/sr]}
function sono(){if(bus)return;bus=AC.createGain();bus.gain.value=.5;const lo=AC.createBiquadFilter();lo.type='peaking';lo.frequency.value=220;lo.gain.value=3;lo.Q.value=.7;const hi=AC.createBiquadFilter();hi.type='lowpass';hi.frequency.value=3400;hi.Q.value=.3;const c=AC.createDynamicsCompressor();c.threshold.value=-22;c.ratio.value=3;c.attack.value=.02;c.release.value=.3;
 bus.connect(lo).connect(hi).connect(c).connect(mu);voix=AC.createGain();voix.gain.value=1;voix.connect(c);
 /* grande salle calme */
 salle=AC.createConvolver();const n=AC.sampleRate*2.6|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let k=0;k<2;k++){const a=b.getChannelData(k);let l=0;for(let i=0;i<n;i++){l+=(Math.random()*2-1-l)*(.5-.38*i/n);a[i]=l*Math.exp(-i/n*5.5)*(1-Math.exp(-i/900))}}salle.buffer=b;const w=AC.createGain();w.gain.value=.55;hi.connect(salle);voix.connect(salle);salle.connect(w).connect(mu)}
function pince(d,t,v){const[b,rt]=corde(d),s=AC.createBufferSource(),g=AC.createGain(),p=AC.createStereoPanner?AC.createStereoPanner():null;s.buffer=b;s.playbackRate.value=rt;g.gain.value=v;s.connect(g);if(p){p.pan.value=clamp((d%2?.38:-.38)*(d<7?.3:1),-1,1);g.connect(p).connect(bus)}else g.connect(bus);s.start(Math.max(AC.currentTime,t+R(-.012,.012)))}
/* voix lointaines, bouche fermée */
function souffle(ds,t,dur,v){for(const d of ds){const f=freq(d),o=AC.createOscillator(),u=AC.createOscillator(),vb=AC.createOscillator(),vg=AC.createGain(),l=AC.createBiquadFilter(),g=AC.createGain();o.type='triangle';u.type='sine';o.frequency.value=f;u.frequency.value=f*1.004;vb.frequency.value=R(4,5);vg.gain.value=f*.004;vb.connect(vg);vg.connect(o.frequency);vg.connect(u.frequency);l.type='lowpass';l.frequency.value=720;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.4);g.gain.linearRampToValueAtTime(v*.8,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur*1.12);o.connect(l);u.connect(l);l.connect(g).connect(voix);for(const q of[o,u,vb]){q.start(t);q.stop(t+dur*1.15)}}}
const calebasse=(t,v)=>note(74,t,.34,v,'sine',52,mu),paume=(t,v)=>bruit(t,.07,v,750,mu);
/* accords : fa, ré mineur, si bémol, do ... et une fin suspendue */
const _=-99,ACC=[0,5,3,4,0,5,3,7],ARP=[[0,0],[3,4],[6,7],[8,4],[10,9],[12,7],[14,4]];
const CHANT=[[[2,14],[6,16],[10,15]],[[2,14],[8,12]],[[2,12],[6,14],[10,16]],[[3,15],[10,11]],[[2,16],[6,18],[10,16]],[[2,19],[8,18]],[[2,17],[6,16],[10,14]],[[3,14]]],
 CHANT2=[[[4,18],[10,16]],[[2,19],[6,18],[12,16]],[[4,17],[10,16]],[[2,15],[8,18]],[[4,21],[10,19]],[[2,18],[8,16]],[[2,17],[5,16],[8,15],[11,14]],[[4,14]]];
function musique(){if(!AC||AC.state!=='running'||!['jeu','menu','intro','fin','pause'].includes(G.etat))return;sono();if(nextT<AC.currentTime)nextT=AC.currentTime+.08;const pas=.205,jeu=G.etat==='jeu',av=jeu?G.dist:0;
 while(nextT<AC.currentTime+.3){const i=step%16,mes=step/16|0,k=mes%8,t=nextT,B=(mes>>3)%3===2;let ra=ACC[k];
  if(i===0&&(av>180||!jeu)){const h=ra>4?ra-7:ra;souffle([h+7,h+9,h+11],t,pas*16,.05+.02*clamp((av-180)/500,0,1))}
  for(const[q,d]of ARP)if(q===i&&(i===0||R()>.12))pince(ra+d,t,i===0?.5:.27*R(.85,1.1));
  if((mes>>2)%4!==3||mes<4)for(const[q,d]of(B?CHANT2:CHANT)[k])if(q===i){pince(d,t+.015,.36);if(R()<.22)pince(d-2,t+.05,.16)}
  /* de temps en temps, une cascade lente */
  if(mes%16===15&&i>=6&&i<14)pince(21-(i-6),t,.2);
  if(jeu&&av>450){if(i===0)calebasse(t,.11);if(i===10)calebasse(t,.06);if(i===8)paume(t,.035)}
  step++;nextT+=pas*(i%2?.97:1.03)}
 if(jeu&&R()<.0012)klax(.012)}
const PENTA=[14,15,16,18,19,21,22,23],FX={cauri(){if(AC){sono();pince(PENTA[Math.min(7,G.serie%16>7?15-G.serie%16:G.serie%16)],AC.currentTime,.2)}},saut(){AC&&note(240,AC.currentTime,.2,.09,'sine',420)},glisse(){AC&&bruit(AC.currentTime,.3,.12,600)},choc(){if(AC){bruit(AC.currentTime,.25,.35,260);note(120,AC.currentTime,.3,.3,'sine',50)}},frole(){AC&&bruit(AC.currentTime,.22,.14,1200)},bonus(){if(AC){sono();[14,16,18,21].forEach((d,i)=>pince(d,AC.currentTime+i*.11,.34))}},gagne(){if(AC){sono();[14,16,18,21,23,25].forEach((d,i)=>pince(d,AC.currentTime+i*.13,.38))}}};

/* ---------- Moteur 3D ---------- */
const G={etat:'charge',dist:0,v:0,serie:0,cau:0,bonus:{}};
let ren,scene,cam,hemi,sol,ciel,MAT;
const courbe={value:new T.Vector2(0,.0009)};
function plie(m){m.onBeforeCompile=s=>{s.uniforms.courbe=courbe;s.vertexShader='uniform vec2 courbe;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nfloat zz=mvPosition.z*mvPosition.z;mvPosition.x+=zz*courbe.x;mvPosition.y-=zz*courbe.y;gl_Position=projectionMatrix*mvPosition;')};return m}
/* les monuments se voient de plus loin que le reste */
function loin(m){m.onBeforeCompile=s=>{s.uniforms.courbe=courbe;s.vertexShader='uniform vec2 courbe;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nfloat zz=mvPosition.z*mvPosition.z;mvPosition.x+=zz*courbe.x;mvPosition.y-=zz*courbe.y*.6;gl_Position=projectionMatrix*mvPosition;');s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','float ff=smoothstep(60.,150.,vFogDepth)*.75;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);')};return m}
/* Un « assemblage » : toutes les formes d'un même décor réunies en peu de morceaux (léger pour le téléphone).
   matières : 0 volumes éclairés, 1 lumières, 2 enseignes, 3 photos de rue, 4 photos du trafic, 5 goudron, 6 terre, 7 halos de lumière, 8 enseigne lumineuse, 9 salons des clients */
let CUBE,BOULE;const V=(x,y,z)=>new T.Vector3(x,y,z);
class M{constructor(){this.l=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(()=>({p:[],n:[],c:[],u:[]}));this.o=null}
 at(x,z,ry=0,s=1){this.o=new T.Matrix4().compose(V(x,0,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),V(s,s,s));return this}
 tri(k,v,n,c,uv){const l=this.l[k];v.forEach((q,i)=>{const w=q.clone(),m=n[i].clone();if(this.o){w.applyMatrix4(this.o);m.transformDirection(this.o)}l.p.push(w.x,w.y,w.z);l.n.push(m.x,m.y,m.z);l.c.push(c.r*(uv[i][2]??1),c.g*(uv[i][2]??1),c.b*(uv[i][2]??1));l.u.push(uv[i][0],uv[i][1])})}
 /* quadrilatère : coins haut-gauche, haut-droit, bas-droit, bas-gauche ; r=[x,y,l,h] dans la planche */
 q(k,a,b,c,d,r,col='#fff',seg=1){const n=V(0,0,0).crossVectors(d.clone().sub(a),b.clone().sub(a)).normalize(),C=new T.Color(col),L=(p,q,t)=>p.clone().lerp(q,t);
  for(let i=0;i<seg;i++){const s=i/seg,t=(i+1)/seg,A=L(a,b,s),B=L(a,b,t),D=L(d,c,s),E=L(d,c,t),u0=r[0]+r[2]*s,u1=r[0]+r[2]*t,v0=1-r[1],v1=1-r[1]-r[3];this.tri(k,[A,D,B],[n,n,n],C,[[u0,v0],[u0,v1],[u1,v0]]);this.tri(k,[B,D,E],[n,n,n],C,[[u1,v0],[u0,v1],[u1,v1]])}return this}
 geo3(g,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,k=0){const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz)),q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(m);const p=q.attributes.position,n=q.attributes.normal,C=new T.Color(c);for(let i=0;i<p.count;i+=3)this.tri(k,[0,1,2].map(j=>V().fromBufferAttribute(p,i+j)),[0,1,2].map(j=>V().fromBufferAttribute(n,i+j)),C,[[0,0],[0,0],[0,0]]);return this}
 b(c,x,y,z,w,h,d,rx,ry,rz,k){return this.geo3(CUBE,c,x,y+h/2,z,w,h,d,rx,ry,rz,k)}
 cy(c,x,y,z,a,b,h,n=10,rx,ry,rz,k){return this.geo3(new T.CylinderGeometry(a,b,h,n),c,x,y+h/2,z,1,1,1,rx,ry,rz,k)}
 s(c,x,y,z,a,b=a,d=a,k){return this.geo3(BOULE,c,x,y,z,a,b,d,0,0,0,k)}
 lum(c,x,y,z,w,h,d){return this.b(c,x,y,z,w,h,d,0,0,0,1)}
 /* photo debout face au joueur */
 face(k,r,x,y,z,w,h,col,inc=0){return this.q(k,V(x-w/2,y+h,z-inc),V(x+w/2,y+h,z-inc),V(x+w/2,y,z),V(x-w/2,y,z),r,col)}
 /* photo le long de la route : s=1 côté droit, -1 côté gauche */
 mur(k,r,s,x,y,z,l,h,col){const a=z-s*l/2,b=z+s*l/2;return s>0?this.q(k,V(x,y+h,a),V(x,y+h,b),V(x,y,b),V(x,y,a),r,col,3):this.q(k,V(-x,y+h,a),V(-x,y+h,b),V(-x,y,b),V(-x,y,a),r,col,3)}
 geo(){return this.l.map(l=>{if(!l.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(l.n,3));g.setAttribute('color',new T.Float32BufferAttribute(l.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(l.u,2));return g})}}
function inst(gs){const o=new T.Group();gs.forEach((g,k)=>{if(g){const m=new T.Mesh(g,MAT[k]);m.frustumCulled=false;o.add(m)}});return o}
const A=n=>AT.A[n],B=n=>AT.B[n];

/* ---------- Enseignes peintes (dont 0'223 et SIBYX) ---------- */
const E={k223:[0,0,1,.25],menu:[0,.25,.5,.25],sib:[.5,.25,.5,.25],b223:[0,.5,1,.125],bsib:[0,.625,1,.125],fsib:[0,.75,.5,.16],taxi:[.5,.75,.25,.08],ouvert:[.5,.84,.25,.08],bois:[.76,.76,.23,.23]};
function peindre(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),or='#e0a83a',nuit='#0e2240',cr='#fff6e2';x.textBaseline='middle';
 const txt=(t,X,Y,f,col,al='center',max)=>{x.font=f;x.fillStyle=col;x.textAlign=al;x.fillText(t,X,Y,max)};
 const BW='"Bowlby One",Impact,sans-serif',NS='"Nunito Sans",sans-serif',EB='"EB Garamond",Garamond,serif';
 const flamme=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.moveTo(0,-34);x.bezierCurveTo(4,-16,20,-8,17,12);x.bezierCurveTo(14,30,-14,31,-17,12);x.bezierCurveTo(-19,0,-9,-4,-8,-14);x.bezierCurveTo(-3,-10,1,-18,0,-34);x.fillStyle='#e8541c';x.fill();x.beginPath();x.moveTo(1,-8);x.bezierCurveTo(4,2,11,6,8,16);x.bezierCurveTo(4,26,-9,24,-8,13);x.bezierCurveTo(-7,6,0,4,1,-8);x.fillStyle='#ffc94a';x.fill();x.restore()};
 const n223=(X,Y,s,col)=>{x.font=s+'px '+BW;const a=x.measureText('0').width,b=x.measureText('223').width,g=s*.42,t=a+g+b,x0=X-t/2;txt('0',x0,Y,x.font,col,'left');flamme(x0+a+g/2,Y-s*.18,s/74);txt('223',x0+a+g,Y,x.font,col,'left')};
 const arc=(X,Y,s)=>{x.strokeStyle='#c99a45';x.lineWidth=2.6*s;x.lineCap='round';x.beginPath();x.moveTo(X-45*s,Y+40*s);x.lineTo(X-45*s,Y-5*s);x.quadraticCurveTo(X-45*s,Y-45*s,X,Y-45*s);x.quadraticCurveTo(X+45*s,Y-45*s,X+45*s,Y-5*s);x.lineTo(X+45*s,Y+40*s);x.stroke();txt('S',X,Y+8*s,'600 '+76*s+'px '+EB,'#c99a45')};
 const vert='#0f4a2c',vf='#0a3520',logo=(X,Y,h)=>{const e=h*.5;x.lineWidth=h*.15;x.strokeStyle='#f2b93b';x.beginPath();x.ellipse(X,Y,e*.8,e,0,0,7);x.stroke();x.lineWidth=h*.03;x.strokeStyle='#ffe08a';x.beginPath();x.ellipse(X,Y,e*.88,e*1.08,0,0,7);x.stroke();flamme(X,Y+h*.03,h/92);
  const f=h*.62;x.font=f+'px '+BW;const w=x.measureText('’223').width,x0=X+e*1.02,p=h*.16;x.fillStyle='#c4231b';x.beginPath();x.moveTo(x0,Y-h*.36);x.lineTo(x0+w+p*3,Y-h*.36);x.lineTo(x0+w+p*1.7,Y);x.lineTo(x0+w+p*3,Y+h*.36);x.lineTo(x0,Y+h*.36);x.fill();txt('’223',x0+p*.6,Y+h*.03,f+'px '+BW,'#fff8e4','left');return e*1.9+w+p*3};
 x.fillStyle=vert;x.fillRect(0,0,1024,256);x.strokeStyle=or;x.lineWidth=8;x.strokeRect(10,10,1004,236);logo(300,102,176);txt('L’indicatif du goût',512,222,'800 44px '+NS,'#ffd977');
 x.fillStyle=vf;x.fillRect(0,256,512,256);x.strokeStyle=or;x.lineWidth=6;x.strokeRect(6,262,500,244);txt('SANDWICH',256,300,'46px '+BW,cr,'center',470);txt('1000 F',256,362,'70px '+BW,'#ffc93c');[['Shawarma','1500 F'],['Tacos','2500 F']].forEach(([a,b],i)=>{txt(a,26,419+i*34,'800 31px '+NS,cr,'left');txt(b,486,419+i*34,'28px '+BW,'#ffc93c','right')});txt('74 82 33 51',256,489,'800 28px '+NS,'#ffe9b0');
 x.fillStyle=nuit;x.fillRect(512,256,512,256);arc(616,376,1.55);txt('SIBYX',840,336,'600 100px '+EB,'#f2dcae');x.fillStyle='#c99a45';x.fillRect(724,388,232,3);txt('Marketing digital',840,410,'32px '+BW,cr,'center',300);txt('Communication · IA',840,448,'800 28px '+NS,'#f2dcae');txt('sibyxdigital.com',840,484,'800 30px '+NS,'#e4b55e');
 x.fillStyle=vert;x.fillRect(0,512,1024,128);x.strokeStyle=or;x.lineWidth=6;x.strokeRect(5,517,1014,118);logo(80,576,84);txt('Shawarma · Tacos · Sandwich',700,576,'40px '+BW,'#ffd35a','center',590);
 x.fillStyle=nuit;x.fillRect(0,640,1024,128);txt('SIBYX',160,704,'600 96px '+EB,'#e4b55e');txt('Marketing digital',655,684,'52px '+BW,'#fff','center',670);txt('Communication · IA · Formation',655,738,'800 36px '+NS,'#f2dcae','center',670);
 x.fillStyle=nuit;x.fillRect(0,768,512,164);arc(90,846,1.05);txt('SIBYX',310,826,'600 92px '+EB,'#f2dcae');txt('Marketing digital & IA',310,894,'800 32px '+NS,'#e4b55e');
 x.fillStyle='#111';x.fillRect(512,768,256,82);txt('TAXI',640,810,'56px '+BW,'#ffc227');x.fillStyle='#160b0a';x.fillRect(512,860,256,82);x.save();x.shadowColor='#ff3a22';x.shadowBlur=16;x.strokeStyle='#ff5a3c';x.lineWidth=5;x.strokeRect(522,870,236,62);txt('OUVERT',640,903,'42px '+BW,'#fff0d8');txt('OUVERT',640,903,'42px '+BW,'#fff0d8');x.restore();
 x.fillStyle='#8f6a45';x.fillRect(770,770,250,250);for(let i=0;i<120;i++){x.fillStyle=`hsl(${R(24,32)} ${R(30,45)}% ${R(34,56)}%)`;x.fillRect(774+R(-4,230),774+i*2.1,R(60,260),R(1,3))}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

function halo(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
/* ---------- Véhicules : volumes habillés de vraies photos ---------- */
const roue=(m,x,z,r,w=.2)=>m.cy('#15131a',x,r-w/2,z,r,r,w,14,0,0,PI/2).cy('#a09a90',x,r-(w+.02)/2,z,r*.52,r*.52,w+.02,10,0,0,PI/2);
const ombreV=(m,w,l)=>m.b('#241d1c',0,.012,0,w,.012,l);
function sotrama(m,av=0){const L=5.7,z=L/2,w=.98,y0=.42,y1=2.32;ombreV(m,2.3,6.1);
 m.q(4,V(-w,y1,z),V(w,y1,z),V(w,y0,z+.04),V(-w,y0,z+.04),B('s_arr'));
 m.q(4,V(w,y1,z),V(w,y1,-z),V(w,y0,-z),V(w,y0,z),B('s_cote'),'#fff',3);
 const r=B('s_cote');m.q(4,V(-w,y1,-z),V(-w,y1,z),V(-w,y0,z),V(-w,y0,-z),[r[0]+r[2],r[1],-r[2],r[3]],'#fff',3);
 m.q(4,V(-w,y1+.03,-z),V(w,y1+.03,-z),V(w,y1+.03,z),V(-w,y1+.03,z),B('s_toit'));
 m.q(4,V(w,y1,-z),V(-w,y1,-z),V(-w,y0,-z),V(w,y0,-z),B('s_av2'));
 for(const s of[-1,1]){roue(m,s*.86,-1.75,.36);roue(m,s*.86,1.75,.36);m.b('#c9c4b4',s*.86,2.58,0,.045,.045,5);for(let i=0;i<6;i++)m.b('#c9c4b4',s*.86,2.34,-2.4+i*.96,.04,.26,.04)}
 for(let i=0;i<6;i++)m.b('#b9b4a4',0,2.58,-2.4+i*.96,1.72,.04,.04);
 m.lum('#ff3a22',-.88,.98,z+.05,.13,.26,.03).lum('#ff3a22',.88,.98,z+.05,.13,.26,.03);
 if(av)for(const s of[-1,1])m.lum('#ffeeb8',s*.72,.78,-z-.04,.26,.16,.04)}
/* voiture : profil et flanc relevés sur la photo */
function voiture(m,arr,teinte,o={}){const L=o.L||4.3,H=o.H||1.46,w=.86,r=B('cote'),P=AT.profil,Z=u=>-L/2+u*L,Y=v=>.02+v*H;ombreV(m,2.05,4.7);
 m.q(4,V(-w,Y(1),-L/2),V(-w,Y(1),L/2),V(-w,Y(0),L/2),V(-w,Y(0),-L/2),r,teinte,4);m.q(4,V(w,Y(1),L/2),V(w,Y(1),-L/2),V(w,Y(0),-L/2),V(w,Y(0),L/2),[r[0]+r[2],r[1],-r[2],r[3]],teinte,4);
 const ra=B(arr),v0=.1;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],W=w-.02;if(a>.8){const t=q=>clamp(1-(q-v0)/(1-v0),0,1);m.q(4,V(-W,Y(b),Z(a)),V(W,Y(b),Z(a)),V(W,Y(d),Z(c)),V(-W,Y(d),Z(c)),[ra[0],ra[1]+ra[3]*t(b),ra[2],ra[3]*(t(d)-t(b))])}else m.geo3(CUBE,a>.2&&a<.4?'#1d2a33':teinte==='#ffffff'?'#c9cbd0':teinte,0,(Y(b)+Y(d))/2,(Z(a)+Z(c))/2,W*2,.03,Math.hypot(Z(c)-Z(a),Y(d)-Y(b))+.02,Math.atan2(Y(b)-Y(d),Z(c)-Z(a)))}
 const yb=P.at(-1)[1],t=1-(yb-v0)/(1-v0);m.q(4,V(-w,Y(yb),L/2),V(w,Y(yb),L/2),V(w,Y(v0),L/2),V(-w,Y(v0),L/2),[ra[0],ra[1]+ra[3]*t,ra[2],ra[3]*(1-t)]);
 for(const s of[-1,1]){roue(m,s*.76,-L/2+L*.135,.3);roue(m,s*.76,L/2-L*.18,.3)}
 if(o.taxi)m.b('#f5c518',0,Y(1),-.1,.62,.2,.26).face(2,E.taxi,0,Y(1)+.02,.04,.58,.17)}
const plat=(m,n,h,k=4,x=0,z=0,c)=>{const r=B(n);m.b('#2a211e',x,.012,z-.25,h*r[4]*.8,.012,.9);return m.face(k,r,x,0,z,h*r[4],h,c,.12)};
let BANDE;const TYPES={
 sotrama:{l:5.7,h:2.66,w:1.95,f:m=>sotrama(m)},
 van:{l:4.4,h:2,w:1.8,f:m=>{ombreV(m,2.1,4.8);const c='#1f7d63';m.q(4,V(-.9,1.98,2.1),V(.9,1.98,2.1),V(.92,.3,2.2),V(-.92,.3,2.2),B('van_arr'));m.b(c,0,.36,-.05,1.78,.9,4.25).b(c,0,1.86,-.1,1.72,.12,4).b('#1c2b30',0,1.24,-.1,1.76,.64,4);for(const z of[-1.9,-.7,.6,1.85])m.b(c,0,1.24,z,1.8,.66,.12);for(const s of[-1,1]){roue(m,s*.8,-1.35,.32);roue(m,s*.8,1.35,.32)}}},
 taxi:{l:4.2,h:1.5,w:1.72,f:m=>voiture(m,'taxi_arr','#ffc91f',{taxi:1})},
 merc:{l:4.3,h:1.46,w:1.72,f:m=>voiture(m,'merc_arr','#ffffff')},
 noire:{l:4.2,h:1.5,w:1.72,f:m=>voiture(m,'v_arr','#4a4e58')},
 moto1:{l:1.4,h:1.75,w:.8,f:m=>plat(m,'moto1',1.95)},moto2:{l:1.4,h:1.75,w:.8,f:m=>plat(m,'moto2',1.95)},moto4:{l:1.4,h:1.75,w:.8,f:m=>plat(m,'moto4',1.95)},moto3:{l:1.4,h:1.75,w:1,f:m=>plat(m,'moto3',1.95)},
 kata:{l:1.3,h:2.9,w:4.1,f:m=>plat(m,'kata',2.95)},ane:{l:1.3,h:1.8,w:4,f:m=>plat(m,'ane1',2.15)},paille:{l:1,h:2.4,w:2,f:m=>plat(m,'paille',2.15)},
 pneus:{l:.9,h:.75,w:1.7,f:m=>plat(m,'pneus',1.05)},gravats:{l:.9,h:.55,w:1.9,f:m=>plat(m,'gravats',.62)},sac:{l:.8,h:.6,w:1.3,f:m=>plat(m,'sac',.85)},
 pieton:{l:.6,h:1.7,w:.6,f:()=>{}},
 bande:{l:.3,h:2.75,w:9,bas:1.25,f:m=>{for(const s of[-1,1])m.cy('#8f8a80',s*3.95,0,0,.07,.09,3.1,8).b('#e9e4d2',s*3.72,2.48,0,.5,.03,.03).b('#e9e4d2',s*3.72,1.62,0,.5,.03,.03);m.q(m.pub==='bsal'?9:2,V(-3.5,2.55,0),V(3.5,2.55,0),V(3.5,1.5,0),V(-3.5,1.5,0),m.pub==='bsal'?BSAL:E[m.pub||'b223'],'#fff',4)}}};
BANDE=TYPES.bande.f;TYPES.bande3={...TYPES.bande,f:m=>{m.pub='bsal';BANDE(m)}};
TYPES.bande2={...TYPES.bande,f:m=>{m.pub='bsib';TYPES.bande.f(m)}};
const GEO={};
function rampe(m){const n=5/2.66;for(const x of[-.6,0,.6])m.q(2,V(x-.28,2.68,-2.5),V(x+.28,2.68,-2.5),V(x+.28,.04,2.5),V(x-.28,.04,2.5),E.bois,pick(['#fff','#e8d6bd']));m.b('#6b4a2c',-.75,0,-1.5,.12,2,.12).b('#6b4a2c',.75,0,-1.5,.12,2,.12)}
function cauri(m){m.s('#f6c760',0,0,0,.25,.34,.15);for(const f of[-1,1]){m.b('#5f3317',0,-.24,f*.135,.075,.48,.05);for(let i=-4;i<=4;i++)m.b('#fff1cf',0,i*.052-.01,f*.165,.13,.022,.02)}}
const BON={the:m=>m.cy('#dfe9ea',0,-.35,0,.2,.15,.5,14).cy('#a8541a',0,-.3,0,.205,.165,.32,14).cy('#fff1d2',0,.02,0,.207,.205,.12,14).s('#2f8a3a',.08,.2,0,.05,.16,.1),calebasse:m=>m.s('#c07428',0,-.05,0,.42,.36,.42).cy('#f0dcae',0,.12,0,.38,.4,.06,18).cy('#7a4119',0,.18,0,.3,.34,.02,18),bissap:m=>m.cy('#8e0b34',0,-.38,0,.2,.2,.55,14).cy('#e9d3da',0,.17,0,.09,.18,.16,14).cy('#0f7a43',0,.33,0,.1,.1,.09,14).b('#fff',0,-.2,0,.41,.16,.3)};

/* ---------- Rues : vraies façades de Bamako ---------- */
const LC=24,GX=9.3,DX=8.4;
const poteau=(m,s,x,z)=>{m.b('#9b9184',s*x,0,z,.26,7.6,.2).b('#8a8177',s*x,6.9,z,1.5,.1,.1);for(const d of[-.6,0,.6])m.b('#2a2624',s*x+d,6.95,z-LC/2,.025,.025,LC)};
const lampe=(m,s,x,z,c='#77736c')=>m.cy(c,s*x,0,z,.07,.11,6.4,8).b(c,s*(x-.75),6.35,z,1.6,.08,.09).lum('#ffe9b0',s*(x-1.4),6.26,z,.55,.09,.22);
const facade=(m,s,n,x,z,l,c)=>{const r=A(n),h=l/r[4];m.mur(3,r,s,x,-.12,z,l,h,c);m.b('#a87e5f',s*(x+2.6),0,z,5,Math.min(h*.62,3.6),l-.3)};
const arbre=(m,x,z,k,n=pick(['arbre1','arbre2']))=>{const r=A(n),h=(n==='arbre1'?4.6:4)*k;m.cy('#5b4330',x,0,z-.1,.14*k,.22*k,2.4*k,8);m.face(3,r,x,1.6*k,z,h*r[4],h,pick(['#fff','#eef2df','#f4ecd8']))};
const palmier=(m,x,z,h=6)=>{m.cy('#7d6a52',x,0,z-.05,.11,.17,h,8);const r=A('palmier');m.face(3,r,x,h-1.4,z,4.4,2.9)};
const etal=(m,x,z)=>{const c=pick(['#c9472f','#d9a72c','#2c6ea8','#cfc6b2','#2e8a55']);m.cy('#d8d2c2',x,0,z,.035,.035,2.4,6).cy(c,x,2.15,z,.06,1.35,.5,12).cy('#efe6d2',x,2.12,z,1.35,1.36,.05,12);m.q(2,V(x-.8,.72,z-.5),V(x+.8,.72,z-.5),V(x+.8,.72,z+.5),V(x-.8,.72,z+.5),E.bois);m.b('#7a5a3c',x,.62,z,1.6,.09,1);for(const s of[-1,1])m.b('#5f452d',x+s*.7,0,z,.08,.62,.8);for(let i=0;i<16;i++)m.s(pick(['#e2912a','#b8371f','#7f9c34','#d86a2a','#e8c24a']),x+R(-.65,.65),.8,z+R(-.4,.4),.085)};
/* embouteillage en face */
function bouchon(m,pont){for(const x of[-GX+.9,-GX-1.75]){let z=-LC/2+R(0,1.5);while(z<LC/2-2.5){const t=pick(['s','s','p','t','m','n','mo']);const l={s:5.9,p:4.6,t:4.4,m:4.5,n:4.4,mo:2}[t];m.at(x+R(-.12,.12),z+l/2,PI);if(t==='s')sotrama(m,1);else if(t==='t')voiture(m,'taxi_arr','#ffc91f',{taxi:1});else if(t==='m')voiture(m,'merc_arr','#ffffff');else if(t==='n')voiture(m,'v_arr','#7a2c2a');else if(t==='p'){m.at(x,z+l/2,0);ombreV(m,2,4.6);m.b('#dedbd2',0,.5,-1.9,1.7,.7,3.6);m.face(4,B('pickup'),0,0,.1,2,2.05)}else{m.at(x,z+l/2,0);plat(m,'moto3',1.95)}
  if(t!=='s'&&t!=='p'&&t!=='mo'){m.at(x,z+l/2,0);for(const s of[-1,1])m.lum('#fff0c4',s*.62,.62,2.14,.24,.13,.05)}m.o=null;z+=l+R(.5,1.5)}}}
function sol3(m,pont){const n=4;for(let i=0;i<n;i++){const l=LC/n,z1=-LC/2+l*(i+1),z0=z1-l,Q=(k,xa,xb,y,t,col)=>m.q(k,V(xa,y,z0),V(xb,y,z0),V(xb,y,z1),V(xa,y,z1),[xa/t,-z0/t,(xb-xa)/t,-l/t],col);Q(5,-3.9,4,0,5,'#8d8f98');Q(5,-GX-3.3,-5.7,0,5,'#8d8f98');if(!pont){Q(6,4,34,-.02,5,'#dcb08a');Q(6,-44,-GX-3.3,-.02,5,'#dcb08a')}
  for(let j=0;j<3;j++)m.b(j%2^i%2?'#b23a2c':'#ded8c8',-4,0,z0+1+j*2,.28,.2,2).b(j%2^i%2?'#b23a2c':'#ded8c8',-5.6,0,z0+1+j*2,.28,.2,2);m.q(pont?5:6,V(-5.6,.16,z0),V(-4,.16,z0),V(-4,.16,z1),V(-5.6,.16,z1),[0,-z0/4,.4,-l/4]);
  m.b('#b9ab95',4.05,0,z0+l/2,.24,.14,l);for(const s of[-1,1])m.b('#d9d2c0',s*1.17,.004,z0+1.6,.1,.008,2.2)}}
/* le kiosque 0'223 : remorque verte, filets dorés, volet relevé en auvent, lumières allumées */
function kiosque(m,x,z,ry,s=1.25){m.at(x,z,ry,s);const v='#17603a',v2='#0f4529',o='#dba63a',cr='#f3e8cf',n='#17161a';
 m.b('#2a211e',0,.012,0,3.9,.012,2.6);
 m.b(n,0,.3,0,3.4,.1,1.9).b(n,2.05,.33,0,.9,.07,.09).cy(n,2.42,.02,0,.04,.04,.36,8);for(const q of[-1,1]){roue(m,q*1.05,.98,.3,.16);m.cy(o,q*1.05,.29,1.075,.15,.15,.02,16,PI/2);m}
 m.b(v,0,.4,-.92,3.4,2.3,.07).b(v,-1.67,.4,0,.07,2.3,1.9).b(v,1.67,.4,0,.07,2.3,1.9).b(v,0,.4,.92,3.4,.88,.07).b(v,-1.5,1.28,.92,.36,1.42,.07).b(v,1.5,1.28,.92,.36,1.42,.07).b(v,0,2.5,.92,3.4,.2,.07);
 m.b(cr,0,1.28,-.87,3.2,1.4,.03).b(cr,-1.61,1.28,0,.03,1.4,1.7).b(cr,1.61,1.28,0,.03,1.4,1.7).b(v2,0,2.7,-.02,3.56,.09,2.06).b(o,0,2.66,1,3.56,.04,.05);
 for(const q of[-1,1])m.b(o,q*1.69,.42,.965,.045,2.26,.03).b(o,q*1.32,1.28,.965,.035,1.22,.03);m.b(o,0,1.24,.97,3.4,.035,.04).b(o,0,.41,.965,3.4,.035,.03).b(o,0,2.49,.965,2.66,.035,.03);
 m.b('#b98a55',0,1.28,1.08,2.75,.05,.42).b('#d9d9d4',0,1.33,.8,2.6,.03,.3);
 /* volet relevé */
 m.b(v,0,2.62,1.52,2.72,.05,1.2,-.3).b(cr,0,2.585,1.52,2.6,.02,1.12,-.3).b(o,0,2.79,2.09,2.74,.06,.04);for(const q of[-1,1])m.b(n,q*1.28,2.15,1.35,.03,.03,1.05,-.72);
 /* lumières : bande sous l'auvent, deux ampoules, intérieur allumé */
 m.lum('#fff1c4',0,2.71,1.98,2.55,.035,.04).lum('#ffe7ac',0,2.52,-.2,2.5,.04,.1);for(const q of[-.7,.7])m.b(n,q,2.42,1.5,.012,.16,.012).s('#fff6d8',q,2.38,1.5,.065,.075,.065,1);
 m.q(7,V(-1.9,2.75,-.5),V(1.9,2.75,-.5),V(1.9,.95,-.5),V(-1.9,.95,-.5),[0,0,1,1],'#a87438');
 for(const q of[-.7,.7])m.face(7,[0,0,1,1],q,1.93,1.56,.9,.9,'#ffd58a');
 m.q(7,V(-3,.03,-.2),V(3,.03,-.2),V(3,.03,4.4),V(-3,.03,4.4),[0,0,1,1],'#e08a3a');
 /* enseignes */
 m.b(v2,0,2.79,.93,3.3,.84,.05);m.face(2,E.k223,0,2.79,.965,3.3,.825);m.face(7,[0,0,1,1],0,2.45,1.02,4.6,1.5,'#3a2810');
 m.face(2,E.menu,0,.43,.968,1.62,.8);
 m.b('#120b0a',1.06,2.02,1,.98,.36,.05);m.face(8,E.ouvert,1.06,2.03,1.035,.95,.34);m.face(7,[0,0,1,1],1.06,1.75,1.07,1.7,.9,'#c22a14');
 for(let i=0;i<5;i++)m.s(pick(['#c9861f','#b8371f','#7f9c34']),-1.15+i*.2,1.39,1.02,.08);m.cy('#8b5a2c',.45,1.38,.7,.13,.17,.5,14).cy('#a0a0a0',.45,1.34,.7,.02,.02,.8,6).cy('#c0392b',-.2,1.33,1.1,.035,.035,.2,8).cy('#e8c23a',-.1,1.33,1.12,.035,.035,.2,8);m.o=null}
/* ---------- Salons de coiffure clients de SIBYX ---------- */
const K=(x,y,w,h)=>[x/1024,y/1024,w/1024,h/1024],SAL={
 balila:{e:K(0,0,1024,200),r:K(4,606,244,244),mur:'#efeae0',cadre:'#17171a',filet:'#e4531f',bas:'#2f55c4',cuir:'#17171a'},},POLE=K(764,606,120,244),DAMIER=K(892,606,128,128),BSAL=K(0,862,1024,150);
const ici=(X,Z,ry,s,x,z)=>[X+s*(x*Math.cos(ry)+z*Math.sin(ry)),Z+s*(-x*Math.sin(ry)+z*Math.cos(ry))];
function salon(m,nom,X,Z,ry,s=1.12){const q=SAL[nom],c=q.cadre,w=2.5,d=1.5,h=2.75;m.at(X,Z,ry,s);
 /* murs, sol en damier, plafond */
 m.b('#b7a48c',0,-.02,.2,5.2,.12,3.6);for(let i=0;i<3;i++)m.q(9,V(-w+i*w*2/3,.11,-d),V(-w+(i+1)*w*2/3,.11,-d),V(-w+(i+1)*w*2/3,.11,d),V(-w+i*w*2/3,.11,d),DAMIER);
 m.b(q.mur,0,.1,-d,5,h,.1).b(q.mur,-w,.1,0,.1,h,3).b(c,w,.1,0,.1,h,3).b(c,0,h+.08,0,5.15,.12,3.2);m.b(q.bas,0,.1,-d+.07,4.9,.9,.03).b(q.filet,0,1,-d+.08,4.9,.04,.04);
 /* façade : cadre noir, vitrine à gauche, entrée ouverte */
 for(const x of[-w,-.95,w])m.b(c,x,.1,d,.12,h,.12);m.b(c,-1.72,.1,d,1.45,.55,.07).b(c,0,2.42,d,5,.45,.1).b(q.filet,0,2.38,d+.06,5,.04,.03);m.b(c,0,h+.18,d-.02,5.2,1.1,.14);m.face(9,q.e,0,h+.22,d+.07,5.08,1.0);m.face(9,q.r,-1.72,.98,d+.02,1.1,1.1);
 /* lumières */
 for(const x of[-1.5,0,1.5])m.lum('#fff3d2',x,h-.02,-.1,.9,.05,.16);for(let i=0;i<4;i++)m.lum('#fff0c8',-1.8+i*1.2,h+1.31,d+.32,.16,.07,.12).b(c,-1.8+i*1.2,h+1.34,d+.18,.03,.03,.3);
 m.q(7,V(-2.8,2.9,-.9),V(2.8,2.9,-.9),V(2.8,.2,-.9),V(-2.8,.2,-.9),[0,0,1,1],'#8a6a3c');m.q(7,V(-3,.13,.4),V(3,.13,.4),V(3,.05,4.2),V(-3,.05,4.2),[0,0,1,1],'#b87838');m.face(7,[0,0,1,1],0,h-.1,d+.3,6,1.7,'#2e2413');
 /* deux postes : miroir, tablette, fauteuil */
 for(const x of[-.35,1.35]){m.lum('#ffe9b8',x,1.2,-d+.07,.98,1.22,.02);m.b('#9fb4bd',x,1.25,-d+.09,.88,1.12,.02);m.b(c,x,1.02,-d+.22,1.1,.05,.32);for(let i=0;i<4;i++)m.cy(['#d8d8d8','#2f55c4','#e4531f','#1f7d3f'][i],x-.36+i*.16,1.07,-d+.2,.03,.035,.17,8);
  const z=-.25;m.cy('#c9ccd0',x,.1,z,.25,.29,.05,18).cy('#a7abb0',x,.14,z,.05,.05,.24,10).b(q.cuir,x,.36,z,.56,.12,.52).b(q.cuir,x,.46,z-.27,.5,.62,.1,-.12).b('#c9ccd0',x-.31,.62,z,.06,.05,.42).b('#c9ccd0',x+.31,.62,z,.06,.05,.42).b('#a7abb0',x,.2,z+.42,.34,.03,.16)}
 /* enseigne de barbier et logo en drapeau */
 for(let i=0;i<8;i++){const a=i*PI/4,b=(i+1)*PI/4,t=.13,f=[POLE[0]+POLE[2]*i/8,POLE[1],POLE[2]/8,POLE[3]];m.q(9,V(-.95+t*Math.sin(a),2.2,d+.24+t*Math.cos(a)),V(-.95+t*Math.sin(b),2.2,d+.24+t*Math.cos(b)),V(-.95+t*Math.sin(b),1.3,d+.24+t*Math.cos(b)),V(-.95+t*Math.sin(a),1.3,d+.24+t*Math.cos(a)),f)}m.cy('#c9ccd0',-.95,2.2,d+.24,.1,.15,.09,14).cy('#c9ccd0',-.95,1.21,d+.24,.15,.1,.09,14).lum('#fff6e0',-.95,2.28,d+.24,.1,.07,.1);
 m.cy('#3a3c42',-2.95,0,d+.72,.05,.06,3.3,8);m.b('#3a3c42',-2.95,3.24,d+.8,.06,.05,.3);m.cy(q.filet,-2.95,2.6,d+.86,.67,.67,.07,28,PI/2);m.face(9,q.r,-2.95,2,d+.92,1.26,1.26);m.face(7,[0,0,1,1],-2.95,1.5,d+.8,2.5,2.4,'#4a3a1c');
 m.b('#120b0a',1.75,1.72,d+.1,.95,.34,.05);m.face(8,E.ouvert,1.75,1.73,d+.14,.92,.32);
 /* banc d'attente */
 m.b('#8a5f38',1.7,.42,d+.75,1.3,.06,.36);for(const x of[1.2,2.2])m.b('#4a3420',x,.05,d+.75,.07,.38,.3);m.o=null;
 const P=(x,z,n,y,a)=>{const[i,j]=ici(X,Z,ry,s,x,z);return[i,j,n,y,ry+a]};return[P(1.35,-.22,'modibo_assis',.1,0),P(.72,-.5,'foot',.12,.9),P(-.35,-.22,'seydou_assis',.1,0),P(1.7,d+.68,'foot_assis',0,0)]}
function panneauSibyx(m,x,z,ry){m.at(x,z,ry);for(const s of[-1,1])m.b('#5b5f68',s*1.7,0,0,.2,6.6,.2);m.b('#20242c',0,6.3,-.03,6.2,3.2,.14);m.face(2,E.sib,0,6.4,.06,6,3);for(const s of[-1.6,0,1.6])m.b('#5b5f68',s,6.15,.5,.05,.05,1).lum('#fff3d0',s,6.15,1,.3,.07,.1);m.o=null}
/* le grin : chaises, fourneau, théière et petits verres */
const chaise=(m,x,z,ry,c)=>{const k=m.o;m.at(x,z,ry);const f='#2b2b30';for(const a of[-.2,.2])m.b(f,a,0,.18,.025,.44,.025).b(f,a,0,-.2,.025,.92,.025);m.b(f,0,.42,.18,.42,.025,.025).b(f,0,.42,-.2,.42,.025,.025).b(f,0,.9,-.2,.42,.025,.025);for(let i=0;i<8;i++)m.b(c,-.18+i*.051,.44,-.01,.03,.018,.4).b(c,-.18+i*.051,.46,-.2,.03,.44,.016);m.o=k};
const theiere=(m,x,y,z)=>m.s('#2f6fb8',x,y+.09,z,.1,.085,.1).cy('#2f6fb8',x,y+.15,z,.045,.075,.05,14).s('#1d1a1f',x,y+.215,z,.02).cy('#2f6fb8',x+.115,y+.07,z,.014,.026,.13,8,0,0,-.75).b('#1d1a1f',x-.13,y+.05,z,.018,.12,.02).b('#1d1a1f',x-.105,y+.16,z,.06,.018,.02);
const verreT=(m,x,y,z,k=1)=>m.cy('#e4eeee',x,y,z,.03*k,.024*k,.078*k,12).cy('#9a4a14',x,y+.008*k,z,.0305*k,.0255*k,.05*k,12).cy('#f7dfae',x,y+.056*k,z,.031*k,.0305*k,.016*k,12);
function service(m,x,z,pot=1){const y=0;m.cy('#3a3436',x,y,z,.13,.09,.05,12).cy('#4a4245',x,.05,z,.05,.08,.1,10).cy('#4a4245',x,.14,z,.15,.1,.09,14);for(let i=0;i<7;i++)m.s(i%2?'#ff7a2a':'#c93a12',x+Math.cos(i)*.07,.235,z+Math.sin(i)*.07,.035,.025,.035,1);m.face(7,[0,0,1,1],x,-.05,z+.17,.9,.75,'#c25a18');if(pot)theiere(m,x,.25,z);
 m.cy('#c9ccd0',x-.36,.05,z+.16,.2,.18,.02,20).cy('#7a5a3c',x-.36,0,z+.16,.12,.14,.05,12);verreT(m,x-.43,.07,z+.13,1.2);verreT(m,x-.33,.07,z+.22,1.2);verreT(m,x-.31,.07,z+.08,1.2);m.b('#1f7d3f',x+.27,0,z+.24,.1,.14,.06).b('#e9e4d2',x+.27,.05,z+.273,.07,.05,.002)}
const DEC=[[],[],[],[],[],[],[],[]],SALONS={},PLACES={};let MARQUE;
const HF={f1:6.2,f2:6.6,f3:6,f4:5.6,f5:5.4,f6:7,f7:5.4};
function rue(m,s,noms,x){const L=[];let t=0,i=0;while(t<LC-3){const n=i<noms.length?noms[i]:pick(['f1','f2','f3','f4','f5','f6','f7'].filter(q=>q!==L.at(-1)?.[0]&&(t+HF[q]*A(q)[4]<LC+3)))||'f3';i++;const l=HF[n]*A(n)[4];L.push([n,l]);t+=l}let z=-LC/2;for(const[n,l]of L){const w=l*LC/t;facade(m,s,n,x,z+w/2,w+.02);z+=w}}
/* ---------- Quartiers et monuments ---------- */
const AL=n=>AT.L[n];
/* ombre douce au pied des murs */
function ombreSol(m,xa,xb,z0,z1){const p=[V(xa,.004,z0),V(xb,.004,z0),V(xb,.004,z1),V(xa,.004,z1)],U=V(0,1,0),C=new T.Color('#dcb08a'),D=.45,q=(k,s)=>[p[k].x/5,-p[k].z/5,s],o=xb>xa;const f=o?[[0,3,1],[1,3,2]]:[[0,1,3],[1,2,3]];for(const t of f)m.tri(6,t.map(k=>p[k]),[U,U,U],C,t.map(k=>q(k,k===0||k===3?D:1)))}
const drapeau=(m,x,z,y=4.6)=>{m.b('#14b53a',x+.27,y,z,.4,.8,.03).b('#fcd116',x+.67,y,z,.4,.8,.03).b('#ce1126',x+1.07,y,z,.4,.8,.03)};
const buisson=(m,x,z,k=.5,c=pick(['#3f6b2c','#4f7d34','#35602a']))=>m.s(c,x,k*.45,z,k,k*.75,k);
/* parasol et pagnes du marché */
const parasol=(m,x,z)=>{const c=pick(['#d8cfba','#cfc6b2','#6f7a86','#c9472f','#e3dcc8','#3b6ea5','#2e8a55']);m.cy('#d8d2c2',x,0,z,.03,.03,2.35,6).cy(c,x,2.05,z,.05,1.55,.5,8);const q=R();if(q<.5){m.b('#6b4a2f',x,.55,z,1.9,.08,1.1);for(const s of[-.8,.8])m.b('#5f452d',x+s,0,z,.07,.55,.9);for(let i=0;i<11;i++)m.b(pick(['#c9282d','#f0b429','#1f6fc4','#7a3fa0','#2e8a55','#e8762c','#e9e4d2','#d64b86']),x+R(-.8,.8),.63,z+R(-.42,.42),R(.2,.38),R(.06,.22),R(.18,.3))}else{for(let i=0;i<6;i++)m.b(pick(['#c9282d','#f0b429','#1f6fc4','#7a3fa0','#1c1c22','#e8762c','#d64b86','#17865a']),x-1+i*.4,.75,z+.55,.34,1.15,.04);m.b('#8a8177',x,1.9,z+.55,2.4,.04,.04)}};
/* immeubles modernes */
function immeuble(m,s,x,z,l,h,t){const X=s*(x+3),mu=['#d9cdb8','#e8e4da','#b9a58b','#c9b79d'][t%4],v=['#35566b','#2c4a5c','#4a6d80'][t%3];m.b(mu,X,0,z,6,h,l);const n=Math.max(2,Math.round(h/3.1)),e=h/n;for(let i=0;i<n;i++){const y=i*e+(i?.75:.35),hh=e*(i?.5:.72);m.b(v,X-s*3.01,y,z,.06,hh,l*.88).b(v,X,y,z+l/2+.01,5.2,hh,.06);if(t%2)m.b('#f2efe6',X-s*3.25,y-.35,z,.5,.14,l*.92);for(let j=1;j<4;j++)m.b(mu,X-s*3.03,y,z-l*.44+j*l*.22,.1,hh,.16)}m.b(mu,X,h,z,4,.9,l*.5);if(t%3===0)m.cy('#8a8f94',X,h+.9,z,.04,.06,3,6);
 for(let i=0;i<4;i++)if(R()<.6)m.lum('#ffe7ad',X-s*3.05,e*(1+(i%(n-1)))+.95,z-l*.33+i*l*.22,.05,e*.32,l*.15)}
/* roches de la colline */
const roche=(m,x,z,a,h)=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;const f=R(9);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.82+.22*Math.sin(X*5+f+Y*3)*Math.cos(Z*4+f);p.setXYZ(i,X*k,Y*k,Z*k)}g.computeVertexNormals();m.geo3(g,pick(['#8a563a','#9b6543','#7a4a34','#a57350']),x,h*.35,z,a,h*.68,a*R(.8,1.1),0,R(3),0)};
/* rond-point : bordure rouge et blanche, gazon, fleurs, projecteurs */
function rondpoint(m,x,z,w,d,herbe=1){const n=22;m.cy(herbe?'#5d8a3a':'#b98d6c',x,.02,z,1,1,.16,28);const P=m;for(let i=0;i<n;i++){const a=i/n*2*PI,X=x+Math.cos(a)*w,Z=z+Math.sin(a)*d;P.b(i%2?'#b8281f':'#efe9da',X,0,Z,.34,.36,Math.hypot(Math.sin(a)*w,Math.cos(a)*d)*2*PI/n*.98,0,Math.atan2(-Math.sin(a)*w,Math.cos(a)*d),0)}
 for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,q=V(x+Math.cos(a)*w,.2,z+Math.sin(a)*d),t=V(x+Math.cos(b)*w,.2,z+Math.sin(b)*d),c=V(x,.2,z),C=new T.Color(herbe?'#4f7d34':'#b98d6c'),U=V(0,1,0);P.tri(0,[c,t,q],[U,U,U],C,[[0,0],[0,0],[0,0]])}
 for(let i=0;i<16;i++){const a=R(0,PI),X=x+Math.cos(a)*w*R(.6,.88),Z=z+Math.sin(a)*d*R(.55,.86);buisson(m,X,Z,R(.25,.5));if(i%3===0)m.s(pick(['#e6c229','#d64b86','#e8762c']),X,.5,Z+.2,.14)}
 for(const s of[-1,1])m.b('#2b2b30',x+s*w*.5,.2,z+d*.8,.3,.22,.2).lum('#fff3cf',x+s*w*.5,.4,z+d*.77,.24,.08,.06)}
/* la pancarte de Baber */
function plaque(){const c=document.createElement('canvas');c.width=1024;c.height=1280;const x=c.getContext('2d');x.fillStyle='#14171c';x.fillRect(0,0,1024,640);x.strokeStyle='#d9b25a';x.lineWidth=8;x.strokeRect(26,26,972,588);x.lineWidth=2;x.strokeRect(44,44,936,552);if(BABER){x.textAlign='center';x.textBaseline='middle';x.fillStyle='#e9ddc2';x.font='600 84px "EB Garamond",Garamond,serif';x.fillText('In memory of',512,160);x.fillStyle='#fff';let t=270;do{x.font='600 '+t+'px "EB Garamond",Garamond,serif';t-=4}while(x.measureText(BABER).width>880);x.fillText(BABER,512,350);x.strokeStyle='#d9b25a';x.lineWidth=3;x.beginPath();x.moveTo(372,530);x.lineTo(652,530);x.stroke()}pubFama(x);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function hommage(m,x,z){if(!BABER)return;const o=m.o;m.at(x,z,-.2);for(const s of[-1.35,1.35])m.b('#2a2d33',s,0,-.06,.12,3.35,.12);m.b('#1a1d22',0,1.35,-.05,3.2,2,.1).b('#d9b25a',0,3.35,-.05,3.24,.05,.14);m.face(11,[0,0,1,.5],0,1.4,.012,3.04,1.9);
 /* deux petites lumières et des fleurs blanches */
 for(const s of[-1,1])m.b('#2a2d33',s*.9,3.4,.2,.04,.04,.5).lum('#fff0c8',s*.9,3.36,.45,.22,.06,.1);m.face(7,[0,0,1,1],0,.6,.1,5,3.6,'#5a4526');
 for(let i=0;i<15;i++){const X=-1.4+i*.2;buisson(m,X,.25+R(.1),.2,'#3f6b2c');m.s(i%4?'#ffffff':'#f3d98a',X+R(-.05,.05),.32,.35+R(.1),.07)}m.o=o}
/* façades de chaque quartier : côté droit, côté gauche */
const Q8=[
 [[['f4'],['f2','f3'],['f5']],[['f1'],['f7'],['f6','f2']]],
 [[['f1'],['f6','f3'],['f1']],[['f7'],['f4'],['f5']]],
 0,
 [[['f6'],['f6','f2'],['f5']],[['f6'],['f6','f3'],['f5']]],
 [[['f5'],['f1'],['f4']],[['f1'],['f5'],['f4']]],
 [[['f6','f6'],['f7'],['f6','f2']],[['f7'],['f6'],['f1']]],
 0,
 [[['f3','f2'],['f2','f3'],['f1']],[['f2','f3'],['f1'],['f3','f2']]]];
function decor(zone,i,marque,sal,lieu){let gens;const m=new M(),pont=zone===2;sol3(m,pont);bouchon(m,pont);const G2=GX+6.2,trav=lieu==='arche'||lieu==='paix';
 if(pont){for(let k=0;k<4;k++){const z=-LC/2+3+k*6;for(const s of[-1,1]){const e=s>0?5.6:GX+4.6,x=s*e;m.b('#c9c1b0',s*(e-.8),-.25,z,1.7,.36,6);for(const y of[.35,.62,.89])m.b('#93a4a8',x,y,z,.05,.045,6);m.b('#93a4a8',x,1.12,z,.1,.08,6);for(const d of[-2,0,2])m.b('#7f9094',x,.1,z+d,.08,1.05,.08)}
   m.q(1,V(-90,-6,z-3),V(90,-6,z-3),V(90,-6,z+3),V(-90,-6,z+3),[0,0,1,1],'#8fa0a4');for(let j=0;j<5;j++)m.b(pick(['#a9b6b6','#7d9095','#b9c1bd']),R(8,60)*pick([-1,1]),-5.99,z+R(-3,3),R(2,7),.02,.1,0,0,0,1)}
  lampe(m,1,5.4,-6);lampe(m,1,5.4,6);lampe(m,-1,GX+4.4,0);if(i%2===0){drapeau(m,5.5,-6);drapeau(m,5.5,6)}
  const x=R(12,26);m.b('#4a3420',x,-5.9,R(-6,6),.9,.4,6);return{g:m.geo(),p:[[4.75,R(-9,9)]]}}
 /* côté gauche */
 if(!trav){if(zone===6){immeuble(m,-1,G2,-5.6,10.5,R(10,19),i+1);immeuble(m,-1,G2,5.8,10.5,R(8,15),i+3)}else if(zone===7&&i<2){for(let k=0;k<5;k++)roche(m,-G2-R(1.5,5),-10+k*5,R(3,4.4),R(4,8));for(let k=0;k<6;k++)buisson(m,-G2+R(-.5,1.4),-11+k*4,R(.5,.9))}else rue(m,-1,Q8[zone][1][i%3],G2)}
 arbre(m,-GX-R(5.5,6.5),R(-8,8),R(1,1.3));if(zone===0)palmier(m,-4.8,6,5);if(zone===1||zone===5)palmier(m,-4.8,-4,5.4);if(zone===3||lieu){drapeau(m,-4.75,-8,3.8);m.cy('#77736c',-4.8,0,-8,.05,.07,4.9,8)}
 const bleu=zone===0?'#2f7fc0':'#77736c';
 /* place ouverte ou monument */
 if(lieu){m.b('#b88b70',17.4,-.03,0,26,.06,LC);for(let k=0;k<4;k++)m.b('#a2745b',17.4,-.02,-LC/2+3+k*6,26,.06,.12);
  if(lieu==='libre'){for(const z of[-8,0,8]){m.b(z?'#efe9da':'#b8281f',5,0,z,.3,.42,.3);buisson(m,6.4,z+3,.4);buisson(m,6.9,z+3.3,.3);buisson(m,6,z+3.3,.28)}lampe(m,1,4.9,8,bleu);rue(m,1,['f6','f4'],27);return{g:m.geo(),p:[[R(5,6.5),R(-9,-4)],[R(6,9),R(-2,4)]]}}
  if(lieu==='arche'){const r=A('arche').slice(),w=52,h=w/r[4]*.89;r[3]*=.89;m.face(3,r,-3.75,-.25,0,w,h);for(let k=0;k<5;k++)buisson(m,8+k*2.4,1.5,R(.5,.8));return{g:m.geo(),p:[[R(5,6.5),R(4,9)]]}}
  if(lieu==='paix'){const r=AL('paix'),h=33;m.face(10,r,-4.15,-.2,0,h*r[4],h);for(const x of[-18.6,10.6]){rondpoint(m,x,.6,3.4,2.6)}return{g:m.geo(),p:[[R(5,5.6),R(5,9)],[7.5,-7]]}}
  const r=lieu==='tour'?A('tour'):AL(lieu),h=TAILLE[lieu],w=h*r[4],x=5.5+w/2+(lieu==='tour'||lieu==='indep'?1.6:lieu==='can'?2.6:.5),z=-3,K=lieu==='tour'?3:10;
  if(lieu==='gare'||lieu==='mosquee'){const b=lieu==='gare'?3.4:0;if(b){m.b('#a5694a',x,0,z-.6,w,b+.1,1.1);for(let k=0;k<5;k++)m.b('#3a2c28',x-w*.4+k*w*.2,0,z,w*.11,b*.86,.08).b('#8a5238',x-w*.4+k*w*.2,b*.86,z+.02,w*.13,.18,.1)}m.face(K,r,x,b,z,w,h);for(let k=0;k<4;k++)parasol(m,6.2+k*3.4,z+R(3.4,6))}
  else if(lieu==='sofa'){for(let k=0;k<6;k++)roche(m,6.8+k*3,z-3-R(2),R(2.2,3.4),R(2.5,5.5));m.face(K,r,x,.6,z,w,h);for(let k=0;k<11;k++)buisson(m,5.6+k*1.6,z+R(.3,1),R(.6,1.1));for(let k=0;k<5;k++)roche(m,6+k*3.6,z+2.2,R(.6,1.2),R(.8,1.6))}
  else{const y=lieu==='can'?1.6:lieu==='tour'?-.2:.25;rondpoint(m,x,z+1.2,w/2+(lieu==='can'?2.6:1),lieu==='can'?3:3.8,lieu!=='alqoods');if(lieu==='can')m.cy('#d9d3c4',x,.1,z,.9,2,1.7,20);if(lieu==='alqoods')for(let k=0;k<3;k++)m.b('#cda084',x,0,z+1.2-k*.5,w*1.02-k*.3,.22+k*.16,1.4);m.face(K,r,x,y,z,w,h);if(lieu==='tour'||lieu==='pyramide'||lieu==='hospi'||lieu==='indep')for(let k=0;k<9;k++)buisson(m,x-w/2+.3+k*(w-.6)/8,z+.5,R(.35,.6))}
  m.face(7,[0,0,1,1],x,0,z+.6,w*1.5,h*.8,'#2e2413');lampe(m,1,4.9,-11.4,bleu);if(lieu==='tour')hommage(m,7.1,8.2);
  if(lieu!=='tour')palmier(m,5.6,-10.5,5);return{g:m.geo(),p:lieu==='tour'?[[R(5,5.6),-9]]:[[R(4.9,5.4),R(7,10)],[R(5,5.6),R(-10,-7)]]}}
 /* côté droit ordinaire */
 if(marque)facade(m,1,'f5',DX+1.6,-6,12);else if(sal){facade(m,1,zone===4?'f5':'f1',DX+2.4,-5.2,13.6);facade(m,1,'f4',DX+.4,8,8)}
 else if(zone===6){immeuble(m,1,DX+.8,-5.7,11,[13,20,9][i],i);immeuble(m,1,DX+1.6,6,10.5,[9,12,17][i],i+2)}
 else if(zone===7&&i<2){for(let k=0;k<6;k++)roche(m,DX+R(2,5.5),-10.5+k*4.2,R(2.8,4),R(5,10));for(let k=0;k<7;k++)buisson(m,DX+R(-1.4,.4),-11+k*3.4,R(.5,1))}
 else rue(m,1,Q8[zone][0][i%3],zone===3||zone===5?DX+2.2:DX);
 poteau(m,1,7.4,-LC/2+1.5);if(zone!==4&&zone!==6)poteau(m,-1,GX+4.4,2);
 if(sal){gens=salon(m,sal,7.75,-1.8,-.78);arbre(m,8.6,5.6,.95)}
 else if(!marque){
  if(zone===4){for(let k=0;k<8;k++)parasol(m,k%2?R(7.4,7.8):R(5.7,6),-10.6+k*3);if(i%2)etal(m,6,10.5)}
  else if(zone===3){for(const z of[-8,0,8])arbre(m,6.9,z,R(1.35,1.6))}
  else if(zone===5){for(let k=0;k<4;k++){const z=-9+k*6;m.b('#e2d3b4',8.2,0,z,.3,.7,5.6).b('#efe3c6',8.2,0,z+2.9,.42,2,.42);for(let j=0;j<9;j++)m.b('#23252a',8.2,.7,z-2.4+j*.6,.05,1.05,.05);m.b('#23252a',8.2,1.62,z,.05,.05,5.4)}palmier(m,6.7,-5,R(5,6));palmier(m,6.7,7,R(5,6))}
  else if(zone===6){for(const z of[-7,5]){m.b('#e2dccd',6.4,0,z,1.5,.5,1.5);buisson(m,6.4,z,.85)}palmier(m,6.5,-1,5.6)}
  else{arbre(m,R(7.2,7.9),R(-3,3),R(.85,1.15));if(i%3===1){service(m,6.2,7);chaise(m,5.45,6.5,.98,'#c9472f');chaise(m,6.3,6,0,'#1f6fc4');chaise(m,7.1,6.9,-1.5,'#ffc227')}else if(R()<.7)etal(m,R(5.6,6.4),R(4,9));if(zone===1)palmier(m,6.6,9,R(5.4,6.6))}
  if(R()<.7&&zone!==4){m.at(R(5,5.5),R(-9,-5),R(-.4,.4));plat(m,'moto3',1.9);m.o=null}}
 {const z=marque?11.8:sal?-9:R(-1,1);lampe(m,1,4.9,z,bleu);if(zone===3)drapeau(m,4.95,z);else if(!sal&&zone!==4)etendard(m,5.42,z+.05);if(i%3===1&&!marque&&!sal)guirlande(m,-6)}for(let k=0;k<4;k++){const z=-LC/2+k*6;ombreSol(m,8.6,6.4,z,z+6);ombreSol(m,-G2,-G2+2.4,z,z+6);m.q(6,V(4.17,.012,z),V(5.75,.012,z),V(5.75,.012,z+6),V(4.17,.012,z+6),[0,0,.5,2],'#e9d3bb');m.b('#c3a88e',5.78,0,z+3,.07,.05,6);for(let j=0;j<4;j++)m.b('#c9ae95',4.96,.013,z+.75+j*1.5,1.6,.006,.04)}
 if(marque){kiosque(m,6.1,1.2,-.62);panneauSibyx(m,6.9,-9.6,-.22);m.at(8.3,5.4,.1);plat(m,'moto4',1.9);m.o=null;arbre(m,10.4,8.5,1.2,'arbre1');
   m.at(DX+1.55,-6,-PI/2);m.b('#0e2240',0,3.9,.06,5.4,1.8,.1);m.face(2,E.fsib,0,3.95,.13,5.2,1.66);m.o=null}
 if(i%3===2&&(zone===0||zone===5||zone===7)&&!marque&&!sal)panneauFama(m,7,9.6,-.2);
 const grin=i%3===1&&(zone===0||zone===1||zone===7);
 return {g:m.geo(),p:gens?[...gens,[R(4.8,5.3),R(7,10)]]:marque?[[6.2,.98,'seydou',.3,-.62],[4.35,1.25,'awa',0,2.2],[7.55,3.6,'tanti',0,2.9]]:grin?[[5.45,6.5,'foot_assis',0,.98],[6.3,6,'modibo_assis',0,0],[7.1,6.9,'seydou_assis',0,-1.5],[R(4.9,5.6),R(-10,-3)]]:zone===4?[[4.75,R(-10,-6)],[4.8,R(-4,-1)],[6.8,R(0,2)],[4.8,R(3,5)],[6.9,R(7,9)]]:[[R(4.9,5.6),R(-10,-3)],[R(5,6.6),R(1,4)],[R(4.8,5.8),R(6,11)],[-GX-4.1,R(-9,9)]]}}
/* grands repères de l'horizon */
const REP={};
function reperes(){const f=(n,x,w,y,k=3)=>{const r=k===3?A(n):MP(n),m=new M();m.face(k,r,0,0,0,w,w/r[4]);const g=m.geo()[k],t=new T.Mesh(g,new T.MeshBasicMaterial({map:MAT[k].map,vertexColors:true,transparent:true,fog:false,depthWrite:false}));t.position.set(x,y,-128);t.frustumCulled=false;t.renderOrder=-1;t.visible=false;scene.add(t);REP[n]=t};
 f('bceao',-22,25,-16);f('colline',4,110,-17);f('djfull',-3,62,-15,12);f('fatma',4,120,-15,12);f('oasis',10,120,-16,12)}

/* ---------- Personnages réalistes ---------- */
const AV={},tl=new T.TextureLoader(),gl=new GLTFLoader();
const image=u=>new Promise((ok,ko)=>tl.load(u,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;ok(t)},undefined,ko));
function avatar(n){return AV[n]||(AV[n]=fetch('a/'+n+'.json').then(r=>r.json()).then(j=>new Promise((ok,ko)=>gl.parse(Uint8Array.from(atob(j.glb),c=>c.charCodeAt(0)).buffer,'',ok,ko))).then(async g=>{const T2={};const noms=new Set();g.scene.traverse(o=>o.isMesh&&noms.add(o.material.name));
 await Promise.all([...noms].map(async k=>{const t=await image('a/'+n+'_'+k+'.webp');t.flipY=false;T2[k]=plie(new T.MeshLambertMaterial({map:t,alphaTest:k==='alpha'?.42:0,side:k==='alpha'?T.DoubleSide:T.FrontSide}))}));
 g.scene.traverse(o=>{if(o.isMesh){o.material=T2[o.material.name];o.frustumCulled=false}});return g}))}
async function acteur(n){const g=await avatar(n);const o=new T.Group();
 // un seul exemplaire animé de chaque personnage : le joueur ou l'apprenti
 o.add(g.scene);const mx=new T.AnimationMixer(g.scene),a={};for(const c of g.animations)a[c.name]=mx.clipAction(c);o.userData={mx,a,m:''};return o}
function mode(o,n,v=1,f=.14){const u=o.userData;if(u.m!==n){const p=u.a[u.m];u.a[n].reset().setEffectiveWeight(1).fadeIn(f).play();if(p)p.fadeOut(f);u.m=n}u.a[n].timeScale=v}
/* passants figés dans une pose, très légers */
const FIG={};
async function figer(n,pose){const g=await avatar(n),sc=clone(g.scene),mx=new T.AnimationMixer(sc),c=g.animations.find(q=>q.name===pose);mx.clipAction(c).play();mx.setTime(pose==='course'?0:.01);sc.updateMatrixWorld(true);const out=[];const v=V();
 sc.traverse(o=>{if(!o.isSkinnedMesh)return;const s=o.geometry,p=s.attributes.position,q=new Float32Array(p.count*3);o.skeleton.update();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);q.set([v.x,v.y,v.z],i*3)}const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(q,3));b.setAttribute('uv',s.attributes.uv);b.setIndex(s.index);b.computeVertexNormals();out.push([b,o.material])});return out}
function passant(n,x,z,ry,y=0){const o=new T.Group();for(const[g,m]of FIG[n]||[]){const q=new T.Mesh(g,m);q.frustumCulled=false;o.add(q)}if(n==='tanti'&&BASSINE)o.add(inst(BASSINE));o.position.set(x,y,z);o.rotation.y=ry;o.userData.p=1;return o}
let BASSINE;
/* piétons qui traversent hors passage : quelques exemplaires animés, réutilisés */
const PIETONS=[];
async function pieton(n){const g=await avatar(n),o=new T.Group(),c=clone(g.scene);c.traverse(q=>{if(q.isMesh)q.frustumCulled=false});o.add(c);if(n==='tanti')o.add(inst(BASSINE));const mx=new T.AnimationMixer(c),a={};for(const k of g.animations)a[k.name]=mx.clipAction(k);o.userData={mx,a,m:'',nom:n,libre:true};PIETONS.push(o)}
function traverse(v,d,dir,w=R(1.35,1.9)){const l=PIETONS.filter(o=>o.userData.libre&&o.userData.nom!==PERSOS[G.vu||0].f);if(!l.length)return false;const m=pick(l);m.userData.libre=false;m.visible=true;m.rotation.set(0,dir*PI/2,0);scene.add(m);objs.push({t:'pieton',x:-dir*5,d,l:.6,h:1.7,w:.6,bas:0,m,dir,cible:VOIES[v],pas:w});return true}

/* ---------- Défilé aérien des FAMa ---------- */
const pubFama=(x)=>{const BW='"Bowlby One",Impact,sans-serif',NS='"Nunito Sans",sans-serif';const t=(s,X,Y,f,c,m)=>{x.font=f;x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.fillText(s,X,Y,m)};
 const bandes=(X,Y,w,h)=>['#14b53a','#fcd116','#ce1126'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(X+i*w/3,Y,w/3+1,h)});
 x.fillStyle='#23301f';x.fillRect(0,640,1024,154);bandes(0,640,150,154);bandes(874,640,150,154);t('Fiers de nos FAMa',512,720,'62px '+BW,'#fff',690);
 const g=x.createLinearGradient(0,800,0,1280);g.addColorStop(0,'#3a4a2b');g.addColorStop(1,'#18200f');x.fillStyle=g;x.fillRect(0,800,960,480);bandes(0,800,960,34);
 const av=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='#cdd3bd';x.beginPath();for(const[a,b]of[[0,-60],[7,-34],[9,-10],[62,22],[62,32],[9,22],[7,44],[24,58],[24,65],[0,60],[-24,65],[-24,58],[-7,44],[-9,22],[-62,32],[-62,22],[-9,-10],[-7,-34]])x.lineTo(a,b);x.fill();x.restore()};av(480,905,.95);av(330,945,.7);av(630,945,.7);
 t('FAMa',480,1080,'150px '+BW,'#ffd23c',900);t('La fierté du Mali',480,1212,'800 58px '+NS,'#fff',880)};
const R11=y=>y,PF={plaque:[0,0,1,.5],bande:[0,.5,1,.1203],pan:[0,.625,.9375,.375]};
function panneauFama(m,x,z,ry){m.at(x,z,ry);for(const s of[-1,1])m.b('#5b5f68',s*1.7,0,0,.2,5.6,.2);m.b('#20242c',0,5.3,-.03,6.2,3.2,.14);m.face(11,PF.pan,0,5.4,.06,6,3);for(const s of[-1.6,0,1.6])m.b('#5b5f68',s,5.15,.5,.05,.05,1).lum('#fff3d0',s,5.15,1,.3,.07,.1);m.o=null}
TYPES.bande4={...TYPES.bande,f:m=>{for(const s of[-1,1])m.cy('#8f8a80',s*3.95,0,0,.07,.09,3.1,8).b('#e9e4d2',s*3.72,2.48,0,.5,.03,.03).b('#e9e4d2',s*3.72,1.62,0,.5,.03,.03);m.q(11,V(-3.5,2.55,0),V(3.5,2.55,0),V(3.5,1.5,0),V(-3.5,1.5,0),PF.bande,'#fff',4)}};
/* appareils : nez vers le fond (-z), échelle 1 = grandeur réelle */
const VA='#5d6a45',VB='#8b7f56',VC='#3f4a31',VI='#2b3d48';
const profil=(m,L,seg=12)=>{for(let i=0;i<L.length-1;i++){const[a,y0,w0,h0,c]=L[i],[b,y1,w1,h1]=L[i+1];for(let j=0;j<seg;j++){const p=j/seg*2*PI,q=(j+1)/seg*2*PI,P=(z,y,w,h,t)=>V(Math.cos(t)*w,y+Math.sin(t)*h,z),A=P(a,y0,w0,h0,p),B=P(a,y0,w0,h0,q),C=P(b,y1,w1,h1,p),D=P(b,y1,w1,h1,q),N=t=>V(Math.cos(t),Math.sin(t),0),K=new T.Color(typeof c==='function'?c(j,seg):c),u=[[0,0],[0,0],[0,0]];m.tri(0,[A,B,C],[N(p),N(q),N(p)],K,u);m.tri(0,[B,D,C],[N(q),N(q),N(p)],K,u)}}};
const plan3=(m,pts,y,e,c)=>{/* surface plate épaisse, points [x,z] */const n=pts.length,U=V(0,1,0),D=V(0,-1,0),C=new T.Color(c),C2=new T.Color(c).multiplyScalar(.8),u=[[0,0],[0,0],[0,0]],p=(q,h)=>V(q[0],(q[2]??y)+h,q[1]);for(let i=1;i<n-1;i++){m.tri(0,[p(pts[0],e/2),p(pts[i],e/2),p(pts[i+1],e/2)],[U,U,U],C,u);m.tri(0,[p(pts[0],-e/2),p(pts[i+1],-e/2),p(pts[i],-e/2)],[D,D,D],C2,u)}for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],N=V(b[1]-a[1],0,a[0]-b[0]).normalize();m.tri(0,[p(a,e/2),p(a,-e/2),p(b,e/2)],[N,N,N],C2,u);m.tri(0,[p(b,e/2),p(a,-e/2),p(b,-e/2)],[N,N,N],C2,u)}};
const petitDrapeau=(m,x,y,z,s=1)=>{for(const q of[-1,1])['#14b53a','#fcd116','#ce1126'].forEach((c,i)=>m.b(c,x+q*.05,y,z+(i-1)*.34*s,.03,.7*s,.34*s))};
function helico(m){const cam=(j,n)=>j>n*.52&&j<n*.98?'#8fa0a6':(j%5<2?VB:VA);
 profil(m,[[-6.6,1.7,.05,.05,VI],[-6.2,1.75,.5,.5,cam],[-5,1.75,.85,.85,cam],[-2.6,1.95,1,1.1,cam],[1.6,2,1,1.15,cam],[3.6,2.2,.75,.8,cam],[5.2,2.45,.42,.46,cam],[10.4,3,.2,.24,cam],[10.5,3,.01,.01,cam]]);
 /* deux verrières en bulle, turbines */
 m.s(VI,0,2.25,-5.25,.55,.62,.95).s(VI,0,2.95,-3.75,.62,.68,1.05);for(const q of[-1,1]){m.cy(VC,q*.52,3-1.3,-1.1,.42,.42,2.9,12,PI/2).cy('#1b1d1c',q*.52,3.02-.1,-2.6,.3,.3,.2,12,PI/2);m.b('#23272a',q*1.02,1.75,-.6,.05,.6,1).b('#23272a',q*1.02,1.75,.8,.05,.6,.8)}
 m.b(VC,0,3.25,.2,.9,.5,1.8).cy('#22241f',0,3.7,-.1,.14,.2,.7,10);
 /* ailerons et charges */
 for(const q of[-1,1]){m.b(VA,q*2,1.75,.4,2.3,.12,1.2,0,0,-q*.2);for(const k of[1.6,2.5])m.cy(VC,q*k,1.3-(k-1.6)*.2-.85,.3,.23,.23,1.8,12,PI/2);m.b(VC,q*3.12,1.05,.3,.08,.75,1.3)}
 /* dérive, stabilisateur */
 plan3(m,[[-1.6,9.2],[1.6,9.2],[1.6,10],[-1.6,10]],2.9,.1,VA);m.b(VA,0,2.9,10.4,.16,2.2,1,-.35);petitDrapeau(m,.06,3.7,10.15,.9);petitDrapeau(m,.45,2.25,6,.8);
 for(const q of[-1,1])m.b('#1b1d1c',q*.9,.55,1.7,.12,.7,.12).cy('#15161a',q*.95,.3,1.7,.32,.32,.2,12,0,0,PI/2);m.b('#1b1d1c',0,.5,-4.6,.1,.7,.1).cy('#15161a',0,.25,-4.6,.25,.25,.22,12,0,0,PI/2)}
function jet(m){const c=(j,n)=>j>n*.5?'#9aa49c':(j%4<2?VB:VA);
 profil(m,[[-6.4,.55,.02,.02,VC],[-5.4,.55,.28,.26,c],[-3.6,.7,.5,.48,c],[-.8,.78,.62,.6,c],[2.4,.75,.56,.56,c],[4.8,.72,.4,.42,c],[5.4,.72,.3,.32,'#1d1f20'],[5.42,.72,.01,.01,'#111']]);
 m.s(VI,0,1.22,-2.3,.4,.42,1.7);for(const q of[-1,1]){m.b(VC,q*.62,.75,-.3,.34,.5,1.9);const F=a=>q>0?a:a.reverse();plan3(m,F([[q*.5,-1.2,.45],[q*4.6,.2,.75],[q*4.6,1.2,.75],[q*.5,1.5,.45]]),.5,.13,VA);m.cy('#e4e7e2',q*4.68,.7-1.2,.6,.17,.17,2.4,10,PI/2);plan3(m,F([[q*.25,3.9],[q*2.1,4.6],[q*2.1,5.2],[q*.25,5.1]]),.95,.09,VA)}
 m.b(VA,0,1,4.5,.12,2.3,1.5,-.42);petitDrapeau(m,.03,2.05,4.75,1)}
function drone(m){const g='#c9cdcb',h='#a9afae';profil(m,[[-3.4,.1,.02,.02,h],[-3.1,.12,.3,.28,g],[-2,.2,.45,.42,g],[.6,.15,.42,.38,g],[2,.12,.32,.3,g],[2.2,.12,.02,.02,'#333']]);
 for(const q of[-1,1]){const F=a=>q>0?a:a.reverse();plan3(m,F([[q*.3,-.6],[q*6,.05,.35],[q*6,.55,.35],[q*.3,.55]]),.25,.12,g);m.b(h,q*1.5,.16,2.6,.13,.13,4.4);/* empennage en V renversé */m.geo3(CUBE,g,q*.78,1.25,4.6,.08,2.1,.8,0,0,q*.72)}
 m.s('#2a2f31',0,-.35,-1.9,.27);m.b('#2a2f31',0,-.75,-.9,.06,.45,.06).b('#2a2f31',.7,-.75,.7,.06,.6,.06).b('#2a2f31',-.7,-.75,.7,.06,.6,.06);petitDrapeau(m,1.5,.1,3.2,.4)}
/* disque flou et pales */
const pales=(r,n,l=.32)=>{const g=new T.Group();for(let i=0;i<n;i++){const b=new T.Mesh(CUBE,PM.p);b.scale.set(r,.05,l);b.position.set(Math.cos(i/n*2*PI)*r/2,0,-Math.sin(i/n*2*PI)*r/2);b.rotation.y=i/n*2*PI;g.add(b)}const d=new T.Mesh(new T.CircleGeometry(r,36).rotateX(-PI/2),PM.d);g.add(d);return g},PM={};
const AE={},VOL=[];let volT=0,volN=0;
function preparerVol(){PM.a=new T.MeshLambertMaterial({vertexColors:true,fog:false,side:T.DoubleSide});PM.p=new T.MeshBasicMaterial({color:'#23262a',fog:false});PM.d=new T.MeshBasicMaterial({color:'#30353a',transparent:true,opacity:.16,depthWrite:false,fog:false,side:T.DoubleSide});
 const f=(n,g)=>{const m=new M();g(m);AE[n]=m.geo()[0]};f('helico',helico);f('jet',jet);f('drone',drone);
 const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d'),im=x.createImageData(64,256);for(let j=0;j<256;j++)for(let i=0;i<64;i++){const u=Math.abs(i-31.5)/32,k=(j*64+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=Math.max(0,1-u*u*1.15)*Math.pow(1-j/255,.8)*Math.min(1,j/5)*(225+R(-22,22))}x.putImageData(im,0,0);PM.f=new T.CanvasTexture(c);
 PM.fu=['#14b53a','#fcd116','#e0202f'].map(c=>new T.MeshBasicMaterial({map:PM.f,color:c,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}))}
function appareil(n){const o=new T.Group(),c=new T.Mesh(AE[n],PM.a);c.frustumCulled=false;o.add(c);if(n==='helico'){const r=pales(8.4,5);r.position.set(0,4.45,-.1);o.add(r);const q=pales(1.9,3,.2);q.rotation.z=PI/2;q.position.set(.35,4.7,10.9);o.add(q);o.userData.r=[r,q]}if(n==='drone'){const q=pales(1.1,3,.14);q.rotation.x=PI/2;q.position.set(0,.14,2.35);o.add(q);o.userData.r=[q]}return o}
/* fumée tricolore : deux rubans croisés derrière l'avion */
function fumee(i,l=70){const g=new T.Group();for(const a of[0,PI/2]){const e=new T.PlaneGeometry(1,1);e.translate(0,-.5,0);const m=new T.Mesh(e,PM.fu[i]);m.scale.set(2.3,l,1);m.rotation.x=-PI/2;const h=new T.Group();h.add(m);h.rotation.z=a;h.position.set(0,.7,5.6);g.add(h)}g.traverse(q=>{q.frustumCulled=false;q.renderOrder=2});return g}
const bruitVol=(n)=>{if(!AC||!S.bru)return;const t=AC.currentTime;if(n==='helico')for(let i=0;i<56;i++){const v=.10*Math.sin(Math.min(1,i/56)*PI);bruit(t+i*.088,.075,v,150);if(i%2)note(58,t+i*.088,.07,v*.8,'sine',42)}else if(n==='jet')for(let i=0;i<16;i++)bruit(t+i*.16,.38,.17*Math.sin((i+1)/17*PI),900-i*42);else for(let i=0;i<10;i++)note(118,t+i*.45,.5,.012,'sawtooth',112)};
/* un passage : hélicos en travers, avions vers l'horizon, drone qui veille */
function passage(n){for(const v of VOL)scene.remove(v.o);VOL.length=0;const s=R()<.5?1:-1,add=(n,p,v,r,k,x)=>{const o=appareil(n);o.scale.setScalar(k);o.rotation.order='YXZ';o.rotation.set(r[0],r[1],r[2]);if(x!==undefined)o.add(fumee(x));o.position.set(...p);o.traverse(q=>q.frustumCulled=false);scene.add(o);VOL.push({o,v,n,t:0,p:R(9)})};
 if(n==='jet')[[0,0],[-1,1],[1,1]].forEach(([a,b])=>add('jet',[a*11+1,17+b*.5,14+b*9],[0,1.6,-62],[.03,0,a*-.05],1.05,a+1));
 else if(n==='helico')[0,1].forEach(i=>add('helico',[-s*(34+i*17),17.6+i*3.2,-47-i*11],[s*13.5,0,-3.5],[-.09,-s*1.28,0],1));
 else add('drone',[-s*30,18.5,-42],[s*8.5,0,-1.5],[0,-s*1.32,s*.3],1.55);
 bruitVol(n)}
const ORDRE=['jet','helico','drone'];
function vols(dt){if(!PM.a)return;const jeu=G.etat==='jeu',menu=G.etat==='menu';if(jeu||menu){volT+=dt;const seuil=menu?(volN?13:3.5):0;if(menu&&!VOL.length&&volT>seuil){volT=0;passage(volN++%2?'helico':'jet')}
  if(jeu&&!VOL.length&&G.dist>(G.vol??140)&&!blocs.some(b=>b.li&&b.d>G.dist-4&&b.d<G.dist+78)){G.vol=G.dist+R(110,180);passage(ORDRE[(G.nv=(G.nv??-1)+1)%3])}}
 for(let i=VOL.length-1;i>=0;i--){const v=VOL[i],o=v.o;v.t+=dt;o.position.x+=v.v[0]*dt;o.position.y+=(v.v[1]+(v.n==='jet'?0:Math.sin(v.t*1.3+v.p)*.35))*dt;o.position.z+=v.v[2]*dt;for(const r of o.userData.r||[])r.children.length&&(r===o.userData.r[0]&&v.n==='helico'?r.rotation.y+=dt*23:v.n==='helico'?r.rotation.x+=dt*31:r.rotation.y+=dt*40);if(v.t>14||o.position.z<-330||Math.abs(o.position.x)>62){scene.remove(o);VOL.splice(i,1)}}}

/* ---------- Le voyage au Mali ---------- */
const VILLES=[['Bamako','La cité des trois caïmans'],['Ségou','La cité des balanzans'],['Djenné','La cité de terre'],['Mopti','La Venise du Mali'],['Pays dogon','La falaise de Bandiagara'],['Tombouctou','La cité des 333 saints'],['Gao','La cité des Askia'],['Kidal','L’Adrar des Ifoghas']];
if(!Array.isArray(S.vues))S.vues=[0];if(!S.vues.includes(S.ville))S.ville=0;
const HB=2240,PORTE=i=>[0,(512+i*192)/HB,1,192/HB],MP=n=>AT.M[n];
/* tissu bogolan peint : terre noire, motifs clairs */
function bogolan(){const c=document.createElement('canvas');c.width=1024;c.height=HB;const x=c.getContext('2d'),nr='#241811',cl='#ead9b6',oc='#b8763a';x.lineCap='round';x.lineJoin='round';
 const L=(p,w=7,col=cl)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a+R(-1.5,1.5),b+R(-1.5,1.5)):x.moveTo(a,b));x.stroke()},P=(a,b,r,col=cl)=>{x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 const MOT=[(X,Y,s)=>{for(const k of[.44,.28,.12])L([[X,Y-s*k],[X+s*k,Y],[X,Y+s*k],[X-s*k,Y],[X,Y-s*k]],7);},(X,Y,s)=>{for(const q of[-.3,-.1,.1,.3])L([-.45,-.27,-.09,.09,.27,.45].map((k,i)=>[X+s*k,Y+s*q+(i%2?-1:1)*s*.07]),6)},(X,Y,s)=>{L([[X-s*.4,Y],[X+s*.4,Y]],9);L([[X,Y-s*.4],[X,Y+s*.4]],9);for(const a of[-1,1])for(const b of[-1,1])P(X+a*s*.24,Y+b*s*.24,s*.06)},(X,Y,s)=>{x.strokeStyle=cl;x.lineWidth=7;x.beginPath();x.arc(X,Y,s*.36,0,7);x.stroke();P(X,Y,s*.1,oc);for(let i=0;i<8;i++)P(X+Math.cos(i*PI/4)*s*.23,Y+Math.sin(i*PI/4)*s*.23,s*.035)},(X,Y,s)=>{for(const q of[-.34,-.17,0,.17,.34])L([[X+s*q,Y-s*.4],[X+s*q,Y+s*.4]],6);for(const q of[-.2,.2])L([[X-s*.4,Y+s*q],[X+s*.4,Y+s*q]],6)},(X,Y,s)=>{for(const q of[-.3,-.05,.2])L([[X-s*.4,Y+s*(q+.2)],[X,Y+s*q],[X+s*.4,Y+s*(q+.2)]],8)}];
 const fond=(X,Y,w,h)=>{x.fillStyle=nr;x.fillRect(X,Y,w,h);for(let i=0;i<w*h/900;i++){x.fillStyle=`rgba(${R()<.5?'90,55,30':'0,0,0'},${R(.05,.2)})`;x.fillRect(X+R(w),Y+R(h),R(3,16),R(1,4))}};
 fond(0,0,1024,512);for(let j=0;j<4;j++)for(let i=0;i<8;i++)MOT[(i*5+j*3+(i>>1))%6](64+i*128,64+j*128,116);for(let i=0;i<=8;i++)L([[i*128,0],[i*128,512]],4,oc);for(let j=0;j<=4;j++)L([[0,j*128],[1024,j*128]],4,oc);
 VILLES.forEach(([n,d],i)=>{const Y=512+i*192;fond(0,Y,1024,192);for(const X of[0,864])for(let j=0;j<1;j++)MOT[(i+(X?1:0))%6](X+80,Y+96,150);L([[160,Y+8],[160,Y+184]],6,oc);L([[864,Y+8],[864,Y+184]],6,oc);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd76a';let t=96;do{x.font=t+'px "Bowlby One",Impact,sans-serif';t-=4}while(x.measureText(n.toUpperCase()).width>670);x.fillText(n.toUpperCase(),512,Y+78);x.fillStyle=cl;x.font='800 40px "Nunito Sans",sans-serif';x.fillText(d,512,Y+154,660)});
 fond(0,2048,1024,192);for(let i=0;i<8;i++)MOT[[0,3,2,5][i%4]](64+i*128,2144,120);L([[0,2058],[1024,2058]],10,oc);L([[0,2230],[1024,2230]],10,oc);
 /* même tissu pour les écrans du jeu */
 const m=document.createElement('canvas');m.width=256;m.height=48;m.getContext('2d').drawImage(c,0,2048,1024,192,0,0,256,48);document.documentElement.style.setProperty('--bogo','url('+m.toDataURL()+')');
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const etendard=(m,x,z,y=2.7)=>{m.b('#3b2a1e',x,y+2.05,z,.95,.06,.06);m.face(13,[Math.floor(R(8))*.125,0,.125,512/HB],x,y,z+.02,.8,2.05)};
/* petits fanions vert, jaune, rouge en travers de la route */
const guirlande=(m,z,x0=-4.8,x1=4.9,y=6.1)=>{const n=17;for(let i=0;i<n;i++){const f=(i+.5)/n,X=x0+(x1-x0)*f,Y=y-Math.sin(f*PI)*.75;m.b(['#14b53a','#fcd116','#ce1126'][i%3],X,Y-.5,z,.34,.46,.02)}for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8,ya=y-Math.sin(a*PI)*.75,yb=y-Math.sin(b*PI)*.75,L=(x1-x0)/8;m.b('#e9e4d2',x0+(a+b)/2*(x1-x0),(ya+yb)/2-.02,z,Math.hypot(L,yb-ya),.03,.03,0,0,Math.atan2(yb-ya,L))}};
/* couleurs : terre des murs, route, bas-côté */
const TV={8:{mur:'#b8623f',som:'#8f4529',route:0,sol:'#d8a27c'},9:{mur:'#c79a6c',som:'#8d6440',route:'#caa07a',sol:'#d9b08a'},10:{mur:'#c08d62',som:'#7f5636',route:0,sol:'#d3a37e'},11:{mur:'#b98352',som:'#7a5230',route:'#c98f62',sol:'#d39c6e'},12:{mur:'#dcc496',som:'#a88a5c',route:'#f0dcc0',sol:'#fff3dc'},13:{mur:'#cfa070',som:'#8f6840',route:'#e8b993',sol:'#f6c9a2'},14:{mur:'#c08a62',som:'#7d5538',route:'#dcab88',sol:'#d8a07c'}};
function solV(m,z,droite=34){const t=TV[z],n=4;if(!t.route){sol3(m,droite<30);if(droite<30)m.q(6,V(-44,-.02,-LC/2),V(-GX-3.3,-.02,-LC/2),V(-GX-3.3,-.02,LC/2),V(-44,-.02,LC/2),[0,0,6,5],t.sol);if(droite<30)m.q(6,V(4,-.02,-LC/2),V(droite,-.02,-LC/2),V(droite,-.02,LC/2),V(4,-.02,LC/2),[0,0,.8,5],t.sol);return}
 for(let i=0;i<n;i++){const l=LC/n,z0=-LC/2+l*i,z1=z0+l,SB=z>11?14:6,Q=(xa,xb,y,c,q=5)=>m.q(SB,V(xa,y,z0),V(xb,y,z0),V(xb,y,z1),V(xa,y,z1),[xa/q,-z0/q,(xb-xa)/q,-l/q],c);const C=new T.Color(t.route),S1='#'+C.clone().multiplyScalar(.93).getHexString(),S2='#'+C.clone().multiplyScalar(1.06).getHexString();Q(-3.9,4,0,t.route);Q(-GX-3.3,-5.7,0,t.route);for(const x of VOIES)for(const d of[-.62,.62])Q(x+d-.17,x+d+.17,.006,S1);for(const x of[-1.17,1.17])Q(x-.2,x+.2,.008,S2);Q(4,droite,-.02,t.sol);Q(-44,-GX-3.3,-.02,t.sol);Q(-5.7,-3.9,.05,t.sol,3);
  for(const x of[4.05,-3.95,-5.65])for(let j=0;j<4;j++)m.s(pick(['#c8b094','#a98c6e','#dcc7a8']),x+R(-.08,.08),.06,z0+(j+R())*l/4,R(.14,.26),R(.1,.18),R(.14,.3))}}
function trafic2(m,z){const L=z===8||z===10?['s','p','mo','t']:['mo','kata','p'];for(const x of[-GX+.9,-GX-1.75]){let q=-LC/2+R(1,6);while(q<LC/2-4){const t=pick(L),l={s:5.9,p:4.6,t:4.4,mo:2,kata:3.4}[t];if(t==='s'){m.at(x,q+l/2,PI);sotrama(m,1)}else if(t==='t'){m.at(x,q+l/2,PI);voiture(m,'taxi_arr','#ffc91f',{taxi:1})}else if(t==='p'){m.at(x,q+l/2,0);ombreV(m,2,4.6);m.b('#dedbd2',0,.5,-1.9,1.7,.7,3.6);m.face(4,B('pickup'),0,0,.1,2,2.05)}else{m.at(x,q+l/2,0);plat(m,t==='kata'?'ane1':'moto3',t==='kata'?2:1.95)}m.o=null;q+=l+R(4,10)}}}
/* maison de banco : contreforts, pointes, bois de toron, porte cloutée */
function banco(m,s,x,z,l,h,zn,k=0){const t=TV[zn],X=s*(x+2.6),c=new T.Color(t.mur).multiplyScalar(R(.92,1.06)),C='#'+c.getHexString(),D='#'+c.clone().multiplyScalar(.8).getHexString(),fx=s*x;m.b(D,X,0,z,5.2,h,l);m.mur(6,[R(),R(),l/4.5,h/4.5],s,x-.02,0,z,l,h,C);m.q(6,V(X-2.6,h,z+l/2+.02),V(X+2.6,h,z+l/2+.02),V(X+2.6,0,z+l/2+.02),V(X-2.6,0,z+l/2+.02),[R(),R(),1.1,h/4.5],D);
 const pt=zn===9||zn===8||zn===13,n=Math.max(2,Math.round(l/2.2));for(let i=0;i<=n;i++){const Z=z-l/2+i*l/n;m.cy(C,fx-s*.16,0,Z,.2,.34,h+.25,6);if(pt)m.cy(C,fx-s*.16,h+.25,Z,.02,.22,.75,6)}
 m.b(C,fx+s*.05,h,z,.35,.28,l);if(zn!==12)for(const y of h>4.4?[h-.75,h-1.9]:[h-.75])for(let i=0;i<n*2;i++)m.cy('#4e3420',fx-s*.24,y-.35,z-l/2+(i+.5)*l/(n*2),.045,.05,.7,5,0,0,PI/2);
 const po=zn===12?'#6b4424':pick(['#5a3a22','#2f6f8f','#2f7a52','#7a4a28']);m.b(D,fx-s*.03,0,z+k,.12,2.45,1.5).b(po,fx-s*.08,0,z+k,.12,2.2,1.15);for(let i=0;i<3;i++)for(let j=0;j<4;j++)m.b('#d9c48c',fx-s*.15,.4+j*.5,z+k-.36+i*.36,.03,.07,.07);
 for(const q of[-l*.3,l*.3]){if(Math.abs(q-k)<1.4)continue;const y=h>4.4?h-2.9:1.3;m.b(zn===12?'#efe2c2':D,fx-s*.03,y-.1,z+q,.1,1.25,1.1).b(zn===12?pick(['#2f7a52','#2f6f8f']):'#2c2018',fx-s*.07,y,z+q,.1,1.05,.85);for(let i=0;i<3;i++)m.b(zn===12?'#d9b25a':'#6b4a30',fx-s*.13,y,z+q-.26+i*.26,.03,1.05,.05)}}
/* grenier dogon à toit de paille */
function grenier(m,x,z,k=1,ry=0){const c=pick(['#b8804e','#a9713f','#c28c5a']);m.cy('#8a7a66',x,0,z,1*k,1.05*k,.35*k,6);m.cy(c,x,.35*k,z,1.02*k,1.18*k,2.5*k,4,0,PI/4+ry);m.cy('#8f7a4a',x,2.75*k,z,.06*k,1.35*k,1.5*k,9).cy('#a89058',x,2.72*k,z,1.32*k,1.42*k,.16*k,9);m.b('#5a3a22',x-.72*k*Math.sin(-ry-PI/2),1.3*k,z+.78*k,.5*k,.7*k,.1)}
/* pinasse peinte du fleuve */
function pinasse(m,x,z,L=9,ry=0,toit=1){m.at(x,z,ry);const n=12,Y=-1.15,P=[];for(let i=0;i<=n;i++){const t=i/n,u=t*2-1,w=.86*Math.pow(Math.max(0,1-u*u),.55),h=.62+1.15*Math.pow(Math.abs(u),3.2);P.push([w,h,(t-.5)*L,.12+.7*Math.pow(Math.abs(u),4)])}const co=['#c9282d','#f0b429','#1f6fc4','#e9e4d2','#17865a'];
 for(let i=0;i<n;i++){const a=P[i],b=P[i+1];for(const s of[-1,1]){const A=(p,f)=>V(s*p[0]*(f?1:.55),Y+(f?p[1]:p[3]-.12),p[2]);const M1=(p,k)=>A(p,0).lerp(A(p,1),k);const f=(k0,k1,c)=>s>0?m.q(1,M1(b,k1),M1(a,k1),M1(a,k0),M1(b,k0),[0,0,1,1],c):m.q(1,M1(a,k1),M1(b,k1),M1(b,k0),M1(a,k0),[0,0,1,1],c);f(0,.42,'#2a211c');f(.42,.86,co[(i+(s>0?0:2))%5]);f(.86,1,'#1d1712')}
  m.q(1,V(-a[0],Y+a[1]-.18,a[2]),V(a[0],Y+a[1]-.18,a[2]),V(b[0],Y+b[1]-.18,b[2]),V(-b[0],Y+b[1]-.18,b[2]),[0,0,1,1],'#7a5a3e')}
 if(toit)for(let i=0;i<7;i++){const a=i/7*PI,b=(i+1)/7*PI,r=.92,l=L*.24;m.q(1,V(Math.cos(a)*r,Y+.55+Math.sin(a)*r,-l),V(Math.cos(b)*r,Y+.55+Math.sin(b)*r,-l),V(Math.cos(b)*r,Y+.55+Math.sin(b)*r,l),V(Math.cos(a)*r,Y+.55+Math.sin(a)*r,l),[0,0,1,1],i%2?'#c9aa72':'#b8965c')}drapeauP(m,0,L*.4);m.o=null}
const drapeauP=(m,x,z)=>{m.cy('#6b4a30',x,-.6,z,.03,.03,2.4,5);['#14b53a','#fcd116','#ce1126'].forEach((c,i)=>m.b(c,x+.18+i*.26,1.2,z,.26,.52,.02))};
function fleuve(m,i){for(let k=0;k<4;k++){const z0=-LC/2+k*6;m.b('#b89c80',7.6,-1.4,z0+3,.7,1.55,6).b('#d8c2a6',7.55,.12,z0+3,.85,.1,6)}m.q(1,V(7.9,-1.2,-LC/2),V(95,-1.2,-LC/2),V(95,-1.2,LC/2),V(7.9,-1.2,LC/2),[0,0,1,1],'#6f98a4');for(let j=0;j<16;j++)m.b(pick(['#86adb6','#5c8694','#a9c6c8']),9+R()*R()*50,-1.19,R(-11,11),R(1.5,6),.015,.09,0,0,0,1);const r=MP('rive');m.mur(12,[r[0]+r[2]*(i%3)/3,r[1],r[2]/3,r[3]],1,72,-1.4,0,LC+.05,8.2,'#fff')}
function dune(m,x,z,a,h,c){m.s(c,x,-h*.35,z,a,h*1.35,a*R(.7,.95))}
function chameau(m,x,z,ry=PI){m.at(x,z,ry);const c=pick(['#b98a58','#a87a4a','#c79a68']),d='#8a6238';m.b('#241d1c',0,.01,0,1.1,.01,2.4);for(const a of[-.25,.25])for(const b of[-.62,.6])m.cy(c,a,0,b,.1,.07,1.35,7);m.s(c,0,1.72,0,.46,.5,1.02).s(c,0,2.2,-.05,.3,.42,.42).cy(c,0,1.55,1.12,.13,.2,1.15,8,.75).cy(c,0,2.1,1.55,.11,.13,.7,8,-.15).s(c,0,2.85,1.72,.14,.15,.32).s(d,0,2.78,1.98,.09,.09,.12);m.b('#c9282d',0,2.02,.1,.95,.1,1).b('#f0b429',0,2.06,.1,.97,.05,.3);for(const s of[-1,1])m.b('#e9ecec',s*.56,1.15,.05,.12,.85,1.1).b('#8a6a44',s*.63,1.5,.05,.03,.06,1.1);m.o=null}
/* tente touarègue */
function tente(m,x,z){const c=pick(['#a4552f','#8f4a2c','#b06a3c']),P=[[-2.2,.9,-1.6],[0,2,-1.8],[2.2,.9,-1.6],[-2.3,.9,1.6],[0,2.1,1.8],[2.3,.9,1.6]].map(q=>V(x+q[0],q[1],z+q[2]));m.q(1,P[0],P[1],P[4],P[3],[0,0,1,1],c);m.q(1,P[1],P[2],P[5],P[4],[0,0,1,1],'#7d3f26');m.q(1,P[3],P[4],P[1],P[0],[0,0,1,1],'#5e2f1d');m.q(1,P[4],P[5],P[2],P[1],[0,0,1,1],'#5e2f1d');for(const q of P)m.cy('#5a4028',q.x,0,q.z,.05,.06,q.y,5);m.b('#c9282d',x,.02,z,3,.05,2.2).b('#f0b429',x,.05,z,2.4,.03,.3).b('#2a2a33',x,.05,z+.7,2.4,.03,.2)}
const monts=(m,s,x,n=5)=>{for(let k=0;k<n;k++)roche2(m,s*(x+R(0,6)),-11+k*24/n+R(-1,1),R(3.5,6),R(5,10))},roche2=(m,x,z,a,h,y0)=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,f=R(9);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.8+.28*Math.sin(X*5+f+Y*3)*Math.cos(Z*4+f);p.setXYZ(i,X*k,Y*k,Z*k)}g.computeVertexNormals();m.geo3(g,pick(y0?['#a98a64','#97795a','#b59670']:['#7d5a48','#8c6650','#6b4c40','#94705a']),x,y0??h*.32,z,a,y0?a*.6:h*.68,a*R(.8,1.1),0,R(3),0)};
/* porte de la ville : deux tours de banco et un linteau en bogolan */
function porte(m,zn){const t=TV[zn]||{mur:'#b8623f',som:'#8f4529'},c=t.mur,d=t.som;for(const x of[-4.8,5.25]){m.cy(c,x,0,0,.72,1.02,8.6,4,0,PI/4);for(const y of[2.2,3.9,5.6])for(const q of[-.4,0,.4])m.cy('#4e3420',x+q,y,.72-.05*y*.35,.05,.05,.75,5,PI/2);for(const[a,b]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])m.cy(c,x+a,8.6,b,.02,.2,.85,6);m.cy(c,x,8.6,0,.04,.36,1.7,8);m.s('#f4efe2',x,10.35,0,.12)}
 m.b(c,.22,6.25,0,9.2,2,.8).b(d,.22,6.12,0,9.2,.14,.9).b(d,.22,8.25,0,9.2,.14,.9);m.face(13,PORTE(zn-7),.22,6.38,.43,8.9,1.67);for(let i=0;i<7;i++)m.cy(c,-3.3+i*1.18,8.38,0,.02,.2,.6,6);m.face(7,[0,0,1,1],.22,5.3,.5,11,4,'#4a3417');for(const s of[-1,1])m.lum('#fff0c8',.22+s*3,6.18,.6,.3,.08,.1);for(const x of[-4.8,5.25])m.face(13,[.25,0,.125,512/HB],x,.9,1,.9,2.3)}
const TAILLE2={biton:5.6,djenne:16,toguna:5.4,sankore:16,askia:12.5,fort:14};
function decorMali(z,i,quoi){const m=new M(),t=TV[z],eau=z===10||(z===8&&i===2&&!quoi),G2=GX+6.2,li=quoi&&quoi!=='marque'&&quoi!=='libre'&&!quoi.startsWith('porte')?quoi:0;let p=[[R(4.9,5.6),R(-10,-3)],[R(5,6.4),R(2,9)]];
 solV(m,z,eau?7.4:34);trafic2(m,z);
 /* côté gauche */
 if(z===11){for(let k=0;k<4;k++)grenier(m,-G2-R(0,5),-10+k*6.4+R(-1,1),R(.85,1.25),R(-.2,.2));for(let k=0;k<3;k++)arbre(m,-G2+R(-1,1.5),-8+k*8,R(1,1.5));for(let k=0;k<6;k++)buisson(m,-G2+R(0,2),R(-11,11),R(.3,.6),'#8a8a48')}
 else if(z===14&&i!==1){monts(m,-1,G2+2);for(const q of[-7,2,9])palmier(m,-G2+R(-.5,1.5),q,R(4.6,6.4));if(i)chameau(m,-G2+2.4,-2,0)}
 else if(z===12&&i!==1||z===13&&i===2){for(let k=0;k<4;k++)dune(m,-G2-R(6,14),-11+k*7.5,R(9,14),R(3,6),z===12?'#ecd09c':'#e2a884');for(let k=0;k<2;k++)chameau(m,-G2+R(-1,.6),-6+k*5.2+R(-1,1),0)}
 else{let q=-LC/2;while(q<LC/2-3){const l=Math.min(R(5.5,8.5),LC/2-q);banco(m,-1,G2,q+l/2,l-.15,R(3.6,5.8),z,R(-1,1));q+=l}}
 if(z===8){for(const q of[-7,4])arbre(m,-GX-4.6,q,R(1.35,1.7))}else if(z===10)arbre(m,-GX-5,R(-6,6),1.2);
 m.cy('#6b4a30',-4.8,0,8,.05,.06,5,7);drapeau(m,-4.75,8,4);if(i===0&&!quoi)guirlande(m,3);
 /* côté droit */
 if(eau){fleuve(m,i);for(let k=0;k<(z===10?4:2);k++)pinasse(m,R(9.6,11)+(k%2)*R(4,8),-9.5+k*6.2,R(7.5,11),R(-.18,.18)+(k%2)*.3,k!==1);pinasse(m,R(26,34),R(-6,6),11,1.3);if(z===10){for(let k=0;k<3;k++){parasol(m,6.1,-8+k*7.5);m.b('#c9b48c',5.4,0,-5+k*7.5,.6,.45,.8)}}else{palmier(m,6.4,-5,5.6);palmier(m,6.6,6,5)}}
 if(quoi==='marque'){if(!eau&&z!==11)banco(m,1,DX+1.6,-6,11,4.8,z,1);if(z===11)falaise(m,i);kiosque(m,6.1,1.2,-.62);panneauSibyx(m,6.9,-9.6,-.22);arbre(m,z===10?6.4:10.4,9.5,1.2,'arbre1');p=[[4.35,1.25,'awa',0,2.2],[7.55,3.6,'tanti',0,2.9]]}
 else if(quoi&&quoi.startsWith('porte')){porte(m,z);guirlande(m,6.5);if(!eau){if(z===11)falaise(m,1);else{banco(m,1,DX,-7.2,9,4.4,z,1);if(z===14)monts(m,1,17,3);else if(z===12||z===13)dune(m,24,6,13,6,z===12?'#ecd09c':'#e2a884');else banco(m,1,DX+.4,5.5,10,5,z,-1)}}p=[[6.6,1.5],[6.9,3.4],[R(4.9,5.4),R(5,9)]]}
 else if(quoi==='libre'){if(z===11)falaise(m,0);if(z===14){monts(m,1,30,3);tente(m,10,-3)}else if(z===12||z===13)for(let k=0;k<2;k++)dune(m,30+k*6,-8+k*14,13,5,z===12?'#ecd09c':'#e2a884');else if(z!==11)banco(m,1,30,0,LC,5,z,2);if(z===9){parasol(m,6.4,-8);parasol(m,7.2,-2);parasol(m,6.2,5)}if(z===12)chameau(m,8.5,-3,PI);buisson(m,9,7,.5,'#7d8a48');p=[[R(5,6.5),R(-9,-4)],[R(7,10),R(-2,6)],[R(5,6),R(5,9)]]}
 else if(li&&!eau){const r=MP(li),h=TAILLE2[li],w=h*r[4],x=5.9+w/2,Z=-3;if(z===11){m.o=null;falaise(m,2)}m.face(12,r,x,li==='toguna'?-.15:-.05,Z,w,h);m.face(7,[0,0,1,1],x,0,Z+.6,w*1.4,h*.7,'#2e2413');
  if(li==='djenne'){for(let k=0;k<5;k++)parasol(m,6.3+k*3.1,Z+R(4,8.5));for(let k=0;k<4;k++)m.b(pick(['#c9282d','#f0b429','#1f6fc4','#2e8a55']),7+k*3,0,Z+3+R(1),.9,.5,.7)}
  if(li==='sankore'){chameau(m,6.8,7,PI);chameau(m,9.8,5,PI);dune(m,27,-10,11,6,'#ecd09c')}
  if(li==='askia'){dune(m,31,-6,12,7,'#e2a884');arbre(m,6.6,8,1.2)}
  if(li==='biton'){for(const q of[6.6,16])arbre(m,q,Z-2.5,1.9);for(let k=0;k<9;k++)buisson(m,6+k*1.1,Z+.9,R(.25,.4));m.b('#8f6a4a',x,0,Z+.5,w+1.4,.22,1.8)}
  if(li==='fort'){for(let k=0;k<7;k++)roche2(m,6.6+k*3.2,Z+R(1,3),R(.8,1.6),R(.9,1.8));chameau(m,6.6,7.5,PI);palmier(m,6.4,9.8,5.4)}
  if(li==='toguna'){grenier(m,x+w/2+1.8,Z-1,1.1);grenier(m,x+w/2+1.2,8,.9)}
  p=[[R(4.9,5.6),R(6,10)],[R(6,8),R(3,5)],[R(8,11),R(3,6)],[R(5,5.6),R(-10,-7)]]}
 else if(!eau){if(z===11){falaise(m,i);for(let k=0;k<3;k++)grenier(m,6.5+R(0,1.4),-9+k*8+R(-1,1),R(.8,1.05),R(-.2,.2))}
  else if(z===14&&i!==1){if(i===2){const r=MP('oasis');m.mur(12,r,1,14,-.1,0,LC+.05,10,'#fff');for(let k=0;k<5;k++)palmier(m,R(9,12),-10+k*5,R(4.5,7));for(let k=0;k<4;k++)roche2(m,R(7.5,9.5),-9+k*6,R(.6,1.1),R(.7,1.2))}else{monts(m,1,14);tente(m,8.2,-3.5);tente(m,8.8,5);chameau(m,6.6,1,PI)}}
  else if(z===12&&i===2||z===13&&i===1){for(let k=0;k<3;k++)dune(m,20+R(0,8),-9+k*9,R(10,13),R(4,7),z===12?'#ecd09c':'#e2a884');for(let k=0;k<4;k++)chameau(m,7.2+R(-.5,.5),-9+k*5.4,PI)}
  else{let q=-LC/2;while(q<LC/2-3){const l=Math.min(R(5.5,9),LC/2-q);banco(m,1,DX+R(0,.5),q+l/2,l-.15,R(3.8,6.2),z,R(-1,1));q+=l}if(z===8){arbre(m,6.8,-6,1.75);arbre(m,6.8,6,1.6)}if(z===9||z===13){etal(m,6.1,R(-8,-3));if(i)arbre(m,7,5,1)}if(z===9&&i===1)parasol(m,6.2,8)}}
 for(const Z of[-7,7])if(quoi!=='marque')etendard(m,4.85,Z+.5),m.cy('#5f452d',4.85,0,Z+.45,.05,.06,4.95,7);
 return{g:m.geo(),p}}
/* la falaise de Bandiagara, vraie photo, blocs éboulés au pied */
function falaise(m,i){const r=MP('falaise'),q=i%2?[r[0]+r[2],r[1],-r[2],r[3]]:r;m.mur(12,q,1,13.5,-.1,0,LC+.06,14.6,'#fff');{const e=LC/2+.03;m.q(12,V(34,14.5,e),V(13.5,14.5,e),V(13.5,-.1,e),V(34,-.1,e),q,'#c9bfb2')}for(let k=0;k<7;k++)roche2(m,15.2+R(-.3,.8),-10.5+k*3.6,R(2.2,3.2),1,14.2+R(-.3,.5));for(let k=0;k<8;k++)roche(m,11.4+R(-1.5,1.3),-11+k*3.1,R(.7,1.5),R(.7,1.6));for(let k=0;k<5;k++)buisson(m,10.5+R(-1,1),-10+k*5,R(.35,.7))}
/* les décors des villes sont préparés au calme, pendant l'écran d'accueil */
const DM={},cleM=[];for(let z=8;z<15;z++){for(let i=0;i<3;i++)cleM.push([z,i]);cleM.push([z,0,'porte'],[z,0,'libre'],[z,0,'marque']);for(const l of Object.values(LIEU[z]))if(!l.startsWith('porte'))cleM.push([z,0,l])}
const dm=(z,i,q='')=>DM[z+'-'+i+q]||(DM[z+'-'+i+q]=decorMali(z,i,q));
let prepT=0;function prepare(dt){if(!cleM.length||(prepT+=dt)<.09)return;prepT=0;if(G.etat==='menu'||G.etat==='fin'||G.etat==='pause'||G.etat==='jeu'&&G.dist<30)dm(...cleM.shift())}
/* itinéraire : deux quartiers de Bamako, puis la route du Nord */
function itineraire(){const T6=[8,9,10,11,12,13,14],v=S.ville||0,B8=[0,1,2,3,4,5,6,7];if(v)return[...T6.slice(v-1),...B8.map(k=>(k+1)%8),...T6];const d=S.dep||0,e=d===1?3:1;return[d,e,...T6,...B8.filter(k=>k!==d&&k!==e)]}
let tVi;function arrive(z){const i=z-7,[n,d]=VILLES[i],neuve=!S.vues.includes(i);if(neuve){S.vues.push(i);S.cau+=50;save();FX.gagne()}else FX.bonus();$('vn').textContent=n;$('vd').textContent=d;$('vb').textContent=neuve?'Nouvelle ville débloquée · +50 cauris':'';$('vb').hidden=!neuve;$('msg').style.opacity=0;$('ville').classList.add('on');clearTimeout(tVi);tVi=setTimeout(()=>$('ville').classList.remove('on'),neuve?2700:1900)}
function listeV(){$('lv').innerHTML=VILLES.map(([n,d],i)=>{const o=S.vues.includes(i);return`<li><button data-v="${i}" ${o?'':'disabled'} class="${i===(S.ville||0)?'ici':''}"><b>${n}</b><span>${o?d:'Cours jusque-là pour la débloquer'}</span></button></li>`}).join('');$('lv').querySelectorAll('button:not([disabled])').forEach(b=>b.onclick=()=>{S.ville=+b.dataset.v;save();menu()})}

/* ---------- Monde ---------- */
const blocs=[],objs=[],pieces=[],libre={};
let joueur,garde,arche,ombre,PQ=[],nBloc=0;
const zoneDe=d=>{const r=G.route||[0,1,2,3,4,5,6,7];return r[Math.floor(Math.max(0,d+1)/ZONE)%r.length]};
function poseBloc(b){if(b.o)scene.remove(b.o);const z=zoneDe(b.d),nb=Math.max(0,Math.round((b.d-11)/LC))%12,li=LIEU[z][nb],vide2=LIEU[z][nb+1]||LIEU[z][nb+2],ouvert=vide2&&!vide2.startsWith('porte')&&vide2!=='arche'&&vide2!=='paix'&&(LIEU[z][nb+1]!=='arche'&&LIEU[z][nb+1]!=='paix'),mq=!li&&(z>7?nb===(z===10?6:9):z!==2&&(nb===0||(nb===7&&!ouvert))),sa=!li&&!ouvert&&!mq&&SALQ[z]?.[nb],k=z>7?(li?dm(z,0,li.startsWith('porte')?'porte':li):mq?dm(z,0,'marque'):ouvert?dm(z,0,'libre'):dm(z,(b.v=((b.v||0)+1))%3)):li?PLACES[li]:mq?MARQUE:ouvert?PLACES.libre:sa?SALONS[z>3?sa+'3':sa]:DEC[z][(b.v=((b.v||0)+1))%DEC[z].length];b.li=li&&li.startsWith('porte')?0:li;b.dit=0;b.o=inst(k.g);const F=Object.keys(FIG).filter(n=>n!==PERSOS[G.vu||0].f&&!n.includes('_'));if(F.length)for(const[x,zz,n,y,ry]of k.p){if(n&&n.includes('_')&&!FIG[n])continue;let nn=n;const moi=PERSOS[G.vu||0].f;if(n&&n.startsWith(moi)&&sa){const alt=['foot','modibo','seydou'].filter(q=>q!==moi&&FIG[q+'_assis']);if(!alt.length)continue;nn=n.replace(moi,alt[0])}b.o.add(passant(nn&&FIG[nn]?nn:pick(F),x,zz,ry??pick([0,.5,-1.2,PI,-1.6,2.6]),y||0))}scene.add(b.o)}
function prend(t){const l=libre[t]||(libre[t]=[]);const o=l.pop()||inst(GEO[t]);o.visible=true;o.rotation.set(0,0,0);scene.add(o);return o}
function rend(t,o){scene.remove(o);if(t==='pieton'){o.userData.libre=true;return}(libre[t]||(libre[t]=[])).push(o)}
function obst(t,x,d,o={}){const D=TYPES[t],e={t,x,d,l:D.l,h:D.h,w:D.w,bas:D.bas||0,m:prend(t),...o};e.m.position.set(x,0,-200);if(e.rampe)e.r=prend('rampe');objs.push(e);return e}
function piece(v,d,y=.8,t='cauri'){pieces.push({t,x:VOIES[v],y,d,m:prend(t)})}
const ligne=(v,d,n=6,y)=>{for(let i=0;i<n;i++)piece(v,d+i*1.7,y)},arc=(v,d)=>{for(let i=-2;i<=2;i++)piece(v,d+i*1.7,.9+1.9*(1-(i/2.6)**2))};
const melange=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const petit=()=>pick(['pneus','gravats','sac']),auto=()=>pick(['taxi','taxi','merc','noire']),haut=()=>pick(['sotrama','sotrama','sotrama','van']),moto=()=>pick(['moto1','moto2','moto4']);
/* une file de l'embouteillage : renvoie sa longueur */
function file(v,d,n,o={}){let z=d;for(let i=0;i<n;i++){const t=o.toit?'sotrama':R()<.45?haut():auto(),l=TYPES[t].l;obst(t,VOIES[v]+(o.toit?0:R(-.1,.1)),z+l/2,o.toit&&!i?{rampe:1}:{});z+=l+(o.toit?.25:R(.9,1.6))}return z-d}
function rangee(d){const n=G.rang++,dur=clamp(G.dist/1500,0,1),[a,b,c]=melange([0,1,2]);let L=2,k=R();const x=v=>VOIES[v];
 if(n<2){obst(petit(),x(a),d);arc(a,d);return 3}
 if(n%7===5)piece(c,d-8,1,pick(['the','calebasse','bissap']));
 if(R()<(G.dist<250?.12:.17)){const s=R()<.5?1:-1,v=s>0?pick([0,1]):pick([1,2]);if(traverse(v,d,s)){if(R()<.35)traverse(v,d+1.3,s);ligne(v===1?(s>0?0:2):s>0?2:0,d-4,5);return 3}}
 if(k<.13){obst(petit(),x(a),d);if(R()<.4+dur*.4)obst(petit(),x(b),d);R()<.5?arc(a,d):ligne(c,d-4)}
 else if(k<.42){const p=file(a,d,2+(R()<.5+dur*.3)),q=file(b,d+R(0,2),1+(R()<.4+dur*.6));L=Math.max(p,q);ligne(c,d,Math.min(9,L/1.7|0));if(R()<dur*.7)obst(petit(),x(c),d+L-3)}
 else if(k<.62){L=file(a,d,2+(R()<.6),{toit:1});ligne(a,d+2,L/1.8|0,3.4);if(R()<.75)file(b,d+3,1+(R()<.5));if(R()<.4+dur*.4)obst(moto(),x(c),d+9,{va:-2.2})}
 else if(k<.72){obst(pick(['bande','bande2','bande4']),0,d);ligne(b,d-4,5,.5)}
 else if(k<.84){obst(moto(),x(a),d+3,{va:-2.2});if(R()<.7)obst(moto(),x(b),d+R(4,7),{va:-2.2});ligne(c,d-3);L=6}
 else if(k<.94){const g=R()<.5,t=pick(['kata','kata','ane']);obst(t,g?-1.18:1.18,d);ligne(g?2:0,d-3,5);if(R()<dur*.5)obst(petit(),g?2.35:-2.35,d+4)}
 else{obst('paille',x(a),d);obst(auto(),x(b),d+1.5);ligne(c,d-2);L=4}
 return L}
function vide(){for(const o of objs){rend(o.t,o.m);if(o.r)rend('rampe',o.r)}objs.length=0;for(const p of pieces)rend(p.t,p.m);pieces.length=0}
const J={x:0,voie:1,av:1,y:0,vy:0,gl:0,sol:true,rot:0};
function commence(film){sonInit();vide();const r0=''+G.route;G.dep=S.dep;G.route=itineraire();const neuf=r0!==''+G.route;S.k=((S.k||0)+1)%SUITE.length;S.dep=SUITE[S.k];G.ciel=S.part||0;S.part=((S.part||0)+1)%5;save();G.etat='jeu';G.dist=0;G.v=VITESSE;G.cau=0;G.serie=0;G.verre=0;G.boit=0;G.verse=0;G.vie=0;G.bat=0;G.gagne=0;G.depuis=0;G.chg=9;finMissions();G.rang=0;G.prochain=38;G.bonus={};G.peur=3.4;G.inv=0;G.zone=-1;G.pts=0;G.reste=0;G.vol=undefined;G.nv=-1;volN=9;for(const v of VOL)scene.remove(v.o);VOL.length=0;G.fini=0;G.choc=0;step=0;nextT=0;Object.assign(J,{x:0,voie:1,av:1,y:0,vy:0,gl:0,sol:true});if(!film){garde.position.x=.95;G.gz=4;if(GR.o){GR.o.visible=false;if(GR.h){GR.h.userData.libre=true;scene.remove(GR.h);GR.h=null}}}blocs.forEach((b,i)=>{if(neuf||b.d!==(i-1)*LC+11){b.d=(i-1)*LC+11;poseBloc(b)}});ronron(1);montre('hud');majHud(true)}
function action(a){if(G.etat!=='jeu')return;
 if(a==='g'||a==='d'){const v=clamp(J.voie+(a==='g'?-1:1),0,2);if(v!==J.voie){J.av=J.voie;J.voie=v;G.chg=0}}
 if(a==='h'){if(J.sol){J.vy=SAUT;J.sol=false;J.gl=0;FX.saut()}else G.tampon=.16}
 if(a==='b'){J.gl=.75;if(!J.sol)J.vy=-17;FX.glisse()}}
function trebuche(t){if(G.inv>0)return;G.depuis=G.dist;G.choc=.35;FX.choc();vib(40);if(G.peur>0&&G.dist>45){perdu('L’apprenti t’a rattrapé !');return}G.peur=6;G.inv=.7;dit(t||'Attention, il arrive !')}
function perdu(t){$('ville').classList.remove('on');if(G.etat!=='jeu')return;G.etat='chute';G.fini=0;G.choc=.6;G.txt=t;FX.choc();klax(.07);ronron(0);vib(120);G.peur=9;const r=G.pts>S.rec;S.cau+=G.cau-G.verse;G.verse=G.cau;if(r)S.rec=G.pts;G.nouv=r||G.nouv&&G.vie;save()}
/* missions : trois à la fois, elles paient en cauris et sont remplacées par une nouvelle */
const MODELES=[['m','Cours @ m en une partie',[300,600,1000,1500,2200,3000]],['cau','Ramasse @ cauris en une partie',[20,40,70,110,160,220]],['the','Bois @ verres de thé',[2,4,6,9,12,15]],['fro','Frôle @ véhicules',[4,8,14,22,30,40]],['toit','Cours @ secondes sur les Sotrama',[4,8,15,25,35,50]],['bande','Glisse sous @ banderoles',[2,4,7,10,14,20]],['pieton','Laisse passer @ piétons',[3,6,10,15,22,30]],['propre','Cours @ m sans trébucher',[250,450,700,1000,1500,2000]]];
const EN_UNE={m:1,cau:1,propre:1};
function nouvelle(){const pris=S.mi.map(q=>q.k),L=MODELES.filter(q=>!pris.includes(q[0])),q=pick(L),n=clamp((S.niv/4|0),0,5);return{k:q[0],n:q[2][n],a:0,g:40+n*25}}
if(!Array.isArray(S.mi)||S.mi.length!==3){S.mi=[{k:'cau',n:20,a:0,g:40},{k:'the',n:2,a:0,g:40},{k:'m',n:300,a:0,g:40}]}
const texteM=q=>MODELES.find(z=>z[0]===q.k)[1].replace('@',q.n);
function mission(k,v,fixe){for(const q of S.mi)if(q.k===k&&q.a<q.n){q.a=fixe?Math.max(q.a,Math.floor(v)):q.a+v;if(q.a>=q.n){q.a=q.n;S.cau+=q.g;S.niv++;G.gagne=(G.gagne||0)+q.g;FX.gagne();vib(25);annonce('Mission réussie ! +'+q.g+' cauris');save()}}}
function finMissions(){S.mi=S.mi.map(q=>q);for(let i=0;i<3;i++)if(S.mi[i].a>=S.mi[i].n){const v=S.mi[i];S.mi[i]={k:'_'};S.mi[i]=nouvelle();if(S.mi[i].k===v.k)S.mi[i]=nouvelle()}else if(EN_UNE[S.mi[i].k])S.mi[i].a=0;save()}
const listeM=()=>S.mi.map(q=>`<li class="${q.a>=q.n?'ok':''}"><span>${texteM(q)}</span><b>${q.a>=q.n?'+'+q.g:Math.floor(q.a)+' / '+q.n}</b><i style="width:${Math.min(100,q.a/q.n*100)}%"></i></li>`).join('');
let tAn;function annonce(t){$('ann').style.top='';$('ann').textContent=t;$('ann').classList.add('on');clearTimeout(tAn);tAn=setTimeout(()=>$('ann').classList.remove('on'),2300)}
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
let tDit;function dit(t){$('msg').textContent=t;$('msg').style.opacity=1;clearTimeout(tDit);tDit=setTimeout(()=>$('msg').style.opacity=0,1700)}
const VERRES=[['1er verre : amer',5],['2e verre : doux',7],['3e verre : sucré !',10]];
const BN={the:['Thé fort',6],calebasse:['Aimant',9],bissap:['Points x2',11]};
function majHud(f){$('pts').textContent=G.pts;const rs=S.rec-G.pts;$('obj').textContent=S.rec>50&&rs>0&&rs<=250?'Record dans '+rs:'';$('nc').textContent=G.cau;const k=Object.keys(G.bonus);if(f||k.join()!==G.bk){G.bk=k.join();$('bonus').innerHTML=k.map(i=>`<div>${BN[i][0]}<b id="b-${i}"></b></div>`).join('')}for(const i of k)$('b-'+i).style.width=G.bonus[i]/BN[i][1]*100+'%'}
function eclat(x,y,z,c,n=6){for(let i=0;i<n;i++){const p=PQ[G.ip=((G.ip|0)+1)%PQ.length];p.m.visible=true;p.m.position.set(x,y,z);p.m.material=c;p.v=[R(-3,3),R(1,5),R(-2,3)];p.t=.45;p.m.scale.setScalar(R(.03,.08))}}
const CHOC={sotrama:'Un Sotrama en plein !',van:'Percuté dans le bouchon !',taxi:'Stop, taxi !',merc:'Aïe, la Mercedes !',noire:'Percuté dans le bouchon !',kata:'La moto-taxi t’a barré la route !',ane:'Arrêté par la charrette !',paille:'Dans la paille !'};
function maj(dt){const b=G.bonus;for(const k in b)if((b[k]-=dt)<=0)delete b[k];
 G.v=Math.min(VITESSE_MAX,VITESSE+G.dist*.006);const v=G.v*(b.the?1.3:1);G.dist+=v*dt;G.reste+=v*dt*(b.bissap?2:1);G.chg+=dt;const e=Math.floor(G.reste);G.pts+=e;G.reste-=e;G.inv-=dt;G.peur-=dt;G.tampon=(G.tampon||0)-dt;
 while(G.prochain<G.dist+125)G.prochain+=rangee(G.prochain)+G.v*.98+6;
 mission('m',G.dist,1);mission('cau',G.cau,1);mission('propre',G.dist-G.depuis,1);if(J.sol&&J.y>2.4)mission('toit',dt);if(!G.bat&&S.rec>50&&G.pts>S.rec){G.bat=1;FX.gagne();annonce('Nouveau record !')}
 const z=zoneDe(G.dist);if(z!==G.zone){G.zone=z;z>7?arrive(z):dit(NOMS[z])}
 const dx=VOIES[J.voie]-J.x,pas=15*dt;J.x+=clamp(dx,-pas,pas);J.rot+=((Math.abs(dx)>.1?-Math.sign(dx)*.5:0)-J.rot)*Math.min(1,dt*14);
 let sl=0;const tete=J.y+(J.gl>0?.95:1.7);
 for(let i=objs.length-1;i>=0;i--){const o=objs[i],ec=o.d-G.dist;if(o.va&&ec<46&&!o.mort){if(!o.kl){o.kl=1;klax(.04)}o.d-=o.va*dt}
  if(o.dir)o.x=clamp(o.cible-o.dir*Math.max(-9,ec/v)*o.pas,-5,5);
  if(ec<-12){rend(o.t,o.m);if(o.r)rend('rampe',o.r);objs.splice(i,1);continue}
  if(!o.vu&&!o.mort&&ec<-.2){o.vu=1;if(o.bas)mission('bande',1);else if(o.dir)mission('pieton',1);else if(o.h>1.2&&G.chg<.5&&J.y<1&&Math.abs(o.x-J.x)<o.w/2+2.2){G.fro=(G.fro||0)+1;G.pts+=20;FX.frole();mission('fro',1);annonce('Frôlé ! +20')}}
  if(o.mort||Math.abs(o.x-J.x)>o.w/2+.22)continue;
  const p=G.dist-o.d+o.l/2;let top=o.h;if(p<-.25){if(!o.rampe||p<-5)continue;top=o.h*(1+p/5)}else if(p>o.l+.2)continue;
  if(o.dir){if(p>=0&&!b.the&&J.y<1.5){o.mort=1;trebuche(o.m.userData.nom==='seydou'?'Pardon, tonton !':o.m.userData.nom==='tanti'?'Pardon, tantie !':'Oh, pardon !');if(G.etat!=='jeu')return}continue}
  if(o.bas){if(tete>o.bas&&J.y<o.h){if(b.the)continue;o.mort=1;trebuche();if(G.etat!=='jeu')return}continue}
  if(J.y>=top-.75){sl=Math.max(sl,top);continue}
  if(b.the){o.mort=1;o.vole=1;G.choc=.15;eclat(o.x,1,0,PQ.mt,14);continue}
  if(G.inv>0&&o.h<1)continue;
  if(Math.abs(dx)>.35&&p>.8){J.voie=J.av;trebuche();if(G.etat!=='jeu')return;continue}
  if(o.h<1){o.mort=1;eclat(o.x,.4,0,PQ.mt,12);trebuche();if(G.etat!=='jeu')return;continue}
  perdu(CHOC[o.t]||'Percuté par une moto !');return}
 if(J.sol){if(J.y>sl+.3){J.sol=false;J.vy=0}else J.y=sl}
 if(!J.sol){J.vy-=GRAV*dt;J.y+=J.vy*dt;if(J.y<=sl&&J.vy<=0){J.y=sl;J.vy=0;J.sol=true;eclat(J.x,J.y+.05,.2,PQ.mt,5);if(G.tampon>0){G.tampon=0;action('h')}}}
 J.gl-=dt;
 for(let i=pieces.length-1;i>=0;i--){const p=pieces[i];let ec=p.d-G.dist;if(b.calebasse&&p.t==='cauri'&&ec<13&&ec>-1){const f=Math.min(1,dt*9);p.x+=(J.x-p.x)*f;p.y+=(J.y+.9-p.y)*f;p.d-=ec*f*.6;ec=p.d-G.dist}
  if(Math.abs(ec)<1&&Math.abs(p.x-J.x)<.85&&Math.abs(p.y-J.y-.8)<1.25){if(p.t==='cauri'){G.cau++;G.serie++;FX.cauri();if(G.serie%20===0){G.pts+=G.serie;annonce('Série de '+G.serie+' ! +'+G.serie)}eclat(p.x,p.y,-.2,PQ.mj,3)}else{if(p.t==='the'){const q=VERRES[G.verre%3];G.verre++;G.boit=1.15;mission('the',1);BN.the=['Thé '+((G.verre-1)%3+1)+'/3',q[1]];b.the=q[1];if(G.verre%3===0)b.bissap=Math.max(b.bissap||0,10);G.bk='';dit(q[0])}else{b[p.t]=BN[p.t][1];dit(BN[p.t][0]+' !')}FX.bonus();eclat(p.x,p.y,-.2,PQ.mj,12)}rend(p.t,p.m);pieces.splice(i,1);continue}
  if(ec<-8){if(p.t==='cauri')G.serie=0;rend(p.t,p.m);pieces.splice(i,1)}}
 majHud()}

const C1=new T.Color(),C2=new T.Color();
function lumiere(){const e=(G.dist+20)/ZONE,i0=Math.floor(e),i=i0+(G.ciel||0),f=clamp((e-i0-.7)/.3,0,1),a=CIELS[i%5],b=CIELS[(i+1)%5],L=k=>new T.Color(a[k]).lerp(C2.set(b[k]),f),N=k=>a[k]+(b[k]-a[k])*f,h=L('b'),t=L('t');
 scene.fog.color.copy(h);const u=ciel.material.uniforms;u.a.value.copy(L('a'));u.b.value.copy(h);u.n.value=N('n');u.k.value=clamp((N('d')-.6)/1.2,.18,1);u.s.value.copy(L('s'));sol.color.copy(L('s'));sol.intensity=N('d');hemi.intensity=N('h');hemi.color.copy(L('a')).lerp(C1.set('#fff'),.65);hemi.groundColor.copy(L('g'));
 for(const k of[3,4,5,6])MAT[k].color.copy(t);{const y=(t.r+t.g+t.b)/3;MAT[5].color.lerp(C1.setRGB(y,y,y),.55)}MAT[2].color.copy(t).lerp(C1.set('#fff'),N('l')*.55);MAT[9].color.copy(MAT[2].color).lerp(C1.set('#fff'),N('l')*.5);{const l=N('l');MAT[7].color.setScalar(.22+.5*l);const p=calme?1:.86+.14*Math.sin(tps*5)*(Math.sin(tps*31)>.96?0:1);MAT[8].color.setScalar(p)}MAT[10].color.copy(t).lerp(C1.set('#fff'),.35+N('l')*.35);MAT[12].color.copy(MAT[10].color);MAT[13].color.copy(MAT[2].color);MAT[14].color.copy(MAT[6].color);MAT[1].color.set('#fff').multiplyScalar(.82+.18*N('l'));
 const z=zoneDe(G.dist),av=clamp(((G.dist+20)%ZONE)/ZONE,0,1);for(const[n,q]of[['bceao',2],['colline',z===3?3:7],['djfull',9],['fatma',13],['oasis',14]]){const m=REP[n],o=z===q?clamp(av*9,0,1)*clamp(((n==='djfull'?.42:1)-av)*7,0,1):0;m.visible=o>.01;if(m.visible){m.material.opacity=o;m.material.color.copy(t).lerp(h,n==='colline'?.45:.3);const s=n==='colline'||n==='fatma'||n==='oasis'?1:n==='djfull'?.8+av*.5:.62+(z===q?av:0)*.6;m.scale.setScalar(s)}}}

let last=0,tps=0,lent=0,camP=[0,1.5,4],camL=[0,1,0],regard=0;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
function boucle(t){requestAnimationFrame(boucle);const dt=Math.min(.04,(t-last)/1000||.016),vrai=t-last;last=t;if(G.etat==='pause')musique();if(G.etat==='pause'||G.etat==='charge')return;tps+=dt;
 if(vrai>30&&vrai<200){if(++lent>60&&ren.getPixelRatio()>.75){ren.setPixelRatio(ren.getPixelRatio()*.8);lent=0}}else lent=Math.max(0,lent-1);
 if(G.etat==='jeu')maj(dt);if(G.etat==='intro')scenette(dt);musique();vols(dt);prepare(dt);if(GR.o&&G.etat!=='intro'){GR.o.position.z=G.dist;if(G.dist>14||G.etat==='menu')GR.o.visible=false;if(GR.h){GR.h.position.z=HO.z+G.dist;if(!GR.o.visible){GR.h.userData.libre=true;scene.remove(GR.h);GR.h=null}}}const film=G.etat==='intro';
 if(G.etat==='chute'){G.fini+=dt;J.y=Math.max(0,J.y-dt*7);if(G.fini>1.35){G.etat='fin';$('ft').textContent=G.txt.replace(/ ([!?])/g,'\u00a0$1');$('fs').textContent=G.pts;$('fr').textContent=G.nouv?'Nouveau record !':'Record : '+S.rec;const mq=S.rec-G.pts;$('fr').textContent=G.nouv?'Nouveau record !':mq<=120?'Si près ! Il manquait '+mq+' points.':'Record : '+S.rec;$('fc').textContent='+'+(G.cau+G.gagne);$('fm').innerHTML=listeM();$('bvie').hidden=!!G.vie||S.cau<50||G.pts<60;montre('fin')}}
 const menu=G.etat==='menu',tombe=G.etat==='chute'||G.etat==='fin';
 for(const b of blocs){let z=G.dist-b.d;if(z>LC*1.25){b.d+=LC*blocs.length;poseBloc(b);z=G.dist-b.d}b.o.position.z=z;const pv=z>-62;for(const q of b.o.children)if(q.userData.p)q.visible=pv}
 regard=0;for(const b of blocs)if(b.li){const e=b.d-G.dist;if(G.etat==='jeu'&&!b.dit&&e<62&&e>10){b.dit=1;annonce(DIT[b.li])}if(b.li!=='arche'&&b.li!=='paix')regard=Math.max(regard,doux((84-e)/34)*doux((e-12)/16))}
 for(const o of objs){const z=G.dist-o.d;if(o.vole){o.vole+=dt*3;o.m.position.set(o.x+(o.vole-1)*4,(o.vole-1)*5,z);o.m.rotation.z=1-o.vole;if(o.r)o.r.visible=false}else{o.m.position.set(o.x+(o.va?Math.sin(tps*2+o.d)*.05:0),0,z);if(o.va)o.m.rotation.z=Math.sin(tps*3+o.d)*.03;o.m.visible=!(o.mort&&o.h<1)&&!(o.bas&&z>1)&&!(z>4.6&&o.h<2.8&&o.l<2)}if(o.r)o.r.position.set(o.x,0,z+o.l/2+2.5)}
 for(const o of objs)if(o.dir){const bouge=Math.abs(o.x)<4.95&&G.etat==='jeu';mode(o.m,bouge?'marche':'attend',bouge?o.pas/1.35:1,.2);o.m.userData.mx.update(dt)}
 for(const p of pieces){p.m.position.set(p.x,p.y+Math.sin(tps*4+p.d)*.06,G.dist-p.d);p.m.rotation.y=tps*3.2+p.d*.3;if(p.t!=='cauri')p.m.scale.setScalar(1.35)}
 if(joueur&&!film){joueur.rotation.order='YXZ';const ry=menu?.12:PI;joueur.rotation.y+=((ry+(menu?0:J.rot))-joueur.rotation.y)*Math.min(1,dt*9);joueur.position.set(J.x,J.y,0);let rx=0;
  if(menu)mode(joueur,'attend');else if(tombe){const k=Math.min(1,G.fini*3.4);mode(joueur,'course',.12);rx=1.45*k;joueur.position.z=k*.7;joueur.position.y=J.y+.12*k}
  else if(J.gl>0){mode(joueur,'accroupi',1,.07);rx=-.42;joueur.position.y=J.y+.02}
  else if(!J.sol){mode(joueur,'course',.3);rx=.12}else mode(joueur,'course',.95+G.v*.028);
  joueur.rotation.x+=(rx-joueur.rotation.x)*Math.min(1,dt*14);joueur.userData.mx.update(dt);if(G.boit>0){G.boit-=dt;const e=1.15-G.boit;boire(doux(e/.22)*(1-doux((e-.85)/.3)),.17)}else verreM.visible=false}
 if(!film){const plan=J.y>2.4?2.7:0;ombre.position.set(J.x,.035+plan,joueur?joueur.position.z:0);ombre.scale.setScalar(1/(1+(J.y-plan)*.35))}
 if(G.bonus.the&&G.etat==='jeu'&&R()<.5)eclat(J.x+R(-.3,.3),J.y+R(.3,1.5),.4,PQ.mj,1);
 if(!film){const vise=menu?9:G.peur>0||tombe?(tombe?1.25:2.5+Math.max(0,1-G.peur)*5):9;G.gz=(G.gz??9)+(vise-(G.gz??9))*Math.min(1,dt*3);garde.visible=G.gz<7;garde.position.set(garde.position.x+((J.x+(J.x>1?-.95:.95)*(tombe?.75:1))-garde.position.x)*Math.min(1,dt*6),garde.position.y+((tombe?0:J.y)-garde.position.y)*Math.min(1,dt*8),G.gz);garde.rotation.y=PI;if(garde.visible){mode(garde,tombe&&G.fini>.7?'attend':'course',1.25);garde.userData.mx.update(dt)}}
 for(const p of PQ)if(p.t>0){p.t-=dt;p.v[1]-=12*dt;p.m.position.x+=p.v[0]*dt;p.m.position.y+=p.v[1]*dt;p.m.position.z+=(p.v[2]+(G.etat==='jeu'?G.v*.4:0))*dt;if(p.t<=0)p.m.visible=false}
 const cp=menu?[-.1,1.55,3.9]:film&&G.cp?G.cp:[J.x*.8,3.75+J.y*.62,5.6],cl=menu?[1.05,1.05,0]:film&&G.cp?[5.62-.12*G.ti,.84,-4.4+G.dist]:[J.x*.72+(calme?0:regard*2.1),1.35+J.y*.5+(calme?0:regard*.6),-7],k=film&&G.ti<.1?1:menu?Math.min(1,dt*6):Math.min(1,dt*(tps<G.t0+1.2?4:10));for(let i=0;i<3;i++){camP[i]+=(cp[i]-camP[i])*k;camL[i]+=(cl[i]-camL[i])*k}
 G.choc=Math.max(0,(G.choc||0)-dt);const q=calme?0:G.choc*.4,cr=G.etat==='jeu'&&!calme&&J.sol?Math.sin(tps*17)*.018:0;cam.position.set(camP[0]+R(-q,q),camP[1]+R(-q,q)+cr,camP[2]);cam.lookAt(...camL);
 courbe.value.x=calme||menu?0:Math.sin(G.dist*.0041)*.0007;lumiere();ren.render(scene,cam)}

function taille(){const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=clamp(2*Math.atan(.38/cam.aspect)*180/PI,48,76);cam.updateProjectionMatrix()}
let jeton=0;async function habille(){const i=G.vu,j=++jeton,o=ACT[PERSOS[i].f]||(ACT[PERSOS[i].f]=await acteur(PERSOS[i].f));if(j!==jeton)return;if(joueur)scene.remove(joueur);joueur=o;joueur.rotation.set(0,.12,0);scene.add(joueur)}
const ACT={};

/* ---------- Écrans ---------- */
function montre(id){for(const i of['menu','hud','aide','pause','fin','credits','film','missions','voyage'])$(i).hidden=i!==id;if(id!=='hud')$('msg').style.opacity=0;if(id==='menu')$('nm').textContent=S.mi.filter(q=>q.a<q.n).length}
function majMenu(){const p=PERSOS[G.vu],a=S.own.includes(G.vu);$('pn').textContent=p.n;$('pd').textContent=p.d;$('tot').textContent=S.cau;$('rec').textContent=S.rec;$('bjouer').textContent=a?'Jouer':S.cau>=p.p?'Débloquer · '+p.p+' cauris':'Il faut '+p.p+' cauris'}
function menu(){vide();G.dep=S.dep||0;G.route=itineraire();$('ville').classList.remove('on');$('vdep').textContent=VILLES[S.ville||0][0];G.ciel=S.part||0;ronron(0);G.etat='menu';G.dist=0;G.peur=0;G.gz=9;G.bonus={};G.vu=S.per;Object.assign(J,{x:0,voie:1,y:0,gl:0,sol:true});blocs.forEach((b,i)=>{b.d=(i-1)*LC+11;poseBloc(b)});majMenu();montre('menu');return habille()}
/* bras guidé : amène la main vers un point (boire, verser le thé) */
const a1=V(0,0,0),a2=V(0,0,0),a3=V(0,0,0),a4=V(0,0,0),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion();
function bras(o,c,cible,w){const U=o.getObjectByName('Bip01_'+c+'_UpperArm'),F=o.getObjectByName('Bip01_'+c+'_Forearm'),H=o.getObjectByName('Bip01_'+c+'_Hand');if(!H)return null;o.updateMatrixWorld(true);H.getWorldPosition(a4);a4.lerp(cible,w);
 for(let i=0;i<7;i++)for(const b of[F,U]){b.getWorldPosition(a1);H.getWorldPosition(a2).sub(a1).normalize();a3.copy(a4).sub(a1).normalize();q1.setFromUnitVectors(a2,a3);b.getWorldQuaternion(q2);b.parent.getWorldQuaternion(q3).invert();b.quaternion.copy(q3.multiply(q1.multiply(q2)));b.updateMatrixWorld(true)}
 H.getWorldPosition(a2);F.getWorldPosition(a1);return a2.clone().addScaledVector(a3.copy(a2).sub(a1).normalize(),.09)}
let verreM,potM,filet;
const bouche=o=>{const h=o.getObjectByName('Bip01_Head');o.updateMatrixWorld(true);h.getWorldPosition(a1);const f=V(0,0,1).applyQuaternion(o.getWorldQuaternion(q1));return a1.clone().addScaledVector(f,.2).add(V(0,.03,0))};
/* le joueur boit, assis ou en courant */
function boire(w,dx=0){if(!joueur)return;verreM.visible=w>.02;if(!verreM.visible)return;const p=bras(joueur,'R',bouche(joueur).add(V(dx,dx*.4,0)),w);if(p){verreM.position.copy(p);verreM.rotation.set(0,0,0);const f=V(0,0,1).applyQuaternion(joueur.getWorldQuaternion(q1));verreM.rotation.x=-f.z*1.1*Math.max(0,w-.6)*2;verreM.rotation.z=f.x*1.1*Math.max(0,w-.6)*2}}
const GR={x:5.75,z:-4.2,o:null},PL={x:5.05,z:-4.6},HO={x:6.72,z:-4.35},AM={x:5.85,z:-5.25};let grinPret;const grinOk=new Promise(r=>grinPret=r);
const vers=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
function poseGrin(){if(GR.o){scene.remove(GR.o);if(GR.h){GR.h.userData.libre=true;scene.remove(GR.h)}}const m=new M();service(m,GR.x,GR.z,0);chaise(m,PL.x,PL.z,vers(PL,GR),'#c9472f');chaise(m,HO.x,HO.z,vers(HO,GR),'#ffc227');chaise(m,AM.x,AM.z,vers(AM,GR),'#1f6fc4');GR.o=inst(m.geo());
 const moi=PERSOS[G.vu].f,am=['foot','modibo','seydou'].find(n=>n!==moi&&FIG[n+'_assis']&&!(n==='seydou'));if(am)GR.o.add(passant(am+'_assis',AM.x,AM.z,vers(AM,GR)));scene.add(GR.o);
 const h=PIETONS.find(o=>o.userData.nom==='seydou'&&moi!=='seydou')||PIETONS.find(o=>o.userData.nom!==moi&&o.userData.nom!==am&&o.userData.nom!=='tanti');GR.h=h||null;if(h){h.userData.libre=false;h.visible=true;h.rotation.set(0,vers(HO,GR),0);scene.add(h)}}
function ouverture(){sonInit();vide();ronron(1);if(!joueur)return commence();G.etat='intro';G.ti=0;G.dist=0;G.dit=-1;G.bonus={};poseGrin();garde.visible=false;garde.position.set(1.6,0,-.9);montre('film');$('dial').textContent='';mode(joueur,'assis',1,.01)}
const doux=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
const DIAL=[[0,'Au grin, le thé est prêt…'],[1.55,'« Hé, toi ! Et ma place ? »'],[2.65,'BOLI !']];
function scenette(dt){const t=G.ti+=dt,k=DIAL.filter(d=>t>=d[0]).length-1;if(k!==G.dit){G.dit=k;$('dial').textContent=DIAL[k][1];$('dial').className=k===2?'cri':'';if(k===1){klax(.06);FX.glisse()}if(k===2){FX.saut();vib(30)}}
 const u=doux((t-2.75)/1.05);if(t>2.75)G.dist+=dt*VITESSE*Math.min(1,(t-2.75)/.6);
 /* le joueur : assis, il boit, il se lève, il file */
 joueur.rotation.order='YXZ';joueur.rotation.x=0;joueur.position.set(PL.x*(1-u),0,PL.z*(1-u));const r0=vers(PL,GR);let ry=r0;if(t>1.75)ry=r0-.45*doux((t-1.75)/.4);if(t>2.6){const e=doux((t-2.6)/.45);ry=ry+(-PI-ry)*e+(0)}joueur.rotation.y=ry;
 mode(joueur,t<2.42?'assis':t<2.72?'attend':'course',t<2.72?1:1.3,.2);joueur.userData.mx.update(dt);boire(t<2.3?doux((t-.25)/.45)*(1-doux((t-1.6)/.4)*.55):0);
 J.x=joueur.position.x;ombre.position.set(joueur.position.x,.035,joueur.position.z);
 /* l'ami qui sert le thé de haut */
 if(GR.h){const h=GR.h;h.position.set(HO.x,0,HO.z+G.dist);mode(h,'assis',1,.01);h.userData.mx.update(dt);const f=V(Math.sin(h.rotation.y),0,Math.cos(h.rotation.y)),b=h.position,ht=.17*Math.sin(Math.min(t,1.7)*3.1),y=1.2+ht;const pr=bras(h,'R',V(b.x+f.x*.42+.02,y,b.z+f.z*.42+.13),1),pl=bras(h,'L',V(b.x+f.x*.4,.74,b.z+f.z*.4+.16),1);const sert=t<1.7;
  if(pr&&pl){potM.visible=true;potM.position.set(pr.x,pr.y-.14,pr.z);potM.rotation.set(0,PI,sert?.65:0);GR.v.visible=true;GR.v.position.set(pl.x-.03,pl.y-.02,pl.z);filet.visible=sert;if(sert){const hx=pr.x-.17,hy=pr.y-.09;filet.position.set((hx+pl.x-.03)/2,(hy+pl.y+.04)/2,(pr.z+pl.z)/2);filet.scale.y=Math.max(.05,hy-pl.y-.04)}}}
 GR.o.position.z=G.dist;
 /* l'apprenti arrive */
 if(t>1.35){garde.visible=true;const e=doux((t-1.35)/.85),w=doux((t-2.95)/1);const x=1.6+2.4*e,z=-.9-2.3*e;garde.position.set(x+(.95-x)*w,0,z+(2.6-z)*w);garde.rotation.y=t<2.95?(e<.98?2.1:2.55):2.55+(PI-2.55)*w;mode(garde,e<.98||t>2.95?'course':'attend',1.1,.16);garde.userData.mx.update(dt)}
 G.cp=t<2.8?[3.62+.05*t,1.42,-.85-.05*t+G.dist]:null;
 if(t>3.8)finScene()}
function finScene(){for(const o of[verreM,potM,filet,GR.v])o.visible=false;$('film').hidden=true;G.gz=clamp(garde.visible?garde.position.z:4,2.5,5);const d=G.dist;G.t0=tps;commence(1);G.dist=d;J.x=clamp(joueur.position.x,-2.3,2.3);if(G.ti<3.7){camP=[0,3.75,5.6];camL=[0,1.35,-7]}}
async function lance(){G.t0=tps;if(!S.vu){montre('aide');return}$('bjouer').textContent='…';await Promise.race([grinOk,new Promise(r=>setTimeout(r,3000))]);if(G.etat==='menu')ouverture()}
const icSon=()=>{$('bson').innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9h4l6-5v16l-6-5H3z"/>'+(S.son?'<path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2"/>':'<path d="M16 9l6 6m0-6l-6 6" stroke="currentColor" stroke-width="2.5"/>')+'</svg>'};
/* un verre de thé et on repart, une seule fois par partie */
function repart(){if(G.vie||S.cau<50)return;S.cau-=50;save();G.vie=1;for(let i=objs.length-1;i>=0;i--){const o=objs[i];if(o.d-G.dist<38){rend(o.t,o.m);if(o.r)rend('rampe',o.r);objs.splice(i,1)}}Object.assign(J,{x:VOIES[J.voie],y:0,vy:0,gl:0,sol:true});G.etat='jeu';G.v=Math.max(VITESSE,G.v*.8);G.peur=0;G.inv=1.5;G.gz=9;G.depuis=G.dist;G.bk='';G.verre++;BN.the=['Thé',5];G.bonus={the:5};G.boit=1.15;FX.bonus();ronron(1);montre('hud');dit('On repart !')}
const icR=()=>{$('bmus').textContent='Musique : '+(S.mus?'oui':'non');$('bbru').textContent='Bruitages : '+(S.bru?'oui':'non')};
function pauseJeu(){if(G.etat==='jeu'){G.etat='pause';ronron(0);$('pm').innerHTML=listeM();icR();montre('pause')}}
const fl=r=>`<svg viewBox="0 0 40 40" fill="none" stroke="#ffc227" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${r}deg)"><path d="M20 34V7M9 18L20 7l11 11"/></svg>`;
$('gestes').innerHTML=[[-90,'Aller à gauche'],[90,'Aller à droite'],[0,'Sauter'],[180,'Passer dessous']].map(([r,t])=>`<div>${fl(r)}${t}</div>`).join('');
function change(n){G.vu=(G.vu+n+PERSOS.length)%PERSOS.length;if(S.own.includes(G.vu)){S.per=G.vu;save()}majMenu();habille()}
function boutons(){$('bg').onclick=()=>change(-1);$('bd').onclick=()=>change(1);
 $('bjouer').onclick=()=>{if(G.etat!=='menu')return;const p=PERSOS[G.vu];sonInit();if(!S.own.includes(G.vu)){if(S.cau>=p.p){S.cau-=p.p;S.own.push(G.vu);S.per=G.vu;save();FX.bonus();majMenu()}return}lance()};
 $('bok').onclick=()=>{S.vu=1;save();lance()};$('film').onpointerdown=e=>{e.preventDefault();if(G.etat==='intro'&&G.ti>.25)finScene()};$('bpause').onclick=pauseJeu;$('brep').onclick=()=>{G.etat='jeu';ronron(1);montre('hud')};$('bquit').onclick=()=>{S.cau+=G.cau-G.verse;G.verse=G.cau;if(G.pts>S.rec)S.rec=G.pts;finMissions();menu()};
 $('brej').onclick=()=>{G.t0=tps;commence()};$('bmenu').onclick=()=>{finMissions();menu()};$('bvie').onclick=repart;$('bmiss').onclick=()=>{$('ml').innerHTML=listeM();montre('missions')};$('bfm').onclick=()=>montre('menu');$('bvoy').onclick=()=>{listeV();montre('voyage')};$('bfv').onclick=()=>montre('menu');$('bmus').onclick=()=>{S.mus=S.mus?0:1;save();mu&&mu.gain.setTargetAtTime(S.mus?.72:0,AC.currentTime,.15);icR()};$('bbru').onclick=()=>{S.bru=S.bru?0:1;save();fx&&fx.gain.setTargetAtTime(S.bru?.42:0,AC.currentTime,.05);icR()};$('bcred').onclick=()=>montre('credits');$('bfcred').onclick=()=>montre('menu');
 $('bson').onclick=()=>{S.son=S.son?0:1;save();sonInit();if(gain)gain.gain.value=S.son?.5:0;icSon()};icSon();
 let p0=null;const c=$('c');c.addEventListener('pointerdown',e=>{p0=[e.clientX,e.clientY];try{c.setPointerCapture(e.pointerId)}catch(_){}} );
 c.addEventListener('pointermove',e=>{if(!p0)return;const x=e.clientX-p0[0],y=e.clientY-p0[1];if(Math.max(Math.abs(x),Math.abs(y))<26)return;action(Math.abs(x)>Math.abs(y)?(x<0?'g':'d'):(y<0?'h':'b'));p0=null});
 c.addEventListener('pointerup',()=>p0=null);c.addEventListener('pointercancel',()=>p0=null);
 document.addEventListener('touchmove',e=>{if(!e.target.closest('#credits'))e.preventDefault()},{passive:false});
 addEventListener('keydown',e=>{const a={ArrowLeft:'g',ArrowRight:'d',ArrowUp:'h',ArrowDown:'b',' ':'h'}[e.key];if(a&&G.etat==='jeu'){e.preventDefault();action(a)}if(e.key==='Escape'||e.key==='p')G.etat==='pause'?$('brep').click():pauseJeu()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseJeu();AC&&AC.suspend()}else AC&&AC.resume()});addEventListener('resize',taille)}

/* installation sur l'écran d'accueil (version site seulement) */
let invite=null;const instal=document.querySelector('link[rel=manifest]');
if(instal){const pose=matchMedia('(display-mode:standalone)').matches||navigator.standalone,ios=/iphone|ipad|ipod/i.test(navigator.userAgent);if('serviceWorker'in navigator){const avant=!!navigator.serviceWorker.controller;let fait=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!avant||fait)return;fait=1;const f=()=>['menu','charge'].includes(G.etat)?location.reload():setTimeout(f,1500);f()});navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(q=>{q.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden)q.update().catch(()=>{})})}).catch(()=>{})}
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;$('binst').hidden=false});addEventListener('appinstalled',()=>$('binst').hidden=true);if(ios&&!pose)$('binst').hidden=false;
 $('binst').onclick=async()=>{if(invite){invite.prompt();await invite.userChoice;invite=null;$('binst').hidden=true}else $('binst').textContent='Appuie sur Partager, puis « Sur l’écran d’accueil »'}}
async function demarre(){let fait=0;const TOT=13,pas=p=>p.then(v=>{$('bjouer').textContent='Chargement '+Math.round(++fait/TOT*100)+' %';return v});
 const pol=Promise.race([Promise.all(['40px "Bowlby One"','800 27px "Nunito Sans"','600 80px "EB Garamond"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,3000))]).catch(()=>{});
 CUBE=new T.BoxGeometry(1,1,1);BOULE=new T.SphereGeometry(1,14,10);
 G.vu=S.per;const[rues,trafic,goudron,terre,nuages,salons,lieux,mali,sable]=await Promise.all([...['rues','trafic','goudron','terre','ciel','salons','lieux','mali','sable'].map(n=>pas(image('a/'+n+'.webp'))),pas(pol),pas(avatar(PERSOS[S.per].f)),pas(avatar('apprenti')),pas(avatar('tanti'))]);
 ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
 scene=new T.Scene();scene.fog=new T.Fog('#e9d9bd',34,120);cam=new T.PerspectiveCamera(70,1,.1,400);hemi=new T.HemisphereLight('#fff','#c98a58',2);sol=new T.DirectionalLight('#fff',2.4);sol.position.set(-9,16,12);scene.add(hemi,sol);
 for(const t of[goudron,terre,sable]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}for(const t of[rues,trafic])t.generateMipmaps=true;
 const ba=(map,x={})=>plie(new T.MeshBasicMaterial({map,vertexColors:true,alphaToCoverage:!!x.alphaTest,...x}));
 MAT=[plie(new T.MeshLambertMaterial({vertexColors:true})),ba(null),ba(peindre(),{side:T.DoubleSide}),ba(rues,{alphaTest:.45,side:T.DoubleSide}),ba(trafic,{alphaTest:.45,side:T.DoubleSide}),ba(goudron),ba(terre),plie(new T.MeshBasicMaterial({map:halo(),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide})),null];MAT[8]=ba(MAT[2].map);MAT[9]=ba(salons,{alphaTest:.4,side:T.DoubleSide});MAT[10]=loin(new T.MeshBasicMaterial({map:lieux,vertexColors:true,alphaTest:.45,side:T.DoubleSide}));MAT[11]=ba(plaque());MAT[12]=loin(new T.MeshBasicMaterial({map:mali,vertexColors:true,alphaTest:.45,side:T.DoubleSide}));MAT[13]=ba(bogolan(),{side:T.DoubleSide});MAT[14]=ba(sable);
 ciel=new T.Mesh(new T.PlaneGeometry(620,260),new T.ShaderMaterial({depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},m:{value:nuages},n:{value:.4},k:{value:.5},s:{value:new T.Color('#ffe6b0')}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 a,b;uniform sampler2D m;uniform float n,k;uniform vec3 s;void main(){float h=clamp((u.y-.47)/.32,0.,1.);vec3 c=mix(b,a,pow(h,.8));float l=texture2D(m,vec2((u.x-.5)*1.7+.5,clamp((u.y-.44)*1.9,0.,1.))).r;c*=1.+(l-.72)*n*1.6*smoothstep(0.,.25,h);vec2 q=(u-vec2(.462,.565))*vec2(2.385,1.);float e=length(q);c+=s*(exp(-e*e*420.)*.42+exp(-e*7.)*.34)*k;c+=s*smoothstep(.0205,.0175,e)*.5*k;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));ciel.position.set(0,8,-170);ciel.renderOrder=-3;scene.add(ciel);
 const f=(n,g)=>{const m=new M();g(m);GEO[n]=m.geo()};for(const n in TYPES)f(n,TYPES[n].f);
 f('rampe',rampe);f('cauri',cauri);for(const n in BON)f(n,BON[n]);
 {const m=new M();m.cy('#c9ced0',0,1.72,0,.34,.2,.16,16).s('#e2912a',-.1,1.9,.05,.12).s('#e8b13a',.1,1.91,-.04,.12).s('#d87a22',0,1.93,.12,.12).s('#c9861f',.02,1.96,-.02,.12);BASSINE=m.geo()}
 MARQUE=decor(0,0,1);for(const n in SAL){SALONS[n]=decor(0,0,0,n);SALONS[n+'3']=decor(4,0,0,n)}for(let z=0;z<8;z++)for(let i=0;i<3;i++)DEC[z].push(decor(z,i));PLACES.libre=decor(3,1,0,0,'libre');for(const n in DIT)if(LIEU.findIndex(l=>Object.values(l).includes(n))<8)PLACES[n]=decor(LIEU.findIndex(l=>Object.values(l).includes(n)),0,0,0,n);preparerVol();reperes();
 FIG.tanti=await figer('tanti','attend');await pieton('tanti');await pieton('tanti');
 {const o=f=>{const m=new M();f(m);const g=inst(m.geo());g.visible=false;scene.add(g);return g};verreM=o(m=>verreT(m,0,-.04,0,1.5));GR.v=o(m=>verreT(m,0,-.04,0,1.4));potM=o(m=>theiere(m,0,0,0));filet=o(m=>m.cy('#a8581c',0,-.5,0,.006,.006,1,6))}
 garde=await acteur('apprenti');garde.visible=false;scene.add(garde);
 ombre=new T.Mesh(new T.CircleGeometry(.42,20).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#1d1210',transparent:true,opacity:.42,depthWrite:false}));scene.add(ombre);
 PQ.mj=new T.MeshBasicMaterial({color:'#ffd95a'});PQ.mt=new T.MeshBasicMaterial({color:'#c99a72'});for(let i=0;i<50;i++){const m=new T.Mesh(CUBE,PQ.mj);m.visible=false;scene.add(m);PQ.push({m,t:0,v:[0,0,0]})}
 for(let i=0;i<6;i++)blocs.push({d:0});taille();boutons();await menu();requestAnimationFrame(boucle);
 // le reste arrive ensuite, sans bloquer
 for(const n of['seydou','foot','modibo','awa']){try{await avatar(n);FIG[n]=await figer(n,'attend');if(n!=='awa')FIG[n+'_assis']=await figer(n,'assis')}catch(e){}if(n==='seydou'||n==='awa'||n==='modibo')await pieton(n);if(n===(PERSOS[S.per].f==='modibo'?'foot':'modibo'))grinPret();if(n==='seydou'||n==='awa')if(G.etat==='menu')blocs.forEach(poseBloc)}}
demarre().catch(e=>{console.error(e);$('bjouer').textContent='Le jeu ne démarre pas : recharge la page'});
