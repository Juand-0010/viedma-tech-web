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
let selected,states,extra,items,payments;
function reset(){
 selected=0;states=patients.map(p=>p[8]);extra=false;items=patients.map(()=>false);payments=patients.map(()=>'Efectivo');render();
}
const line=(key,v)=>'<div class="line"><span>'+key+'</span><strong>'+v+'</strong></div>';
const next=label=>'<button class="action" id="next" type="button">'+label+' →</button>';
function render(){
 const count=extra?5:4;
 byId('count').textContent=states.slice(0,count).filter(n=>n===1).length+' en espera';
 byId('appointments').innerHTML=patients.slice(0,count).map(([name,,,,service,,time],i)=>
 '<button class="slot" data-index="'+i+'" aria-pressed="'+(selected===i)+'" type="button"><time>'+time+'</time><span>'+name+'<small>'+service+'</small></span><span class="badge s'+states[i]+'">'+names[states[i]]+'</span></button>').join('');
 byId('walk').textContent=extra?'Ver llegada sin cita':'＋ Recibir sin cita';
 const [name,type,age,person,service,price,time,staff]=patients[selected],stage=states[selected];
 const total=price+(items[selected]?12000:0);
 let html='<div class="profile"><span class="pet"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+figures[type.startsWith('Gat')?0:1]+'"/></svg></span><div><h2 id="petTitle" tabindex="-1">'+name+'</h2><small>'+type+' · '+age+'</small></div><span>M-00'+(selected+1)+'</span></div>';
 html+='<ol class="steps">'+['Llegada','Espera','Consulta','Caja','Pago'].map((s,i)=>'<li '+(i<stage?'class="passed"':i===stage?'aria-current="step"':'')+'>'+s+'</li>').join('')+'</ol><div class="detail">';
 const summary=line('Responsable',person)+line('Servicio',service)+line('Profesional',staff);
 const bill=line(service,money(price))+(items[selected]?line('Insumos',money(12000)):'')+line('Total',money(total));
 if(stage===0)html+='<h3>Recibe a '+name+'</h3><p>Confirma la ficha de la cita de las '+time+' antes de pasar a la sala de espera.</p>'+summary+next('Registrar llegada');
 if(stage===1)html+='<h3>'+name+' está en espera</h3><p>'+(selected===4?'Llegó sin cita. El primer espacio disponible es a las 10:30.':'La llegada quedó registrada. La profesional ya puede ver al paciente en su fila.')+'</p>'+summary+next('Iniciar consulta');
 if(stage===2)html+='<h3>Registra la atención</h3><p>Elige qué se usó durante la consulta para calcular el cobro.</p>'+line(service,money(price))+'<label>Insumos<select id="supplies"><option value="0">Sin insumos adicionales</option><option value="1" '+(items[selected]?'selected':'')+'>Material de curación · $12.000</option></select></label>'+next('Pasar a caja');
 if(stage===3)html+='<h3>Revisa la cuenta</h3>'+bill+'<label>Medio de pago<select id="payment">'+['Efectivo','Transferencia','Tarjeta'].map(m=>'<option '+(payments[selected]===m?'selected':'')+'>'+m+'</option>').join('')+'</select></label>'+next('Simular pago');
 if(stage===4)html+='<h3>Pago registrado</h3><p>Comprobante de ejemplo para '+person+'. No se hizo ningún cobro real.</p>'+bill+line('Medio de pago',payments[selected])+line('Saldo','$0')+next(states.slice(0,count).some(s=>s<4)?'Ver siguiente paciente':'Repetir demostración');
 byId('patient').innerHTML=html+'</div>';
}
function openPatient(i){
 selected=i;render();byId('status').textContent=patients[i][0]+'. '+names[states[i]];
 byId('petTitle').focus({preventScroll:true});
 if(matchMedia('(max-width:920px)').matches)byId('patient').scrollIntoView({block:'start'});
}
byId('appointments').addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(b)openPatient(Number(b.dataset.index))});
byId('walk').onclick=()=>{extra=true;openPatient(4)};
byId('patient').onchange=e=>{if(e.target.id==='supplies')items[selected]=e.target.value==='1';if(e.target.id==='payment')payments[selected]=e.target.value};
byId('patient').onclick=e=>{
 if(e.target.id!=='next')return;
 if(states[selected]===4){
 const index=states.slice(0,extra?5:4).findIndex(state=>state<4);
 if(index<0){reset();openPatient(0)}else openPatient(index);
 return
 }
 if(states[selected]===1){
 const active=states.indexOf(2);
 if(active>=0){byId('status').textContent='Atención en curso';byId('patient').querySelector('.detail').innerHTML='<h3>La médica está con '+patients[active][0]+'</h3><p>Termina esa consulta antes de iniciar otra. '+patients[selected][0]+' conserva su lugar en la fila.</p><button class="action" id="resume" type="button">Volver con '+patients[active][0]+'</button>';byId('resume').onclick=()=>openPatient(active);byId('resume').focus();return}
 }
 states[selected]++;openPatient(selected)
};
byId('reset').onclick=()=>{reset();byId('status').textContent='Demostración reiniciada'};
reset();
if(window.parent!==window){
 document.querySelectorAll('a[href="./"]').forEach(link=>link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
   event.preventDefault();
   window.parent.postMessage('vt-inicio',location.protocol==='file:'?'*':location.origin);
 }));
}
