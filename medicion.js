'use strict';
(()=>{
  const tag='G-LB649LM0C4', key='viedma.analitica.v1', ttl=180*86400000
  const box=document.getElementById('permiso'), choose=document.getElementById('preferencias')
  const base='https://juand-0010.github.io/viedma-tech-web/'
  let active=false, decision
  try {
    const stored=JSON.parse(localStorage.getItem(key))
    if(stored && typeof stored.yes==='boolean' && stored.at<=Date.now() && Date.now()-stored.at<ttl)decision=stored.yes
  } catch {}
  function clear(){
    for(const name of document.cookie.split(';').map(x=>x.trim().split('=')[0])){
      if(/^_?vt_+ga(?:_|$)/.test(name)) for(const path of ['/viedma-tech-web/','/viedma-tech-web','/'])
        document.cookie=name+'=; Max-Age=0; Path='+path+'; SameSite=Lax; Secure'
    }
  }
  function source(){
    const sources=['instagram','facebook','linkedin','messenger']
    const value=new URLSearchParams(location.search).get('utm_source')?.toLowerCase()
    if(sources.includes(value))return value
    try{
      const host=new URL(document.referrer).hostname
      if(host.endsWith('.instagram.com')||host==='instagram.com')return 'instagram'
      if(host.endsWith('.facebook.com')||host==='facebook.com')return 'facebook'
      if(host.endsWith('.linkedin.com')||host==='linkedin.com')return 'linkedin'
      return 'otro'
    }catch{return 'directo_o_desconocido'}
  }
  const origin=source()
  function gtag(){window.dataLayer.push(arguments)}
  function event(name){
    if(active)gtag('event',name,{origen:origin})
  }
  function enable(){
    if(active||location.origin!=='https://juand-0010.github.io'||location.pathname!=='/viedma-tech-web/')return
    active=true
    window.dataLayer=window.dataLayer||[]
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
    gtag('js',new Date())
    const cfg={send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_prefix:'vt',cookie_domain:'none',cookie_path:'/viedma-tech-web/',cookie_expires:15552000,cookie_update:false,
      page_location:base,page_referrer:'',page_title:'Viedma Tech'}
    if(['instagram','facebook','linkedin','messenger'].includes(origin)){
      cfg.campaign_source=origin
      cfg.campaign_medium=origin==='messenger'?'message':'social'
      cfg.campaign_name='viedma'
    }
    gtag('config',tag,cfg)
    event('page_view')
    const script=document.createElement('script')
    script.async=true
    script.referrerPolicy='no-referrer'
    script.src='https://www.googletagmanager.com/gtag/js?id='+tag
    document.head.append(script)
  }
  function display(){
    box.hidden=false
    document.getElementById('actual').textContent=decision===true?'Analítica activa. ':decision===false?'Analítica desactivada. ':''
  }
  function answer(yes){
    const wasActive=active
    decision=yes
    try {localStorage.setItem(key,JSON.stringify({yes,at:Date.now()}))}catch{}
    box.hidden=true
    if(yes)enable()
    else{
      active=false
      window['ga-disable-'+tag]=true
      clear()
      if(wasActive)location.reload()
      else delete window['ga-disable-'+tag]
    }
  }
  choose.onclick=()=>{display();document.getElementById('rechazar').focus()}
  document.getElementById('aceptar').onclick=()=>answer(true)
  document.getElementById('rechazar').onclick=()=>answer(false)
  if(decision===true)enable()
  else {clear();if(decision===undefined)display()}
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)location.reload()})
  const actions={cruzar:'demo_excel',unir:'demo_pdf',ejecutar:'demo_vehicular',copiar:'clic_copiar_correo',bajarX:'descarga_excel',descargar:'descarga_vehicular'}
  document.addEventListener('click',e=>{
    const t=e.target.closest('button,a')
    if(!t||t.disabled)return
    if(Object.hasOwn(actions,t.id))event(actions[t.id])
    if(t.matches('a[href^="mailto:"],a[href^="https://wa.me/"]'))event('clic_contacto')
    if(t.matches('a[href="#contacto"]'))event('abrir_contacto')
  },true)
  document.querySelector('#extraccion video')?.addEventListener('play',()=>event('demo_python'),{once:true})
})()
