(function(){
const N=93, DOS='feuilleter/tableur-avance/', R=16/9;
/* [numéro, titre, première page] */
const CHAP=[['01','Prise en main du classeur',4],['02','Formules et fonctions de calcul',12],['03','Fonctions logiques',18],['04','Calculs conditionnels',32],['05','Recherche et référence',40],['06','Texte et nettoyage des données',57],['07','Dates et heures',65],['08','Formules matricielles dynamiques',74],['09','Mise en forme et contrôle des données',81],['10','Synthèse et tests d’audit',86]];
const $=id=>document.getElementById(id);
const nn=i=>String(i).padStart(2,'0');
const lire=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const ecrire=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
let page=1, pf=null, pages=[], mode=null, double_=false, dim='';
const h=(location.hash.match(/p=(\d+)/)||[])[1];
page=Math.min(N,Math.max(1,+(h||lire('tableur-page')||1)));

function charger(i){for(let k=i-4;k<=i+5;k++){const p=pages[k-1];if(p){const im=p.querySelector('img');if(!im.src)im.src=DOS+'p'+nn(k)+'.webp';}}}
function zoneCliquable(el,x,y,w,ht,cible,nom){const b=document.createElement('button');b.type='button';b.className='hot';b.title=nom;b.setAttribute('aria-label',nom);
  b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${ht}%`;b.addEventListener('click',e=>{e.stopPropagation();aller(cible)});el.appendChild(b);}
function creerPage(i){const d=document.createElement('div');d.className='page-l';
  const im=document.createElement('img');im.alt='Page '+i+' – '+TEXTE[i-1].slice(0,160);im.draggable=false;d.appendChild(im);
  if(i===3)CHAP.forEach((c,k)=>zoneCliquable(d,k<5?4.4:51,[20.2,35.4,50.4,65.2,80.2][k%5],44.8,12.8,c[2],'Chapitre '+c[0]+' : '+c[1]));
  if(CHAP.some(c=>c[2]===i))zoneCliquable(d,85,88.5,13,6.5,3,'Retour au plan');
  return d;}
function construire(){
  const z=$('zone'), petit=innerWidth<=900;
  const L=z.clientWidth-(petit?8:110), H=z.clientHeight-10;
  const auto=!petit&&Math.min(L/2,H*R)>=430;
  double_=mode===null?auto:(mode===2);
  const w=Math.floor(Math.min(double_?L/2:L,H*R)), ht=Math.floor(w/R);
  const cle=w+'x'+ht+double_; if(cle===dim)return; dim=cle;
  const porte=$('porte');if(pf){try{pf.destroy()}catch(_){}}porte.innerHTML='';
  const el=document.createElement('div');el.className='livre';el.style.width=(double_?w*2:w)+'px';porte.appendChild(el);
  porte.style.width=el.style.width;
  pages=[];for(let i=1;i<=N;i++){const p=creerPage(i);if(i>1&&double_)p.classList.add(i%2?'droite':'gauche');pages.push(p);el.appendChild(p);}
  charger(page);
  pf=new St.PageFlip(el,{width:w,height:ht,size:'fixed',showCover:true,usePortrait:!double_,maxShadowOpacity:.45,flippingTime:matchMedia('(prefers-reduced-motion:reduce)').matches?100:750,mobileScrollSupport:false,startPage:page-1,swipeDistance:25});
  pf.loadFromHTML(pages);
  pf.on('flip',e=>{const i=e.data+1;
    /* en double page, on garde la page demandée si elle est visible */
    if(!(double_&&i>1&&(page===i||page===i+1)))page=i;maj();});
  $('b-mode').textContent=double_?'1 page':'2 pages';$('b-mode').hidden=petit;
  maj();
}
function aller(i){i=Math.min(N,Math.max(1,Math.round(i)||1));page=i;charger(i);pf.turnToPage(i-1);page=i;maj();if(innerWidth<=900)$('volet').classList.add('ferme');}
function maj(){
  charger(page);
  const base=double_&&page>1?page-(page%2):page; /* page de gauche */
  const fin=double_&&page>1?Math.min(N,base+1):page;
  $('np').value=page;$('curseur').value=page;
  const c=[...CHAP].reverse().find(c=>c[2]<=fin);
  $('chap').textContent=c?`Chapitre ${+c[0]} · ${c[1]}`:(page===1?'Couverture':'Introduction');
  document.querySelectorAll('.ch').forEach(b=>b.classList.toggle('on',!!c&&b.dataset.n===c[0]));
  document.querySelectorAll('.vignettes button').forEach((b,k)=>b.classList.toggle('on',k+1>=base&&k+1<=fin));
  $('prec').disabled=base<=1;$('suiv').disabled=fin>=N;
  $('porte').style.transform=double_&&page===1?'translateX(-25%)':'none';
  history.replaceState(null,'','#p='+page);ecrire('tableur-page',page);
}
const suivant=()=>pf.flipNext(), precedent=()=>pf.flipPrev();
$('suiv').onclick=suivant;$('prec').onclick=precedent;
$('curseur').oninput=e=>aller(+e.target.value);
$('np').onchange=e=>aller(+e.target.value);
$('b-plan').onclick=()=>aller(3);
$('b-mode').onclick=()=>{mode=double_?1:2;construire()};
$('b-volet').onclick=()=>{$('volet').classList.toggle('ferme');setTimeout(construire,30)};
$('fermer').onclick=$('b-volet').onclick;
if(!document.documentElement.requestFullscreen)$('b-plein').hidden=true;
$('b-plein').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('table').requestFullscreen();

/* sommaire, vignettes, recherche */
$('v-som').innerHTML=[['★','Couverture',1],['◎','Objectifs du module',2],['≡','Plan du cours',3],...CHAP].map(c=>`<button type="button" class="ch" data-n="${c[0]}" data-p="${c[2]}"><i>${c[0]}</i><span>${c[1]}</span><em>p. ${c[2]}</em></button>`).join('');
$('v-vig').innerHTML=Array.from({length:N},(_,k)=>`<button type="button" data-p="${k+1}" aria-label="Page ${k+1}"><img loading="lazy" src="${DOS}v${nn(k+1)}.webp" alt=""><span>${k+1}</span></button>`).join('');
$('volet').addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p)return aller(+p.dataset.p);
  const o=e.target.closest('[data-v]');if(o){document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-selected',b===o));['som','vig','rech'].forEach(v=>$('v-'+v).hidden=v!==o.dataset.v);}});
const plat=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const ech=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const INDEX=TEXTE.map(t=>{const s=t.normalize('NFC');return[s,plat(s)]});
$('q').oninput=()=>{const q=plat($('q').value.trim());if(q.length<2){$('res').innerHTML='';$('nres').textContent='';return}
  const out=[];INDEX.forEach(([s,p],k)=>{const j=p.indexOf(q);if(j<0)return;const a=Math.max(0,j-40);
    out.push(`<button type="button" class="r" data-p="${k+1}"><b>Page ${k+1}</b>…${ech(s.slice(a,j))}<mark>${ech(s.slice(j,j+q.length))}</mark>${ech(s.slice(j+q.length,j+q.length+60))}…</button>`)});
  $('nres').textContent=out.length?out.length+' page(s) trouvée(s)':'Aucun résultat.';$('res').innerHTML=out.join('');};

/* loupe */
let zm=1;const lz=$('lzone');
function loupe(){$('l-img').src=DOS+'p'+nn(page)+'.webp';$('l-num').textContent=page+' / '+N;
  const base=Math.min(lz.clientWidth-20,(lz.clientHeight-20)*R);$('l-img').style.width=Math.round(base*zm)+'px';}
$('b-zoom').onclick=()=>{zm=innerWidth<=900?2:1.5;$('loupe').hidden=false;if(document.fullscreenElement)document.exitFullscreen();loupe()};
$('l-x').onclick=()=>{$('loupe').hidden=true};
$('l-plus').onclick=()=>{zm=Math.min(4,zm+.25);loupe()};$('l-moins').onclick=()=>{zm=Math.max(1,zm-.25);loupe()};
$('l-prec').onclick=()=>{aller(page-1);loupe()};$('l-suiv').onclick=()=>{aller(page+1);loupe()};
let g=null;lz.onpointerdown=e=>{if(e.pointerType==='mouse')g=[e.clientX,e.clientY,lz.scrollLeft,lz.scrollTop]};
addEventListener('pointerup',()=>g=null);lz.onpointermove=e=>{if(g){lz.scrollLeft=g[2]-e.clientX+g[0];lz.scrollTop=g[3]-e.clientY+g[1]}};
lz.ondragstart=e=>e.preventDefault();

addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const o=!$('loupe').hidden;
  if(e.key==='Escape'&&o)$('l-x').click();
  else if(e.key==='ArrowRight'||e.key==='PageDown'){o?$('l-suiv').click():suivant()}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){o?$('l-prec').click():precedent()}
  else if(e.key==='Home')aller(1);else if(e.key==='End')aller(N)});
addEventListener('hashchange',()=>{const m=location.hash.match(/p=(\d+)/);if(m&&+m[1]!==page)aller(+m[1])});
let tr;addEventListener('resize',()=>{clearTimeout(tr);tr=setTimeout(construire,200)});
document.addEventListener('fullscreenchange',()=>setTimeout(construire,150));
if(innerWidth<=1100)$('volet').classList.add('ferme');
construire();
})();
