(()=>{
const el=id=>document.getElementById(id)
const tabs=[...document.querySelectorAll('.opciones button')]
function show(id){
  if(id!=='extraccion')el('extraccion').querySelector('video').pause()
  for(const t of tabs){
    const key=t.getAttribute('aria-controls')
    t.setAttribute('aria-pressed',key===id)
    el(key).hidden=key!==id
  }
}
for(const t of tabs)t.onclick=()=>{const id=t.getAttribute('aria-controls');show(id);history.replaceState(null,'','#'+id)}
function route(){
  const id=location.hash.slice(1)
  if(tabs.some(t=>t.getAttribute('aria-controls')===id)){
    show(id)
    el('demo').scrollIntoView()
  }
}
addEventListener('hashchange',route)
route()
function run(data){
  return new Promise((resolve,reject)=>{
    const w=new Worker('procesar.js')
    const finish=result=>{
      clearTimeout(timer)
      w.terminate()
      if(result?.error || !result)reject(Error())
      else resolve(result)
    }
    const timer=setTimeout(()=>finish(),30000)
    w.onerror=()=>finish()
    w.onmessage=e=>finish(e.data)
    w.postMessage(data)
  })
}
function save(bytes,name){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([bytes],{type:name.endsWith('.pdf')?'application/pdf':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function action(id,fn){
  el(id).onclick=async()=>{
    const area=el(id).closest('.lab')
    const controls=[...area.querySelectorAll('button,input,select')].filter(c=>!c.disabled)
    controls.forEach(c=>c.disabled=true)
    const label=el(id).textContent
    el(id).textContent='Procesando…'
    try{await fn()}catch{area.querySelector('[role=status]').textContent='No se pudo procesar el archivo. Revisa el formato y los límites o prueba con una copia más pequeña.'}
    finally{controls.forEach(c=>c.disabled=false);el(id).textContent=label}
  }
}
const lists=[], sx=el('estadoX')
let output
function clear(){
  el('muestra').replaceChildren()
  el('bajarX').hidden=true
  sx.textContent=''
}
function load(i,rows){
  clear()
  lists[i]=rows
  for(const id of i?['k1','valor']:['k0']){
    el(id).replaceChildren(...rows[0].map((v,j)=>new Option((j+1)+'. '+(v||'Sin título'),j)))
    el(id).selectedIndex=id==='valor'&&rows[0].length>1?1:0
    el(id).onchange=clear
  }
  el('cruzar').disabled=!lists.every(Boolean)
}
const nombres=['Pedidos.xlsx','Clientes.xlsx']
const ejemplos=[]
for(const i of [0,1]){
  el('cambiar'+i).onclick=()=>el('f'+i).click()
  action('original'+i,async()=>{
    save((await run({rows:ejemplos[i]})).bytes,nombres[i])
  })
}
function example(){
  el('f0').value=el('f1').value=''
  load(0,[['Cliente','Pedido'],['C01','A-12'],['C02','A-13'],['C03','A-14'],['C04','A-15']])
  load(1,[['Código','Ciudad','Zona'],['C01','Cali','Sur'],['C02','Bogotá','Centro'],['C04','Pereira','Norte'],['C04','Medellín','Centro']])
  for(const i of [0,1]){
    ejemplos[i]=lists[i]
    el('nombre'+i).textContent=nombres[i]
    el('original'+i).hidden=false
  }
  sx.textContent='Ejemplo listo. Cruza Cliente con Código para traer la ciudad de cada pedido.'
}
example()
el('restablecer').onclick=example
for(const i of [0,1])el('f'+i).onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  el('nombre'+i).textContent=file.name
  el('original'+i).hidden=true
  clear()
  lists[i]=null
  el('cruzar').disabled=true
  el('k'+i).replaceChildren()
  if(i)el('valor').replaceChildren()
  if(!file || !/\.xlsx$/i.test(file.name)||file.size>2000000){sx.textContent='Selecciona un Excel .xlsx de hasta 2 MB.';return}
  sx.textContent='Leyendo la primera hoja…'
  el('original'+(1-i)).disabled=true
  el('restablecer').disabled=true
  el('f'+(1-i)).disabled=true
  e.target.disabled=true
  try{
    load(i,(await run({file})).rows)
    sx.textContent='Filas de datos por lista: '+lists.map(v=>v?v.length-1:'pendiente').join(' y ')+'.'
  }catch{sx.textContent='Revisa la primera hoja. Debe tener títulos y datos, hasta 5.000 filas, 60 columnas y 150.000 celdas. Usa un archivo sin contraseña.'}
  finally{el('original'+(1-i)).disabled=false;e.target.disabled=false;el('f'+(1-i)).disabled=false;el('restablecer').disabled=false}
}
el('cruzar').onclick=()=>{
  const [a,b,v]=['k0','k1','valor'].map(id=>Number(el(id).value))
  const key=x=>String(x).trim().toLowerCase()
  const index=new Map()
  for(const r of lists[1].slice(1)){
    const k=key(r[b])
    if(k)index.set(k,index.has(k)?null:r)
  }
  output=[[...lists[0][0],lists[1][0][v]||'Resultado','Estado del cruce']]
  let ok=0
  for(const row of lists[0].slice(1)){
    const k=key(row[a]), hit=index.get(k)
    const state=!k?'Sin clave':hit===null?'Duplicado':!hit?'Sin coincidencia':!key(hit[v])?'Valor vacío':'Encontrado'
    if(state==='Encontrado')ok++
    output.push([...row,hit?.[v]??'',state])
  }
  const table=document.createElement('table')
  for(const [i,row] of output.slice(0,11).entries()){
    const tr=table.insertRow()
    for(const val of [row[a],...row.slice(-2)]){
      const cell=document.createElement(i?'td':'th')
      cell.textContent=String(val).slice(0,100)
      tr.append(cell)
    }
  }
  el('muestra').replaceChildren(table)
  sx.textContent=ok+' de '+(output.length-1)+' filas completadas. Vista de hasta 10 filas. El Excel conserva las columnas originales como valores y añade resultado y estado. Los duplicados quedan sin completar.'
  el('bajarX').hidden=false
}
action('bajarX',async()=>save((await run({rows:output})).bytes,'Cruce.xlsx'))
let files=[]
const sp=el('estadoP')
function order(){
  el('orden').replaceChildren()
  files.forEach((f,i)=>{
    const li=document.createElement('li')
    li.textContent=f.name||f
    for(const delta of [-1,1]){
      const btn=document.createElement('button')
      btn.textContent=delta<0?'Subir':'Bajar'
      btn.disabled=!files[i+delta]
      btn.onclick=()=>{files.splice(i+delta,0,...files.splice(i,1));order();sp.textContent='Orden actualizado.'}
      li.append(btn)
    }
    el('orden').append(li)
  })
  el('unir').disabled=files.length<2
}
el('archivos').onchange=e=>{
  files=[...e.target.files]
  sp.textContent=''
  if(files.length<2||files.length>10||files.reduce((n,f)=>n+f.size,0)>20000000||files.some(f=>!(/\.pdf$/i.test(f.name)))){
    files=[]
    sp.textContent='Selecciona entre 2 y 10 PDF que sumen hasta 20 MB.'
  }
  order()
}
el('ejemploPDF').onclick=()=>{
  el('archivos').value=''
  files=['Propuesta.pdf','Anexo.pdf']
  order()
  sp.textContent='Ejemplos listos. Puedes cambiar el orden antes de unirlos.'
}
action('unir',async()=>{
  const result=await run({pdf:files})
  save(result.bytes,'Documentos.pdf')
  sp.textContent='PDF generado con '+result.pages+' páginas.'
})
})()
