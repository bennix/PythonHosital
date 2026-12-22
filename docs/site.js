'use strict'
const $=id=>document.getElementById(id)
const labels=[...document.querySelectorAll('[data-en]')].map(el=>[el,el.textContent])
let en=false
try{en=localStorage.getItem('moyu-language')==='en'}catch{}
const pref=new URL(location.href).searchParams.get('lang')
if(pref)en=pref==='en'
function language(){
  document.documentElement.lang=en?'en':'zh-CN'
  document.title=en?'Moyu Hospital · Python':'摸鱼医院 · Python 会诊版'
  $('lang').textContent=en?'中文':'English'
  for(const [el,zh] of labels)el.textContent=en?el.dataset.en:zh
}
$('lang').onclick=()=>{
  en=!en
  language()
  try{localStorage.setItem('moyu-language',en?'en':'zh')}catch{}
}
language()
const film=$('trailer')
$('watch').onclick=()=>film.play().catch(()=>{$('watch').hidden=true})
film.onplay=()=>$('watch').hidden=true
film.onended=()=>$('watch').hidden=false
let frame
async function route(){
  const active=location.hash==='#play'
  if(active){
    film.pause()
    await Promise.race([window.readyToPlay,new Promise(resolve=>setTimeout(resolve,1500))])
    if(location.hash!=='#play'||frame)return
    window.startedPlaying=true
    frame=document.createElement('iframe')
    frame.title=en?'Moyu Hospital':'摸鱼医院'
    frame.src='play.html?lang='+(en?'en':'zh')
    $('landing').hidden=true
    $('play').hidden=false
    $('gameHost').appendChild(frame)
    frame.focus()
  }else if(frame){
    frame.contentWindow.save?.()
    if(document.fullscreenElement)document.exitFullscreen()
    frame.remove()
    frame=null
    $('play').hidden=true
    $('landing').hidden=false
    try{en=localStorage.getItem('moyu-language')==='en'}catch{}
    language()
    $('start').focus({preventScroll:true})
  }
}
$('fullscreen').onclick=()=>{
  if(document.fullscreenElement)document.exitFullscreen()
  else $('play').requestFullscreen().catch(()=>{})
}
if(!document.fullscreenEnabled)$('fullscreen').hidden=true
document.onfullscreenchange=()=>{
  $('fullscreen').textContent=document.fullscreenElement?(en?'Exit full screen':'退出全屏'):(en?'Full screen':'全屏游戏')
  frame?.focus()
}
window.addEventListener('hashchange',route)
route()
