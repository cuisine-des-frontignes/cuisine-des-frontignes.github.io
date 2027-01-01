(async function(){
'use strict';
const offline=location.protocol==='file:',app=document.getElementById('app'),$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').replaceAll('’',"'");
const seasons={printemps:'Printemps',ete:'Été',automne:'Automne',hiver:'Hiver'},keys=Object.keys(seasons);
const title='Cuisine des Frontignes',repo='cuisine-des-frontignes/cuisine-des-frontignes.github.io';
const icons={search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',right:'M9 5l7 7-7 7',more:'M4 12h.2M12 12h.2M20 12h.2',save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',close:'M5 5l14 14M5 19 19 5',leaf:'M20 3C17 8 4 3 4 14c0 8 19 10 16-11ZM2 22l12-11',pan:'M3 16h18M4 16a8 8 0 0 1 16 0M12 8V5M10 5h4M2 19h20',pen:'M4 16 16 4l4 4L8 20H4zM13 7l4 4'};
const ico=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.6:1.75)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const details=[0,1,2,3].map(i=>'details'+i+'.css');
const pic=i=>{
 if(i>=15&&!offline){
  const sheet=details[Math.floor((i-15)/16)];
  if(!document.getElementById(sheet)){
   const link=document.createElement('link');link.rel='stylesheet';link.id=sheet;link.href='/livre/'+sheet;document.head.append(link)
  }
 }
 return '<span aria-hidden="true" class="art pic'+i+'"></span>';
};
async function getText(url){const res=await fetch(url,{cache:'no-cache'});if(!res.ok)throw Error('Chargement impossible.');return res.text()}
let data;
try{
 const doc=$('#catalogue')?document:new DOMParser().parseFromString(await getText('/'),'text/html');
 data=JSON.parse(doc.querySelector('#catalogue').textContent)
}catch{app.insertAdjacentHTML('beforeend','<p class="wrap">Catalogue indisponible. Rechargez la page pour réessayer.</p>');return}
const recipes=data.flatMap((cat,i)=>cat.items.map(x=>({...x,cat:i}))),byURL=new Map(recipes.map(x=>[x.url,x]));
const total=recipes.filter(x=>x.cat!==14).length;
const articleText=html=>new DOMParser().parseFromString(html,'text/html').body.textContent;
for(const r of recipes){r.plain=articleText(r.html);r.search=norm(r.title+' '+r.plain)}
const name=i=>i===14?'À tester':data[i].name;
const alpha=(a,b)=>a.title.localeCompare(b.title,'fr',{sensitivity:'base'});
const motifs=[
 'citron(?!s? vert)','pomme(?!s? de terre)|pommes? vertes?','poire','figue',
 'ail(?! des ours)','echalote','oignon','poireau',
 'badiane|anis etoile','thym','sauge','carotte',
 'noix(?! de)|cerneaux? de noix','noisette','champignon|cepe','courge|potiron|potimarron|butternut|jack be little',
 'romarin','morille','asperge','radis','orange','citrons? vert|lime','fenouil','panais',
 'tomate','courgette','petits? pois','epinard','celeri','cebette','persil|persillade','ail des ours',
 'pistache','pecan','coing','nectarine','banane','ananas','coco','chocolat',
 'cannelle','vanille|vanillee','miel','oeuf','beurre','parmesan','feta','yaourt|delta|labneh',
 'lentille','riz|arancini|risotto','ble|epeautre','farine','feuilletee','pain|focaccia','cidre','huile d.olive',
 'vinaigre','soja','cafe','poisson blanc|lingue|cabillaud|colin','saucisse|rougail','laurier','poivre','pancake'
].map(term=>new RegExp('\\b(?:'+term+')s?\\b'));
const otherMotifs=[
 [6,/\b(patates?|pommes? de terre|pommes anna|frites)\b/],
 [4,/\btruites?\b/],[5,/\baubergines?\b/],[3,/\bpoulet roti\b/],
 [0,/\b(houm+m?ous|guacamole)\b/],[12,/\bpanna cotta\b/]
];
function illustration(r){
 if(r.cat===14)return 14;
 // Certains titres demandent une lecture culinaire plutôt que littérale.
 const suggestions={
 'pommes-anna':6,'risotto-de-poireaux':22,'soupe-butternut-epices-douces':55,
 'gateau-bananes-chocolat':51,'panna-cotta':56,'soupe-butternut-miel-thym':57,
 'blanquette-de-veau':2,'boeuf-en-daube':76,'garbure-au-confit-de-canard':2,
 'cotes-de-porc-au-four':13,'marinade-ete-pour-viande':15,'blancs-de-poulet-entiers-au-four':70,
 'chutney-aux-oignons-rouges':71,'vinaigrette-yaourt-citronne':15,'pate-brisee':59,
 'pate-a-focaccia':65,'dessert-tres-simple-au-delta':57,'carottes-a-la-badiane':23,
 'compote-de-pommes':16,'ratatouille':5,'dhal-lentilles-corail':63,'caviar-aubergines':5,
 'poulet-rendang':2,'soupe-potimarron-carotte-orange':26,'poisson-radis-cebettes':34,
 'sauce-champignons-lardons-creme':29,'omelette-cebettes':44,'bouillon-de-legumes':76
 };
 const preferred=suggestions[r.url.split('/')[2]];
 if(typeof preferred==='number')return preferred;
 const title=norm(r.title),body=norm(r.plain);
 const named=otherMotifs.find(([,test])=>test.test(title));
 const accent=[8,17,31,33,34,35,16,29,30,39,36,37,5,21,32,12,22,18,19,10,26,27,40,41,46,54,57,38,48,20,11,45,25,24,0,9,55,62];
 const indices=[...new Set([...accent,...motifs.keys()])];
 const pick=(source,skip=[])=>indices.find(i=>!skip.includes(i)&&motifs[i].test(source));
 const specific=pick(title,[43,44,55,62]);
 if(specific!==undefined)return specific+15;
 if(named)return named[0];
 const direct=pick(title);
 if(direct!==undefined)return direct+15;
 const strong=norm((r.md.match(/\*\*[^*]+\*\*/g)||[]).join(' '));
 for(const source of [strong,body]){
  const hits=indices.filter(i=>motifs[i].test(source)&&![44,55,62].includes(i));
  if(hits.length){
   const seed=[...r.path].reduce((a,c)=>a+c.charCodeAt(0),0);
   return 15+hits[seed%Math.min(hits.length,4)]
  }
 }
 return otherMotifs.find(([,test])=>test.test(body))?.[0]??(r.cat===3?13:r.cat)
}
const storage={get(k){try{return localStorage.getItem('frontignes.cuisine.'+k)}catch{return null}},set(k,v){try{localStorage.setItem('frontignes.cuisine.'+k,v);return true}catch{return false}},remove(k){try{localStorage.removeItem('frontignes.cuisine.'+k)}catch{}}};
let token='',current=null,category=-1,wake=null,cooking=false,font=Math.min(36,Math.max(16,Number(storage.get('font'))||23)),busy=false;
const href=path=>offline?'#'+path:path;
const route=()=>offline?(location.hash.slice(1)||'/'):location.pathname+location.search;
function move(path,replace=false){
 if(replace)history.replaceState(null,'',href(path));else history.pushState(null,'',href(path));
 draw();scrollTo(0,0)
}
function header(){
 return '<header><div class="wrap row"><a class="brand" href="'+href('/')+'"><span class="art logo"></span><div><h1>'+title+'</h1><p class="tagline">Bibliothèque culinaire privée</p></div></a><div class="siblings" role="navigation" aria-label="Autres sites"><a href="https://cuisine-des-frontignes.github.io/balades/">Balades</a><span aria-hidden="true">·</span><a href="https://cuisine-des-frontignes.github.io/baignades/">Baignades</a></div><div class="controls">'+(offline?'<small>Hors ligne</small>':'<button id="manage" class="icon" title="Gestion des recettes" aria-label="Gestion des recettes">'+ico('more')+'</button>')+'</div></div></header>'
}
const crumbs=(tail='')=>'<nav class="crumb"><a href="'+href('/')+'">Accueil</a>'+ico('right')+tail+'</nav>';
const when=r=>r.seasons.length===4?'Toute l’année':r.seasons.map(s=>seasons[s]).join(' · ');
function rows(items,showCat=false){
 return items.length?items.slice().sort(alpha).map(r=>'<a class="recipeLink" href="'+href(r.url)+'"><span>'+esc(r.title)+'</span><span>'+esc(showCat?name(r.cat):when(r))+'</span>'+ico('right')+'</a>').join(''):'<p class="empty">Aucune fiche ne correspond à cette sélection.</p>'
}
// Ordre visuel uniquement, les indices des illustrations restent stables.
const homeOrder=[14,0,1, 2,3,4, 5,8,7, 6,9,10, 11,12,13];
function home(params){
 const full=params.get('dans')==='texte',q=params.get('q')||'';
 return '<div class="search"><div class="field">'+ico('search')+'<input id="query" type="search" aria-label="Rechercher une recette" value="'+esc(q)+'"><div class="choice"><button data-mode="titre" aria-pressed="'+!full+'">Titres</button><button data-mode="texte" aria-pressed="'+full+'">Texte intégral</button></div></div></div><div id="results"></div><section id="browse"><div class="row intro"><h2>Les rubriques</h2><p class="count">'+total+' fiches recettes patiemment rédigées</p></div><div class="sections">'+homeOrder.map(i=>'<a class="tile" href="'+href(data[i].url)+'">'+pic(i)+esc(name(i))+ico('right')+'</a>').join('')+'</div><div class="links"><a class="pill" href="'+href('/saisons/')+'">'+ico('leaf')+' Recettes par saison</a>'+keys.map(k=>'<a class="chip" href="'+href('/saisons/'+k+'/')+'">'+seasons[k]+'</a>').join('')+'</div></section>'
}
function search(){
 const input=$('#query'),full=$('[data-mode="texte"]').getAttribute('aria-pressed')==='true';
 all('[data-mode]').forEach(b=>b.classList.toggle('on',b.getAttribute('aria-pressed')==='true'));
 input.placeholder=full?'Un ou plusieurs ingrédients…':'Rechercher une recette…';
 input.placeholder=innerWidth<540?(full?'Ingrédients…':'Rechercher…'):input.placeholder;
 const q=input.value.trim(),parts=norm(q).split(/\s+/);
 const matches=q?recipes.filter(r=>parts.every(word=>(full?r.search:norm(r.title)).includes(word))):[];
 $('#browse').hidden=!!q;$('#results').innerHTML=q?'<h2>'+matches.length+' résultat'+(matches.length===1?'':'s')+'</h2>'+rows(matches,true):'';
 const params=new URLSearchParams();if(q)params.set('q',input.value);if(full)params.set('dans','texte');
 history.replaceState(null,'',href('/'+(params.size?'?'+params:'')))
}
function listing(path,params){
 const global=category<0;let selected=keys.filter(k=>path==='/saisons/'+k+'/'||params.getAll('s').includes(k));
 let mode=params.get('mode')||'tout';
 const items=global?recipes.filter(x=>x.cat!==14):recipes.filter(r=>r.cat===category).map(r=>{
  if(category!==14||r.seasons.length)return r;
  return {...r,seasons:keys.filter(k=>r.path.endsWith('-'+k+'.md'))}
 });
 const filters='<div class="row seasonbar"><div class="links"><button class="chip" data-s="">Toutes</button>'+keys.map(k=>'<button class="chip" data-s="'+k+'">'+seasons[k]+'</button>').join('')+'</div><select id="scope" aria-label="Étendue de la saison"><option value="tout">Toutes les recettes</option><option value="proches">Saisons proches</option><option value="seule">Saison seule</option></select><small id="explain"></small></div>';
 const label=global?'Recettes par saison':name(category);
 $('main').innerHTML='<div class="list">'+crumbs(esc(label))+'<div class="row"><h2>'+esc(label)+'</h2>'+(global?'':pic(category))+'</div>'+filters+'<div id="listing"></div></div>';
 function update(change){
  const found=items.filter(r=>!selected.length||(selected.some(k=>r.seasons.includes(k))&&(mode==='seule'?r.seasons.length===1:mode==='proches'?r.seasons.length<4:true)));
  $('#listing').innerHTML=rows(found,global);
  
  all('[data-s]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.s?selected.includes(b.dataset.s):!selected.length)));
  $('#scope').value=mode;$('#scope').disabled=!selected.length;
  $('#explain').textContent=found.length+' fiche'+(found.length===1?'':'s')+(selected.length?' · '+selected.map(k=>seasons[k]).join(' ou ')+(mode==='proches'?' · hors recettes de toute l’année':mode==='seule'?' · recettes d’une seule saison':''):'');
  if(change){
   let u=global?'/saisons/':path;const q=new URLSearchParams();
   if(global&&selected.length===1)u+=selected[0]+'/';else selected.forEach(s=>q.append('s',s));
   if(mode!=='tout'&&selected.length)q.set('mode',mode);
   history.replaceState(null,'',href(u+(q.size?'?'+q:'')))
  }
 }
 all('[data-s]').forEach(b=>b.onclick=()=>{const k=b.dataset.s;selected=!k?[]:selected.includes(k)?selected.filter(s=>s!==k):[...selected,k];if(!selected.length)mode='tout';update(true)});
 $('#scope').onchange=e=>{mode=e.target.value;update(true)};update(false)
}
function fixLinks(root){
 for(const a of root.querySelectorAll('a[href]')){
  let path=a.getAttribute('href').replace('https://cuisine-des-frontignes.github.io/','/');
  if(!path.startsWith('/')||path.startsWith('//'))continue;
  path=path.replace('/pates-a-tarte/','/methodes-et-inclassables/').replace('pate_feuilletee','pate-feuilletee');
  if(!path.endsWith('/')&&byURL.has(path+'/'))path+='/';
  a.setAttribute('href',href(path))
 }
}
async function awake(){
 if(!cooking||document.hidden||wake)return;
 const info=$('#awake');if(!info)return;
 info.textContent='Veille gérée par l’appareil';
 try{
  const w=await navigator.wakeLock.request('screen');
  if(!cooking){w.release();return}
  wake=w;info.textContent='Écran maintenu allumé';
  w.addEventListener('release',()=>{if(wake===w){wake=null;info.textContent='Veille gérée par l’appareil'}})
 }catch{}
}
document.addEventListener('visibilitychange',awake);
window.addEventListener('resize',()=>{if($('#query'))$('#query').placeholder=innerWidth<540?'Recherche…':$('[data-mode="texte"]').getAttribute('aria-pressed')==='true'?'Un ou plusieurs ingrédients…':'Rechercher une recette…'});
function rest(){cooking=false;if(wake){wake.release().catch(()=>{});wake=null}}
function article(r){
 $('main').innerHTML='<article class="reading">'+crumbs('<a href="'+href(data[r.cat].url)+'">'+esc(name(r.cat))+'</a>')+'<h2>'+esc(r.title)+'</h2><div class="row meta"><small>'+esc(when(r))+'</small><div class="toolbar">'+(token?'<button class="btn" id="edit">'+ico('pen')+' Modifier</button>':'')+'<button id="cook" class="btn">'+ico('pan')+' Mode cuisine</button></div></div><div class="row mode" hidden><div class="toolbar"><button class="btn" id="smaller" aria-label="Réduire les caractères">A−</button><button class="btn" id="bigger" aria-label="Agrandir les caractères">A+</button><small id="awake"></small></div><button id="stop" class="btn">Quitter</button></div><div class="prose">'+r.html+'</div><div class="finish">'+pic(illustration(r))+'</div><a class="text" href="'+href(data[r.cat].url)+'">Retour à la rubrique</a></article>';
 fixLinks($('.prose'));
 const size=d=>{font=Math.min(36,Math.max(16,font+d));$('.prose').style.setProperty('--size',font+'px');storage.set('font',font)};
 $('#cook').onclick=()=>{cooking=true;$('.mode').hidden=false;$('.meta').hidden=true;size(0);awake();$('.mode').scrollIntoView()};
 $('#smaller').onclick=()=>size(-2);$('#bigger').onclick=()=>size(2);
 $('#stop').onclick=()=>{rest();scrollTo(0,0);$('.mode').hidden=true;$('.meta').hidden=false;$('.prose').style.removeProperty('--size')};
 if(token)$('#edit').onclick=()=>editor(r)
}
function draw(){
 rest();const url=new URL(route(),'https://cuisine-des-frontignes.github.io'),path=decodeURI(url.pathname);
 current=byURL.get(path);category=data.findIndex(x=>x.url===path);
 app.innerHTML=header()+'<main></main>';document.title=(current?current.title+' · ':category>=0?name(category)+' · ':'')+title;
 if(current)article(current);
 else if(category>=0||path.startsWith('/saisons/'))listing(path,url.searchParams);
 else{
  $('main').innerHTML=home(url.searchParams);
  $('#query').oninput=search;
  all('[data-mode]').forEach(b=>b.onclick=()=>{all('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));search();$('#query').focus()});search()
 }
 if(!offline){$('#manage').onclick=manage}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.closest('dialog'))return;
 const u=a.getAttribute('href')||'',path=offline?u.slice(1):u;
 if(!u.startsWith(offline?'#/':'/')||u.startsWith('//'))return;
 const p=decodeURI(path.split('?')[0]);
 if(p==='/'||byURL.has(p)||data.some(x=>x.url===p)||p.startsWith('/saisons/')){e.preventDefault();move(path)}
});
window.addEventListener('popstate',()=>{if(dlg.open&&!busy)dlg.close();draw()});
const dlg=document.createElement('dialog');document.body.append(dlg);
function popup(label,html,wide=false){
 dlg.className=wide?'wide':'';
 dlg.setAttribute('aria-label',label);
 dlg.innerHTML='<div class="row"><h2>'+esc(label)+'</h2><button class="icon" id="close" aria-label="Fermer">'+ico('close')+'</button></div>'+html+'<p class="error" role="status" id="status"></p>';
 $('#close').onclick=()=>dlg.close();
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
dlg.oncancel=e=>{if(busy)e.preventDefault()};
dlg.onclose=()=>{dlg.innerHTML=''};
const message=m=>{if($('#status'))$('#status').textContent=m};
const lib=async file=>new Promise((resolve,reject)=>{
 const el=document.createElement('script');el.src='/livre/'+file+'.js';el.onload=resolve;el.onerror=()=>reject(Error('Chargement impossible. Vérifiez la connexion.'));document.head.append(el)
});
function today(){const d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function download(bytes,filename,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function backup(){
 if(!token)return;
 popup('Mon livre de cuisine','<p>Préparation de la sauvegarde…</p>');
 try{
 if(!window.fflate)await lib('archive');
 const [style,art,js,...illustrations]=await Promise.all(['style.css','art.css','app.js',...details].map(x=>getText('/livre/'+x)));
 const zip={};const add=(name,body)=>{zip[name]=fflate.strToU8(body)};
 for(const c of data){
  add('Recettes'+c.url+'_index.md',c.index);
  for(const item of c.items)add('Recettes/'+item.path,item.md)
 }
 const html='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Cuisine des Frontignes</title><style>'+style+art+illustrations.join('')+'</style></head><body><div id="app"></div><script type="application/json" id="catalogue">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body></html>';
 add('Cuisine des Frontignes.html',html);
 add('Lire le livre.txt','Après avoir extrait le ZIP, ouvrez « Cuisine des Frontignes.html » dans un navigateur. Les illustrations, les recherches et les liens internes fonctionnent hors connexion. Les liens externes nécessitent Internet.\n\nLes fichiers originaux de chaque fiche sont rangés par rubrique dans Recettes. Ils se lisent avec un simple éditeur de texte. Les fichiers _index.md donnent les titres des rubriques.\n\nSauvegarde des fiches publiées affichées au '+today()+'. Les brouillons locaux restent dans le navigateur.');
 download(fflate.zipSync(zip,{level:6}),'Cuisine-des-Frontignes-'+today()+'.zip','application/zip');
 popup('Mon livre de cuisine','<p>Le téléchargement de l’archive ZIP a été lancé.</p><p class="notice">Après extraction, ouvrez « Cuisine des Frontignes.html » pour consulter le livre hors ligne. Le dossier Recettes contient vos '+recipes.length+' fiches publiées, réparties en '+data.length+' rubriques. Les brouillons ne sont pas inclus.</p>')
 }catch(e){message('Sauvegarde impossible. Rechargez la page et réessayez.')}
}
function lock(flag){
 busy=flag;all('dialog button,dialog input,dialog select,dialog textarea').forEach(el=>{if(flag){el.dataset.old=String(el.disabled);el.disabled=true}else if('old' in el.dataset){el.disabled=el.dataset.old==='true';delete el.dataset.old}})
}
async function github(path,auth,body){
 const res=await fetch('https://api.github.com/'+path,{method:body?'PUT':'GET',headers:{Authorization:'Bearer '+auth,Accept:'application/vnd.github+json','Content-Type':'application/json'},cache:'no-store',credentials:'omit',redirect:'error',body:body?JSON.stringify(body):undefined});
 if(!res.ok){
 const detail=await res.json().catch(()=>({}));
 const messages={401:'Jeton expiré ou incorrect.',403:'Vérifiez que le dépôt cuisine-des-frontignes.github.io autorise votre jeton à écrire (Contents → Read and write).',404:'Fichier ou dépôt introuvable.',409:'Conflit de versions. Votre brouillon est conservé.',422:'Ce nom de fichier existe peut-être déjà. GitHub a refusé la publication.'};
 const err=Error((messages[res.status]||'GitHub a refusé la demande.')+' '+String(detail.message||'').replace(/github_pat_[a-z0-9_]+/gi,'[masqué]').slice(0,160));err.code=res.status;throw err
 }
 return res.json()
}
const endpoint='repos/'+repo+'/contents/content/';
const encode=s=>{let b='';for(const n of new TextEncoder().encode(s))b+=String.fromCharCode(n);return btoa(b)};
const decode=s=>new TextDecoder().decode(Uint8Array.from(atob(s),x=>x.charCodeAt(0)));
function drafts(){try{return JSON.parse(storage.get('drafts')||'{}')}catch{return {}}}
function manage(){
 const logged=!!token;
 const pending=Object.entries(drafts());
 popup('Mon livre de cuisine','<div class="stack">'+
 (logged?'<button id="zip" class="btn">'+ico('save')+' Télécharger le livre et les fichiers Markdown</button><button id="new" class="btn primary">＋ Ajouter une recette</button>'+(current?'<button id="change" class="btn">'+ico('pen')+' Modifier cette fiche</button>':'<p class="notice">Pour modifier une recette, ouvrez sa fiche puis cliquez sur « Modifier ».</p>')+
 pending.map(([k,d])=>'<button class="btn resume" data-key="'+esc(k)+'">Reprendre le brouillon · '+esc(d.title||'Sans titre')+'</button>').join('')+
 '<button id="logout" class="btn">Quitter le mode édition</button>':
 '<p>Édition réservée au propriétaire</p><details class="notice"><summary>Première connexion</summary><p>Dans les <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noopener noreferrer">paramètres de votre jeton GitHub</a>, autorisez le dépôt <b>cuisine-des-frontignes.github.io</b>. Dans « Add permissions », cochez « Contents », puis choisissez « Read and write ».</p></details><label>Jeton personnel GitHub<input type="password" id="token" autocomplete="off" spellcheck="false"></label><small>Le jeton est transmis uniquement à GitHub. Il reste en mémoire jusqu’au rechargement ou à la déconnexion.</small><button class="btn primary" id="login">Ouvrir le mode édition</button>')+'</div>');
 if(logged)$('#zip').onclick=backup;
 if(logged){
 $('#new').onclick=()=>editor(null);
 if(current)$('#change').onclick=()=>editor(current);
 all('.resume').forEach(b=>b.onclick=()=>editor(recipes.find(x=>x.path===b.dataset.key)||null));
 $('#logout').onclick=()=>{token='';dlg.close();draw()};
 return
 }
 $('#token').onkeydown=e=>{if(e.key==='Enter')$('#login').click()};
 $('#login').onclick=async()=>{
 const auth=$('#token').value.trim();$('#token').value='';
 if(!auth.startsWith('github_pat_'))return message('Un jeton GitHub à permissions fines est requis.');
 lock(true);message('Vérification du compte…');
 try{
 const user=await github('user',auth);
 if(user.id!==275013097)throw Error('Ce compte ne possède pas le livre.');
 if(!window.marked||!window.DOMPurify)await lib('edition');
 token=auth;draw();manage()
 }catch(err){message(err.message)}finally{lock(false)}
 }
}
function slug(s){return norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,96).replace(/-$/,'')}
function editor(r){
 if(!token||busy)return;
 const key=r?r.path:'new',saved=drafts()[key];
 const before=r?r.md.split(/^\+\+\+\s*$/m).slice(2).join('+++').trim():'';
 const initial={title:r?.title||'',date:r?.date||today(),cat:r?.cat??(category>=0?category:0),seasons:r?.seasons||[],body:before,base:r?.md||''};
 if(!r&&!saved&&category<0&&current)initial.cat=current.cat;
 const d=saved||initial;
 popup(r?'Modifier la fiche':'Nouvelle recette','<form id="form" class="stack">'+
 '<label>Titre<input id="name" required maxlength="200" value="'+esc(d.title)+'"></label><div class="group"><label>Rubrique<select id="cat" '+(r?'disabled':'')+'>'+data.map((c,i)=>'<option value="'+i+'" '+(d.cat===i?'selected':'')+'>'+esc(name(i))+'</option>').join('')+'</select></label><label>Date<input type="date" id="date" required min="1900-01-01" max="9999-12-31" value="'+esc(d.date)+'"></label></div>'+
 '<div class="links" id="seasons">'+keys.map(k=>'<label><input type="checkbox" value="'+k+'" '+(d.seasons.includes(k)?'checked':'')+'>'+seasons[k]+'</label>').join('')+'<button type="button" class="chip" id="year">Toute l’année</button></div>'+
 '<div class="toolbar"><button type="button" class="btn" id="bold"><b>Gras</b></button><button type="button" class="btn" id="link">Lien externe</button><button type="button" class="btn" id="internal">Lien vers une recette</button><button type="button" class="btn" id="bullets">• Liste</button><button type="button" class="btn" id="see">Aperçu</button></div>'+
 '<div id="linkbox" hidden></div><textarea id="body" required aria-label="Texte de la recette" placeholder="Écrivez votre recette ici. Les **ingrédients** apparaîtront en gras.">'+esc(d.body)+'</textarea><div id="preview" class="prose" hidden></div>'+
 '<small id="draftInfo">'+(saved?'Brouillon retrouvé sur cet appareil.':'Les modifications sont conservées sur cet appareil avant publication.')+'</small><div class="toolbar actions"><button class="btn" type="button" id="discard">Abandonner le brouillon</button><button class="btn" type="button" id="save">Garder en brouillon</button><button class="btn primary">Publier la fiche</button></div></form>',true);
 const area=$('#body'),form=$('#form'),cat=$('#cat');
 function values(){return {title:$('#name').value.trim(),date:$('#date').value,cat:+cat.value,seasons:all('#seasons input:checked').map(i=>i.value),body:area.value,base:d.base}}
 function persist(){
 const ok=storage.set('drafts',JSON.stringify({...drafts(),[key]:values()}));$('#draftInfo').textContent=ok?'Brouillon enregistré sur cet appareil.':'Stockage indisponible. Gardez une copie du texte.';return ok
 }
 function forget(){const list=drafts();delete list[key];storage.set('drafts',JSON.stringify(list))}
 
 form.oninput=persist;
 $('#year').onclick=()=>{const checks=all('#seasons input'),value=!checks.every(x=>x.checked);checks.forEach(x=>x.checked=value);persist()};
 $('#discard').onclick=()=>{if(confirm('Abandonner les modifications de ce brouillon ?')){forget();dlg.close()}};
 $('#save').onclick=()=>{if(persist())dlg.close()};
 function insert(v,start=area.selectionStart,end=area.selectionEnd){area.setRangeText(v,start,end,'end');area.focus();persist()}
 function bold(){let p=area.selectionStart;const t=area.value.slice(p,area.selectionEnd);insert('**'+t+'**');area.setSelectionRange(p+2,p+2+t.length)}
 $('#bold').onclick=bold;area.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){e.preventDefault();bold()}};
 $('#bullets').onclick=()=>{const p=area.value.lastIndexOf('\n',area.selectionStart-1)+1;insert(area.value.slice(p,area.selectionEnd).split('\n').map(s=>'- '+s).join('\n'),p)};
 function link(internal){
 const start=area.selectionStart,end=area.selectionEnd,sel=area.value.slice(start,end),box=$('#linkbox');
 box.hidden=false;box.innerHTML='<div class="stack"><label>Texte du lien<input id="caption" value="'+esc(sel)+'"></label>'+(internal?'<label>Rechercher une recette<input id="findTitle"></label><select aria-label="Recette à lier" id="target"></select>':'<label>Adresse du lien<input id="target" placeholder="https://…"></label>')+'<div class="toolbar"><button type="button" class="btn" id="attach">Insérer</button><button type="button" class="btn" id="dismiss">Annuler</button></div></div>';
 if(internal){
 const find=()=>{$('#target').innerHTML=recipes.filter(x=>norm(x.title).includes(norm($('#findTitle').value))).sort(alpha).map(x=>'<option value="'+esc(x.url)+'">'+esc(x.title)+'</option>').join('')};find();$('#findTitle').oninput=find;$('#findTitle').focus()
 }else $('#target').focus();
 $('#dismiss').onclick=()=>{box.hidden=true;box.innerHTML='';area.focus()};
 $('#attach').onclick=()=>{
 let url=$('#target').value.trim();
 if(!internal){try{let u=new URL(url);if(!['http:','https:'].includes(u.protocol))throw Error();url=u.href}catch{return message('Saisissez une adresse complète en https:// ou http://.')}}
 if(!url)return message('Sélectionnez une fiche.');
 const label=$('#caption').value.trim()||byURL.get(url)?.title||url;
 insert('['+label.replaceAll(']','\\]')+']('+url.replaceAll('(','%28').replaceAll(')','%29')+')',start,end);
 box.hidden=true;box.innerHTML='';message('')
 }
 }
 $('#link').onclick=()=>link(false);$('#internal').onclick=()=>link(true);
 $('#see').onclick=()=>{
 const preview=$('#preview');preview.hidden=!preview.hidden;area.hidden=!area.hidden;
 $('#see').textContent=preview.hidden?'Aperçu':'Reprendre le texte';
 for(const id of ['bold','link','internal','bullets'])$('#'+id).disabled=!preview.hidden;
 if(!preview.hidden){
 preview.innerHTML=DOMPurify.sanitize(marked.parse(area.value),{ALLOWED_TAGS:['p','ul','ol','li','strong','em','a','h1','h2','h3','h4','blockquote','br','code','hr'],ALLOWED_ATTR:['href']});
 fixLinks(preview);preview.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})
 }
 };
 form.onsubmit=async e=>{
 e.preventDefault();if(!token||busy)return;
 const v=values();persist();
 if(!v.title||!v.body.trim()||(!r&&!slug(v.title)))return message('Indiquez un titre et le texte de la fiche.');
 if(v.cat!==14&&!v.seasons.length)return message('Choisissez au moins une saison ou « Toute l’année ».');
 if(/^\+\+\+\s*$/m.test(v.body)||/<\/?[a-z][^>]*>/i.test(v.body)||/\]\(\s*(?:javascript|data|vbscript):/i.test(v.body))return message('Utilisez du Markdown simple, sans balises HTML ni ligne +++.');
 const path=r?r.path:data[v.cat].url.slice(1)+slug(v.title)+'.md';
 if(!r&&byURL.has(data[v.cat].url+slug(v.title)+'/'))return message('Une fiche porte déjà ce nom dans la rubrique. Modifiez la fiche existante ou précisez le titre.');
 const remote=endpoint+path.split('/').map(encodeURIComponent).join('/');
 const md='+++\ntitle = '+JSON.stringify(v.title)+'\ndate = '+v.date+(v.seasons.length?'\n\n[taxonomies]\nsaisons = '+JSON.stringify(v.seasons):'')+'\n+++\n\n'+v.body.trimEnd()+'\n';
 if(/[{][{%]|[<]script/i.test(v.body))return message('Les instructions de modèle et scripts sont interdits dans une recette.');
 if(!confirm('Publier « '+v.title+' » sur le site public ?'))return;
 lock(true);message('Envoi à GitHub…');
 try{
  const request={branch:'main',message:(r?'Modifier':'Ajouter')+' la fiche « '+v.title+' »',content:encode(md)};
  if(r){
   const f=await github(remote+'?ref=main',token);
   if(decode(f.content)!==v.base)throw Error('La fiche en ligne a changé depuis l’ouverture. Votre brouillon reste ici. Copiez votre texte avant de reprendre la fiche à jour.');
   request.sha=f.sha
  }
  await github(remote,token,request);
  forget();popup('Fiche enregistrée','<p>GitHub a enregistré « '+esc(v.title)+' ». La publication peut prendre quelques minutes.</p><p class="notice">Rechargez le livre après la mise en ligne pour voir la nouvelle version et l’inclure dans votre prochaine sauvegarde.</p><button id="refresh" class="btn primary">Recharger le livre</button>');$('#refresh').onclick=()=>location.reload()
 }catch(err){message(err.message+' Le brouillon reste disponible.')}finally{lock(false)}
 }
}
window.addEventListener('pagehide',()=>{token='';rest();if(dlg.open)dlg.close()});
window.addEventListener('pageshow',e=>{if(e.persisted)draw()});
draw();
})()
