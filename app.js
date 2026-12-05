/* Pocket Jesus / Pocket Satan — MVP (Spanish, no deps) */
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
const store = {
 get(k, d){ try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
 set(k, v){ localStorage.setItem(k, JSON.stringify(v)); }
};

const state = {
 dayOpen: store.get('pj_dayOpen', 0),
 light: store.get('pj_light', 12),
 jesusDay: store.get('pj_jesusDay', 1),
 fire: store.get('pj_fire', 18),
 opened: store.get('pj_opened', []),
 readingIdx: 0,
 familyIdx: 0,
 satanIdx: 0,
 memory: null,
 breathTimer: null,
 breathPhase: 0
};

function save(){
 store.set('pj_dayOpen', state.dayOpen);
 store.set('pj_light', state.light);
 store.set('pj_jesusDay', state.jesusDay);
 store.set('pj_fire', state.fire);
 store.set('pj_opened', state.opened);
}

function clamp(n,a,b){ return Math.max(a, Math.min(b,n)); }

function showScreen(id){
 $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
 window.scrollTo({top:0, behavior:'smooth'});
 const dark = id === 'screen-satan';
 document.body.style.background = dark ? '#1a141d' : '';
 const tb = $('.topbar');
 tb.style.background = dark ? 'rgba(26,20,29,.92)' : '';
 tb.style.borderBottomColor = dark ? '#3a2848' : '';
 $('.brand-name').style.color = dark ? '#f2e3bf' : '';
 $('.brand-mark').style.background = dark ? '#3a2440' : '';
}

/* -------- DATA (RV1909, public domain) -------- */
const DAYS = [
 {d:1, ref:'Isaías 9:6', verse:'“Porque un niño nos es nacido, hijo nos es dado; y el principado sobre su hombro.”', simple:'Dios prometió un niño que traería luz y paz. La esperanza llegó en algo pequeño.', action:'Enciende una luz en casa y di: “Hoy empieza la esperanza”.', game:'Juego: Respira con Luz 5 veces juntos.'},
 {d:2, ref:'San Lucas 2:10', verse:'“No temáis; porque he aquí os doy nuevas de gran gozo, que será para todo el pueblo.”', simple:'La buena noticia es para todos: para la abuela, para el nieto, para ti.', action:'Cuenta una noticia buena que te pasó este año.', game:'Juego: dibuja algo que te dé gozo.'},
 {d:3, ref:'San Lucas 2:11', verse:'“Os ha nacido hoy, en la ciudad de David, un Salvador, que es CRISTO el Señor.”', simple:'Navidad celebra un nacimiento. Lo más grande llegó como algo tierno.', action:'Abraza a alguien 10 segundos y deséale paz.', game:'Juego: arma el pesebre con colores.'},
 {d:4, ref:'San Mateo 5:9', verse:'“Bienaventurados los pacificadores: porque ellos serán llamados hijos de Dios.”', simple:'Hacer la paz es algo valiente y hermoso.', action:'Piensa en alguien y mándale un mensaje bonito.', game:'Juego: Memorama de la luz.'},
 {d:5, ref:'Salmos 23:1', verse:'“Jehová es mi pastor; nada me faltará.”', simple:'Dios cuida de ti como un pastor cuida de sus ovejas.', action:'Di en voz alta: “Hoy tengo lo que necesito”.', game:'Juego: Respira con Luz y suelta los hombros.'},
 {d:6, ref:'Salmos 23:4', verse:'“Aunque ande en valle de sombra de muerte, no temeré mal alguno; porque tú estarás conmigo.”', simple:'Cuando hay miedo, no estás solo. Hay compañía.', action:'Pregúntale al otro: “¿Qué te da miedo?” y solo escucha.', game:'Juego: colorea un lugar seguro.'},
 {d:7, ref:'Juan 13:34', verse:'“Que os améis unos á otros: como os he amado.”', simple:'Amar no es perfecto: es elegir cuidar.', action:'Haz un favor pequeño sin que te lo pidan.', game:'Juego: Memorama de la luz.'},
 {d:8, ref:'1 Corintios 13:4', verse:'“La caridad es sufrida, es benigna; la caridad no tiene envidia…”', simple:'El amor es paciente y amable. Se nota en lo chiquito.', action:'Practica paciencia una vez hoy (en la fila, en el tráfico, en casa).', game:'Juego: Respira con Luz antes de responder.'},
 {d:9, ref:'Filipenses 4:6', verse:'“Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios.”', simple:'Cuando te preocupas, puedes hablar con Dios como con un amigo.', action:'Cada uno diga una cosa que le preocupa y otra que agradece.', game:'Juego: sopla la burbuja de calma.'},
 {d:10, ref:'Josué 1:9', verse:'“Esfuérzate y sé valiente; no temas ni desmayes, porque Jehová tu Dios será contigo.”', simple:'Ser valiente no es no tener miedo: es dar un paso con miedo.', action:'Cuenta un momento en que fuiste valiente.', game:'Juego: dibuja tu “capa de valor”.'},
 {d:11, ref:'Proverbios 17:6', verse:'“Corona de los viejos son los hijos de los hijos.”', simple:'Los nietos son un tesoro para los abuelos.', action:'Abuela y nieto: tómense una foto juntos.', game:'Juego: colorea un corazón para regalar.'},
 {d:12, ref:'Salmos 118:24', verse:'“Este es el día que hizo Jehová: nos gozaremos y alegraremos en él.”', simple:'Hoy es un regalo. No hace falta que sea perfecto.', action:'Baila una canción juntos por 30 segundos.', game:'Juego: Memorama de la luz.'},
 {d:13, ref:'San Mateo 11:28', verse:'“Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar.”', simple:'Cuando estás cansado, puedes descansar. Pedir descanso también es fe.', action:'Siéntense juntos y descansen 1 minuto en silencio.', game:'Juego: Respira con Luz.'},
 {d:14, ref:'Romanos 12:12', verse:'“Gozosos en la esperanza; sufridos en la tribulación; constantes en la oración.”', simple:'La esperanza se practica un poquito cada día.', action:'Digan una cosa buena que esperan para mañana.', game:'Juego: dibuja tu esperanza.'},
 {d:15, ref:'Gálatas 5:22', verse:'“Mas el fruto del Espíritu es: caridad, gozo, paz, tolerancia, benignidad, bondad, fe.”', simple:'Las cosas buenas crecen como fruta cuando las cuidamos.', action:'Elige una fruta del espíritu para practicar hoy (paz, bondad, alegría…).', game:'Juego: Memorama de la luz.'},
 {d:16, ref:'Efesios 4:32', verse:'“Sed los unos con los otros benignos, misericordiosos, perdonándoos los unos a los otros.”', simple:'Perdonar suelta el corazón. Ser amable también sana.', action:'Di “gracias” o “te perdono” por algo pequeño.', game:'Juego: Respira y suelta.'},
 {d:17, ref:'Colosenses 3:14', verse:'“Y sobre todas estas cosas vestíos de caridad, la cual es el vínculo de la perfección.”', simple:'El amor es lo que une a la familia, como un hilo dorado.', action:'Hagan una lista de 3 cosas que aman de su familia.', game:'Juego: dibujen su familia.'},
 {d:18, ref:'Números 6:24', verse:'“Jehová te bendiga, y te guarde.”', simple:'Una bendición es un deseo bonito dicho con amor.', action:'La abuela bendice al nieto con sus palabras, y el nieto a la abuela.', game:'Juego: manda una bendición por WhatsApp.'},
 {d:19, ref:'Salmos 46:1', verse:'“Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.”', simple:'Dios es como un refugio seguro en la tormenta.', action:'Construyan un “refugio” con cojines y cuenten un cuento dentro.', game:'Juego: colorea tu refugio.'},
 {d:20, ref:'Isaías 40:31', verse:'“Los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas.”', simple:'Descansar y confiar también da fuerzas nuevas.', action:'Estiren los brazos como alas y respiren profundo 3 veces.', game:'Juego: Respira con Luz.'},
 {d:21, ref:'San Mateo 6:34', verse:'“No os congojéis por el día de mañana; que el día de mañana traerá su fatiga.”', simple:'Hoy es suficiente. Mañana puede esperar.', action:'Nombra una sola cosa bonita de hoy.', game:'Juego: dibuja “mi día de hoy”.'},
 {d:22, ref:'Juan 8:12', verse:'“Yo soy la luz del mundo: el que me sigue, no andará en tinieblas.”', simple:'La luz ayuda a ver el camino. Seguir la luz es dar un paso a la vez.', action:'Caminen juntos por la casa con una lucecita.', game:'Juego: Memorama de la luz.'},
 {d:23, ref:'San Lucas 1:37', verse:'“Porque ninguna cosa es imposible para Dios.”', simple:'Hay cosas que parecen difíciles, pero la esperanza abre puertas.', action:'Pide un deseo bueno para tu familia.', game:'Juego: colorea una estrella de deseo.'},
 {d:24, ref:'Salmos 133:1', verse:'“¡Mirad cuán bueno y cuán delicioso es habitar los hermanos juntos en armonía!”', simple:'Estar juntos, en paz, es un regalo. Eso es Navidad.', action:'Cenen juntos y den gracias por una cosa cada uno.', game:'Juego: foto familiar + abrazo final.'}
];

const FEELINGS = [
 {k:'paz', label:' Paz', ref:'Filipenses 4:6', text:'“Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios.”', simple:'Cuando te preocupas, puedes hablar con Dios como con un amigo. No tienes que cargar sola.'},
 {k:'triste', label:' Tristeza', ref:'Salmos 34:18', text:'“Cercano está Jehová a los quebrantados de corazón.”', simple:'Cuando duele el corazón, Dios no está lejos. Está cerquita.'},
 {k:'miedo', label:'️ Miedo', ref:'Salmos 23:4', text:'“No temeré mal alguno; porque tú estarás conmigo.”', simple:'Sentir miedo es humano. No caminar solo es la promesa.'},
 {k:'gratitud', label:' Gratitud', ref:'Salmos 118:24', text:'“Este es el día que hizo Jehová: nos gozaremos y alegraremos en él.”', simple:'Hoy, tal como es, tiene algo que agradecer.'},
 {k:'fuerza', label:' Fuerza', ref:'Isaías 40:31', text:'“Los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas.”', simple:'Cuando estás cansada, la fuerza puede volver poco a poco.'},
 {k:'familia', label:' Familia', ref:'Salmos 133:1', text:'“¡Mirad cuán bueno y cuán delicioso es habitar los hermanos juntos en armonía!”', simple:'Estar juntos, en paz, es un regalo.'}
];

const FAMILY = [
 'Pregúntale a tu abuela: “¿Cuál fue un día muy feliz de tu vida?”',
 'Pídele al niño que te enseñe su dibujo favorito y cuéntale qué ves en él.',
 'Hagan un “sándwich de cumplidos”: cada quien dice algo bonito del otro.',
 'Canten juntos una canción que la abuela cantaba de niña.',
 'Den gracias por tres cosas sencillas: una comida, una persona, un momento.',
 'Hagan una llamada o mensaje a alguien que extrañen.',
 'Pregunten: “¿Qué te gustaría que Dios cuidara hoy?”',
 'Preparen juntos algo sencillo (un té, una fruta) y compártanlo sin prisa.'
];

/* ---------- SVG COMPANIONS ---------- */
function jesusSVG(mood='calm'){
 const eye = mood==='happy' ? '<path d="M74 102 Q80 96 86 102" stroke="#5a3a1a" stroke-width="2.6" stroke-linecap="round"/><path d="M94 102 Q100 96 106 102" stroke="#5a3a1a" stroke-width="2.6" stroke-linecap="round"/>' :
  '<circle cx="80" cy="104" r="4.2" fill="#5a3a1a"/><circle cx="100" cy="104" r="4.2" fill="#5a3a1a"/><circle cx="81.6" cy="102.4" r="1.4" fill="#fff"/><circle cx="101.6" cy="102.4" r="1.4" fill="#fff"/>';
 const mouth = mood==='happy' ? '<path d="M82 114 Q90 122 98 114" stroke="#5a3a1a" stroke-width="2.4" stroke-linecap="round"/>' : '<path d="M84 115 Q90 119 96 115" stroke="#5a3a1a" stroke-width="2.4" stroke-linecap="round"/>';
 return `
 <svg viewBox="0 0 180 180" width="180" height="180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Luz, compañero de Pocket Jesus">
  <defs><radialGradient id="pjg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fff9cf"/><stop offset="100%" stop-color="#f2c14e"/></radialGradient>
  <filter id="pjglow"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <circle cx="90" cy="95" r="58" fill="#fff3c4" opacity=".45"/>
  <g filter="url(#pjglow)">
   <ellipse cx="90" cy="100" rx="36" ry="40" fill="url(#pjg)"/>
   <path d="M90 48 C90 48 73 72 73 87 C73 99 81 107 90 107 C99 107 107 99 107 87 C107 72 90 48 90 48Z" fill="#fff7bf" opacity=".95"/>
   ${eye}
   ${mouth}
   <ellipse cx="72" cy="111" rx="5.5" ry="3.2" fill="#f2a6a0" opacity=".55"/>
   <ellipse cx="108" cy="111" rx="5.5" ry="3.2" fill="#f2a6a0" opacity=".55"/>
  </g>
  <path d="M90 28 L90 42 M82 35 L98 35" stroke="#f2c14e" stroke-width="3.2" stroke-linecap="round"/>
  <g fill="#f2c14e" opacity=".85">
   <path d="M38 58 L40 53 L42 58 L47 60 L42 62 L40 67 L38 62 L33 60 Z"/>
   <circle cx="148" cy="64" r="3"/>
   <path d="M146 132 L147.5 128 L149 132 L153 133.5 L149 135 L147.5 139 L146 135 L142 133.5 Z"/>
   <circle cx="34" cy="132" r="2.5"/>
  </g>
 </svg>`;
}

function satanSVG(mood='calm'){
 const eye = mood==='happy'
  ? '<path d="M74 102 Q80 108 86 102" stroke="#f3eaff" stroke-width="2.4" stroke-linecap="round"/><path d="M94 102 Q100 108 106 102" stroke="#f3eaff" stroke-width="2.4" stroke-linecap="round"/>'
  : '<circle cx="80" cy="100" r="4.8" fill="#f3eaff"/><circle cx="100" cy="100" r="4.8" fill="#f3eaff"/><circle cx="81.8" cy="100.5" r="2.4" fill="#1a0f1f"/><circle cx="101.8" cy="100.5" r="2.4" fill="#1a0f1f"/><circle cx="82.8" cy="99.2" r=".9" fill="#fff"/><circle cx="102.8" cy="99.2" r=".9" fill="#fff"/>';
 const mouth = mood==='happy'
  ? '<path d="M82 114 Q90 122 98 114" stroke="#f3eaff" stroke-width="2.2" stroke-linecap="round"/>'
  : '<path d="M82 115 Q90 111 98 115" stroke="#f3eaff" stroke-width="2.2" stroke-linecap="round"/>';
 return `
 <svg viewBox="0 0 180 180" width="180" height="180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Luci, compañero de Pocket Satan">
  <defs><radialGradient id="psg" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#b07cff"/><stop offset="100%" stop-color="#4a1f6b"/></radialGradient></defs>
  <circle cx="90" cy="95" r="58" fill="#2a1238" opacity=".7"/>
  <path d="M58 72 L46 46 L72 62 Z" fill="#6b2f8f"/><path d="M122 72 L134 46 L108 62 Z" fill="#6b2f8f"/>
  <path d="M58 72 L52 54 L70 64 Z" fill="#a06ac0" opacity=".7"/><path d="M122 72 L128 54 L110 64 Z" fill="#a06ac0" opacity=".7"/>
  <ellipse cx="90" cy="102" rx="36" ry="38" fill="url(#psg)"/>
  ${eye}
  ${mouth}
  <path d="M86 118 L88 123 L90 118 L92 123 L94 118" fill="#f3eaff"/>
  <g fill="#d7b8ff" opacity=".75">
   <path d="M40 130 L42 124 L44 130 L50 132 L44 134 L42 140 L40 134 L34 132 Z"/>
   <path d="M142 58 L143.5 54 L145 58 L149 59.5 L145 61 L143.5 65 L142 61 L138 59.5 Z"/>
   <circle cx="145" cy="136" r="2.5"/>
  </g>
 </svg>`;
}

/* ---------- RENDER ---------- */
function renderJesus(){
 $('#jesusAvatar').innerHTML = jesusSVG(state.light > 60 ? 'happy' : 'calm');
 $('#jesusLight').textContent = state.light;
 $('#jesusDay').textContent = state.jesusDay;
 $('#jesusMeter').style.width = clamp(state.light, 0, 100) + '%';
 const mood = state.light >= 80 ? 'Luz está brillando fuerte. Gracias por cuidarla.'
  : state.light >= 40 ? 'Luz está creciendo contigo.'
  : 'Luz tiene ganas de escucharte.';
 $('#jesusMood').textContent = mood;
 $('#doorsOpen').textContent = state.opened.length;
}

function renderCalendar(){
 const grid = $('#calendarGrid');
 grid.innerHTML = '';
 const today = new Date();
 const decDay = (today.getMonth() === 11) ? today.getDate() : (today.getMonth() > 11 ? 24 : 0); // 1-24 in Dec
 DAYS.forEach(item => {
  const b = document.createElement('button');
  const opened = state.opened.includes(item.d);
  const isToday = decDay === item.d;
  const locked = false; // MVP: allow all, less frustration for demo
  b.className = 'day-door' + (opened ? ' opened' : '') + (isToday ? ' today' : '') + (locked ? ' locked' : '');
  b.innerHTML = `<span class="num">${item.d}</span><span class="label">${item.ref.split(' ')[0]}</span>`;
  b.setAttribute('aria-label', `Día ${item.d}, ${item.ref}`);
  b.addEventListener('click', () => openDay(item.d));
  grid.appendChild(b);
 });
}

function openDay(d){
 const item = DAYS.find(x => x.d === d);
 if(!item) return;
 $('#modalDay').textContent = `Día ${d}`;
 $('#modalTitle').textContent = item.ref;
 $('#modalRef').textContent = item.ref;
 $('#modalVerse').textContent = item.verse;
 $('#modalSimple').textContent = item.simple;
 $('#modalAction').textContent = item.action;
 $('#modalGame').textContent = item.game;
 $('#modal').classList.add('show');
 $('#modal').setAttribute('aria-hidden','false');
 $('#modal').dataset.day = String(d);
}
function closeModal(){
 $('#modal').classList.remove('show');
 $('#modal').setAttribute('aria-hidden','true');
}

function markDayDone(d){
 if(!state.opened.includes(d)){
  state.opened.push(d);
  state.light = clamp(state.light + 4, 0, 100);
  state.jesusDay = Math.max(state.jesusDay, state.opened.length);
  save();
  renderJesus();
  renderCalendar();
 }
 $('#jesusNote').textContent = 'Qué bonito. Luz guardó este momento contigo.';
 confettiSoft();
 closeModal();
}

function confettiSoft(){
 const host = $('#jesusSparkles');
 host.innerHTML = '';
 const icons = ['','','','️','',''];
 icons.forEach((ic,i) => {
  const s = document.createElement('span');
  s.textContent = ic;
  s.style.left = (20 + i*26) + 'px';
  s.style.top = (10 + (i%3)*22) + 'px';
  s.style.animationDelay = (i*0.15)+'s';
  host.appendChild(s);
 });
 setTimeout(()=>{ host.innerHTML=''; }, 2600);
}

/* ---------- READINGS ---------- */
function renderFeelings(){
 const row = $('#feelingRow');
 row.innerHTML = '';
 FEELINGS.forEach((f, i) => {
  const b = document.createElement('button');
  b.className = 'feel' + (i===state.readingIdx ? ' active' : '');
  b.textContent = f.label;
  b.addEventListener('click', () => { state.readingIdx = i; renderFeelings(); renderReading(); });
  row.appendChild(b);
 });
}
function renderReading(){
 const f = FEELINGS[state.readingIdx];
 $('#readingRef').textContent = f.ref;
 $('#readingText').textContent = f.text;
 $('#readingSimple').textContent = f.simple;
}

/* ---------- FAMILY ---------- */
function renderFamily(){
 $('#familyPrompt').textContent = FAMILY[state.familyIdx % FAMILY.length];
}

/* ---------- GAMES ---------- */
function showGame(name){
 const stage = $('#gameStage');
 if(name === 'memory'){ renderMemory(stage); return; }
 if(name === 'color'){ renderColor(stage); return; }
 if(name === 'breath'){ renderBreath(stage); return; }
}

function renderMemory(stage){
 const icons = ['️','','',''];
 let deck = icons.concat(icons).map((v,i)=>({v,i,open:false,matched:false})).sort(()=>Math.random()-0.5);
 let open = [];
 let lock = false;
 let done = 0;
 stage.innerHTML = `<h3>Memorama de la luz</h3><p class="muted">Encuentra las parejas. Sin prisa.</p><div class="memory-grid" id="memGrid"></div><p id="memMsg" class="muted" style="margin-top:12px"></p>`;
 const grid = $('#memGrid');
 function draw(){
  grid.innerHTML='';
  deck.forEach((card, idx) => {
   const b = document.createElement('button');
   b.className = 'mem-card' + ((card.open||card.matched)?' face-up':'') + (card.matched?' matched':'');
   b.textContent = (card.open||card.matched) ? card.v : '';
   b.setAttribute('aria-label', card.open||card.matched ? 'carta '+card.v : 'carta oculta');
   b.addEventListener('click', () => flip(idx));
   grid.appendChild(b);
  });
 }
 function flip(idx){
  if(lock) return;
  const c = deck[idx];
  if(c.open || c.matched) return;
  c.open = true; open.push(idx); draw();
  if(open.length === 2){
   lock = true;
   const [a,b] = open.map(k=>deck[k]);
   if(a.v === b.v){
    a.matched = b.matched = true; done += 1; open = []; lock = false; draw();
    if(done === icons.length){
     $('#memMsg').textContent = '¡Lo lograste! Cada pareja es una cosa buena que crece.';
     state.light = clamp(state.light + 2, 0, 100); save(); renderJesus();
    }
   } else {
    setTimeout(()=>{ a.open=false; b.open=false; open=[]; lock=false; draw(); }, 750);
   }
  }
 }
 draw();
}

function renderColor(stage){
 stage.innerHTML = `
  <h3>Colorea el pesebre</h3>
  <p class="muted">Elige un color y pinta con el dedo o el mouse. Sin reglas.</p>
  <div class="color-wrap">
   <div>
    <canvas id="colorCanvas" width="320" height="320" aria-label="Lienzo para colorear" role="img"></canvas>
   </div>
   <div>
    <div class="color-palette" id="palette"></div>
    <button class="btn btn-ghost btn-small" id="clearColor">Borrar</button>
    <button class="btn btn-primary btn-small" id="saveColor">Listo </button>
   </div>
  </div>`;
 const canvas = $('#colorCanvas');
 const ctx = canvas.getContext('2d');
 const colors = ['#f2c14e','#e8a07a','#9fb39a','#7fb0d6','#c9a7e0','#5a3d18','#fff6d8'];
 let current = colors[0];
 // draw simple nativity outline
 ctx.fillStyle = '#fffdf8'; ctx.fillRect(0,0,320,320);
 ctx.strokeStyle = '#cbbda6'; ctx.lineWidth = 3; ctx.lineCap = 'round';
 // stable
 ctx.beginPath(); ctx.moveTo(60,150); ctx.lineTo(160,90); ctx.lineTo(260,150); ctx.stroke();
 ctx.beginPath(); ctx.moveTo(85,140); ctx.lineTo(85,240); ctx.lineTo(235,240); ctx.lineTo(235,140); ctx.stroke();
 // manger
 ctx.strokeStyle = '#d7c8ad'; ctx.beginPath(); ctx.moveTo(130,220); ctx.lineTo(130,245); ctx.lineTo(190,245); ctx.lineTo(190,220); ctx.closePath(); ctx.stroke();
 // baby circle
 ctx.beginPath(); ctx.arc(160,210,14,0,Math.PI*2); ctx.stroke();
 // star
 ctx.beginPath(); ctx.moveTo(160,45); ctx.lineTo(167,62); ctx.lineTo(185,62); ctx.lineTo(170,73); ctx.lineTo(176,90); ctx.lineTo(160,79); ctx.lineTo(144,90); ctx.lineTo(150,73); ctx.lineTo(135,62); ctx.lineTo(153,62); ctx.closePath(); ctx.stroke();
 // ground
 ctx.beginPath(); ctx.moveTo(40,245); ctx.lineTo(280,245); ctx.stroke();
 ctx.fillStyle = '#8a7a66'; ctx.font = '16px Nunito, sans-serif'; ctx.fillText('Colorea con amor', 100, 290);

 const pal = $('#palette');
 colors.forEach(c => {
  const b = document.createElement('button');
  b.className = 'swatch' + (c===current?' active':'');
  b.style.background = c;
  b.setAttribute('aria-label', 'color '+c);
  b.addEventListener('click', ()=>{ current=c; $$('.swatch',pal).forEach(x=>x.classList.remove('active')); b.classList.add('active'); });
  pal.appendChild(b);
 });

 let drawing=false;
 function pos(e){
  const r = canvas.getBoundingClientRect();
  const t = e.touches ? e.touches[0] : e;
  return {x:(t.clientX-r.left)*(canvas.width/r.width), y:(t.clientY-r.top)*(canvas.height/r.height)};
 }
 function start(e){ drawing=true; dot(e); e.preventDefault(); }
 function dot(e){ if(!drawing) return; const p=pos(e); ctx.fillStyle=current; ctx.beginPath(); ctx.arc(p.x,p.y,8,0,Math.PI*2); ctx.fill(); e.preventDefault(); }
 function end(){ drawing=false; }
 canvas.addEventListener('mousedown', start); canvas.addEventListener('mousemove', dot); window.addEventListener('mouseup', end);
 canvas.addEventListener('touchstart', start, {passive:false}); canvas.addEventListener('touchmove', dot, {passive:false}); canvas.addEventListener('touchend', end);

 $('#clearColor').addEventListener('click', ()=> renderColor(stage));
 $('#saveColor').addEventListener('click', ()=>{
  state.light = clamp(state.light + 2, 0, 100); save(); renderJesus();
  const msg = document.createElement('p'); msg.className='muted'; msg.style.marginTop='10px'; msg.textContent='¡Hermoso! Luz se puso contenta.';
  stage.appendChild(msg);
 });
}

function renderBreath(stage){
 if(state.breathTimer){ clearInterval(state.breathTimer); state.breathTimer=null; }
 stage.innerHTML = `
  <h3>Respira con Luz</h3>
  <p class="muted">Sigue la burbuja. Inhala cuando crece, exhala cuando baja.</p>
  <div class="breath-circle" id="breathCircle">Inhala</div>
  <p id="breathText" class="muted" style="text-align:center">4 segundos adentro…</p>
  <div style="text-align:center"><button class="btn btn-ghost btn-small" id="breathStop">Pausar</button></div>`;
 const circle = $('#breathCircle');
 const text = $('#breathText');
 const phases = [
  {name:'Inhala', msg:'4 segundos adentro…', cls:'grow', ms:4000},
  {name:'Sostén', msg:'Sostén suave…', cls:'grow', ms:2000},
  {name:'Exhala', msg:'4 segundos afuera…', cls:'shrink', ms:4000},
  {name:'Descansa', msg:'Un momento de calma…', cls:'shrink', ms:2000}
 ];
 let i = 0;
 function step(){
  const p = phases[i % phases.length];
  circle.textContent = p.name;
  circle.className = 'breath-circle ' + p.cls;
  text.textContent = p.msg;
  i++;
 }
 step();
 state.breathTimer = setInterval(step, 4000); // simple rhythm
 $('#breathStop').addEventListener('click', ()=>{
  if(state.breathTimer){ clearInterval(state.breathTimer); state.breathTimer=null; $('#breathStop').textContent='Continuar'; text.textContent='Pausa. Cuando quieras, seguimos.'; }
  else { step(); state.breathTimer=setInterval(step,4000); $('#breathStop').textContent='Pausar'; }
 });
}

/* ---------- SATAN ---------- */
const SATAN_CARDS = [
 {title:'Autonomía', text:'Nadie viene a salvarte. Esa es la mala noticia. La buena: tampoco necesitas permiso.', sub:'Individualismo — hazte responsable de tu propia vida.'},
 {title:'Duda sagrada', text:'Creer todo lo que te dicen es cómodo. Pensar por ti mismo da más trabajo… y más libertad.', sub:'Pregunta, compara, decide.'},
 {title:'Límites', text:'“Sé amable” no significa “deja que te usen”. Un no claro también es una forma de respeto.', sub:'La compasión empieza por ti.'},
 {title:'Placer sin culpa', text:'Disfrutar un café, una canción o una siesta no te hace mala persona. Te hace persona.', sub:'La culpa no es una virtud.'},
 {title:'Sombra útil', text:'Lo que llamas “tu lado oscuro” a veces es solo energía mal dirigida: enojo = límite, deseo = información.', sub:'Mira tu sombra sin miedo.'},
 {title:'Responsabilidad', text:'Si eres el protagonista de tu vida, también eres el responsable. Incómodo. Poderoso.', sub:'Sin villanos mágicos.'}
];
const SINS = [
 {name:'Orgullo', desc:'Date crédito por lo que sí has logrado.'},
 {name:'Gula', desc:'Disfruta sin exceso, pero sin culpa.'},
 {name:'Lujuria', desc:'Deseo honesto > vergüenza escondida.'},
 {name:'Ira', desc:'Tu enojo te avisa dónde te faltaron al respeto.'},
 {name:'Pereza', desc:'Descansar también es productivo.'},
 {name:'Envidia', desc:'Úsala como brújula: ¿qué quieres tú?'}
];
const ORACLE = [
 '¿Qué estás tolerando que ya no quieres tolerar?',
 '¿Qué harías si nadie te estuviera juzgando?',
 '¿A quién le estás dando un poder que es tuyo?',
 '¿Qué deseo llamas “malo” solo porque te enseñaron a temerlo?',
 '¿Qué límite te hace falta poner esta semana?',
 '¿De qué te culpas que en realidad fue humano?'
];

function renderSatan(){
 $('#satanAvatar').innerHTML = satanSVG(state.fire > 60 ? 'happy' : 'calm');
 $('#satanFire').textContent = state.fire;
 $('#satanLevel').textContent = 1 + Math.floor(state.fire/25);
 $('#satanMeter').style.width = clamp(state.fire,0,100)+'%';
 const c = SATAN_CARDS[state.satanIdx % SATAN_CARDS.length];
 $('#satanCardTitle').textContent = c.title;
 $('#satanCardText').textContent = c.text;
 $('#satanCardSub').textContent = c.sub;

 const grid = $('#sinsGrid'); grid.innerHTML='';
 SINS.forEach(s => {
  const b = document.createElement('button');
  b.className='sin-card';
  b.innerHTML = `<span class="sin-name">${s.name}</span><span class="sin-desc">${s.desc}</span>`;
  b.addEventListener('click', ()=>{
   $('#satanMood').textContent = `${s.name}: ${s.desc}`;
   state.fire = clamp(state.fire + 2, 0, 100);
   save(); renderSatan();
  });
  grid.appendChild(b);
 });
}

/* ---------- SHARE / TTS ---------- */
function shareText(text){
 const url = location.href;
 const msg = text + "\n" + url;
 if(navigator.share){ navigator.share({title:'Pocket Jesus', text, url}).catch(()=>{}); return; }
 const wa = 'https://wa.me/?text=' + encodeURIComponent(msg);
 window.open(wa, '_blank');
}
function speak(text){
 if(!('speechSynthesis' in window)) { alert('Tu dispositivo no soporta lectura en voz.'); return; }
 window.speechSynthesis.cancel();
 const u = new SpeechSynthesisUtterance(text);
 u.lang = 'es-MX'; u.rate = 0.95;
 window.speechSynthesis.speak(u);
}

/* ---------- WIRE ---------- */
function wire(){
 $('#homeBtn').addEventListener('click', ()=>showScreen('screen-home'));
 $('#goJesus').addEventListener('click', ()=>showScreen('screen-jesus'));
 function openSatan(){
  const ok = store.get('pj_age_ok', false);
  if(ok || confirm('Pocket Satan es para mayores de 18 años (sátira/autoayuda edgy). ¿Tienes 18+?')){
   store.set('pj_age_ok', true); renderSatan(); showScreen('screen-satan'); ensureSatanLibrary();
  }
 }
 $('#goSatan').addEventListener('click', openSatan);
 $('#btnJesus').addEventListener('click', ()=>showScreen('screen-jesus'));
 $('#btnSatan').addEventListener('click', openSatan);
 $('#doorJesus').addEventListener('click', ()=>showScreen('screen-jesus'));
 $('#doorSatan').addEventListener('click', openSatan);
 $('#doorJesus').addEventListener('keydown', e=>{ if(e.key==='Enter') showScreen('screen-jesus'); });
 $('#doorSatan').addEventListener('keydown', e=>{ if(e.key==='Enter') openSatan(); });
 $('#backFromJesus').addEventListener('click', ()=>showScreen('screen-home'));
 $('#backFromSatan').addEventListener('click', ()=>showScreen('screen-home'));

 $$('.tab').forEach(t => t.addEventListener('click', () => {
  $$('.tab').forEach(x=>x.classList.remove('active'));
  t.classList.add('active');
  const name = t.dataset.tab;
  $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-'+name));
  if(name==='juegos' && !$('#gameStage').innerHTML) showGame('memory');
  if(name==='biblia') ensureBibleLoaded();
 }));

 $('#jesusPray').addEventListener('click', ()=>{
  state.light = clamp(state.light + 2, 0, 100); save(); renderJesus();
  $('#jesusMood').textContent = 'Gracias por este momento. Estoy aquí contigo.';
  $('#jesusNote').textContent = 'Oración corta: “Gracias por hoy. Cuida a mi familia. Amén.”';
  confettiSoft();
 });
 $('#jesusHug').addEventListener('click', ()=>{
  state.light = clamp(state.light + 1, 0, 100); save(); renderJesus();
  $('#jesusMood').textContent = 'Abrazo recibido. ';
 });

 $('#readingNext').addEventListener('click', ()=>{ state.readingIdx = (state.readingIdx+1)%FEELINGS.length; renderFeelings(); renderReading(); });
 $('#readingListen').addEventListener('click', ()=>{ const f=FEELINGS[state.readingIdx]; speak(f.text + '. ' + f.simple); });
 $('#readingShare').addEventListener('click', ()=>{ const f=FEELINGS[state.readingIdx]; shareText(`Pocket Jesus · ${f.ref}\n${f.text}\n${f.simple}`); });

 $$('[data-game]').forEach(b => b.addEventListener('click', ()=> showGame(b.dataset.game)));

 $('#familyNext').addEventListener('click', ()=>{ state.familyIdx++; renderFamily(); });
 $('#familyDone').addEventListener('click', ()=>{ state.light = clamp(state.light+3,0,100); save(); renderJesus(); $('#jesusNote').textContent='Momento en familia guardado. Eso vale mucho.'; confettiSoft(); });
 $('#familyShare').addEventListener('click', ()=> shareText('Reto de familia (Pocket Jesus): ' + $('#familyPrompt').textContent));

 $('#modalClose').addEventListener('click', closeModal);
 $('#modal').addEventListener('click', (e)=>{ if(e.target.id==='modal') closeModal(); });
 $('#modalDone').addEventListener('click', ()=>{ const d=Number($('#modal').dataset.day||1); markDayDone(d); });
 $('#modalListen').addEventListener('click', ()=> speak($('#modalVerse').textContent + '. ' + $('#modalSimple').textContent));
 $('#modalShare').addEventListener('click', ()=>{ const d=$('#modalDay').textContent; shareText(`Pocket Jesus · ${d} · ${$('#modalRef').textContent}\n${$('#modalVerse').textContent}\n${$('#modalAction').textContent}`); });

 // satan
 $('#satanNext').addEventListener('click', ()=>{ state.satanIdx = (state.satanIdx+1)%SATAN_CARDS.length; renderSatan(); });
 $('#satanShare').addEventListener('click', ()=>{ const c=SATAN_CARDS[state.satanIdx%SATAN_CARDS.length]; shareText(`Pocket Satan · ${c.title}\n${c.text}`); });
 $('#satanRitual').addEventListener('click', ()=>{ state.fire = clamp(state.fire+3,0,100); save(); renderSatan(); $('#satanMood').textContent='Ritual completado: bebiste agua y dijiste la verdad. Tremendo.'; });
 $('#satanSnack').addEventListener('click', ()=>{ state.fire = clamp(state.fire+1,0,100); save(); renderSatan(); $('#satanMood').textContent='Chisme recibido. No juzgo. Solo observo con elegancia.'; });
 $('#oracleBtn').addEventListener('click', ()=>{ $('#oracleText').textContent = ORACLE[Math.floor(Math.random()*ORACLE.length)]; state.fire = clamp(state.fire+1,0,100); save(); renderSatan(); });

 // bible
 const bSearch = $('#bibleSearch');
 if(bSearch){
  let t=null;
  bSearch.addEventListener('input', ()=>{ clearTimeout(t); const v=bSearch.value; t=setTimeout(()=>{ if(BIBLE.index) bibleSearchGlobal(v); }, 450); });
  bSearch.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ e.preventDefault(); if(BIBLE.index) bibleSearchGlobal(bSearch.value); }});
 }
 const bPrev=$('#biblePrev'); if(bPrev) bPrev.addEventListener('click', ()=>bibleAdjacent(-1));
 const bNext=$('#bibleNext'); if(bNext) bNext.addEventListener('click', ()=>bibleAdjacent(1));
 const bListen=$('#bibleListen'); if(bListen) bListen.addEventListener('click', ()=>{
  const text = Array.from($$('#bibleText .bible-verse')).map(p=>p.textContent).join(' ');
  speak(text.slice(0, 4000));
 });
 const bShare=$('#bibleShare'); if(bShare) bShare.addEventListener('click', ()=> shareText('Pocket Jesus · '+$('#bibleRef').textContent+' (RV1909)\n'+location.href));
 const bFont=$('#bibleFont'); if(bFont) bFont.addEventListener('input', ()=>{ $('#bibleText').style.fontSize = bFont.value+'px'; });

 // AI companion
 const aiInput = $('#aiServerInput');
 if(aiInput){ aiInput.value = aiBase(); }
 const aiSave = $('#aiServerSave');
 if(aiSave) aiSave.addEventListener('click', ()=>{ setAiBase($('#aiServerInput').value); checkAi(); });

 const jSend = $('#jesusChatSend');
 const jInput = $('#jesusChatInput');
 if(jSend) jSend.addEventListener('click', ()=> sendChat('jesus'));
 if(jInput) jInput.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ e.preventDefault(); sendChat('jesus'); }});
 $$('#jesusChatSuggest [data-jq]').forEach(b=> b.addEventListener('click', ()=>{ $('#jesusChatInput').value = b.dataset.jq; sendChat('jesus'); }));

 const sSend = $('#satanChatSend');
 const sInput = $('#satanChatInput');
 if(sSend) sSend.addEventListener('click', ()=> sendChat('satan'));
 if(sInput) sInput.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ e.preventDefault(); sendChat('satan'); }});
 $$('#satanChatSuggest [data-sq]').forEach(b=> b.addEventListener('click', ()=>{ $('#satanChatInput').value = b.dataset.sq; sendChat('satan'); }));

 try{
  const p = new URLSearchParams(location.search);
  const api = p.get('api');
  if(api){ setAiBase(api); }
 }catch(e){}

 const jLog = $('#jesusChatLog');
 if(jLog && !jLog.children.length){
  appendMsg(jLog, 'bot', 'Hola, soy Luz. Cuéntame cómo te sientes o qué necesitas hoy, y te acompaño con una palabra de la Biblia.', [{ref:'Pocket Jesus'}]);
 }
 const sLog = $('#satanChatLog');
 if(sLog && !sLog.children.length){
  appendMsg(sLog, 'bot', 'Soy Luci. Sin sermones. ¿Qué traes en la cabeza?', [{ref:'Pocket Satan'}]);
 }
 updateAiStatus();
 if(aiBase()) checkAi();
}

function init(){
 renderJesus();
 renderCalendar();
 renderFeelings();
 renderReading();
 renderFamily();
 renderSatan();
 wire();
 // default game
 showGame('memory');
}

document.addEventListener('DOMContentLoaded', init);

/* ---------- BIBLE (RV1909 PD) ---------- */
const BIBLE = {
  index: null,
  books: {},
  currentBook: 'GEN',
  currentChapter: 1,
  loading: false,
  loaded: false
};

async function ensureBibleLoaded(){
  if(BIBLE.loaded || BIBLE.loading) return;
  BIBLE.loading = true;
  const status = $('#bibleStatus');
  try{
    status.textContent = 'Cargando índice...';
    const res = await fetch('data/index.json');
    BIBLE.index = await res.json();
    fillBibleBooks();
    BIBLE.loaded = true;
    status.textContent = '66 libros · RV1909';
    // default to John 1 or Genesis 1
    await openBible('JHN', 1);
  }catch(e){
    console.error(e);
    status.textContent = 'No se pudo cargar';
    $('#bibleText').innerHTML = '<p class="muted">No se pudo cargar la Biblia. Revisa tu conexión.</p>';
  }finally{
    BIBLE.loading = false;
  }
}

function fillBibleBooks(){
  const sel = $('#bibleBook');
  sel.innerHTML = '';
  const groups = [['Antiguo Testamento','AT'],['Nuevo Testamento','NT']];
  groups.forEach(([label, t]) => {
    const og = document.createElement('optgroup');
    og.label = label;
    BIBLE.index.filter(b=>b.t===t).forEach(b => {
      const o = document.createElement('option');
      o.value = b.id; o.textContent = b.name;
      og.appendChild(o);
    });
    sel.appendChild(og);
  });
  sel.value = BIBLE.currentBook;
  sel.addEventListener('change', ()=>{ BIBLE.currentBook = sel.value; fillBibleChapters(); openBible(BIBLE.currentBook, 1); });
  fillBibleChapters();
}

function fillBibleChapters(){
  const b = BIBLE.index.find(x=>x.id===BIBLE.currentBook);
  const sel = $('#bibleChapter');
  sel.innerHTML = '';
  if(!b) return;
  for(let i=1;i<=b.c;i++){
    const o=document.createElement('option'); o.value=String(i); o.textContent='Capítulo '+i; sel.appendChild(o);
  }
  sel.value = String(BIBLE.currentChapter);
  sel.onchange = ()=> openBible(BIBLE.currentBook, Number(sel.value));
}

async function loadBook(id){
  if(BIBLE.books[id]) return BIBLE.books[id];
  const res = await fetch('data/books/'+id+'.json');
  if(!res.ok) throw new Error('No se pudo cargar '+id);
  const data = await res.json();
  BIBLE.books[id]=data;
  return data;
}

async function openBible(bookId, chapter){
  try{
    BIBLE.currentBook = bookId;
    BIBLE.currentChapter = chapter;
    const meta = BIBLE.index.find(x=>x.id===bookId);
    if(!meta) return;
    $('#bibleBook').value = bookId;
    fillBibleChapters();
    $('#bibleChapter').value = String(chapter);
    $('#bibleRef').textContent = meta.name + ' ' + chapter;
    $('#bibleText').innerHTML = '<p class="muted">Cargando capítulo...</p>';
    const book = await loadBook(bookId);
    const verses = (book.chapters && book.chapters[String(chapter)]) || [];
    if(!verses.length){ $('#bibleText').innerHTML = '<p class="muted">No se encontró este capítulo.</p>'; return; }
    $('#bibleText').innerHTML = verses.map(v => `<p class="bible-verse"><span class="vnum">${v[0]}</span>${escapeHtml(v[1])}</p>`).join('');
    $('#bibleText').scrollTop = 0;
  }catch(e){
    console.error(e);
    $('#bibleText').innerHTML = '<p class="muted">No se pudo cargar este capítulo.</p>';
  }
}

function escapeHtml(s){ return String(s).replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }

function bibleAdjacent(delta){
  if(!BIBLE.index) return;
  const b = BIBLE.index.find(x=>x.id===BIBLE.currentBook);
  if(!b) return;
  let ch = BIBLE.currentChapter + delta;
  let bi = BIBLE.index.findIndex(x=>x.id===BIBLE.currentBook);
  if(ch < 1){
    if(bi <= 0) return;
    const pb = BIBLE.index[bi-1];
    openBible(pb.id, pb.c); return;
  }
  if(ch > b.c){
    if(bi >= BIBLE.index.length-1) return;
    const nb = BIBLE.index[bi+1];
    openBible(nb.id, 1); return;
  }
  openBible(BIBLE.currentBook, ch);
}

function bibleSearch(q){
  const out = $('#bibleResults');
  const query = (q||'').trim().toLowerCase();
  if(query.length < 3){ out.innerHTML = ''; return; }
  // search loaded books first, then load a few common ones
  const booksToSearch = Object.keys(BIBLE.books);
  const results = [];
  for(const id of booksToSearch){
    const book = BIBLE.books[id];
    const meta = BIBLE.index.find(x=>x.id===id);
    if(!book || !meta) continue;
    for(const ch of Object.keys(book.chapters)){
      for(const v of book.chapters[ch]){
        const txt = String(v[1]);
        if(txt.toLowerCase().includes(query)){
          results.push({id, name: meta.name, ch:Number(ch), v:v[0], text:txt});
          if(results.length >= 25) break;
        }
      }
      if(results.length >= 25) break;
    }
    if(results.length >= 25) break;
  }
  if(!results.length){
    out.innerHTML = '<p class="bible-note">Sin resultados en los libros ya abiertos. Abre un libro (por ejemplo Salmos, Mateo, Juan) y vuelve a buscar, o busca otra palabra.</p>';
    return;
  }
  out.innerHTML = results.map(r => {
    const snippet = highlightSnippet(r.text, query);
    return `<button class="bible-result" data-b="${r.id}" data-c="${r.ch}">
      <span class="r-ref">${r.name} ${r.ch}:${r.v}</span>
      <span class="r-text">${snippet}</span>
    </button>`;
  }).join('');
  $$('.bible-result', out).forEach(btn => btn.addEventListener('click', ()=>{
    openBible(btn.dataset.b, Number(btn.dataset.c));
    out.innerHTML = '';
    $('#bibleSearch').value = '';
    document.getElementById('tab-biblia').scrollIntoView({behavior:'smooth', block:'start'});
  }));
}

function highlightSnippet(text, q){
  const t = String(text);
  const i = t.toLowerCase().indexOf(q.toLowerCase());
  if(i<0) return escapeHtml(t.slice(0,160)) + (t.length>160?'...':'');
  const start = Math.max(0, i-50);
  const end = Math.min(t.length, i+q.length+110);
  const pre = (start>0?'...':'') + escapeHtml(t.slice(start,i));
  const mid = '<mark>' + escapeHtml(t.slice(i,i+q.length)) + '</mark>';
  const post = escapeHtml(t.slice(i+q.length,end)) + (end<t.length?'...':'');
  return pre+mid+post;
}

async function bibleSearchGlobal(q){
  const out = $('#bibleResults');
  const query = (q||'').trim().toLowerCase();
  if(query.length < 3){ out.innerHTML=''; return; }
  out.innerHTML = '<p class="bible-note">Buscando en la Biblia...</p>';
  // prioritize NT + Psalms/Proverbs for speed, then rest if few results
  const priority = ['PSA','PRO','MAT','MRK','LUK','JHN','ACT','ROM','1CO','GAL','EPH','PHP','JAS','1JN','REV','GEN','EXO','ISA'];
  const seen = new Set(priority);
  const order = priority.concat(BIBLE.index.map(b=>b.id).filter(id=>!seen.has(id)));
  const results = [];
  for(const id of order){
    let book;
    try { book = await loadBook(id); } catch(e){ continue; }
    const meta = BIBLE.index.find(x=>x.id===id);
    for(const ch of Object.keys(book.chapters)){
      for(const v of book.chapters[ch]){
        const txt = String(v[1]);
        if(txt.toLowerCase().includes(query)){
          results.push({id, name: meta.name, ch:Number(ch), v:v[0], text:txt});
          if(results.length >= 30) break;
        }
      }
      if(results.length >= 30) break;
    }
    if(results.length >= 30) break;
  }
  if(!results.length){ out.innerHTML = '<p class="bible-note">No encontré esa palabra. Prueba con otra (ej. amor, temor, luz, perdón).</p>'; return; }
  out.innerHTML = results.map(r => {
    const snippet = highlightSnippet(r.text, query);
    return `<button class="bible-result" data-b="${r.id}" data-c="${r.ch}">
      <span class="r-ref">${r.name} ${r.ch}:${r.v}</span>
      <span class="r-text">${snippet}</span>
    </button>`;
  }).join('');
  $$('.bible-result', out).forEach(btn => btn.addEventListener('click', ()=>{
    openBible(btn.dataset.b, Number(btn.dataset.c));
    out.innerHTML = '';
  }));
}

/* ---------- SATAN LIBRARY (public domain / original) ---------- */
const SATAN_LIB = { data: null, loaded: false };
async function ensureSatanLibrary(){
  if(SATAN_LIB.loaded) return;
  try{
    const res = await fetch('data/satan_library.json');
    SATAN_LIB.data = await res.json();
    SATAN_LIB.loaded = true;
    renderSatanLibrary();
  }catch(e){
    console.error(e);
    const n = $('#satanLibNote');
    if(n) n.textContent = 'No se pudo cargar la biblioteca.';
  }
}

function renderSatanLibrary(){
  const list = $('#satanLibList');
  const note = $('#satanLibNote');
  if(!list || !SATAN_LIB.data) return;
  if(note) note.textContent = SATAN_LIB.data.note || '';
  list.innerHTML = '';
  SATAN_LIB.data.items.forEach((item, idx) => {
    const b = document.createElement('button');
    b.className = 'satan-lib-item';
    b.innerHTML = `<span class="t">${escapeHtml(item.title)}</span><span class="a">${escapeHtml(item.author)}</span>`;
    b.addEventListener('click', ()=> openSatanItem(idx));
    list.appendChild(b);
  });
  openSatanItem(0);
}

function openSatanItem(idx){
  const item = SATAN_LIB.data && SATAN_LIB.data.items[idx];
  if(!item) return;
  $('#satanLibTitle').textContent = item.title;
  $('#satanLibMeta').textContent = item.author + ' · ' + (item.source||'');
  $('#satanLibText').innerHTML = (item.sections||[]).map(sec =>
    `<h4>${escapeHtml(sec.h)}</h4><p>${escapeHtml(sec.t)}</p>`
  ).join('');
}

/* ---------- AI COMPANION ---------- */
const AI = {
  base: store.get('pj_ai_base', ''),
  jesusHistory: [],
  satanHistory: [],
  online: null
};

function aiBase(){
  const b = (AI.base || '').trim().replace(/\/$/, '');
  return b;
}

function setAiBase(v){
  AI.base = (v||'').trim().replace(/\/$/, '');
  store.set('pj_ai_base', AI.base);
  AI.online = null;
  const inp = $('#aiServerInput');
  if(inp) inp.value = AI.base;
  updateAiStatus();
}

async function checkAi(){
  const base = aiBase();
  if(!base){ AI.online = false; updateAiStatus(); return false; }
  try{
    const r = await fetch(base + '/api/health', {method:'GET'});
    AI.online = r.ok;
  }catch(e){ AI.online = false; }
  updateAiStatus();
  return AI.online;
}

function updateAiStatus(){
  const mode = $('#jesusChatMode');
  const s1 = $('#jesusChatStatus');
  const s2 = $('#satanChatStatus');
  const txt = !aiBase() ? 'Modo local (configura servidor IA para LLM).' : (AI.online ? 'Conectado al servidor IA.' : 'Servidor IA no disponible; usando modo local.');
  if(mode) mode.textContent = AI.online ? 'IA conectada' : 'modo local';
  if(s1) s1.textContent = txt;
  if(s2) s2.textContent = txt;
}

function appendMsg(logEl, role, text, refs){
  const d = document.createElement('div');
  d.className = 'chat-msg ' + (role === 'user' ? 'user' : 'bot');
  d.textContent = text;
  if(refs && refs.length){
    const r = document.createElement('span');
    r.className = 'chat-ref';
    r.textContent = refs.map(x=>x.ref).slice(0,3).join(' · ');
    d.appendChild(r);
  }
  logEl.appendChild(d);
  logEl.scrollTop = logEl.scrollHeight;
}

const BIBLE_SYNONYMS = {
  triste:['triste','tristeza','llanto','llorar','aflig','angust','dolor','consuelo','quebrant','lagrima'],
  miedo:['miedo','temor','teme','valiente','animo','esfuerz','ampara'],
  ansiedad:['ansiedad','ansios','afan','congoj','preocup','descanso','paz','quietud'],
  paz:['paz','quietud','reposo','descanso','calma','sosiego'],
  amor:['amor','caridad','ama','amado','misericord','bondad'],
  familia:['hijo','hijos','padre','madre','herman','familia','casa','niet','generacion','juntos'],
  perdon:['perdon','misericord','culpa','pecad','limpia','arrepent'],
  esperanza:['esperanza','esper','futuro','promes','confia'],
  soledad:['solo','sola','desampar','contigo','compañ','acompañ'],
  enfermedad:['enferm','sana','sanidad','dolor','salud','debil','cuerpo'],
  muerte:['muerte','morir','luto','resucit','vida','duelo'],
  gratitud:['gracias','agradec','alaban','gozo','alegr','bendec'],
  ira:['ira','enojo','enoja','furor','manso','pacien'],
  fuerza:['fuerza','fortaleza','debil','cansad','aliento','renueva','aguila'],
  dormir:['dormir','sueño','descanso','reposo','noche','paz'],
  navidad:['nacido','niño','pesebre','salvador','pastor','belen','maria'],
  culpa:['culpa','pecad','perdon','limpia','misericord'],
};
const PRIORITY_BOOKS = ['PSA','PRO','MAT','LUK','JHN','PHP','ISA','ROM','JAS','1JN','GEN','EXO'];

function expandNeed(q){
  const ql = (q||'').toLowerCase();
  const base = ql.replace(/[^a-záéíóúüñ0-9\s]/gi,' ').split(/\s+/).filter(w=>w.length>3);
  const out = [...base];
  Object.keys(BIBLE_SYNONYMS).forEach(k => {
    if(ql.includes(k) || base.some(w=>k.startsWith(w.slice(0,4)) || w.startsWith(k.slice(0,4)))){
      out.push(...BIBLE_SYNONYMS[k]);
    }
  });
  return Array.from(new Set(out)).slice(0,18);
}

function scoreText(text, q){
  const ql=(q||'').toLowerCase();
  const terms = expandNeed(ql);
  let s=0;
  const tl = (text||'').toLowerCase();
  terms.forEach(w=>{ if(w && tl.includes(w.toLowerCase())) s += (w.length>5?2:1); });
  if(tl.length>40 && tl.length<220) s += 1;
  return s;
}

function bestLocalVerses(message, limit=3){
  const q = (message||'').toLowerCase();
  const terms = expandNeed(q);
  const candidates = [];
  // curated feelings and days first
  FEELINGS.forEach(f => {
    const sc = scoreText((f.text+' '+f.simple+' '+f.label), q);
    if(sc>0) candidates.push({ref:f.ref, text:f.text, simple:f.simple, score: sc+2, source:'curated'});
  });
  DAYS.forEach(d => {
    const sc = scoreText((d.verse+' '+d.simple+' '+d.ref), q);
    if(sc>0) candidates.push({ref:d.ref, text:d.verse, simple:d.simple, score: sc+2, source:'curated'});
  });
  // loaded bible books
  Object.values(BIBLE.books||{}).forEach(book => {
    Object.keys(book.chapters||{}).forEach(ch => {
      (book.chapters[ch]||[]).forEach(v => {
        const txt = String(v[1]);
        const tl = txt.toLowerCase();
        let sc = 0;
        terms.forEach(t => { if(tl.includes(t.toLowerCase())) sc += (t.length>5?2:1); });
        if(sc>0){
          if(txt.length>40 && txt.length<220) sc += 1;
          // bonus for priority books
          const meta = (BIBLE.index||[]).find(x=>x.name===book.name || x.id===book.id);
          if(meta && PRIORITY_BOOKS.includes(meta.id)) sc += 2;
          candidates.push({ref: book.name+' '+ch+':'+v[0], text: '“'+txt+'”', simple:'', score: sc, source:'bible'});
        }
      });
    });
  });
  candidates.sort((a,b)=>b.score-a.score || a.text.length-b.text.length);
  const seen=new Set();
  const out=[];
  for(const c of candidates){ if(seen.has(c.ref)) continue; seen.add(c.ref); out.push(c); if(out.length>=limit) break; }
  return out;
}

async function ensureBooksForNeed(message){
  if(!BIBLE.index) return;
  const q=(message||'').toLowerCase();
  const want = new Set(['PSA','MAT','JHN','PHP','ISA']);
  if(q.match(/miedo|ansied|angust/)) ['PSA','ISA','JOS','PHP','JHN'].forEach(x=>want.add(x));
  if(q.match(/trist|sola|solo|dolor|llor/)) ['PSA','MAT','JHN','2CO','ISA'].forEach(x=>want.add(x));
  if(q.match(/famil|hijo|niet|abuela|casa/)) ['PSA','PRO','COL','EPH','GEN','JOS'].forEach(x=>want.add(x));
  if(q.match(/paz|dorm|descans/)) ['PSA','PHP','MAT','JHN','NUM'].forEach(x=>want.add(x));
  if(q.match(/navid|nacimiento|niñ/)) ['LUK','MAT','ISA','JHN'].forEach(x=>want.add(x));
  if(q.match(/perdon|culpa|pecad/)) ['PSA','1JN','LUK','ROM','ISA'].forEach(x=>want.add(x));
  if(q.match(/fuerz|cansad|enferm/)) ['ISA','PSA','2CO','PHP','MAT'].forEach(x=>want.add(x));
  if(q.match(/esperanz|futur/)) ['ROM','JER','PSA','HEB','ISA'].forEach(x=>want.add(x));
  if(q.match(/enojo|ira/)) ['JAS','PRO','EPH','PSA'].forEach(x=>want.add(x));
  // load missing (limit to 5 to keep fast)
  const ids = Array.from(want).filter(id => !BIBLE.books[id]).slice(0,5);
  for(const id of ids){
    try { await loadBook(id); } catch(e) { /* ignore */ }
  }
}

async function localJesusAnswer(message){
  // try to load a few relevant books for better local answers
  try { await ensureBooksForNeed(message); } catch(e){}
  const top = bestLocalVerses(message, 3);
  const pick = top[0] || {ref:'Salmos 23:1', text:'“Jehová es mi pastor; nada me faltará.”', simple:'Dios cuida de ti como un pastor cuida de sus ovejas. No te falta lo que de verdad importa.'};
  const refs = top.length ? top : [pick];
  const lines = [];
  lines.push('Te escucho. Aquí tienes una palabra de la Biblia para este momento:');
  lines.push('');
  refs.slice(0,2).forEach(r => { lines.push(`${r.ref}: ${r.text}`); });
  if(pick.simple){ lines.push(''); lines.push(pick.simple); }
  lines.push('');
  lines.push('Oración corta: “Dios, acompáñame en esto que siento. Dame paz y claridad. Amén.”');
  lines.push('(Modo local. Si conectas el servidor IA, te respondo de forma más personal.)');
  return {reply: lines.join('\n'), refs: refs.slice(0,3).map(r=>({ref:r.ref,text:(r.text||'').slice(0,220)}))};
}

function localSatanAnswer(message){
  const q=(message||'').toLowerCase();
  const items = (SATAN_LIB.data && SATAN_LIB.data.items) || [];
  let best = null; let bestScore = -1;
  items.forEach(item => {
    (item.sections||[]).forEach(sec => {
      const sc = scoreText((sec.h+' '+sec.t+' '+item.title), q);
      if(sc>bestScore){ bestScore=sc; best={ref:item.title+' — '+sec.h, text:sec.t}; }
    });
  });
  const fall = SATAN_CARDS[Math.floor(Math.random()*SATAN_CARDS.length)];
  const pick = bestScore>0 ? best : {ref:'Pocket Satan', text: fall.text};
  const reply = `${pick.text}\n\nMi toma: no necesitas permiso para cuidarte ni para poner límites. Hazlo con honestidad, no con culpa.\n\n¿Qué pequeña acción harías hoy en tu favor? (Modo local.)`;
  return {reply, refs:[pick]};
}

async function sendChat(persona){
  const isJesus = persona === 'jesus';
  const input = $(isJesus ? '#jesusChatInput' : '#satanChatInput');
  const log = $(isJesus ? '#jesusChatLog' : '#satanChatLog');
  const status = $(isJesus ? '#jesusChatStatus' : '#satanChatStatus');
  const msg = (input.value||'').trim();
  if(!msg) return;
  input.value = '';
  appendMsg(log, 'user', msg);
  const history = isJesus ? AI.jesusHistory : AI.satanHistory;
  history.push({role:'user', content:msg});
  status.textContent = 'Pensando...';
  let out = null;
  const base = aiBase();
  if(base){
    try{
      const r = await fetch(base + '/api/chat', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({persona, message: msg, history: history.slice(-6)})});
      if(r.ok){ out = await r.json(); AI.online = true; }
      else { AI.online = false; }
    }catch(e){ AI.online = false; }
  }
  if(!out || !out.reply){
    out = isJesus ? await localJesusAnswer(msg) : localSatanAnswer(msg);
  }
  history.push({role:'assistant', content:out.reply});
  appendMsg(log, 'bot', out.reply, out.refs || []);
  updateAiStatus();
  if(status.textContent === 'Pensando...') status.textContent = aiBase() ? (AI.online ? 'Conectado al servidor IA.' : 'Servidor IA no disponible; usando modo local.') : 'Modo local.';
}
