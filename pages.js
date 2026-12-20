import {$} from './scenes.js'
import {places,clearKeys,updateLights} from './jeu.js'
import {cast,marks} from './prologue.js'
import {chime,silence} from './son.js'

const shards=[
  ['La dernière marche','Dans la pierre du seuil, deux empreintes. L’une s’arrête au bord. L’autre a pris appui.'],
  ['L’attente','« Je me tenais derrière toi. Quand tu es tombé, personne n’a quitté la file. »'],
  ['Le vitrail','Une plume traverse le verre. De l’autre côté, un œil reste ouvert.'],
  ['La cloche','En haut, on compte les coups de cloche. En bas, on compte ce qui tombe entre deux coups.'],
  ['Le nom effacé','Le dernier mot de la prière manque. La page est intacte.'],
  ['Sous les ronces','Une plume noire s’est prise dans les épines. Contre ta paume, elle est encore chaude.'],
  ['La fissure','Le reflet du puits a tes cornes et tes yeux. La lumière qui les traverse est celle du seuil.'],
  ['Le registre','Ton nom a été inscrit ici avant ta chute. L’encre est sèche depuis longtemps.'],
  ['La serrure','Des traces de doigts couvrent le verrou. Elles viennent toutes du dehors.'],
  ['La marge','Quelqu’un a écrit tout en bas de la page. « Demande-leur ce qu’ils pèsent. »'],
  ['Le regard','Dans chaque aile, un œil. Dans chaque œil, le reflet de la même marche.'],
  ['Une rature','Sous le mot « mérite », on devine encore les premières lettres d’un autre mot.'],
  ['Le sceau','Treize encoches dans le métal. En passant le doigt sur la dernière, tu entends battre un cœur.']
]
const gallery=[
  ['Le seuil','le-seuil','Un ange tend la main au bord de l’escalier.'],
  ['L’abîme','abime','Des vitraux brisés bordent le gouffre rouge.'],
  ['L’ange déchu','le-veilleur','Six ailes entourent un œil marqué d’une étoile.'],
  ['Le sanctuaire','sanctuaire','Une salle en ruine ouverte sur les profondeurs de l’Enfer.'],
  ['Un battement d’ailes','les-ailes','Film du prologue']
]
const dialog=$('modal'),sheet=$('sheet')
export const found=new Set()
try{
 const saved=JSON.parse(localStorage.getItem('treize-fragments-v1')||'[]')
 for(const n of saved)if(Number.isInteger(n)&&n>=0&&n<13)found.add(n)
}catch{}
let actions,art=0,page=null
function link(action,text,cls='text-link'){
  return '<button class="'+cls+'" data-to="'+action+'">'+text+'</button>'
}
function heading(eyebrow,title){
  return '<div class="eyebrow ornament"><i></i>'+eyebrow+'<i></i></div><h2 id="modal-heading">'+title+'</h2>'
}
function shardButton(id){
  return found.has(id)?'':'<button class="secret trace" data-to="shard'+id+'" aria-label="Examiner un éclat"><svg><use href="#gem"/></svg></button>'
}
function split(i,artName,title,content){
  const symbol=places[i][1]
  return '<div class="spread"><div class="plate '+artName+'"><img src="art/'+artName+'.webp" alt="">'+shardButton(9+i)+'</div><div class="paper">'+heading(symbol,title)+content+'</div></div>'
}
function story(){
  return split(0,'le-seuil-mobile','Le jeu','<h3>Tu y étais presque.</h3><p>Une marche encore et ton âme franchissait les portes du Paradis. Dans la file, une main s’est posée dans ton dos.</p><p>Puis le vide.</p><p>Au fond de l’Enfer, tu ouvres les yeux dans un corps qui n’est pas le tien. Sous la peau fendue, la même lumière. Là-haut, la dernière marche t’attend.</p><p class="meta">Jeu de plateforme 2D en solo<br>En développement chez VexLab</p>'+link('replay','Revivre la chute'))
}
function news(){
  return split(2,'abime','Journal','<p class="status">En développement</p><article><h3>La première silhouette</h3><p>Tout est parti du dessin d’un ange déchu. Six ailes, trois regards et un signe au centre. On a repris le motif de l’œil jusque dans le titre de 13.</p></article><article><h3>Un seuil à franchir</h3><p>Le prologue interactif est la première porte d’entrée dans cet univers. Les illustrations du site explorent l’ambiance du jeu. La démo viendra plus tard.</p></article>'+link('gallery','Voir les illustrations'))
}
function demo(){
  return split(3,'sanctuaire','La démo','<svg class="lock" viewBox="0 0 42 48"><path d="M10 19v-6a11 11 0 0 1 22 0v6M4 19h34v20l-17 7-17-7Z M21 29v8" stroke="currentColor" fill="none" stroke-width="1.5"/><circle cx="21" cy="29" r="3" fill="currentColor"/></svg><h3>Bientôt disponible</h3><p>La porte est encore scellée. Quand la démo de 13 sera prête, tu pourras la télécharger ici.</p>'+link('notify','Me prévenir','cta')+'<p class="fine" id="demo-feedback" aria-live="polite">Aperçu de l’inscription. Aucune adresse n’est collectée.</p>')
}
function museum(){
  const [name,src,alt]=gallery[art]
  const media=art===4?'<video playsinline controls preload="metadata" poster="art/le-veilleur.webp" aria-label="Un battement d’ailes, étude animée sans dialogue" src="art/les-ailes.mp4"></video>':'<button class="zoom" data-to="zoom" aria-label="Agrandir l’illustration"><img src="art/'+src+'.webp" alt="'+alt+'"></button>'
  const thumbs=gallery.map(([title,img],i)=>'<button aria-pressed="'+(art===i)+'" aria-label="'+title+'" data-to="art'+i+'" title="'+title+'"><img src="art/'+(i===4?'le-veilleur':img)+'.webp" alt="">'+(i===4?'<svg><use href="#play"/></svg>':'')+'</button>').join('')
  return '<div class="museum">'+heading('Puits des souvenirs','Galerie')+'<div class="frame">'+media+shardButton(10)+'</div><div class="caption"><div><h3>'+name+'</h3><span>'+(art===4?'Film conceptuel · 18 s':'Illustration préparatoire')+'</span></div><div class="thumbs">'+thumbs+'</div></div></div>'
}
function ledger(){
  const list=shards.map(([name],i)=>{
    const seen=found.has(i)
    const hint=i<5?'Pendant la chute':i<9?'Dans le sanctuaire':places[i-9][1]
    return '<button data-to="'+(seen?'read':'hint')+i+'" class="'+(seen?'seen':'unseen')+'"><svg><use href="#'+(seen?'eye':'gem')+'"/></svg><span>'+(seen?name:hint)+'</span></button>'
  }).join('')
  return heading('Éclats de mémoire','Fragments · '+found.size+'/13')+'<p>Chaque étincelle à quatre branches cache une trace du passage des anges.</p><div class="frags">'+list+'</div>'+(found.size===13?link('ending','Le treizième regard','cta'):'')
}
function fragment(i){
  return '<svg class="record"><use href="#eye"/></svg>'+heading('Fragment '+(i+1)+' sur 13',shards[i][0])+'<p class="quote">'+shards[i][1]+'</p>'+(found.size===13?link('ending','Le treizième regard','cta'):link('book','Feuilleter les fragments'))+link('exit','Continuer','text-link dim')
}
function hint(i){
  const cues=['Cherche à droite du premier crédit.','Un éclat brille à gauche du deuxième crédit.','Cherche le reflet du vitrail, à droite du troisième crédit.','Regarde à gauche pendant le dernier crédit.','Regarde sous la bénédiction inachevée.','Va tout à gauche, au-delà de l’autel.','Lève les yeux entre l’autel et le puits.','Regarde en hauteur entre le mur et la porte.','Un dernier éclat t’attend à droite de la porte.']
  return heading('Trace manquante','Fragment '+(i+1))+'<p class="quote">'+(cues[i]||'Examine les reflets dans l’illustration de cette rubrique.')+'</p>'+link(i<5?'seek'+i:i<9?'exit':'go'+(i-9),i<5?'Retrouver ce passage':i<9?'Explorer le sanctuaire':'Examiner ce lieu','cta')+link('book','Retour aux fragments','text-link dim')
}
function menu(){
  return heading('VexLab · 13','Le sanctuaire')+'<div class="map">'+places.map(([name,room],i)=>link('go'+i,'<b>'+name+'</b><span>'+room+'</span>','map-place')).join('')+'</div><div class="subnav">'+link('book','Fragments')+link('team','Crédits')+link('replay','Revoir l’intro')+'</div>'
}
function team(){
  return heading('Crédits du jeu','VexLab')+'<dl>'+cast.map(pair=>'<div><dt>'+pair[0]+'</dt><dd>'+pair[1]+'</dd></div>').join('')+'</dl><p class="fine">13 est en développement. Les illustrations et la bande-son de ce site sont provisoires.</p>'+link('exit','Reprendre')
}
function content(id){
  switch(id){
    case 0:return story()
    case 1:return museum()
    case 2:return news()
    case 3:return demo()
    case 'book':return ledger()
    case 'menu':return menu()
    case 'team':return team()
    case 'zoom':return '<h2 class="sr" id="modal-heading">'+gallery[art][0]+'</h2><button class="enlarged" data-to="gallery" aria-label="Retour à la galerie"><img src="art/'+gallery[art][1]+'.webp" alt="'+gallery[art][2]+'"></button>'
    case 'ending':return '<div class="ending"><img src="art/le-veilleur.webp" alt="L’ange déchu ouvre les yeux.">'+heading('Les treize fragments','Le treizième regard')+'<p class="quote">Dans le silence, une voix s’élève.<br>« Cette fois, quand tu atteindras la dernière marche… retourne-toi. »</p>'+link('exit','Continuer','cta')+'</div>'
  }
  if(id.startsWith('read'))return fragment(Number(id.slice(4)))
  if(id.startsWith('hint'))return hint(Number(id.slice(4)))
}
function refresh(){
  $('fragments').querySelector('span').textContent=found.size+' / 13'
  $('fragments').setAttribute('aria-label','Fragments retrouvés, '+found.size+' sur 13')
  updateLights()
}
export function collect(i){
  if(found.has(i))return
  found.add(i);refresh()
  try{localStorage.setItem('treize-fragments-v1',JSON.stringify([...found]))}catch{}
  chime(659.25);openPage('read'+i)
}
export function openPage(id){
  clearKeys();silence(false)
  const keep=id===1&&page===1
  if(id===1&&page!==1&&page!=='zoom')art=0
  page=id
  dialog.className=typeof id==='number'?(id===1?'gallery':'double'):(id==='zoom'?'full':id==='ending'?'finale':id==='book'?'ledger':'single')
  sheet.innerHTML=content(id)
  if(!dialog.open){document.body.classList.add('frozen');dialog.showModal()}
  sheet.scrollTop=0
  const video=sheet.querySelector('video')
  if(video){
    video.onplay=()=>silence(true)
    video.onpause=()=>silence(false)
  }
  if(keep)sheet.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
  else $('close').focus({preventScroll:true})
  if(id==='ending')chime(220)
}
function end(){
  dialog.close();document.body.classList.remove('frozen')
  sheet.replaceChildren();page=null;silence(false);clearKeys()
}
function route(to){
  if(to==='exit')end()
  else if(to==='notify'){
    const b=sheet.querySelector('[data-to="notify"]')
    b.textContent='Inscription simulée';b.disabled=true
    $('demo-feedback').textContent='Ceci est une simulation. Aucune inscription n’a été enregistrée et aucun e-mail ne sera envoyé.'
    chime(523.25)
  }else if(to==='gallery')openPage(1)
  else if(to.startsWith('art')){
    art=Number(to.slice(3));openPage(1)
  }else if(to.startsWith('shard'))collect(Number(to.slice(5)))
  else if(to.startsWith('seek')){end();actions.replay(marks[Number(to.slice(4))+1])}
  else if(to==='replay'){end();actions.replay(0)}
  else if(to.startsWith('go')){end();actions.go(Number(to.slice(2)))}
  else openPage(to)
}
export function wirePages(events){
  actions=events;refresh()
  $('brand').onclick=()=>openPage('team')
  $('menu').onclick=()=>openPage('menu')
  $('fragments').onclick=()=>openPage('book')
  $('close').onclick=()=>{if(page==='zoom')openPage(1);else end()}
  $('soul-secret').onclick=()=>collect(Number($('soul-secret').dataset.id))
  dialog.addEventListener('cancel',e=>{e.preventDefault();$('close').click()})
  dialog.addEventListener('click',e=>{
    if(e.target===dialog){end();return}
    const to=e.target.closest('[data-to]')?.dataset.to
    if(to)route(to)
  })
  dialog.addEventListener('keydown',e=>{
    if((page===1||page==='zoom')&&e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();art=(art+(e.key==='ArrowRight'?1:-1)+gallery.length)%gallery.length;openPage(1)
    }
  })
}
