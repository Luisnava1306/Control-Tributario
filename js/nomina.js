const NOMINA_STORAGE_KEY='lyc_modulo_nomina_ct_v8',CT_CLIENTES_KEYS=['lyc_clientes_control_tributario','control_tributario_clientes','clientes_ct'];
const NOMBRES_MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const FERIADOS_FIJOS_MMDD=new Set(['01-01','02-24','02-25','04-19','05-01','06-24','07-05','07-24','10-12','12-24','12-25','12-31']);
const NOTA_LEGAL_LOTTT='Este pago corresponde a Beneficios Sociales de carácter NO SALARIAL conforme a lo establecido en el Artículo 105 de la Ley Orgánica del Trabajo, los Trabajadores y las Trabajadoras (LOTTT) y la reiterada jurisprudencia de la Sala de Casación Social del Tribunal Supremo de Justicia. NO FORMA PARTE DEL SALARIO, por cuanto su objetivo es otorgar una ayuda de subsidio o facilidad a fin de colaborar con el trabajador en los gastos de su movilización y/o asistencia al lugar de trabajo y no constituye una retribución por el servicio prestado.';

const empresasBaseControlTributario=[
 {id:'emp_lyc_sc',nombre:'LEGAL Y CONTABLE, S.C.',rif:'J-41234567-8',direccion:'Maracaibo, Estado Zulia, Venezuela'},
 {id:'emp_mg_law',nombre:'MG LAW SERVICES, C.A.',rif:'J-50392811-4',direccion:'Maracaibo, Estado Zulia, Venezuela'},
 {id:'emp_venesul',nombre:'VENESUL, C.A.',rif:'J-30918273-6',direccion:'Zona Industrial de Maracaibo, Estado Zulia'}
];
const trabajadoresIniciales=[
 {id:'trab_carlos_parra',empresaId:'emp_lyc_sc',nombre:'PARRA RAMIREZ, CARLOS ANTONIO',ci:'V-10.406.468',cargo:'ANALISTA CONTABLE',fechaIngreso:'18/01/2021',estatus:'ACTIVO',fechaEgreso:'',baseMensual:{salario:100,cestaticket:100,transporte:40,asistencia:40},extraUsd:0,prestamoBs:0,faltasDias:0,festivosLaboradosDias:0},
 {id:'trab_abigail_gualdron',empresaId:'emp_lyc_sc',nombre:'GUALDRON PARRA, ABIGAIL REBECA',ci:'V-27.845.120',cargo:'ASISTENTE ADMINISTRATIVA',fechaIngreso:'10/03/2023',estatus:'ACTIVO',fechaEgreso:'',baseMensual:{salario:100,cestaticket:100,transporte:40,asistencia:40},extraUsd:0,prestamoBs:0,faltasDias:0,festivosLaboradosDias:0}
];

let nomState={panelActivo:'emitir',nomSub:'trabajadores',mesSeleccionado:11,anioSeleccionado:2026,tipoPago:'2Q',semanaNumero:2,tasaBcv:52.4,salarioMinimoBs:130,modoVistaRecibo:'individual',empresaActivaId:'emp_lyc_sc',editandoTrabajadorId:null,configsPorEmpresa:{},empresas:[],trabajadores:[],seleccionadoId:null};
let nominaEventosVinculados=false;

const uid=()=>window.crypto?.randomUUID?window.crypto.randomUUID():`id_${Date.now()}_${Math.random().toString(36).slice(2,9)}`;
const clone=o=>typeof structuredClone==='function'?structuredClone(o):JSON.parse(JSON.stringify(o));
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const txt=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
const val=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v??'';};
const fmtNum=(v,d=2)=>{const n=Number(v||0),a=Math.abs(n).toLocaleString('es-VE',{minimumFractionDigits:d,maximumFractionDigits:d});return n<0?`(${a})`:a;};
const fmtUsd=v=>{const n=Number(v||0),a=`$${Math.abs(n).toLocaleString('es-VE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;return n<0?`(${a})`:a;};
const fmtTasa=t=>`${Number(t||0).toLocaleString('es-VE',{minimumFractionDigits:2,maximumFractionDigits:2})} Bs./USD`;
const fDate=(d,m0,a)=>`${String(d).padStart(2,'0')}/${String(m0+1).padStart(2,'0')}/${String(a).padStart(4,'0')}`;
const r2=n=>Number(Number(n||0).toFixed(2));
const parseNum=(v,fb=0)=>{const n=Number(String(v??'').replace(',','.').trim());return Number.isFinite(n)?n:fb;};

function setEstadoBadge(texto,err=false){
 const el=document.getElementById('estadoNominaBadge');if(!el)return;
 el.textContent=texto;
 el.className=`text-xs font-mono border px-3 py-1.5 rounded-xl font-semibold ${err?'bg-red-100 text-red-800 border-red-300':'bg-emerald-50 text-emerald-800 border-emerald-200'}`;
}

function obtenerClientesDesdeControlTributario(){
 const out=clone(empresasBaseControlTributario),seen=new Set(out.map(e=>(e.rif||'').toUpperCase()));
 for(const k of CT_CLIENTES_KEYS){
  try{
   const p=JSON.parse(localStorage.getItem(k)||'null');if(!p)continue;
   (Array.isArray(p)?p:Object.values(p)).forEach(i=>{
    if(!i||typeof i!=='object')return;
    const nombre=String(i.razonSocial||i.nombre||i.empresa||'').trim(),rif=String(i.rif||i.idFiscal||'').trim().toUpperCase();
    if(!nombre||(rif&&seen.has(rif)))return;if(rif)seen.add(rif);
    out.push({id:i.id||`ct_${uid()}`,nombre,rif:rif||'J-00000000-0',direccion:String(i.direccion||i.direccionFiscal||'Maracaibo, Estado Zulia, Venezuela').trim()});
   });
  }catch{}
 }
 return out;
}

function cargarEstadoNomina(){
 const ct=obtenerClientesDesdeControlTributario();
 try{
  const p=JSON.parse(localStorage.getItem(NOMINA_STORAGE_KEY)||'null');
  if(p){
   const map=new Map([...ct,...(Array.isArray(p.empresas)?p.empresas:[])].filter(e=>e?.id).map(e=>[e.id,e]));
   nomState={...nomState,...p,configsPorEmpresa:p.configsPorEmpresa||{},empresas:[...map.values()],trabajadores:Array.isArray(p.trabajadores)&&p.trabajadores.length?p.trabajadores:clone(trabajadoresIniciales)};
   nomState.empresaActivaId||=nomState.empresas[0].id;nomState.seleccionadoId||=nomState.trabajadores[0].id;return;
  }
 }catch(e){console.warn('Error leyendo nómina:',e);}
 nomState.empresas=ct;nomState.trabajadores=clone(trabajadoresIniciales);
 nomState.empresaActivaId=ct[0].id;nomState.seleccionadoId=nomState.trabajadores[0].id;
}

const guardarEstadoNomina=()=>{try{localStorage.setItem(NOMINA_STORAGE_KEY,JSON.stringify(nomState));}catch(e){console.warn('Error guardando nómina:',e);}};

function aplicarConfigEmpresa(empId){
 const c=nomState.configsPorEmpresa?.[empId];if(!c)return;
 if(c.mesSeleccionado!=null)nomState.mesSeleccionado=c.mesSeleccionado;
 if(c.anioSeleccionado!=null)nomState.anioSeleccionado=c.anioSeleccionado;
 if(c.tipoPago)nomState.tipoPago=c.tipoPago;
 if(c.semanaNumero!=null)nomState.semanaNumero=c.semanaNumero;
 if(c.tasaBcv!=null)nomState.tasaBcv=c.tasaBcv;
 if(c.salarioMinimoBs!=null)nomState.salarioMinimoBs=c.salarioMinimoBs;
}

function guardarConfiguracionNomina(silencioso=false){
 const emp=getEmpresaActiva();
 const tasaEl=document.getElementById('tasaBcv'),smEl=document.getElementById('salarioMinimoBs'),mesEl=document.getElementById('selectorMesNomina'),anioEl=document.getElementById('anioNomina'),semEl=document.getElementById('selectorSemanaDelMes');
 if(tasaEl)nomState.tasaBcv=Math.max(0,parseNum(tasaEl.value,nomState.tasaBcv));
 if(smEl)nomState.salarioMinimoBs=Math.max(0,parseNum(smEl.value,nomState.salarioMinimoBs));
 if(mesEl)nomState.mesSeleccionado=Math.min(11,Math.max(0,Number(mesEl.value??nomState.mesSeleccionado)));
 if(anioEl){const a=Number(anioEl.value);if(a>=1900&&a<=2099)nomState.anioSeleccionado=a;}
 if(semEl&&nomState.tipoPago==='SEMANA')nomState.semanaNumero=Math.min(5,Math.max(1,Number(semEl.value||1)));
 nomState.configsPorEmpresa[emp.id]={mesSeleccionado:nomState.mesSeleccionado,anioSeleccionado:nomState.anioSeleccionado,tipoPago:nomState.tipoPago,semanaNumero:nomState.semanaNumero,tasaBcv:nomState.tasaBcv,salarioMinimoBs:nomState.salarioMinimoBs};
 guardarEstadoNomina();renderNominaInterfaz();
 if(!silencioso)setEstadoBadge(`Período y tasa guardados (${emp.nombre} · ${fmtTasa(nomState.tasaBcv)})`);
}

function calcularDiasRangoYCalendario(){
 const m0=Math.min(11,Math.max(0,Number(nomState.mesSeleccionado??11))),anio=Math.min(2099,Math.max(1900,Number(nomState.anioSeleccionado||2026)));
 const mes=NOMBRES_MESES[m0],uCal=new Date(anio,m0+1,0).getDate(),u30=30;
 let dIni=1,dFin30=u30,dFinCal=uCal,factor=1,semCot=4,corta=`MES · ${mes.toUpperCase()} ${anio}`,mod=`MENSUAL (${mes.toUpperCase()} ${anio})`,per=`Mes (${mes})`;
 if(nomState.tipoPago==='1Q'){dFin30=15;dFinCal=Math.min(15,uCal);corta=`1Q · ${mes.toUpperCase()} ${anio}`;mod=`1.ª QUINCENA (${mes.toUpperCase()} ${anio})`;per=`1Q de ${mes}`;factor=0.5;semCot=2;}
 else if(nomState.tipoPago==='2Q'){dIni=16;corta=`2Q · ${mes.toUpperCase()} ${anio}`;mod=`2.ª QUINCENA (${mes.toUpperCase()} ${anio})`;per=`2Q de ${mes}`;factor=0.5;semCot=2;}
 else if(nomState.tipoPago==='SEMANA'){
  const s=Math.min(5,Math.max(1,Number(nomState.semanaNumero||1)));
  dIni=(s-1)*7+1;dFin30=Math.min(s*7,u30);if(dIni>u30){dIni=29;dFin30=30;}
  dFinCal=Math.min(dFin30,uCal);if(dIni>uCal){dIni=Math.max(1,uCal-1);dFinCal=uCal;}
  corta=`SEM ${s} · ${mes.toUpperCase()} ${anio}`;mod=`SEMANA ${s} (${mes.toUpperCase()} ${anio})`;per=`Semana ${s} de ${mes}`;factor=7/30;semCot=1;
 }
 let diasHabiles=0,diasInhabiles=0,totalDias=0;const feriadosDetectados=[];
 for(let d=dIni;d<=dFin30;d++){
  totalDias++;const dow=new Date(anio,m0,Math.min(d,uCal)).getDay(),mmdd=`${String(m0+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,esFer=FERIADOS_FIJOS_MMDD.has(mmdd);
  if(esFer)feriadosDetectados.push(`${String(d).padStart(2,'0')}/${String(m0+1).padStart(2,'0')}`);
  if(dow===0||dow===6||esFer)diasInhabiles++;else diasHabiles++;
 }
 return{nombreMes:mes,anio,totalDiasRango:totalDias,diasHabiles,diasInhabiles,feriadosDetectados,etiquetaCorta:corta,etiquetaModalidad:mod,etiquetaPeriodo:per,textoRango:`${fDate(dIni,m0,anio)} al ${fDate(dFinCal,m0,anio)}`,factor,semanasCotizacion:semCot};
}

const getEmpresaActiva=()=>nomState.empresas.find(e=>e.id===nomState.empresaActivaId)||nomState.empresas[0]||empresasBaseControlTributario[0];
const getTrabajadoresEmpresaActiva=()=>{const id=getEmpresaActiva().id,f=nomState.trabajadores.filter(t=>!t.empresaId||t.empresaId===id);return f.length?f:nomState.trabajadores;};

function getConfigNomina(){
 const emp=getEmpresaActiva(),info=calcularDiasRangoYCalendario(),sm=Math.max(0,Number(nomState.salarioMinimoBs??130)),tasa=Math.max(0,Number(nomState.tasaBcv||0));
 return{empresa:emp,periodo:info.textoRango,mesTexto:`${info.nombreMes} ${info.anio}`,tasaBcv:tasa,salarioMinimoBs:sm,topeIvssMensualBs:r2(sm*5),topeRpeMensualBs:r2(sm*10),tipoPago:nomState.tipoPago,semanaNumero:nomState.semanaNumero,etiquetaCorta:info.etiquetaCorta,etiquetaModalidad:info.etiquetaModalidad,etiquetaPeriodo:info.etiquetaPeriodo,factor:info.factor,dias:info.totalDiasRango,diasHabiles:info.diasHabiles,diasInhabiles:info.diasInhabiles,feriadosDetectados:info.feriadosDetectados,semanasCotizacion:info.semanasCotizacion};
}

function calcularReciboNom(trab,cfg){
 const b=trab.baseMensual||{},salMes=Number(b.salario??100),cestaMes=Number(b.cestaticket??100),transpMes=Number(b.transporte??40),asistMes=Number(b.asistencia??40);
 const extraUsd=r2(trab.extraUsd||0),extraBs=r2(extraUsd*cfg.tasaBcv),toUsd=v=>cfg.tasaBcv>0?r2(v/cfg.tasaBcv):0;

 const salMesBs=r2(salMes*cfg.tasaBcv),salarioDiarioUsd=r2(salMes/30),salarioDiarioBs=r2(salMesBs/30);
 const cestaMesBs=r2(cestaMes*cfg.tasaBcv),cestaDiariaUsd=r2(cestaMes/30),cestaDiariaBs=r2(cestaMesBs/30);
 const transpMesBs=r2(transpMes*cfg.tasaBcv),transpDiariaUsd=r2(transpMes/30),transpDiariaBs=r2(transpMesBs/30);
 const asistMesBs=r2(asistMes*cfg.tasaBcv),asistDiariaUsd=r2(asistMes/30),asistDiariaBs=r2(asistMesBs/30);

 const festivosLaborados=Math.max(0,Number(trab.festivosLaboradosDias||0));
 const diasLaborados=Math.max(0,Number(cfg.diasHabiles||0));
 const diasDescanso=Math.max(0,Number((cfg.dias||0)-diasLaborados-festivosLaborados));

 const montoDiasLaboradosBs=r2(diasLaborados*salarioDiarioBs),montoDiasDescansoBs=r2(diasDescanso*salarioDiarioBs);
 const tarifaFestivoDiariaBs=r2(salarioDiarioBs*1.5),montoDiasFestivosBs=r2(festivosLaborados*tarifaFestivoDiariaBs);
 const montoDiasLaboradosUsd=toUsd(montoDiasLaboradosBs),montoDiasDescansoUsd=toUsd(montoDiasDescansoBs),montoDiasFestivosUsd=toUsd(montoDiasFestivosBs);

 const salPeriodoBs=r2(montoDiasLaboradosBs+montoDiasDescansoBs),salPeriodoUsd=r2(montoDiasLaboradosUsd+montoDiasDescansoUsd);
 const baseIvssPeriodoBs=r2(((Math.min(salMesBs,cfg.topeIvssMensualBs)*12)/52)*cfg.semanasCotizacion),ssoBs=r2(baseIvssPeriodoBs*0.04);
 const baseRpePeriodoBs=r2(((Math.min(salMesBs,cfg.topeRpeMensualBs)*12)/52)*cfg.semanasCotizacion),rpeBs=r2(baseRpePeriodoBs*0.005);
 const faovBs=r2(salPeriodoBs*0.01),prestamoBs=r2(Math.max(0,Number(trab.prestamoBs||0))),faltasDias=Math.max(0,Number(trab.faltasDias||0)),descuentoFaltasBs=r2(faltasDias*salarioDiarioBs);

 const subtotalNominaUsd=r2(salPeriodoUsd+extraUsd+montoDiasFestivosUsd),totalAsigNominaBs=r2(salPeriodoBs+montoDiasFestivosBs+extraBs);
 const totalDedNominaBs=r2(-(ssoBs+rpeBs+faovBs+prestamoBs+descuentoFaltasBs)),netoNominaBs=r2(totalAsigNominaBs+totalDedNominaBs),netoNominaUsd=toUsd(netoNominaBs);

 const nominaRows=[
  {concepto:'Días Laborados',dias:diasLaborados,diarioBs:salarioDiarioBs,usd:montoDiasLaboradosUsd,bs:montoDiasLaboradosBs,esDeduccion:false},
  {concepto:'Días de Descanso',dias:diasDescanso,diarioBs:salarioDiarioBs,usd:montoDiasDescansoUsd,bs:montoDiasDescansoBs,esDeduccion:false},
  ...(festivosLaborados>0?[{concepto:'Días Festivos Laborados (1,5x)',dias:festivosLaborados,diarioBs:tarifaFestivoDiariaBs,usd:montoDiasFestivosUsd,bs:montoDiasFestivosBs,esDeduccion:false}]:[]),
  ...(extraUsd>0?[{concepto:'Bono / Horas Extra',dias:null,diarioBs:null,usd:extraUsd,bs:extraBs,esDeduccion:false}]:[]),
  ...(ssoBs>0?[{concepto:`IVSS (4% · Tope 5 SM = ${fmtNum(cfg.topeIvssMensualBs)} Bs.)`,dias:null,diarioBs:null,usd:null,bs:-ssoBs,esDeduccion:true}]:[]),
  ...(rpeBs>0?[{concepto:`RPE (0,5% · Tope 10 SM = ${fmtNum(cfg.topeRpeMensualBs)} Bs.)`,dias:null,diarioBs:null,usd:null,bs:-rpeBs,esDeduccion:true}]:[]),
  ...(faovBs>0?[{concepto:'FAOV / RPVH (1% Auto)',dias:null,diarioBs:null,usd:null,bs:-faovBs,esDeduccion:true}]:[]),
  ...(prestamoBs>0?[{concepto:'Deducción por Préstamo',dias:null,diarioBs:null,usd:null,bs:-prestamoBs,esDeduccion:true}]:[]),
  ...(descuentoFaltasBs>0?[{concepto:`Faltas Injustificadas (${faltasDias} día${faltasDias>1?'s':''})`,dias:faltasDias,diarioBs:salarioDiarioBs,usd:null,bs:-descuentoFaltasBs,esDeduccion:true}]:[])
 ];

 const cestaPeriodoUsd=r2(cestaMes*cfg.factor),cestaPeriodoBs=r2(cestaPeriodoUsd*cfg.tasaBcv);
 const transpPeriodoUsd=r2(transpMes*cfg.factor),asistPeriodoUsd=r2(asistMes*cfg.factor);
 const transpPeriodoBs=r2(transpPeriodoUsd*cfg.tasaBcv),asistPeriodoBs=r2(asistPeriodoUsd*cfg.tasaBcv);
 const totalNoSalUsd=r2(transpPeriodoUsd+asistPeriodoUsd),totalNoSalBs=r2(transpPeriodoBs+asistPeriodoBs);
 const totalGeneralBs=r2(netoNominaBs+cestaPeriodoBs+totalNoSalBs);

 return{baseMensual:{salario:salMes,cestaticket:cestaMes,transporte:transpMes,asistencia:asistMes},salarioDiarioUsd,salarioDiarioBs,cestaDiariaUsd,cestaDiariaBs,transpDiariaUsd,transpDiariaBs,asistDiariaUsd,asistDiariaBs,diasHabilesMostrados:diasLaborados,diasInhabilesMostrados:diasDescanso,diasFestivosMostrados:festivosLaborados,salPeriodoUsd,baseIvssPeriodoBs,baseRpePeriodoBs,ssoBs,rpeBs,faovBs,prestamoBs,faltasDias,descuentoFaltasBs,festivosLaborados,recargoFestivosBs:montoDiasFestivosBs,subtotalNominaUsd,totalAsigNominaBs,totalDedNominaBs,netoNominaBs,netoNominaUsd,nominaRows,cestaPeriodoUsd,cestaPeriodoBs,transpPeriodoUsd,asistPeriodoUsd,transpPeriodoBs,asistPeriodoBs,totalNoSalUsd,totalNoSalBs,totalGeneralBs};
}

const selectNominaPanel=p=>{nomState.panelActivo=p;guardarEstadoNomina();renderNominaInterfaz();};
const selectNominaSubdivision=s=>{nomState.panelActivo='consultas';nomState.nomSub=s;guardarEstadoNomina();renderNominaInterfaz();};
const verReciboTrabajador=id=>{nomState.seleccionadoId=id;nomState.modoVistaRecibo='individual';nomState.panelActivo='recibos';guardarEstadoNomina();renderNominaInterfaz();};
const exportarPdfTrabajadorPorId=id=>{const t=nomState.trabajadores.find(x=>x.id===id);if(t)exportarPdfRecibosNom([t],`Recibo_${t.ci.replace(/[^a-zA-Z0-9_-]/g,'_')}.pdf`);};

function editarAjustesTrabajador(id){
 const t=nomState.trabajadores.find(x=>x.id===id);if(!t)return;
 nomState.seleccionadoId=t.id;nomState.panelActivo='emitir';
 const fest=prompt(`Días feriados/festivos trabajados para ${t.nombre} (actual: ${t.festivosLaboradosDias||0}):`,String(t.festivosLaboradosDias||0));if(fest===null)return;
 const prest=prompt(`Deducción por préstamo en Bs. para ${t.nombre} (actual: ${t.prestamoBs||0}):`,String(t.prestamoBs||0));if(prest===null)return;
 const falt=prompt(`Faltas injustificadas en días para ${t.nombre} (actual: ${t.faltasDias||0}):`,String(t.faltasDias||0));if(falt===null)return;
 const extra=prompt(`Bono / extra en USD para ${t.nombre} (actual: ${t.extraUsd||0}):`,String(t.extraUsd||0));if(extra===null)return;
 t.festivosLaboradosDias=Math.max(0,parseNum(fest,t.festivosLaboradosDias||0));
 t.prestamoBs=Math.max(0,parseNum(prest,t.prestamoBs||0));
 t.faltasDias=Math.max(0,parseNum(falt,t.faltasDias||0));
 t.extraUsd=Math.max(0,parseNum(extra,t.extraUsd||0));
 guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge(`Ajustes actualizados para ${t.nombre}`);
}

function cargarTrabajadorEnFormulario(id){
 const t=nomState.trabajadores.find(x=>x.id===id);if(!t)return;
 nomState.editandoTrabajadorId=t.id;nomState.seleccionadoId=t.id;nomState.panelActivo='emitir';
 val('trabNombre',t.nombre);val('trabCi',t.ci);val('trabCargo',t.cargo);val('trabIngreso',t.fechaIngreso);
 val('trabEstatus',t.estatus||'ACTIVO');val('trabEgreso',t.fechaEgreso||'');
 val('baseSalarioUsd',t.baseMensual?.salario??100);val('baseCestaticketUsd',t.baseMensual?.cestaticket??100);
 val('baseTransporteUsd',t.baseMensual?.transporte??40);val('baseAsistenciaUsd',t.baseMensual?.asistencia??40);val('extraUsd',t.extraUsd??0);
 guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge(`Editando trabajador: ${t.nombre}`);
}

function limpiarFormularioTrabajador(){
 nomState.editandoTrabajadorId=null;
 ['trabNombre','trabCi','trabCargo','trabIngreso','trabEgreso','baseSalarioUsd','baseCestaticketUsd','baseTransporteUsd','baseAsistenciaUsd','extraUsd'].forEach(id=>val(id,''));
 val('trabEstatus','ACTIVO');renderNominaInterfaz();
}

function cargarTrabajadoresMasivo(textoCrudo,modo='upsert'){
 const emp=getEmpresaActiva(),lineas=String(textoCrudo??'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
 if(!lineas.length){setEstadoBadge('Pega al menos una fila para carga masiva',true);return{agregados:0,actualizados:0};}
 const sep=lineas[0].includes('\t')?'\t':lineas[0].includes(';')?';':',';
 const c0=lineas[0].split(sep).map(c=>c.trim().toLowerCase());
 const esEnc=c0[0]?.includes('nombre')||c0[1]?.includes('cedula')||c0[1]?.includes('c.i')||c0[1]?.includes('ci');
 const filas=esEnc?lineas.slice(1):lineas;
 let agregados=0,actualizados=0,ultimoId=null;
 if(modo==='reemplazar')nomState.trabajadores=nomState.trabajadores.filter(t=>t.empresaId&&t.empresaId!==emp.id);
 filas.forEach(linea=>{
  const cols=linea.split(sep).map(c=>c.trim()),nombre=String(cols[0]||'').toUpperCase(),ci=String(cols[1]||'').toUpperCase();
  if(!nombre||!ci)return;
  const salario=Math.max(0,parseNum(cols[2],100)),fechaIngreso=cols[3]||'01/01/2024',cargo=String(cols[4]||'TRABAJADOR').toUpperCase();
  const cestaticket=Math.max(0,parseNum(cols[5],100)),transporte=Math.max(0,parseNum(cols[6],40)),asistencia=Math.max(0,parseNum(cols[7],40)),estatus=String(cols[8]||'ACTIVO').toUpperCase();
  const idx=nomState.trabajadores.findIndex(x=>x.ci===ci&&(!x.empresaId||x.empresaId===emp.id)),base=idx>=0?nomState.trabajadores[idx]:null;
  const reg={id:base?base.id:uid(),empresaId:emp.id,nombre,ci,cargo,fechaIngreso,estatus,fechaEgreso:base?.fechaEgreso||'',baseMensual:{salario,cestaticket,transporte,asistencia},extraUsd:base?.extraUsd??0,prestamoBs:base?.prestamoBs??0,faltasDias:base?.faltasDias??0,festivosLaboradosDias:base?.festivosLaboradosDias??0};
  if(idx>=0){nomState.trabajadores[idx]=reg;actualizados++;}else{nomState.trabajadores.push(reg);agregados++;}
  ultimoId=reg.id;
 });
 if(ultimoId)nomState.seleccionadoId=ultimoId;
 guardarEstadoNomina();renderNominaInterfaz();
 setEstadoBadge(`Carga masiva (${emp.nombre}): ${agregados} agregados, ${actualizados} actualizados`);
 return{agregados,actualizados};
}
window.cargarTrabajadoresMasivo=cargarTrabajadoresMasivo;
window.editarAjustesTrabajador=editarAjustesTrabajador;

const badgeEstatus=est=>est==='RETIRO_VOLUNTARIO'?'<span class="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">Retiro Vol.</span>':est==='DESPIDO'?'<span class="text-[10px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-bold">Despido</span>':'';

function renderVistaPreviaControlTributario(trabajadores,cfg,modoVista){
 if(modoVista==='general'){
  let sSal=0,sNeto=0,sCesta=0,sNoSal=0,sTot=0;
  const rows=trabajadores.map(t=>{
   const c=calcularReciboNom(t,cfg);sSal+=c.salPeriodoUsd;sNeto+=c.netoNominaBs;sCesta+=c.cestaPeriodoBs;sNoSal+=c.totalNoSalBs;sTot+=c.totalGeneralBs;
   return`<tr><td class="py-2 px-2.5 font-semibold">${esc(t.nombre)} <span class="font-mono text-[11px] text-slate-500">(${esc(t.ci)})</span> ${badgeEstatus(t.estatus)}</td><td class="py-2 px-2.5 text-slate-600">${esc(t.cargo)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtNum(c.salarioDiarioBs)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtUsd(c.salPeriodoUsd)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtNum(c.netoNominaBs)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtNum(c.cestaPeriodoBs)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtNum(c.totalNoSalBs)}</td><td class="py-2 px-2.5 font-mono text-right font-bold">${fmtNum(c.totalGeneralBs)}</td></tr>`;
  }).join('');
  return`<div class="flex flex-wrap justify-between items-start gap-3 border-b border-slate-200 pb-3"><div><div class="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">CONTROL TRIBUTARIO · COMPROBANTE GENERAL DE NÓMINA</div><div class="font-extrabold text-base text-slate-900">${esc(cfg.empresa.nombre)}</div><div class="font-mono font-bold text-xs text-slate-700">RIF: ${esc(cfg.empresa.rif)}</div><div class="text-[11px] text-slate-500">${esc(cfg.empresa.direccion)}</div></div><div class="text-right font-mono text-xs space-y-0.5"><div><strong>Mes:</strong> ${esc(cfg.mesTexto)}</div><div><strong>Modalidad:</strong> ${esc(cfg.etiquetaModalidad)}</div><div><strong>Periodo:</strong> ${esc(cfg.periodo)}</div><div><strong>Base:</strong> ${cfg.dias} días (30d/mes)</div><div><strong>Tasa BCV:</strong> ${fmtTasa(cfg.tasaBcv)}</div></div></div><div class="overflow-x-auto border border-slate-200 rounded-xl"><table class="w-full text-xs border-collapse"><thead class="bg-slate-100 text-slate-700 text-[11px] border-b border-slate-200"><tr><th class="py-2 px-2.5 text-left">TRABAJADOR</th><th class="py-2 px-2.5 text-left">CARGO</th><th class="py-2 px-2.5 text-right">VAL. DIARIO Bs.</th><th class="py-2 px-2.5 text-right">SAL. PER. USD</th><th class="py-2 px-2.5 text-right">NETO NÓM. (Bs.)</th><th class="py-2 px-2.5 text-right">CESTA (Bs.)</th><th class="py-2 px-2.5 text-right">NO SAL. (Bs.)</th><th class="py-2 px-2.5 text-right">TOTAL (Bs.)</th></tr></thead><tbody class="divide-y divide-slate-100">${rows}<tr class="bg-blue-700 text-white font-bold"><td class="py-2 px-2.5" colspan="3">TOTAL GENERAL EMPRESA (${trabajadores.length} TRABAJADORES)</td><td class="py-2 px-2.5 font-mono text-right">${fmtUsd(sSal)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtNum(sNeto)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtNum(sCesta)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtNum(sNoSal)}</td><td class="py-2 px-2.5 font-mono text-right">${fmtNum(sTot)}</td></tr></tbody></table></div><div class="text-[10px] text-slate-500">${esc(NOTA_LEGAL_LOTTT)}</div>`;
 }
 const trab=trabajadores.find(i=>i.id===nomState.seleccionadoId)||trabajadores[0];
 if(!trab)return'<p class="text-xs text-slate-500">No hay trabajadores registrados para esta empresa.</p>';
 const c=calcularReciboNom(trab,cfg);
 const firmas=`<div class="grid grid-cols-3 items-end gap-4 px-4 py-3 text-center"><div><div class="border-b border-slate-400 h-4 mb-1"></div><div class="text-[10px] font-bold uppercase">FIRMA TRABAJADOR</div></div><div class="mx-auto w-16 h-7 border border-dashed border-slate-400 rounded flex items-center justify-center text-[10px] font-bold bg-slate-50">HUELLA</div><div><div class="border-b border-slate-400 h-4 mb-1"></div><div class="text-[10px] font-bold uppercase">FIRMA ADMINISTRACION</div></div></div>`;
 const filasNom=c.nominaRows.map(r=>{
  const ded=r.esDeduccion||Number(r.bs)<0;
  return`<tr><td class="py-1.5 px-2.5">${esc(r.concepto)}</td><td class="py-1.5 px-2.5 font-mono text-right">${r.dias!=null?fmtNum(r.dias,2):'-'}</td><td class="py-1.5 px-2.5 font-mono text-right">${r.diarioBs!=null?fmtNum(r.diarioBs):'-'}</td><td class="py-1.5 px-2.5 font-mono text-right">${ded?'-':fmtNum(r.bs)}</td><td class="py-1.5 px-2.5 font-mono text-right ${ded?'text-red-700':''}">${ded?fmtNum(-Math.abs(Number(r.bs))):'-'}</td></tr>`;
 }).join('');
 const cuadroAux=(titulo,cintillo,desc,diasCol,valDiario,refUsd,montoBs,conNota)=>`
  <div class="border border-slate-200 rounded-xl overflow-hidden">
   <div class="bg-slate-100 px-3 py-2 border-b border-slate-200"><div class="font-extrabold text-xs uppercase">${esc(titulo)}</div><div class="font-mono text-[11px] text-slate-600">${cintillo}</div></div>
   <table class="w-full text-xs border-collapse"><thead class="bg-slate-50 text-[11px] text-slate-600 border-b border-slate-200"><tr><th class="py-1.5 px-2.5 text-left">CONCEPTO</th><th class="py-1.5 px-2.5 text-right">DÍAS</th><th class="py-1.5 px-2.5 text-right">VAL. DIARIO (Bs.)</th><th class="py-1.5 px-2.5 text-right">REF. USD</th><th class="py-1.5 px-2.5 text-right">MONTO BS.</th></tr></thead><tbody class="divide-y divide-slate-100"><tr><td class="py-1.5 px-2.5">${esc(desc)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(diasCol,2)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(valDiario)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtUsd(refUsd)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(montoBs)}</td></tr><tr class="bg-slate-100 font-bold border-t border-slate-200"><td class="py-1.5 px-2.5">SUBTOTAL</td><td class="py-1.5 px-2.5 font-mono text-right">-</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(valDiario)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtUsd(refUsd)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(montoBs)}</td></tr><tr class="bg-blue-700 text-white font-bold"><td class="py-1.5 px-2.5">TOTAL A PAGAR</td><td class="py-1.5 px-2.5 font-mono text-right">-</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(valDiario)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtUsd(refUsd)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(montoBs)}</td></tr></tbody></table>
   ${conNota?`<div class="px-3 pt-2 text-[10px] text-slate-500">${esc(NOTA_LEGAL_LOTTT)}</div>`:''}${firmas}
  </div>`;
 return`
  <div class="flex flex-wrap justify-between items-start gap-3 border-b border-slate-200 pb-3"><div><div class="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">CONTROL TRIBUTARIO · COMPROBANTE DE RECIBO DE NÓMINA</div><div class="font-extrabold text-base text-slate-900">${esc(cfg.empresa.nombre)}</div><div class="font-mono font-bold text-xs text-slate-700">RIF: ${esc(cfg.empresa.rif)}</div><div class="text-[11px] text-slate-500 max-w-md">${esc(cfg.empresa.direccion)}</div></div><div class="text-right font-mono text-xs space-y-0.5"><div><strong>Mes:</strong> ${esc(cfg.mesTexto)}</div><div><strong>Modalidad:</strong> ${esc(cfg.etiquetaModalidad)}</div><div><strong>Periodo:</strong> ${esc(cfg.periodo)}</div><div><strong>Val. Diario:</strong> ${fmtNum(c.salarioDiarioBs)} Bs. (${fmtUsd(c.salarioDiarioUsd)})</div><div><strong>Hábiles:</strong> ${c.diasHabilesMostrados} | <strong>Descanso:</strong> ${c.diasInhabilesMostrados}${c.diasFestivosMostrados>0?` | <strong>Festivos:</strong> ${c.diasFestivosMostrados}`:''}</div></div></div>
  <div class="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-[11px] flex flex-wrap justify-between gap-2"><span>Los montos referenciados en dólares serán convertidos a bolívares según la tasa del día publicada por el Banco Central de Venezuela.</span><span class="font-mono font-bold">Tasa BCV: ${fmtTasa(cfg.tasaBcv)}</span></div>
  <div class="border border-slate-200 rounded-lg px-3 py-2 text-[11px] font-bold flex flex-wrap gap-4"><div>TRABAJADOR: <span class="font-mono font-semibold">${esc(trab.nombre)}</span></div><div>C.I.: <span class="font-mono font-semibold">${esc(trab.ci)}</span></div><div>CARGO: <span class="font-mono font-semibold">${esc(trab.cargo)}</span></div><div>FECHA INGRESO: <span class="font-mono font-semibold">${esc(trab.fechaIngreso)}</span></div>${trab.estatus&&trab.estatus!=='ACTIVO'?`<div>ESTATUS: <span class="font-mono text-amber-800">${esc(trab.estatus)} ${trab.fechaEgreso?`(${esc(trab.fechaEgreso)})`:''}</span></div>`:''}</div>
  <div class="border border-slate-200 rounded-xl overflow-hidden"><div class="bg-slate-100 px-3 py-2 border-b border-slate-200"><div class="font-extrabold text-xs uppercase">RECIBO DE NOMINA – ${esc(cfg.etiquetaModalidad)}</div><div class="font-mono text-[11px] text-slate-600">Salario Mensual: ${fmtUsd(c.baseMensual.salario)} USD | <strong>Salario Diario: ${fmtNum(c.salarioDiarioBs)} Bs. (${fmtUsd(c.salarioDiarioUsd)})</strong> | Ref. Período: ${fmtUsd(c.subtotalNominaUsd)} USD</div></div><table class="w-full text-xs border-collapse"><thead class="bg-slate-50 text-[11px] text-slate-600 border-b border-slate-200"><tr><th class="py-1.5 px-2.5 text-left">CONCEPTO</th><th class="py-1.5 px-2.5 text-right">DÍAS</th><th class="py-1.5 px-2.5 text-right">VAL. DIARIO (Bs.)</th><th class="py-1.5 px-2.5 text-right">ASIGNACIONES (Bs.)</th><th class="py-1.5 px-2.5 text-right">DEDUCCIONES (Bs.)</th></tr></thead><tbody class="divide-y divide-slate-100">${filasNom}<tr class="bg-slate-100 font-bold border-t border-slate-200"><td class="py-1.5 px-2.5">SUBTOTAL NÓMINA</td><td class="py-1.5 px-2.5 font-mono text-right">-</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(c.salarioDiarioBs)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(c.totalAsigNominaBs)}</td><td class="py-1.5 px-2.5 font-mono text-right text-red-700">${fmtNum(c.totalDedNominaBs)}</td></tr><tr class="bg-blue-700 text-white font-bold"><td class="py-1.5 px-2.5">TOTAL A PAGAR NÓMINA (${fmtUsd(c.netoNominaUsd)})</td><td class="py-1.5 px-2.5 font-mono text-right">-</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(c.salarioDiarioBs)}</td><td class="py-1.5 px-2.5 font-mono text-right">${fmtNum(c.netoNominaBs)}</td><td class="py-1.5 px-2.5"></td></tr></tbody></table>${firmas}</div>
  ${cuadroAux(`BONO DE ALIMENTACION – ${cfg.etiquetaModalidad}`,`Cestaticket Mensual: ${fmtUsd(c.baseMensual.cestaticket)} USD | <strong>Valor Diario Cesta: ${fmtNum(c.cestaDiariaBs)} Bs. (${fmtUsd(c.cestaDiariaUsd)})</strong> | Bono ${esc(cfg.etiquetaPeriodo)}: ${fmtUsd(c.cestaPeriodoUsd)} USD`,`Bono de Ayuda Alimentaria (${cfg.etiquetaPeriodo})`,cfg.dias,c.cestaDiariaBs,c.cestaPeriodoUsd,c.cestaPeriodoBs,false)}
  ${cuadroAux(`BENEFICIOS NO SALARIALES – ${cfg.etiquetaModalidad}`,`<strong>Transporte Diario: ${fmtNum(c.transpDiariaBs)} Bs. (${fmtUsd(c.transpDiariaUsd)})</strong> | <strong>Asistencia Diario: ${fmtNum(c.asistDiariaBs)} Bs. (${fmtUsd(c.asistDiariaUsd)})</strong> | Total No Salarial ${esc(cfg.etiquetaPeriodo)}: ${fmtUsd(c.totalNoSalUsd)} USD`,`Subsidio Transporte + Asistencia (${cfg.etiquetaPeriodo})`,cfg.dias,c.transpDiariaBs+c.asistDiariaBs,c.totalNoSalUsd,c.totalNoSalBs,true)}`;
}

function renderNominaInterfaz(){
 const cfg=getConfigNomina(),empList=getTrabajadoresEmpresaActiva();
 if(empList.length&&!empList.some(t=>t.id===nomState.seleccionadoId))nomState.seleccionadoId=empList[0].id;
 Object.entries({emitir:'secEmitirNomina',empresa:'secClienteEmpresa',consultas:'secConsultas',recibos:'secRecibos'}).forEach(([k,id])=>document.getElementById(id)?.classList.toggle('hidden',nomState.panelActivo!==k));
 const consultasAbierto=nomState.panelActivo==='consultas';
 document.getElementById('subConsultasMenu')?.classList.toggle('hidden',!consultasAbierto);
 txt('iconoSubConsultas',consultasAbierto?'▾':'▸');
 Object.entries({emitir:'panelBtnEmitir',empresa:'panelBtnEmpresa',consultas:'panelBtnConsultas',recibos:'panelBtnRecibos'}).forEach(([k,id])=>{const b=document.getElementById(id);if(b)b.className=`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition cursor-pointer ${nomState.panelActivo===k?'bg-blue-700 text-white':'bg-slate-50 hover:bg-slate-100 text-slate-700'}`;});
 [['btnModo1Q','1Q'],['btnModo2Q','2Q'],['btnModoMes','MES'],['btnModoSemana','SEMANA']].forEach(([id,m])=>{const el=document.getElementById(id);if(el)el.className=`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${nomState.tipoPago===m?'bg-slate-900 text-white border-slate-900':'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'}`;});
 document.getElementById('contenedorSelectorSemana')?.classList.toggle('hidden',nomState.tipoPago!=='SEMANA');
 const sync=(id,v)=>{const el=document.getElementById(id);if(el&&document.activeElement!==el)el.value=String(v);};
 sync('selectorSemanaDelMes',nomState.semanaNumero||2);sync('selectorMesNomina',nomState.mesSeleccionado);sync('anioNomina',nomState.anioSeleccionado);
 sync('tasaBcv',nomState.tasaBcv);sync('salarioMinimoBs',nomState.salarioMinimoBs);sync('empNombre',cfg.empresa.nombre);sync('empRif',cfg.empresa.rif);sync('empDireccion',cfg.empresa.direccion);

 const optsEmp=nomState.empresas.map(e=>`<option value="${esc(e.id)}" ${e.id===cfg.empresa.id?'selected':''}>${esc(e.nombre)} (${esc(e.rif)})</option>`).join('');
 ['selectorEmpresaEmision','selectorEmpresaControlTributario'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerHTML=optsEmp;});
 const selTrab=document.getElementById('selectorTrabajadorEmision');
 if(selTrab)selTrab.innerHTML=empList.map(t=>`<option value="${esc(t.id)}" ${t.id===nomState.seleccionadoId?'selected':''}>${esc(t.nombre)} (${esc(t.ci)})</option>`).join('');

 txt('infoTopesCotizacionBadge',`Tope IVSS: ${fmtNum(cfg.topeIvssMensualBs)} Bs. (5 SM) · Tope RPE: ${fmtNum(cfg.topeRpeMensualBs)} Bs. (10 SM)`);
 const tSel=empList.find(t=>t.id===nomState.seleccionadoId)||empList[0];
 if(tSel){
  const cs=calcularReciboNom(tSel,cfg);
  txt('deduccionSsoAutoTexto',`${fmtNum(cs.ssoBs)} Bs.`);txt('baseSsoTopadaTexto',`Base sem. (${cfg.semanasCotizacion} sem): ${fmtNum(cs.baseIvssPeriodoBs)} Bs.`);
  txt('deduccionRpeAutoTexto',`${fmtNum(cs.rpeBs)} Bs.`);txt('baseRpeTopadaTexto',`Base sem. (${cfg.semanasCotizacion} sem): ${fmtNum(cs.baseRpePeriodoBs)} Bs.`);
  txt('deduccionFaovAutoTexto',`${fmtNum(cs.faovBs)} Bs.`);txt('montoFaltasAutoTexto',`Descuento: ${fmtNum(cs.descuentoFaltasBs)} Bs.`);
  txt('resumenDiasAuto',`${cs.diasHabilesMostrados} lab. / ${cs.diasInhabilesMostrados} desc.`);
  txt('infoDiasLaborables',`${cs.diasHabilesMostrados} días`);txt('infoDiasInhabiles',`${cs.diasInhabilesMostrados} días`);
  const selP=document.getElementById('selectorDeduccionPrestamo'),inpP=document.getElementById('montoPrestamoPersonalizado'),pAct=Number(tSel.prestamoBs||0);
  if(selP&&document.activeElement!==selP&&document.activeElement!==inpP){
   if([0,100,250,500,1000].includes(pAct)){selP.value=String(pAct);inpP?.classList.add('hidden');if(inpP)inpP.value='';}
   else{selP.value='custom';if(inpP){inpP.classList.remove('hidden');inpP.value=String(pAct);}}
  }
  sync('selectorFaltasInjustificadas',tSel.faltasDias||0);sync('selectorFestivosLaborados',tSel.festivosLaboradosDias||0);
 }

 txt('tituloFormTrabajador',nomState.editandoTrabajadorId?'Editar Trabajador (Retiro Voluntario / Despido / Datos)':'Agregar Trabajador (Registro Único)');
 txt('badgeEmpresaActiva',cfg.empresa.nombre);txt('resumenEmpresaPanel',cfg.empresa.nombre);txt('contadorTrabajadores',String(empList.length));
 txt('resumenFrecuencia',cfg.etiquetaCorta);txt('resumenPeriodoAuto',cfg.periodo);txt('resumenTasaAuto',fmtTasa(cfg.tasaBcv));
 txt('periodoCalculadoTexto',`${cfg.etiquetaModalidad} · ${cfg.periodo} (Base ${cfg.dias}d)`);
 txt('detalleFeriadosMes',cfg.feriadosDetectados.length?`Feriados: ${cfg.feriadosDetectados.join(', ')}`:'Sin feriados fijos en rango');
 txt('nomSubtitulo',{trabajadores:'3. Consultas · Directorio',salario:'3. Consultas · Nómina Salarial',nosalarial:'3. Consultas · Cestaticket y No Salarial'}[nomState.nomSub]||'3. Consultas · Directorio');

 const thead=document.getElementById('nomConsultaHead'),tbody=document.getElementById('tablaTrabajadoresBody');
 if(thead&&tbody){
  thead.innerHTML=nomState.nomSub==='salario'
   ?'<tr><th class="p-2.5 text-left">Trabajador</th><th class="p-2.5 text-left">Estatus</th><th class="p-2.5 text-right">Val. Diario Bs.</th><th class="p-2.5 text-right">Asig. Período (Bs.)</th><th class="p-2.5 text-right">Deducciones (Bs.)</th><th class="p-2.5 text-right">Neto Nómina (Bs.)</th><th class="p-2.5 text-left">Acciones</th></tr>'
   :nomState.nomSub==='nosalarial'
   ?'<tr><th class="p-2.5 text-left">Trabajador</th><th class="p-2.5 text-left">C.I.</th><th class="p-2.5 text-right">Cesta Diario Bs.</th><th class="p-2.5 text-right">Cesta Período (Bs.)</th><th class="p-2.5 text-right">No Sal. Diario Bs.</th><th class="p-2.5 text-right">Total No Salarial (Bs.)</th><th class="p-2.5 text-left">Acciones</th></tr>'
   :'<tr><th class="p-2.5 text-left">Trabajador</th><th class="p-2.5 text-left">C.I.</th><th class="p-2.5 text-left">Estatus</th><th class="p-2.5 text-right">Val. Diario Bs.</th><th class="p-2.5 text-right">Neto Nómina (Bs.)</th><th class="p-2.5 text-right">Total General (Bs.)</th><th class="p-2.5 text-left">Acciones</th></tr>';

  tbody.innerHTML=empList.map(t=>{
   const c=calcularReciboNom(t,cfg),id=esc(t.id);
   const est=t.estatus==='RETIRO_VOLUNTARIO'?'<span class="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">Retiro Vol.</span>':t.estatus==='DESPIDO'?'<span class="text-[10px] font-bold bg-red-100 text-red-800 px-2 py-0.5 rounded-full">Despido</span>':'<span class="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">Activo</span>';
   const acc=`<td class="p-2.5 whitespace-nowrap space-x-1"><button type="button" onclick="editarAjustesTrabajador('${id}')" class="bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer">Feriados/Prést.</button><button type="button" onclick="cargarTrabajadorEnFormulario('${id}')" class="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer">Editar</button><button type="button" onclick="verReciboTrabajador('${id}')" class="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer">Recibo</button><button type="button" onclick="exportarPdfTrabajadorPorId('${id}')" class="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer">PDF</button></td>`;
   if(nomState.nomSub==='salario')return`<tr><td class="p-2.5 font-semibold">${esc(t.nombre)}</td><td class="p-2.5">${est}</td><td class="p-2.5 font-mono text-right">${fmtNum(c.salarioDiarioBs)}</td><td class="p-2.5 font-mono text-right">${fmtNum(c.totalAsigNominaBs)}</td><td class="p-2.5 font-mono text-right text-red-700">${fmtNum(c.totalDedNominaBs)}</td><td class="p-2.5 font-mono text-right font-bold">${fmtNum(c.netoNominaBs)}</td>${acc}</tr>`;
   if(nomState.nomSub==='nosalarial')return`<tr><td class="p-2.5 font-semibold">${esc(t.nombre)}</td><td class="p-2.5 font-mono">${esc(t.ci)}</td><td class="p-2.5 font-mono text-right">${fmtNum(c.cestaDiariaBs)}</td><td class="p-2.5 font-mono text-right">${fmtNum(c.cestaPeriodoBs)}</td><td class="p-2.5 font-mono text-right">${fmtNum(c.transpDiariaBs+c.asistDiariaBs)}</td><td class="p-2.5 font-mono text-right font-bold">${fmtNum(c.cestaPeriodoBs+c.totalNoSalBs)}</td>${acc}</tr>`;
   return`<tr><td class="p-2.5 font-semibold">${esc(t.nombre)}</td><td class="p-2.5 font-mono">${esc(t.ci)}</td><td class="p-2.5">${est}</td><td class="p-2.5 font-mono text-right">${fmtNum(c.salarioDiarioBs)}</td><td class="p-2.5 font-mono text-right">${fmtNum(c.netoNominaBs)}</td><td class="p-2.5 font-mono text-right font-bold">${fmtNum(c.totalGeneralBs)}</td>${acc}</tr>`;
  }).join('');
 }

 [['btnModoVistaReciboIndividual','individual'],['btnModoVistaReciboGeneral','general']].forEach(([id,m])=>{const b=document.getElementById(id);if(b)b.className=`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${nomState.modoVistaRecibo===m?'bg-blue-700 text-white':'bg-slate-100 hover:bg-slate-200 text-slate-700'}`;});
 const prev=document.getElementById('vistaPreviaRecibo');
 if(prev)prev.innerHTML=renderVistaPreviaControlTributario(empList,cfg,nomState.modoVistaRecibo);
}

function dibujarBloquePdf(doc,{titulo,refLinea,columnas,filas,subtotalCols,totalCols,yInicio,notaLegal,incluirFirmas}){
 const x0=12,w=192;let y=yInicio;
 const row=(vals,bg,fg,bold,sz=7.0,h=5.5)=>{
  if(bg)doc.setFillColor(...bg);doc.rect(x0,y,w,h,bg?'FD':'S');
  doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(sz);
  vals.forEach((v,i)=>{const c=columnas[i],s=String(v??'');if(!s&&!bg)return;doc.setTextColor(...(i===4&&s.startsWith('(')?[185,28,28]:fg));doc.text(s,c.align==='right'?x0+c.x+c.w-1.5:x0+c.x+1.5,y+h*0.7,c.align==='right'?{align:'right'}:undefined);});
  y+=h;
 };
 doc.setFillColor(241,245,249);doc.setDrawColor(203,213,225);doc.rect(x0,y,w,9.5,'FD');
 doc.setFont('helvetica','bold');doc.setFontSize(8.2);doc.setTextColor(15,23,42);doc.text(titulo,x0+2.5,y+3.8);
 doc.setFont('helvetica','normal');doc.setFontSize(6.9);doc.setTextColor(71,85,105);doc.text(refLinea,x0+2.5,y+7.8);y+=9.5;
 row(columnas.map(c=>c.label),[248,250,252],[51,65,85],true,6.7,6);
 filas.forEach(f=>row(f,null,[15,23,42],false,7.0,5.5));
 row(subtotalCols,[241,245,249],[15,23,42],true,7.0,5.8);
 row(totalCols,[29,78,216],[255,255,255],true,7.1,6.2);
 if(notaLegal){doc.setFont('helvetica','normal');doc.setFontSize(6.2);doc.setTextColor(100,116,139);const l=doc.splitTextToSize(notaLegal,w-4);doc.text(l,x0+2,y+3);y+=l.length*2.7+1;}
 if(incluirFirmas){
  y+=8;doc.setDrawColor(100,116,139);doc.setFont('helvetica','bold');doc.setFontSize(6.5);doc.setTextColor(15,23,42);
  doc.line(x0+10,y,x0+62,y);doc.text('FIRMA TRABAJADOR',x0+36,y+3.5,{align:'center'});
  doc.setLineDashPattern([1.5,1.5],0);doc.rect(x0+84,y-5.5,22,8.5);doc.setLineDashPattern([],0);doc.text('HUELLA',x0+95,y-0.5,{align:'center'});
  doc.line(x0+128,y,x0+180,y);doc.text('FIRMA ADMINISTRACION',x0+154,y+3.5,{align:'center'});y+=6.5;
 }
 return y+3.5;
}

function exportarPdfRecibosNom(lista,archivo){
 if(!window.jspdf?.jsPDF){setEstadoBadge('Error: jsPDF no cargó',true);alert('No se pudo cargar la librería jsPDF.');return;}
 if(!Array.isArray(lista)||!lista.length){setEstadoBadge('Sin trabajadores para PDF',true);return;}
 const{jsPDF}=window.jspdf,doc=new jsPDF({orientation:'portrait',unit:'mm',format:'letter'}),cfg=getConfigNomina();
 const cols5=[{label:'CONCEPTO',x:0,w:86,align:'left'},{label:'DÍAS',x:86,w:18,align:'right'},{label:'VAL. DIARIO Bs.',x:104,w:26,align:'right'},{label:'ASIGNACIONES (Bs.)',x:130,w:31,align:'right'},{label:'DEDUCCIONES (Bs.)',x:161,w:31,align:'right'}];
 const colsAux=[{label:'CONCEPTO',x:0,w:94,align:'left'},{label:'DÍAS',x:94,w:16,align:'right'},{label:'VAL. DIARIO Bs.',x:110,w:26,align:'right'},{label:'REF. USD',x:136,w:25,align:'right'},{label:'MONTO BS.',x:161,w:31,align:'right'}];
 lista.forEach((t,idx)=>{
  if(!t)return;if(idx>0)doc.addPage('letter','portrait');
  const c=calcularReciboNom(t,cfg);
  doc.setFont('helvetica','bold');doc.setFontSize(10.5);doc.setTextColor(15,23,42);doc.text(cfg.empresa.nombre,12,12);
  doc.setFontSize(8);doc.text(`RIF: ${cfg.empresa.rif}`,12,16.5);
  doc.setFont('helvetica','normal');doc.setFontSize(7.2);doc.setTextColor(71,85,105);doc.text(doc.splitTextToSize(cfg.empresa.direccion,125),12,20.5);
  doc.setFont('helvetica','bold');doc.setFontSize(7.6);doc.setTextColor(15,23,42);
  doc.text(`Mes: ${cfg.mesTexto} (${cfg.tipoPago})`,204,12,{align:'right'});doc.text(`Periodo: ${cfg.periodo}`,204,16.5,{align:'right'});
  let y=27.5;
  doc.setFillColor(248,250,252);doc.setDrawColor(203,213,225);doc.rect(12,y,192,6.2,'FD');
  doc.setFont('helvetica','normal');doc.setFontSize(7);doc.text('Los montos referenciados en dólares serán convertidos a bolívares según la tasa del día publicada por el Banco Central de Venezuela.',14,y+4.1);
  doc.setFont('helvetica','bold');doc.text(`Tasa BCV: ${fmtTasa(cfg.tasaBcv)}`,202,y+4.1,{align:'right'});
  y+=7.5;doc.rect(12,y,192,6.2,'S');doc.setFontSize(7.1);
  doc.text(`TRABAJADOR: ${t.nombre}   |   C.I.: ${t.ci}   |   CARGO: ${t.cargo}   |   INGRESO: ${t.fechaIngreso}`,14,y+4.1);
  y+=8.2;
  const fNom=c.nominaRows.map(r=>{const d=r.esDeduccion||Number(r.bs)<0;return[r.concepto,r.dias!=null?fmtNum(r.dias,2):'-',r.diarioBs!=null?fmtNum(r.diarioBs):'-',d?'-':fmtNum(r.bs),d?fmtNum(-Math.abs(Number(r.bs))):'-'];});
  y=dibujarBloquePdf(doc,{titulo:`RECIBO DE NOMINA – ${cfg.etiquetaModalidad}`,refLinea:`Salario Mensual: ${fmtUsd(c.baseMensual.salario)} USD | Salario Diario: ${fmtNum(c.salarioDiarioBs)} Bs. (${fmtUsd(c.salarioDiarioUsd)}) | Hábiles: ${c.diasHabilesMostrados} | Descanso: ${c.diasInhabilesMostrados}${c.diasFestivosMostrados>0?` | Festivos: ${c.diasFestivosMostrados}`:''}`,columnas:cols5,filas:fNom,subtotalCols:['SUBTOTAL NÓMINA','-',fmtNum(c.salarioDiarioBs),fmtNum(c.totalAsigNominaBs),fmtNum(c.totalDedNominaBs)],totalCols:[`TOTAL A PAGAR NÓMINA (${fmtUsd(c.netoNominaUsd)})`,'-',fmtNum(c.salarioDiarioBs),fmtNum(c.netoNominaBs),''],yInicio:y,notaLegal:'',incluirFirmas:true});
  y=dibujarBloquePdf(doc,{titulo:`BONO DE ALIMENTACION – ${cfg.etiquetaModalidad}`,refLinea:`Cestaticket Mensual: ${fmtUsd(c.baseMensual.cestaticket)} USD | Valor Diario Cesta: ${fmtNum(c.cestaDiariaBs)} Bs. (${fmtUsd(c.cestaDiariaUsd)}) | Bono ${cfg.etiquetaPeriodo}: ${fmtUsd(c.cestaPeriodoUsd)} USD`,columnas:colsAux,filas:[[`Bono de Ayuda Alimentaria (${cfg.etiquetaPeriodo})`,fmtNum(cfg.dias,2),fmtNum(c.cestaDiariaBs),fmtUsd(c.cestaPeriodoUsd),fmtNum(c.cestaPeriodoBs)]],subtotalCols:['SUBTOTAL','-',fmtNum(c.cestaDiariaBs),fmtUsd(c.cestaPeriodoUsd),fmtNum(c.cestaPeriodoBs)],totalCols:['TOTAL A PAGAR BONO ALIMENTACIÓN','-',fmtNum(c.cestaDiariaBs),fmtUsd(c.cestaPeriodoUsd),fmtNum(c.cestaPeriodoBs)],yInicio:y,notaLegal:'',incluirFirmas:true});
  dibujarBloquePdf(doc,{titulo:`BENEFICIOS NO SALARIALES – ${cfg.etiquetaModalidad}`,refLinea:`Transporte Diario: ${fmtNum(c.transpDiariaBs)} Bs. (${fmtUsd(c.transpDiariaUsd)}) | Asistencia Diario: ${fmtNum(c.asistDiariaBs)} Bs. (${fmtUsd(c.asistDiariaUsd)}) | Período: ${fmtUsd(c.totalNoSalUsd)} USD`,columnas:colsAux,filas:[['Subsidio por Transporte',fmtNum(cfg.dias,2),fmtNum(c.transpDiariaBs),fmtUsd(c.transpPeriodoUsd),fmtNum(c.transpPeriodoBs)],['Subsidio por Asistencia',fmtNum(cfg.dias,2),fmtNum(c.asistDiariaBs),fmtUsd(c.asistPeriodoUsd),fmtNum(c.asistPeriodoBs)]],subtotalCols:['SUBTOTAL','-',fmtNum(c.transpDiariaBs+c.asistDiariaBs),fmtUsd(c.totalNoSalUsd),fmtNum(c.totalNoSalBs)],totalCols:['TOTAL A PAGAR BENEFICIOS NO SALARIALES','-',fmtNum(c.transpDiariaBs+c.asistDiariaBs),fmtUsd(c.totalNoSalUsd),fmtNum(c.totalNoSalBs)],yInicio:y,notaLegal:NOTA_LEGAL_LOTTT,incluirFirmas:true});
 });
 doc.save(archivo);setEstadoBadge(`PDF generado: ${archivo}`);
}

function exportarPdfResumenPeriodoNom(lista,archivo){
 if(!window.jspdf?.jsPDF){setEstadoBadge('Error: jsPDF no cargó',true);alert('No se pudo cargar la librería jsPDF.');return;}
 if(!Array.isArray(lista)||!lista.length){setEstadoBadge('Sin trabajadores para resumen',true);return;}
 const{jsPDF}=window.jspdf,doc=new jsPDF({orientation:'portrait',unit:'mm',format:'letter'}),cfg=getConfigNomina();
 doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor(15,23,42);doc.text(cfg.empresa.nombre,12,13);
 doc.setFontSize(8.5);doc.text(`RIF: ${cfg.empresa.rif}  |  RESUMEN DE NÓMINA – ${cfg.etiquetaModalidad}`,12,18);
 doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(71,85,105);doc.text(`Período: ${cfg.periodo}   |   Tasa BCV: ${fmtTasa(cfg.tasaBcv)}`,12,23);
 const x0=12,w=192;let y=28,sSal=0,sNeto=0,sCesta=0,sNoSal=0,sTot=0;
 const cols=[{label:'TRABAJADOR / C.I.',x:0,w:56,align:'left'},{label:'VAL. DIARIO',x:56,w:22,align:'right'},{label:'SAL. PER. USD',x:78,w:20,align:'right'},{label:'NETO NÓM. Bs.',x:98,w:24,align:'right'},{label:'CESTA Bs.',x:122,w:22,align:'right'},{label:'NO SAL. Bs.',x:144,w:22,align:'right'},{label:'TOTAL Bs.',x:166,w:26,align:'right'}];
 const put=(arr,h,py)=>arr.forEach((v,i)=>doc.text(v,cols[i].align==='right'?x0+cols[i].x+cols[i].w-1.5:x0+cols[i].x+1.5,y+py,cols[i].align==='right'?{align:'right'}:undefined));
 doc.setFillColor(241,245,249);doc.setDrawColor(203,213,225);doc.rect(x0,y,w,6.5,'FD');
 doc.setFont('helvetica','bold');doc.setFontSize(6.6);doc.setTextColor(51,65,85);put(cols.map(c=>c.label),6.5,4.3);y+=6.5;
 doc.setFont('helvetica','normal');doc.setFontSize(7.0);doc.setTextColor(15,23,42);
 lista.forEach(t=>{
  if(y>248){doc.addPage('letter','portrait');y=16;}
  const c=calcularReciboNom(t,cfg);sSal+=c.salPeriodoUsd;sNeto+=c.netoNominaBs;sCesta+=c.cestaPeriodoBs;sNoSal+=c.totalNoSalBs;sTot+=c.totalGeneralBs;
  doc.rect(x0,y,w,6.2,'S');
  put([doc.splitTextToSize(`${t.nombre} (${t.ci})`,53)[0],fmtNum(c.salarioDiarioBs),fmtUsd(c.salPeriodoUsd),fmtNum(c.netoNominaBs),fmtNum(c.cestaPeriodoBs),fmtNum(c.totalNoSalBs),fmtNum(c.totalGeneralBs)],6.2,4.1);
  y+=6.2;
 });
 doc.setFillColor(29,78,216);doc.rect(x0,y,w,7,'FD');doc.setFont('helvetica','bold');doc.setFontSize(7.0);doc.setTextColor(255,255,255);
 put([`TOTAL GENERAL (${lista.length} TRAB.)`,'-',fmtUsd(sSal),fmtNum(sNeto),fmtNum(sCesta),fmtNum(sNoSal),fmtNum(sTot)],7,4.6);
 doc.save(archivo);setEstadoBadge(`Resumen PDF generado: ${archivo}`);
}

function vincularEventosNomina(){
 if(nominaEventosVinculados)return;nominaEventosVinculados=true;
 const on=(id,ev,fn)=>document.getElementById(id)?.addEventListener(ev,fn);
 ['panelBtnEmitir','panelBtnEmpresa','panelBtnConsultas','panelBtnRecibos'].forEach(id=>on(id,'click',()=>{const p=document.getElementById(id)?.dataset.panel;if(p)selectNominaPanel(p);}));
 document.querySelectorAll('.nom-sub-btn').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.sub)selectNominaSubdivision(b.dataset.sub);}));

 const cambiarEmpresa=empId=>{nomState.empresaActivaId=empId;nomState.editandoTrabajadorId=null;aplicarConfigEmpresa(empId);guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge(`Empresa: ${getEmpresaActiva().nombre}`);};
 on('selectorEmpresaEmision','change',e=>cambiarEmpresa(e.target.value));
 on('selectorEmpresaControlTributario','change',e=>{cambiarEmpresa(e.target.value);const emp=getEmpresaActiva();val('empNombre',emp.nombre);val('empRif',emp.rif);val('empDireccion',emp.direccion);});

 on('selectorMesNomina','change',e=>{nomState.mesSeleccionado=Number(e.target.value);guardarConfiguracionNomina(true);setEstadoBadge(`Mes: ${NOMBRES_MESES[nomState.mesSeleccionado]} ${nomState.anioSeleccionado}`);});
 on('anioNomina','input',e=>{const v=Number(e.target.value);if(v>=1900&&v<=2099){nomState.anioSeleccionado=v;guardarConfiguracionNomina(true);}});
 [['btnModo1Q','1Q'],['btnModo2Q','2Q'],['btnModoMes','MES'],['btnModoSemana','SEMANA']].forEach(([id,m])=>on(id,'click',()=>{nomState.tipoPago=m;guardarConfiguracionNomina(true);setEstadoBadge(`${m} · ${NOMBRES_MESES[nomState.mesSeleccionado]} ${nomState.anioSeleccionado}`);}));
 on('selectorSemanaDelMes','change',e=>{nomState.tipoPago='SEMANA';nomState.semanaNumero=Number(e.target.value||1);guardarConfiguracionNomina(true);});
 on('tasaBcv','input',e=>{const n=Number(e.target.value);nomState.tasaBcv=Number.isFinite(n)&&n>=0?n:0;guardarConfiguracionNomina(true);});
 on('salarioMinimoBs','input',e=>{const n=Number(e.target.value);nomState.salarioMinimoBs=Number.isFinite(n)&&n>=0?n:0;guardarConfiguracionNomina(true);});
 ['btnGuardarConfigNomina','btnGuardarPeriodoTasa','btnGuardarParametrosNomina'].forEach(id=>on(id,'click',()=>guardarConfiguracionNomina(false)));

 on('selectorTrabajadorEmision','change',e=>{nomState.seleccionadoId=e.target.value;guardarEstadoNomina();renderNominaInterfaz();});
 on('selectorDeduccionPrestamo','change',e=>document.getElementById('montoPrestamoPersonalizado')?.classList.toggle('hidden',e.target.value!=='custom'));

 on('btnAplicarAjustesTrabajador','click',()=>{
  const t=nomState.trabajadores.find(x=>x.id===nomState.seleccionadoId);if(!t)return;
  const p=document.getElementById('selectorDeduccionPrestamo')?.value||'0';
  t.prestamoBs=p==='custom'?Math.max(0,Number(document.getElementById('montoPrestamoPersonalizado')?.value||0)):Math.max(0,Number(p));
  t.faltasDias=Math.max(0,Number(document.getElementById('selectorFaltasInjustificadas')?.value||0));
  t.festivosLaboradosDias=Math.max(0,Number(document.getElementById('selectorFestivosLaborados')?.value||0));
  guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge(`Ajustes guardados para ${t.nombre}`);
 });

 on('btnLimpiarFormTrabajador','click',()=>{limpiarFormularioTrabajador();setEstadoBadge('Formulario listo para nuevo trabajador');});

 on('btnGuardarTrabajador','click',()=>{
  const nombre=(document.getElementById('trabNombre')?.value||'').trim().toUpperCase(),ci=(document.getElementById('trabCi')?.value||'').trim().toUpperCase();
  if(!nombre||!ci){setEstadoBadge('Completa Nombre y C.I. del trabajador',true);return;}
  const emp=getEmpresaActiva(),base=(nomState.editandoTrabajadorId&&nomState.trabajadores.find(x=>x.id===nomState.editandoTrabajadorId))||nomState.trabajadores.find(x=>x.ci===ci&&(!x.empresaId||x.empresaId===emp.id));
  const reg={
   id:base?base.id:uid(),empresaId:emp.id,nombre,ci,
   cargo:((document.getElementById('trabCargo')?.value||'').trim()||base?.cargo||'TRABAJADOR').toUpperCase(),
   fechaIngreso:(document.getElementById('trabIngreso')?.value||'').trim()||base?.fechaIngreso||'01/01/2024',
   estatus:document.getElementById('trabEstatus')?.value||'ACTIVO',fechaEgreso:(document.getElementById('trabEgreso')?.value||'').trim(),
   baseMensual:{
    salario:Math.max(0,Number(document.getElementById('baseSalarioUsd')?.value||base?.baseMensual?.salario||100)),
    cestaticket:Math.max(0,Number(document.getElementById('baseCestaticketUsd')?.value||base?.baseMensual?.cestaticket||100)),
    transporte:Math.max(0,Number(document.getElementById('baseTransporteUsd')?.value||base?.baseMensual?.transporte||40)),
    asistencia:Math.max(0,Number(document.getElementById('baseAsistenciaUsd')?.value||base?.baseMensual?.asistencia||40))
   },
   extraUsd:Math.max(0,Number(document.getElementById('extraUsd')?.value??base?.extraUsd??0)),
   prestamoBs:base?.prestamoBs??0,faltasDias:base?.faltasDias??0,festivosLaboradosDias:base?.festivosLaboradosDias??0
  };
  const idx=nomState.trabajadores.findIndex(x=>x.id===reg.id);
  if(idx>=0)nomState.trabajadores[idx]=reg;else nomState.trabajadores.push(reg);
  nomState.editandoTrabajadorId=null;nomState.seleccionadoId=reg.id;
  guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge(base?`Trabajador actualizado: ${reg.nombre}`:`Trabajador agregado: ${reg.nombre}`);
 });

 ['btnCargarMasivaTrabajadores','btnProcesarCargaMasiva'].forEach(id=>on(id,'click',()=>{
  const area=document.getElementById('textoCargaMasivaTrabajadores')||document.getElementById('inputCargaMasiva');
  const modo=document.getElementById('modoCargaMasiva')?.value||'upsert';
  cargarTrabajadoresMasivo(area?area.value:'',modo);if(area)area.value='';
 }));

 on('btnGuardarEmpresa','click',()=>{
  const nombre=(document.getElementById('empNombre')?.value||'').trim().toUpperCase();if(!nombre)return;
  const act=getEmpresaActiva(),upd={id:act.id||`emp_${uid()}`,nombre,rif:((document.getElementById('empRif')?.value||'').trim()||'J-00000000-0').toUpperCase(),direccion:(document.getElementById('empDireccion')?.value||'').trim()||'Maracaibo, Estado Zulia, Venezuela'};
  const idx=nomState.empresas.findIndex(e=>e.id===upd.id);
  if(idx>=0)nomState.empresas[idx]=upd;else nomState.empresas.push(upd);
  nomState.empresaActivaId=upd.id;guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge(`Empresa guardada: ${upd.nombre}`);
 });

 on('btnModoVistaReciboIndividual','click',()=>{nomState.modoVistaRecibo='individual';guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge('Vista: Recibo por Persona');});
 on('btnModoVistaReciboGeneral','click',()=>{nomState.modoVistaRecibo='general';guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge('Vista: Recibo General Empresa');});

 const pdfSuffix=()=>{const cfg=getConfigNomina();return`${cfg.empresa.rif}_${cfg.mesTexto.replace(/\s+/g,'_')}_${cfg.tipoPago}.pdf`;};
 on('btnPdfReciboActual','click',()=>{const l=getTrabajadoresEmpresaActiva(),t=l.find(x=>x.id===nomState.seleccionadoId)||l[0];if(t)exportarPdfRecibosNom([t],`Recibo_${t.ci.replace(/[^a-zA-Z0-9_-]/g,'_')}.pdf`);});
 on('btnPdfRecibosTodos','click',()=>exportarPdfRecibosNom(getTrabajadoresEmpresaActiva(),`Recibos_${pdfSuffix()}`));
 on('btnPdfResumenPeriodo','click',()=>exportarPdfResumenPeriodoNom(getTrabajadoresEmpresaActiva(),`Resumen_${pdfSuffix()}`));
 on('btnDescargarPdfVistaActual','click',()=>{
  const l=getTrabajadoresEmpresaActiva();
  if(nomState.modoVistaRecibo==='general')exportarPdfResumenPeriodoNom(l,`Resumen_${pdfSuffix()}`);
  else{const t=l.find(x=>x.id===nomState.seleccionadoId)||l[0];if(t)exportarPdfRecibosNom([t],`Recibo_${t.ci.replace(/[^a-zA-Z0-9_-]/g,'_')}.pdf`);}
 });

 on('btnRestaurarEjemplo','click',()=>{
  nomState.empresas=obtenerClientesDesdeControlTributario();nomState.trabajadores=clone(trabajadoresIniciales);
  nomState.editandoTrabajadorId=null;nomState.empresaActivaId=nomState.empresas[0].id;nomState.seleccionadoId=nomState.trabajadores[0].id;
  guardarEstadoNomina();renderNominaInterfaz();setEstadoBadge('Datos de ejemplo cargados');
 });
}

function iniciarModuloNomina(){
 try{cargarEstadoNomina();vincularEventosNomina();renderNominaInterfaz();setEstadoBadge('Listo');}
 catch(err){console.error('Error iniciando módulo de nómina:',err);setEstadoBadge('Error al iniciar JS',true);}
}

document.readyState==='loading'?document.addEventListener('DOMContentLoaded',iniciarModuloNomina):iniciarModuloNomina();