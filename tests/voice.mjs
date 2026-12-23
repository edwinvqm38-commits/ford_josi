// Voz de Josi con micrófono, altavoz e IA simulados: node tests/voice.mjs
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
import path from 'path'; import { fileURLToPath } from 'url'; const { chromium } = require('playwright');
const FILE = 'file://' + path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../index.html');
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 412, height: 892 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.addInitScript(() => {
  localStorage.setItem('ecodrive.settings.v1', JSON.stringify({ welcomed: true, splash: false, poi: false }));
  class SR { constructor() { SR.all.push(this); } start() { SR.cur = this; } stop() { this.end(); } abort() { this.end(); } end() { if (SR.cur === this) SR.cur = null; setTimeout(() => this.onend && this.onend(), 0); }
    hear(t, final = true) { const r = [{ transcript: t, confidence: .9 }]; r.isFinal = final; this.onresult && this.onresult({ results: [r], resultIndex: 0 }); } }
  SR.all = []; SR.cur = null; window.SpeechRecognition = window.webkitSpeechRecognition = window.SR = SR;
});
await pg.goto(FILE); await pg.waitForTimeout(500);
const r = await pg.evaluate(async () => {
  const out = {}, eq = (n, a, e) => { out[n] = JSON.stringify(a) === JSON.stringify(e) ? true : 'dio ' + JSON.stringify(a) + ' en vez de ' + JSON.stringify(e); }, wait = ms => new Promise(r => setTimeout(r, ms));
  // --- palabras que despiertan y que no
  for (const t of ['Hola Josi', 'hola, José', 'oye yosi', 'Buenos días, Josi', 'muy buenas tardes josi', 'ok josi cuánto gasté', 'Josi', 'josí', 'hola yo sí', 'hey Jossie', 'despierta Josi']) out['despierta: ' + t] = !!WakeWord.find(t, true);
  for (const t of ['José vino ayer a la casa', 'hola José Luis'.replace('hola ', ''), 'hola a todos', 'hoy sí vamos', 'dijo buenos días y se fue', 'oye yo sé que sí', 'el joven salió', 'buenos días a todos']) out['no despierta: ' + t] = !WakeWord.find(t, true);
  WakeWord.lastBare = -1e9; Table.clear(); out['«Buenos días» solo despierta'] = WakeWord.find('Buenos días', true)?.solo === true; out['no repite saludo seguido'] = !WakeWord.find('Buenos días', true);
  WakeWord.lastBare = -1e9; out['saludo a medias no despierta'] = !WakeWord.find('Buenos días', false); S.wakeGreet = false; out['saludo sin nombre se puede apagar'] = !WakeWord.find('Buenos días', true); S.wakeGreet = true;
  S.wakePhrases = 'Oye copiloto, (.*'; out['frase propia'] = !!WakeWord.find('oye, copiloto pon rutas', true) && WakeWord.phrases().length === 1; S.wakePhrases = '';
  S.botName = 'Luna'; out['otro nombre'] = !!WakeWord.find('Hola Luna', true) && !WakeWord.find('hola josi', true); S.botName = 'Josi';
  // --- horas
  const N = new Date(2026, 11, 23, 15, 30), pw = t => { const x = parseWhen(t, N); return x && new Date(x.ts).toString().slice(8, 21); };
  eq('en 20 minutos', pw('en 20 minutos'), '23 2026 15:50'); eq('en media hora', pw('en media hora'), '23 2026 16:00'); eq('en una hora y media', pw('en una hora y media'), '23 2026 17:00'); eq('en treinta y cinco minutos', pw('en treinta y cinco minutos'), '23 2026 16:05');
  eq('a las 5', pw('a las 5'), '23 2026 17:00'); eq('a las 3', pw('a las 3'), '24 2026 03:00'); eq('a las 8 y media de la noche', pw('a las 8 y media de la noche'), '23 2026 20:30'); eq('mañana a las 7', pw('mañana a las 7'), '24 2026 07:00'); eq('a las 7 de la mañana', pw('a las 7 de la mañana'), '24 2026 07:00'); eq('a las 18:15', pw('a las 18:15'), '23 2026 18:15');
  // --- órdenes
  const P = q => { const x = Skills.parse(q); return x && (Array.isArray(x) ? x : { add: x.add }); };
  eq('recordatorio', P('Recuérdame en 20 minutos llamar a Natalia'), ['recordatorio', { texto: 'llamar a Natalia', minutos: 20 }]);
  eq('recordatorio al revés', P('recuérdame comprar pan en una hora'), ['recordatorio', { texto: 'comprar pan', minutos: 60 }]);
  eq('recordatorio con hora', P('recuérdame a las 5 recoger a los niños'), { add: 'recoger a los niños' });
  eq('recordatorio mañana', P('recuérdame mañana a las 8 pagar la luz'), { add: 'pagar la luz' });
  eq('recordatorio al salir', P('recuérdame cuando me suba al auto revisar las llantas'), ['recordatorio', { texto: 'revisar las llantas', valor: 'al_salir' }]);
  eq('temporizador', P('pon un temporizador de 10 minutos'), ['recordatorio', { texto: '', minutos: 10 }]);
  eq('límite', P('avísame si paso de 90 kilómetros por hora'), ['limite_velocidad', { valor: '90' }]);
  eq('lista agregar', P('agrega leche y pan a mi lista de compras'), ['lista_agregar', { texto: 'leche y pan', lista: 'de compras' }]);
  eq('lista leer', P('¿Qué hay en mi lista?'), ['lista_leer', {}]); eq('lista quitar', P('quita el pan de la lista'), ['lista_quitar', { texto: 'pan' }]);
  eq('mantenimiento', P('hoy hice cambio de aceite'), ['lista_agregar', { texto: 'cambio de aceite', lista: 'mantenimiento' }]);
  eq('tema', P('pon el tema deportivo'), ['cambiar_tema', { valor: 'deportivo' }]); eq('color', P('cambia el color a rojo'), ['cambiar_color', { valor: 'rojo' }]);
  eq('navegar', P('llévame al Jockey Plaza'), ['navegar', { texto: 'Jockey Plaza' }]); eq('pantalla', P('muéstrame rutas'), ['abrir_pantalla', { valor: 'rutas' }]);
  eq('estado', P('¿Cómo está el auto?'), ['estado_del_auto', {}]); eq('códigos', P('¿tiene algún código de falla el auto?'), ['revisar_codigos', {}]);
  eq('enseñar', P('cuando diga modo carretera, cambia al tema sport'), ['aprender_comando', { frase: 'modo carretera', orden: 'cambia al tema sport' }]);
  eq('enseñar respuesta', P('cuando yo diga quién manda aquí, respondas Natalia'), ['aprender_comando', { frase: 'quién manda aquí', orden: 'di Natalia' }]);
  for (const q of ['¿qué opinas de mi trabajo?', 'vamos a comer algo rico', 'cuéntame de la historia del Perú', 'mi modo de ver las cosas es otro', '¿cuánto cuesta la gasolina?', 'me gusta el color rojo', 'cuando era niño vivía en Arequipa', 'pon atención a lo que digo']) out['se lo deja a la IA: ' + q] = Skills.parse(q) === null && Skills.chat(q) === null;
  out['cálculo'] = Skills.chat('cuánto es 15 por 8') === 'Son 120.';
  // --- charla completa con micrófono simulado, sin conexión al auto
  const said = []; Josi.speak = t => { said.push(t); App.lastSaid = t; const h = {}; setTimeout(() => h.onend && h.onend(), 5); return h; }; Talk.beep = () => {};
  const mic = async () => { for (let i = 0; i < 60; i++) { if (SR.cur && SR.cur.onresult) return SR.cur; await wait(50); } return null; };
  const idle = async () => { for (let i = 0; i < 140; i++) { if (!Talk.busy) return; const m = SR.cur; if (m && App.listening) { m.end(); } await wait(50); } };
  Talk.micOk = false; out['sin permiso no abre el micrófono solo'] = !Talk.wakeWanted(); Talk.micOk = true; out['con permiso escucha sin estar conectada'] = !App.connected && Talk.wakeWanted();
  Talk.startWake(); (await mic()).hear('Buenos días Josi'); await wait(120); out['«Buenos días Josi» saluda, no opina'] = /^(Buenos días|Buenas tardes|Buenas noches), Edwin\. Son las/.test(said[0] || '') || said[0]; await wait(200);
  let m = await mic(); out['tras el saludo sigue escuchando'] = !!m && App.listening; m.hear('agrega leche a mi lista'); m.end(); await wait(250); out['orden tras el saludo'] = Notes.of('compras')[0]?.t === 'leche' || said.at(-1);
  m = await mic(); m.hear('gracias'); m.end(); await wait(200); out['se despide y termina'] = /aquí estoy|Listo|De nada/.test(said.at(-1)) || said.at(-1); await idle();
  // orden aprendida
  await Talk.ask('cuando diga modo carretera, cambia al tema sport y luego muéstrame rutas'); await Talk.ask('modo carretera'); out['orden aprendida se ejecuta'] = S.theme === 'sport' && App.tab === 'routes' || [S.theme, App.tab, JSON.stringify(Cmds.list)]; setTab('live');
  // recordatorio vencido
  Remind.add('tomar agua', { ts: Date.now() - 1000 }); await Remind.tick(); out['recordatorio suena una vez'] = /tomar agua/.test(said.at(-1)) && !Remind.pending().length;
  // IA simulada con herramientas
  S.aiKey = 'prueba'; let sent = null; const F = window.fetch, rep = o => { window.fetch = async (u, q) => { sent = JSON.parse(q.body); return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] }) }; }; };
  rep({ say: 'Va, te lo dejo más elegante y con recordatorio.', herramientas: [{ nombre: 'cambiar_tema', valor: 'luxury' }, { nombre: 'recordatorio', texto: 'llamar a mamá', minutos: '15' }, { nombre: 'borrar_todo' }] });
  await Talk.ask('ponme algo más fino y que no se me pase llamar a mi mamá en un cuarto de hora'); out['IA usa varias herramientas'] = S.theme === 'luxury' && Remind.pending()[0]?.t === 'llamar a mamá' && /elegante/.test(said.at(-1)); out['IA recibe lista de herramientas y datos guardados'] = /lista_agregar/.test(sent.systemInstruction.parts[0].text) && /"listas"/.test(sent.contents.at(-1).parts[0].text) && !!sent.generationConfig.responseSchema.properties.herramientas;
  rep({ say: '', herramientas: [{ nombre: 'lista_leer', lista: 'compras' }] }); await Talk.ask('oye, y al final qué era lo que me faltaba comprar para la casa'); out['IA consulta y la app dice el dato'] = /leche/.test(said.at(-1)) || said.at(-1);
  // aprender de las charlas
  Convo.d.sessions = [{ id: 'x', ts: Date.now() - 4e6, last: Date.now() - 3e6, who: [], turns: [1, 2, 3, 4].map(i => ({ r: 'u', t: 'me encanta el ceviche ' + i, ts: 1 })) }]; const m0 = Memory.list.length;
  rep({ resumen: 'Edwin contó que le gusta mucho el ceviche.', temas: ['comida'], hechos: [{ persona: 'Edwin', dato: 'A Edwin le encanta el ceviche' }, { persona: '', dato: 'Tiene una deuda con el banco' }] }); await Convo.summarize(); window.fetch = F; S.aiKey = '';
  out['aprende de la charla'] = Memory.list.length === m0 + 1 && Memory.list[0].auto === 1; out['no guarda temas delicados'] = !Memory.list.some(x => /deuda/.test(x.t));
  Memory.add('A Edwin ya no le encanta el ceviche'); out['actualiza en vez de duplicar'] = Memory.list.length === m0 + 1 && /ya no/.test(Memory.list[0].t);
  const d = Skills.decls(); out['herramientas para voz en vivo'] = d.length >= 15 && new Set([...Live.decls().flatMap(x => x.functionDeclarations || []).map(x => x.name)]).size === Live.decls().flatMap(x => x.functionDeclarations || []).length;
  out['ninguna herramienta escribe en el auto'] = !/clearDTC|elm\.send/.test(Object.values(Skills.T).map(x => String(x.run)).join());
  await Talk.ask('llévame al Jockey Plaza'); out['ruta en Maps'] = /destination=Jockey%20Plaza/.test(document.querySelector('#extCard a')?.href || '');
  return out;
});
let fail = 0; for (const [k, v] of Object.entries(r)) { if (v !== true) { fail++; console.log('FAIL', k, v); } } console.log(`${Object.keys(r).length - fail} de ${Object.keys(r).length} pruebas de voz correctas`);
console.log('Errores de página:', errs.length ? errs : 'ninguno'); await b.close(); process.exit(fail || errs.length ? 1 : 0);
