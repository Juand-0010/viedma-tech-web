'use strict';
const byId=id=>document.getElementById(id);
const names=['Reservada','En espera','En consulta','En caja','Pagada'];
const money=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
const patients=[
 ['Luna','Gata','3 años','María Torres','Consulta',55000,'08:30','Dra. Laura',0],
 ['Bruno','Perro','5 años','Andrés Gil','Control',30000,'09:00','Dra. Laura',1],
 ['Milo','Gato','2 años','María Torres','Revisión',45000,'09:30','Dra. Laura',0],
 ['Canela','Perrita','6 años','Sara Pardo','Consulta',55000,'10:00','Dra. Laura',0],
 ['Simón','Perro','4 años','Daniel Mora','Consulta',55000,'10:30','Dra. Laura',1]
];
const figures=['M5 10V3l5 4h4l5-4v7c7 14-21 14-14 0ZM9 12v1m6-1v1m-4 3h2l-1 1z M6 15l-5-1m5 3-5 1m17-3 5-1m-5 3 5 1','M6 9v6c0 8 12 8 12 0V9 M6 13c-6 4-5-2-3-6q2-5 6-3h6q4-2 6 3c2 4 3 10-3 6 M9 10v1m6-1v1m-4 3h2l-1 1z M12 15v2'];
const line=(key,v)=>'<div class="line"><span>'+key+'</span><strong>'+v+'</strong></div>';
const next=label=>'<button class="action" id="next" type="button">'+label+' →</button>';
const services=[
 {name:'Consulta',price:55000,role:'vet'},
 {name:'Control',price:30000,role:'any'},
 {name:'Revisión',price:45000,role:'vet'},
 {name:'Vacunación',price:40000,role:'any'},
 {name:'Cirugía',price:260000,role:'team'}
];
const team=['Dra. Laura','Ana','Valentina','Sofía'];
const dayMs=86400000;
const iso=d=>d.toISOString().slice(0,10);
const add=(date,n)=>iso(new Date(Date.parse(date)+n*dayMs));
const weekday=d=>new Date(d).getUTCDay();
const today=iso(new Date(Date.now()-5*3600000));
const initial=weekday(today)===0?add(today,1):today;
const fmt=(date,full=false)=>new Date(date).toLocaleDateString('es-CO',{timeZone:'UTC',weekday:full?'long':'short',day:'numeric',month:full?'long':'short',year:'numeric'});
const shortDate=d=>new Date(d).toLocaleDateString('es-CO',{timeZone:'UTC',day:'numeric',month:'short'});
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const durationText=m=>m===30?'30 min':(Math.floor(m/60)+' h'+(m%60?' 30 min':''));
const range=r=>clock(r.start)+' – '+clock(r.start+r.duration);
const teamText=r=>r.staff.map(i=>team[i]).join(' + ');
const petName=r=>patients[r.pet][0];
const overlap=(a,b)=>a.date===b.date&&(a.pet===b.pet||a.staff.some(id=>b.staff.includes(id)));
function endOfShift(day,i){
 if(!i)return 1020;
 const offset=Math.round((Date.parse(day)-Date.parse('2026-01-05'))/dayMs);
 return (15+((Math.floor(offset/7)+weekday(day)-1+i-1)%3+3)%3)*60;
}
let visits,date,selected,mode,month,draft,walkIn;
function appointment(pet,service,date,start,staff=[0],duration=30,state=0){
 return {pet,service,date,start,staff,duration,state,items:false,payment:'Efectivo'};
}
function schedule(){return visits.filter(r=>r.date===date).sort((a,b)=>a.start-b.start)}
function reset(){
 date=initial;walkIn=null;
 visits=patients.slice(0,4).map((p,i)=>appointment(i,services.findIndex(s=>s.name===p[4]),date,510+30*i,[0],30,p[8]));
 selected=visits[0];render();
}
function available(r,ignore=null){
 return weekday(r.date)!==0&&r.date>=today&&r.start>=480&&r.start<=900&&r.start%30===0&&r.duration>=30&&r.duration%30===0&&
 r.staff.every(id=>endOfShift(r.date,id)>=r.start+r.duration)&&
 !visits.some(v=>v!==ignore&&overlap(v,r)&&r.start<v.start+v.duration&&v.start<r.start+r.duration);
}
function render(){
 const rows=schedule();
 byId('pick').textContent=(date===today?'Hoy · ':'')+fmt(date)+' ▾';
 byId('prev').disabled=date<=initial;
 byId('count').textContent=rows.filter(r=>r.state===1).length+' en espera';
 byId('appointments').innerHTML=rows.map(r=>
 '<button class="slot" data-index="'+visits.indexOf(r)+'" aria-pressed="'+(selected===r)+'" type="button"><time>'+clock(r.start)+'<small>'+clock(r.start+r.duration)+'</small></time><span>'+petName(r)+'<small>'+services[r.service].name+' · '+teamText(r)+'</small></span><span class="badge s'+r.state+'">'+names[r.state]+'</span></button>').join('')||'<div class="noRows">'+(weekday(date)===0?'Domingo · Clínica cerrada':'No hay citas para este día.')+'</div>';
 byId('walk').textContent=walkIn?'Ver llegada sin cita':'＋ Recibir sin cita';
 if(!selected){
   byId('patient').innerHTML='<div class="detail blank"><h3>Agenda disponible</h3><p>Elige el servicio y la duración para ver qué horarios están libres.</p><button id="emptyCreate" class="action">Crear una cita</button></div>';
   return;
 }
 const {pet,service,state,items,payment}=selected;
 const [name,type,age,person]=patients[pet],svc=services[service];
 const total=svc.price+(items?12000:0);
 let html='<div class="profile"><span class="pet"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+figures[type.startsWith('Gat')?0:1]+'"/></svg></span><div><h2 id="petTitle" tabindex="-1">'+name+'</h2><small>'+type+' · '+age+'</small></div><span>M-00'+(pet+1)+'</span></div>';
 html+='<ol class="steps">'+['Llegada','Espera','Consulta','Caja','Pago'].map((s,i)=>'<li '+(i<state?'class="passed"':i===state?'aria-current="step"':'')+'>'+s+'</li>').join('')+'</ol><div class="detail">';
 const summary=line('Responsable',person)+line('Servicio',svc.name)+line('Personal',teamText(selected));
 const bill=line(svc.name,money(svc.price))+(items?line('Insumos',money(12000)):'')+line('Total',money(total));
 if(state===0)html+='<h3>Recibe a '+name+'</h3><p>'+fmt(date,true)+' · '+range(selected)+' · '+durationText(selected.duration)+'</p>'+summary+next('Registrar llegada')+'<div class="modify"><button id="move">Reprogramar</button><button id="cancel">Cancelar cita</button></div>';
 if(state===1)html+='<h3>'+name+' está en espera</h3><p>'+(selected===walkIn?'Llegó sin cita. Primer espacio disponible a las '+clock(selected.start)+'.':'La llegada quedó registrada. El equipo ya puede ver al paciente en la fila.')+'</p>'+summary+next('Iniciar consulta');
 if(state===2)html+='<h3>Registra la atención</h3><p>Elige qué se usó durante la consulta para calcular el cobro.</p>'+line(svc.name,money(svc.price))+'<label>Insumos<select id="supplies"><option value="0">Sin insumos adicionales</option><option value="1" '+(items?'selected':'')+'>Material de curación · $12.000</option></select></label>'+next('Pasar a caja');
 if(state===3)html+='<h3>Revisa la cuenta</h3>'+bill+'<label>Medio de pago<select id="payment">'+['Efectivo','Transferencia','Tarjeta'].map(m=>'<option '+(payment===m?'selected':'')+'>'+m+'</option>').join('')+'</select></label>'+next('Simular pago');
 if(state===4)html+='<h3>Pago registrado</h3><p>Comprobante de ejemplo para '+person+'. No se hizo ningún cobro real.</p>'+bill+line('Medio de pago',payment)+line('Saldo','$0')+next(rows.some(r=>r.state<4)?'Ver siguiente paciente':'Crear otra cita');
 byId('patient').innerHTML=html+'</div>';
}
function openPatient(r){
 selected=r;date=r.date;render();byId('status').textContent=petName(r)+'. '+names[r.state];
 byId('petTitle').focus({preventScroll:true});
 if(matchMedia('(max-width:920px)').matches)byId('patient').scrollIntoView({block:'start'});
}
function changeDay(d){date=d;selected=schedule()[0]||null;render()}
byId('appointments').onclick=e=>{const b=e.target.closest('[data-index]');if(b)openPatient(visits[Number(b.dataset.index)])};
byId('walk').onclick=()=>{
 if(walkIn)return openPatient(walkIn);
 const r=appointment(4,0,initial,630,[0],30,1);
 while(r.start<=900&&!available(r))r.start+=30;
 if(r.start>900){byId('walk').textContent='Sin espacio hoy · Crear cita';openBooking('new',4);return}
 visits.push(r);walkIn=r;openPatient(r);
};
byId('patient').onchange=e=>{if(e.target.id==='supplies')selected.items=e.target.value==='1';if(e.target.id==='payment')selected.payment=e.target.value};
byId('patient').onclick=e=>{
 const id=e.target.id;
 if(id==='emptyCreate')return openBooking('new');
 if(id==='move')return openBooking('move');
 if(id==='cancel'){
   byId('cancelInfo').textContent=petName(selected)+' · '+fmt(date)+' · '+range(selected);
   byId('cancelBox').showModal();return;
 }
 if(id!=='next')return;
 if(selected.state===4){
   const r=schedule().find(v=>v.state<4);
   return r?openPatient(r):openBooking('new');
 }
 if(selected.state===1){
   const active=visits.find(v=>v.state===2&&overlap(v,selected));
   if(active){
    byId('patient').querySelector('.detail').innerHTML='<h3>Atención en curso</h3><p>Termina la consulta de '+petName(active)+' antes de iniciar otra con el mismo equipo o paciente.</p><button class="action" id="resume">Volver con '+petName(active)+'</button>';
    byId('resume').onclick=()=>openPatient(active);byId('resume').focus();return;
   }
 }
 selected.state++;openPatient(selected);
};
byId('keep').onclick=()=>byId('cancelBox').close();
byId('remove').onclick=()=>{
 visits=visits.filter(r=>r!==selected);byId('cancelBox').close();changeDay(date);
 byId('status').textContent='Cita cancelada. Horario liberado.';
};
const dialog=byId('booking');
const monthOf=d=>Number(d.slice(0,4))*12+Number(d.slice(5,7))-1;
const firstOf=m=>String(Math.floor(m/12))+'-'+String(m%12+1).padStart(2,'0')+'-01';
const options=rows=>rows.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('');
const months=Array.from({length:12},(_,i)=>new Date(2026,i,1).toLocaleDateString('es-CO',{month:'long'}));
byId('month').innerHTML=options(months.map((m,i)=>[i,m]));
byId('pet').innerHTML=options(patients.map((p,i)=>[i,p[0]+' · '+p[3]]));
byId('service').innerHTML=options(services.map((s,i)=>[i,s.name]));
byId('duration').innerHTML=options(Array.from({length:18},(_,i)=>[30*(i+1),durationText(30*(i+1))]));
function openBooking(kind,pet=0){
 mode=kind;
 const startDay=weekday(date)===0?add(date,1):date;
 draft=kind==='move'?{...selected}:appointment(pet,0,startDay,null);
 month=monthOf(draft.date);
 byId('bookingTitle').textContent=({move:'Reprogramar cita',new:'Crear cita',browse:'Ir a una fecha'})[kind];
 byId('fields').hidden=byId('confirm').hidden=kind==='browse';
 dialog.classList.toggle('browse',kind==='browse');
 byId('save').textContent=kind==='move'?'Guardar cambios':'Guardar cita';
 byId('pet').value=draft.pet;byId('pet').disabled=kind==='move';
 byId('service').value=draft.service;byId('duration').value=draft.duration;
 updateCalendar();if(kind!=='browse')updateStaff();
 dialog.showModal();dialog.scrollTop=0;
}
function updateCalendar(){
 const year=Math.floor(month/12),minYear=Number(today.slice(0,4));
 byId('year').innerHTML=options(Array.from({length:Math.max(6,year-minYear+2)},(_,i)=>[minYear+i,minYear+i]));
 byId('year').value=year;byId('month').value=month%12;
 for(const o of byId('month').options)o.disabled=year*12+Number(o.value)<monthOf(today);
 byId('earlier').disabled=month<=monthOf(today);
 const first=firstOf(month);
 let html='<span></span>'.repeat((weekday(first)+6)%7);
 for(let d=first;monthOf(d)===month;d=add(d,1)){
   const off=d<today||weekday(d)===0,booked=visits.some(r=>r.date===d);
   html+='<button type="button" data-day="'+d+'" aria-label="'+fmt(d,true)+(booked?', con citas':'')+'" aria-pressed="'+(draft.date===d)+'" class="'+(booked?'booked ':'')+(d===today?'today':'')+'" '+(off?'disabled':'')+'>'+Number(d.slice(-2))+'</button>';
 }
 byId('days').innerHTML=html;
}
function updateStaff(){
 if(!draft.date){
  byId('hours').innerHTML='';byId('summary').textContent='Elige otro mes';byId('save').disabled=true;
  byId('hint').textContent='No quedan días laborables en este mes.';return;
 }
 const role=services[draft.service].role;
 const ids=role==='vet'?[0]:role==='team'?[1,2,3]:[0,1,2,3];
 const who=draft.staff.at(-1);
 byId('staffLabel').querySelector('span').textContent=role==='team'?'Equipo de cirugía':'Profesional';
 byId('staff').innerHTML=options(ids.map(i=>[i,(role==='team'?'Dra. Laura + ':'')+team[i]+' · hasta '+clock(endOfShift(draft.date,i))]));
 byId('staff').disabled=role==='vet';
 byId('staff').value=ids.includes(who)?who:ids[0];
 updateHours();
}
function updateHours(){
 if(!draft.date)return;
 const person=Number(byId('staff').value);
 draft.staff=services[draft.service].role==='team'?[0,person]:[person];
 const ignore=mode==='move'?selected:null;
 let html='',count=0;
 for(let t=480;t<=900;t+=30){
   const ok=available({...draft,start:t},ignore);
   if(ok)count++;else if(draft.start===t)draft.start=null;
   html+='<button type="button" data-time="'+t+'" aria-pressed="'+(t===draft.start)+'" '+(ok?'':'disabled')+'>'+clock(t)+'</button>';
 }
 byId('hours').innerHTML=html;
 byId('hint').textContent=!count?'No hay un bloque libre de esa duración. Cambia de día, de profesional o de duración.':'Las horas tachadas están ocupadas o exceden el turno.';
 byId('summary').innerHTML='<strong>'+petName(draft)+' · '+fmt(draft.date)+'</strong><small>'+(draft.start===null?'Elige una hora disponible':range(draft)+' · '+durationText(draft.duration))+'</small>';
 byId('save').disabled=draft.start===null;
}
function turnMonth(m){
 month=Math.max(monthOf(today),m);
 if(!draft.date||monthOf(draft.date)!==month){
  let d=firstOf(month);
  if(d<today)d=today;
  if(!weekday(d))d=add(d,1);
  draft.date=monthOf(d)===month?d:null;draft.start=null;
 }
 updateCalendar();if(mode!=='browse')updateStaff();
}
byId('month').onchange=e=>turnMonth(Math.floor(month/12)*12+Number(e.target.value));
byId('year').onchange=e=>turnMonth(Number(e.target.value)*12+month%12);
byId('earlier').onclick=()=>turnMonth(month-1);
byId('later').onclick=()=>turnMonth(month+1);
byId('days').onclick=e=>{
 const d=e.target.dataset.day;if(!d)return;
 if(mode==='browse'){dialog.close();changeDay(d);return}
 draft.date=d;draft.start=null;updateCalendar();updateStaff();
 byId('days').querySelector('[data-day="'+d+'"]').focus({preventScroll:true});
};
byId('hours').onclick=e=>{
 if(!e.target.dataset.time)return;
 draft.start=Number(e.target.dataset.time);updateHours();
 byId('hours').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
byId('pet').onchange=e=>{draft.pet=Number(e.target.value);updateHours()};
byId('service').onchange=e=>{draft.service=Number(e.target.value);updateStaff()};
byId('duration').onchange=e=>{draft.duration=Number(e.target.value);updateHours()};
byId('staff').onchange=updateHours;
byId('save').onclick=()=>{
 if(!available(draft,mode==='move'?selected:null))return updateHours();
 if(mode==='move')visits[visits.indexOf(selected)]=draft;else visits.push(draft);
 dialog.close();openPatient(draft);
 byId('status').textContent='Cita guardada para '+petName(draft)+' · '+fmt(date)+' · '+range(draft);
};
byId('close').onclick=()=>dialog.close();
byId('prev').onclick=()=>changeDay(add(date,weekday(date)===1?-2:-1));
byId('after').onclick=()=>changeDay(add(date,weekday(date)===6?2:1));
byId('pick').onclick=()=>openBooking('browse');
byId('create').onclick=()=>openBooking('new');
byId('reset').onclick=()=>{reset();byId('status').textContent='Demostración reiniciada'};
reset();
if(window.parent!==window){
 document.querySelectorAll('a[href="./"]').forEach(link=>link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
   event.preventDefault();
   window.parent.postMessage('vt-inicio',location.protocol==='file:'?'*':location.origin);
 }));
}
