/* Anthos' simulation — Autonomia scolastica
   - Quiz multipla con correzione e punteggio
   - Risposte univoche + argomentative salvate
   - Flashcards
   - Mappa concettuale a tree
   - Confetti canvas + suoni via WebAudio (solo dopo “Avvia”)
   - LocalStorage per progressi
   - Service worker (registrazione)
*/

const STORAGE_KEY = "anthos_simulation_autonomia_v1";

const state = {
  started: false,
  soundOn: false,
  focus: false,
  quizAnswers: {}, // {qId: "A"}
  univoche: {},    // {id: "testo"}
  arg: {},         // {id: "testo"}
  stats: { score: null, done: 0, streak: 0 },
};

const quiz = [
  { id: 1,  q: "L’autonomia scolastica è introdotta formalmente da:", a: "C", choices: {
    A:"DPR 275/1999", B:"L. 107/2015", C:"L. 59/1997, art. 21", D:"D.Lgs. 297/1994"
  }},
  { id: 2,  q: "L’art. 21 della L. 59/1997 riconosce alle scuole:", a: "B", choices: {
    A:"Autonomia didattica, organizzativa e amministrativa", B:"Personalità giuridica e autonomia funzionale", C:"Autonomia contabile", D:"Potestà normativa autonoma"
  }},
  { id: 3,  q: "Il DPR 275/1999 ha natura di:", a: "B", choices: {
    A:"Legge costituzionale", B:"Regolamento attuativo", C:"Decreto legislativo", D:"Circolare ministeriale"
  }},
  { id: 4,  q: "Il DPR 275/1999 disciplina:", a: "B", choices: {
    A:"L’istituzione dell’autonomia", B:"Le forme di esercizio dell’autonomia", C:"L’abolizione dei programmi ministeriali", D:"L’autonomia finanziaria"
  }},
  { id: 5,  q: "Le forme di autonomia previste sono:", a: "B", choices: {
    A:"Didattica, amministrativa, contabile", B:"Didattica, organizzativa, ricerca e sperimentazione", C:"Organizzativa, legislativa, territoriale", D:"Didattica e disciplinare"
  }},
  { id: 6,  q: "L’autonomia didattica consente:", a: "B", choices: {
    A:"Modificare gli obiettivi nazionali", B:"Scegliere metodologie e articolare i percorsi", C:"Eliminare discipline", D:"Ridurre l’orario minimo obbligatorio"
  }},
  { id: 7,  q: "L’autonomia organizzativa riguarda:", a: "C", choices: {
    A:"I contenuti disciplinari", B:"La valutazione INVALSI", C:"Tempi, gruppi classe e articolazione oraria", D:"I LEP"
  }},
  { id: 8,  q: "L’autonomia di ricerca e sperimentazione consente:", a: "B", choices: {
    A:"Deroghe ai principi costituzionali", B:"Innovazione metodologica", C:"Autonomia legislativa", D:"Autogestione finanziaria"
  }},
  { id: 9,  q: "Il documento previsto dal DPR 275/1999 è:", a: "B", choices: {
    A:"PTOF", B:"POF", C:"RAV", D:"PDM"
  }},
  { id: 10, q: "Il PTOF è introdotto da:", a: "B", choices: {
    A:"L. 53/2003", B:"L. 107/2015", C:"DPR 275/1999", D:"D.I. 129/2018"
  }},
  { id: 11, q: "I LEP garantiscono:", a: "B", choices: {
    A:"Uniformità assoluta dei metodi", B:"Standard minimi di prestazione", C:"Autonomia regionale", D:"Eliminazione delle differenze territoriali"
  }},
  { id: 12, q: "L’autonomia scolastica si esercita nel rispetto di:", a: "B", choices: {
    A:"Solo Indicazioni Nazionali", B:"Costituzione e ordinamento generale", C:"Solo PTOF", D:"Collegio docenti"
  }},
  { id: 13, q: "Il cambio di paradigma consiste nel passaggio:", a: "B", choices: {
    A:"Da scuola pubblica a privata", B:"Da scuola esecutiva a progettuale", C:"Da scuola nazionale a regionale", D:"Da scuola disciplinare a laboratoriale"
  }},
  { id: 14, q: "La personalità giuridica implica:", a: "B", choices: {
    A:"Autonomia legislativa", B:"Capacità di essere soggetto di diritti e doveri", C:"Autonomia finanziaria assoluta", D:"Indipendenza dallo Stato"
  }},
  { id: 15, q: "Prima del 1997 il curricolo era:", a: "B", choices: {
    A:"Definito dal collegio docenti", B:"Interamente centralizzato", C:"Progettato localmente", D:"Dipendente dal territorio"
  }},
  { id: 16, q: "L’autonomia non è anarchia perché:", a: "C", choices: {
    A:"È temporanea", B:"È subordinata al dirigente", C:"È limitata dall’unità del sistema nazionale", D:"È facoltativa"
  }},
  { id: 17, q: "L’inclusione è resa possibile dall’autonomia perché:", a: "B", choices: {
    A:"Elimina le discipline", B:"Permette personalizzazione e flessibilità", C:"Deroga ai LEP", D:"Sostituisce le Indicazioni Nazionali"
  }},
  { id: 18, q: "Il cuore dell’autonomia è:", a: "C", choices: {
    A:"Il PTOF", B:"L’organizzazione", C:"La progettualità responsabile", D:"L’orario scolastico"
  }},
  { id: 19, q: "Il DPR 275/1999 si collega direttamente a:", a: "B", choices: {
    A:"L. 107/2015", B:"Art. 21 L. 59/1997", C:"D.Lgs. 62/2017", D:"D.I. 129/2018"
  }},
  { id: 20, q: "L’autonomia funzionale significa che la scuola:", a: "B", choices: {
    A:"È indipendente dallo Stato", B:"È autonoma nei mezzi ma non nei fini", C:"Decide gli standard nazionali", D:"È ente locale"
  }},
];

const univoche = [
  { id: 1, label: "Articolo della L. 59/1997 che introduce l’autonomia:" },
  { id: 2, label: "Anno del DPR 275:" },
  { id: 3, label: "Natura giuridica del DPR 275:" },
  { id: 4, label: "Nome del documento previsto nel 1999:" },
  { id: 5, label: "Legge che introduce il PTOF:" },
  { id: 6, label: "Due articoli della Costituzione collegati all’istruzione:" },
  { id: 7, label: "Tre forme di autonomia previste dal DPR 275:" },
  { id: 8, label: "Concetto chiave che garantisce l’unità del sistema:" },
  { id: 9, label: "Organo che definisce il curricolo di istituto:" },
  { id: 10, label: "Documento che oggi esprime la progettualità triennale:" },
];

const arg = [
  { id: 1, label: "Spiega il cambio di paradigma introdotto dall’autonomia scolastica." },
  { id: 2, label: "Perché è fondamentale sottolineare i limiti dell’autonomia in sede concorsuale?" },
  { id: 3, label: "Collega autonomia scolastica e inclusione." },
  { id: 4, label: "Spiega la differenza tra personalità giuridica e autonomia funzionale." },
  { id: 5, label: "Perché il DPR 275/1999 è una norma sistemica e non solo tecnica?" },
];

let flashcards = [
  { k:"1997 →", v:"L. 59/1997, art. 21 → personalità giuridica, autonomia funzionale" },
  { k:"1999 →", v:"DPR 275 → regolamento attuativo" },
  { k:"Paradigma →", v:"da scuola esecutiva a scuola progettuale" },
  { k:"Forme →", v:"didattica, organizzativa, ricerca e sperimentazione/sviluppo" },
  { k:"Limiti →", v:"Costituzione, Indicazioni Nazionali, LEP, unità del sistema nazionale" },
  { k:"Cuore →", v:"progettualità responsabile (non improvvisazione)" },
  { k:"Inclusione →", v:"possibile grazie a flessibilità e personalizzazione" },
];

const treeData = {
  title: "AUTONOMIA SCOLASTICA",
  body: "",
  children: [
    { title: "1997 → L. 59/1997 (art. 21)", body: "Riconosce personalità giuridica e autonomia funzionale.", children: [
      { title: "Personalità giuridica", body: "La scuola diventa soggetto di diritti e doveri (istituzione autonoma).", children: [] },
      { title: "Autonomia funzionale", body: "Autonomia nei mezzi e nell’organizzazione, ma dentro i fini del sistema nazionale.", children: [] },
    ]},
    { title: "1999 → DPR 275/1999", body: "Regolamento attuativo: disciplina le forme di esercizio dell’autonomia.", children: [
      { title: "Documento previsto: POF", body: "Nel 1999: Piano dell’Offerta Formativa.", children: [] },
      { title: "Forme di autonomia", body: "Didattica, organizzativa, ricerca/sperimentazione.", children: [] },
    ]},
    { title: "Paradigma", body: "Prima: scuola esecutiva • Dopo: scuola progettuale.", children: [] },
    { title: "Limiti", body: "Non è anarchia: esistono cornici e paletti.", children: [
      { title: "Art. 33-34 Cost.", body: "Libertà d’insegnamento e diritto all’istruzione.", children: [] },
      { title: "Indicazioni Nazionali", body: "Orizzonte comune di traguardi e obiettivi.", children: [] },
      { title: "LEP", body: "Standard minimi di prestazione da garantire ovunque.", children: [] },
      { title: "Unità del sistema nazionale", body: "Coerenza e uguaglianza sostanziale sul territorio.", children: [] },
    ]},
    { title: "Finalità", body: "Responsabilità educativa, personalizzazione, inclusione, relazione col territorio.", children: [] },
  ],
};

/* ---------- DOM ---------- */
const $ = (sel) => document.querySelector(sel);
const quizListEl = $("#quizList");
const quizResultEl = $("#quizResult");
const pctEl = $("#progressPct");
const fillEl = $("#progressFill");
const statScore = $("#statScore");
const statDone = $("#statDone");
const statStreak = $("#statStreak");

const btnStart = $("#btnStart");
const btnSound = $("#btnSound");
const btnReset = $("#btnReset");
const btnCheck = $("#btnCheck");
const btnSave = $("#btnSave");
const btnSaveB = $("#btnSaveB");
const btnSaveC = $("#btnSaveC");

const toggleFocus = $("#toggleFocus");

/* ---------- AUDIO (WebAudio) ---------- */
let audioCtx = null;

function ensureAudio(){
  if (!audioCtx){
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function beep({freq=440, dur=0.08, type="sine", gain=0.06} = {}){
  if (!state.soundOn || !state.started) return;
  const ctx = ensureAudio();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = gain;
  o.connect(g); g.connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + dur);
}

function fanfare(){
  if (!state.soundOn || !state.started) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((f, i) => setTimeout(() => beep({freq:f, dur:0.09, type:"triangle", gain:0.07}), i*90));
}

/* ---------- CONFETTI ---------- */
const conf = {
  canvas: $("#confetti"),
  ctx: null,
  w: 0, h: 0,
  particles: [],
  running: false,
  reduced: false,
};

function resizeConfetti(){
  conf.w = conf.canvas.width = window.innerWidth * devicePixelRatio;
  conf.h = conf.canvas.height = window.innerHeight * devicePixelRatio;
}
window.addEventListener("resize", resizeConfetti);

function spawnConfetti(burst=90){
  if (state.focus) return;
  if (!conf.ctx) conf.ctx = conf.canvas.getContext("2d");
  const cx = conf.w * 0.5;
  const cy = conf.h * 0.18;
  for(let i=0;i<burst;i++){
    conf.particles.push({
      x: cx + (Math.random()*120-60)*devicePixelRatio,
      y: cy + (Math.random()*60-30)*devicePixelRatio,
      vx:(Math.random()*8-4)*devicePixelRatio,
      vy:(Math.random()*-10-2)*devicePixelRatio,
      g:(Math.random()*0.35+0.18)*devicePixelRatio,
      r:(Math.random()*6+3)*devicePixelRatio,
      a:1,
      rot:Math.random()*Math.PI,
      vr:(Math.random()*0.2-0.1),
    });
  }
  if (!conf.running){
    conf.running = true;
    requestAnimationFrame(tickConfetti);
  }
}

function tickConfetti(){
  const ctx = conf.ctx;
  ctx.clearRect(0,0,conf.w,conf.h);
  conf.particles = conf.particles.filter(p => p.a > 0.02 && p.y < conf.h + 40);
  for(const p of conf.particles){
    p.vy += p.g;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.a *= 0.985;

    ctx.save();
    ctx.globalAlpha = p.a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    // colori “festosi” senza definire palette fissa: HSL random per particella
    // (calcolato una volta: qui semplifico con fillStyle random ad ogni frame? no)
    // memorizzo hue se manca:
    if (p.h === undefined) p.h = Math.floor(Math.random()*360);
    ctx.fillStyle = `hsla(${p.h}, 95%, 60%, ${p.a})`;
    ctx.fillRect(-p.r, -p.r, p.r*2, p.r*1.3);
    ctx.restore();
  }
  if (conf.particles.length){
    requestAnimationFrame(tickConfetti);
  } else {
    conf.running = false;
  }
}

/* ---------- STORAGE ---------- */
function load(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    Object.assign(state, data);
  }catch(e){}
}
function save(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    started: state.started,
    soundOn: state.soundOn,
    focus: state.focus,
    quizAnswers: state.quizAnswers,
    univoche: state.univoche,
    arg: state.arg,
    stats: state.stats,
  }));
}

/* ---------- UI RENDER ---------- */
function renderQuiz(){
  quizListEl.innerHTML = "";
  quiz.forEach(item => {
    const wrap = document.createElement("div");
    wrap.className = "q";
    const chosen = state.quizAnswers[item.id] || "";

    wrap.innerHTML = `
      <div class="qTop">
        <div>
          <div class="qN">Q${item.id}</div>
          <div class="qT">${escapeHtml(item.q)}</div>
        </div>
        <div class="badgeMini">difficile</div>
      </div>
      <div class="choices">
        ${Object.entries(item.choices).map(([k,v]) => `
          <label class="choice">
            <input type="radio" name="q${item.id}" value="${k}" ${chosen===k?"checked":""} />
            <div><b>${k})</b> ${escapeHtml(v)}</div>
          </label>
        `).join("")}
      </div>
    `;

    wrap.addEventListener("change", (ev) => {
      const val = wrap.querySelector(`input[name="q${item.id}"]:checked`)?.value;
      if (val){
        state.quizAnswers[item.id] = val;
        updateStatsLive();
        updateProgress();
        beep({freq: 520, dur: 0.06, type:"sine", gain:0.05});
      }
    });

    quizListEl.appendChild(wrap);
  });
}

function renderUnivoche(){
  const box = $("#univoche");
  box.innerHTML = "";
  univoche.forEach(u => {
    const div = document.createElement("div");
    div.className = "field";
    div.innerHTML = `
      <label for="u${u.id}">${escapeHtml(u.label)}</label>
      <input id="u${u.id}" type="text" placeholder="Scrivi qui…" value="${escapeAttr(state.univoche[u.id] || "")}" />
    `;
    div.querySelector("input").addEventListener("input", (e)=>{
      state.univoche[u.id] = e.target.value;
      updateProgress();
    });
    box.appendChild(div);
  });
}

function renderArg(){
  const box = $("#argomentative");
  box.innerHTML = "";
  arg.forEach(a => {
    const div = document.createElement("div");
    div.className = "field";
    div.innerHTML = `
      <label for="a${a.id}">${escapeHtml(a.label)}</label>
      <textarea id="a${a.id}" placeholder="Costruisci una risposta: definizione → norma → implicazioni → limiti → esempio">${escapeHtml(state.arg[a.id] || "")}</textarea>
    `;
    div.querySelector("textarea").addEventListener("input", (e)=>{
      state.arg[a.id] = e.target.value;
      updateProgress();
    });
    box.appendChild(div);
  });
}

/* ---------- FLASHCARDS ---------- */
let flashIdx = 0;
const flashCardEl = $("#flashCard");
const flashK = $("#flashK");
const flashV = $("#flashV");
const flashIndexEl = $("#flashIndex");
const btnPrev = $("#btnPrev");
const btnNext = $("#btnNext");
const btnFlip = $("#btnFlip");
const btnShuffle = $("#btnShuffle");

function renderFlash(){
  const item = flashcards[flashIdx];
  flashK.textContent = item.k;
  flashV.textContent = item.v;
  flashIndexEl.textContent = `${flashIdx+1}/${flashcards.length}`;
  flashCardEl.classList.remove("flipped");
}
function flipFlash(){
  flashCardEl.classList.toggle("flipped");
  beep({freq: flashCardEl.classList.contains("flipped") ? 740 : 620, dur: 0.06, type:"triangle", gain:0.05});
}
btnPrev.addEventListener("click", ()=>{ flashIdx=(flashIdx-1+flashcards.length)%flashcards.length; renderFlash(); });
btnNext.addEventListener("click", ()=>{ flashIdx=(flashIdx+1)%flashcards.length; renderFlash(); });
btnFlip.addEventListener("click", flipFlash);
btnShuffle.addEventListener("click", ()=>{
  flashcards = shuffle([...flashcards]);
  flashIdx = 0;
  renderFlash();
  beep({freq: 880, dur: 0.07, type:"sine", gain:0.06});
});
flashCardEl.addEventListener("click", flipFlash);
flashCardEl.addEventListener("keydown", (e)=>{ if(e.key==="Enter"||e.key===" ") flipFlash(); });

/* ---------- TREE MAP ---------- */
const treeEl = $("#tree");
const btnExpandAll = $("#btnExpandAll");
const btnCollapseAll = $("#btnCollapseAll");

function renderTree(){
  treeEl.innerHTML = "";
  treeEl.appendChild(renderNode(treeData, true));
}

function renderNode(node, openByDefault=false){
  const wrap = document.createElement("div");
  wrap.className = "node";
  const hasChildren = node.children && node.children.length > 0;

  const bodyHtml = node.body ? `<div class="nodeBody">${escapeHtml(node.body)}</div>` : "";
  wrap.innerHTML = `
    <div class="nodeHead">
      <div class="nodeTitle">${escapeHtml(node.title)}</div>
      ${hasChildren ? `<button type="button" class="toggler">${openByDefault ? "−" : "+"}</button>` : `<span class="badgeMini">nodo</span>`}
    </div>
    ${openByDefault ? bodyHtml : ""}
    ${hasChildren ? `<div class="children" style="display:${openByDefault?"block":"none"}"></div>` : ""}
  `;

  if (hasChildren){
    const childrenEl = wrap.querySelector(".children");
    node.children.forEach(ch => childrenEl.appendChild(renderNode(ch, false)));

    const toggler = wrap.querySelector(".toggler");
    toggler.addEventListener("click", ()=>{
      const isOpen = childrenEl.style.display !== "none";
      childrenEl.style.display = isOpen ? "none" : "block";
      // mostra/nascondi body
      const existingBody = wrap.querySelector(".nodeBody");
      if (!isOpen && node.body && !existingBody){
        const body = document.createElement("div");
        body.className="nodeBody";
        body.textContent = node.body;
        wrap.appendChild(body);
      }
      if (isOpen && existingBody){ existingBody.remove(); }
      toggler.textContent = isOpen ? "+" : "−";
      beep({freq: isOpen ? 520 : 680, dur: 0.05, type:"square", gain:0.03});
    });
  }

  return wrap;
}

btnExpandAll.addEventListener("click", ()=>{
  treeEl.querySelectorAll(".children").forEach(c => c.style.display="block");
  treeEl.querySelectorAll(".toggler").forEach(t => t.textContent="−");
  beep({freq: 720, dur: 0.08, type:"triangle", gain:0.05});
});
btnCollapseAll.addEventListener("click", ()=>{
  treeEl.querySelectorAll(".children").forEach(c => c.style.display="none");
  treeEl.querySelectorAll(".toggler").forEach(t => t.textContent="+");
  treeEl.querySelectorAll(".nodeBody").forEach(b => b.remove());
  beep({freq: 420, dur: 0.08, type:"triangle", gain:0.05});
});

/* ---------- SCROLL ---------- */
document.querySelectorAll("[data-scroll]").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    const sel = btn.getAttribute("data-scroll");
    const target = document.querySelector(sel);
    if (target) target.scrollIntoView({behavior:"smooth", block:"start"});
  });
});

/* ---------- STATS + PROGRESS ---------- */
function updateStatsLive(){
  const done = Object.keys(state.quizAnswers).length;
  state.stats.done = done;

  // streak: conta risposte corrette consecutive dall’inizio finché non trovi un errore o non risposto
  let streak = 0;
  for (const q of quiz){
    const ans = state.quizAnswers[q.id];
    if (!ans) break;
    if (ans === q.a) streak++;
    else break;
  }
  state.stats.streak = streak;

  statDone.textContent = `${done}/20`;
  statStreak.textContent = String(streak);

  if (typeof state.stats.score === "number"){
    statScore.textContent = `${state.stats.score}/20`;
  } else {
    statScore.textContent = "—";
  }
}

function updateProgress(){
  // “progresso” = quiz risposte + univoche compilate + arg compilate
  const qDone = Object.keys(state.quizAnswers).length;
  const uDone = Object.values(state.univoche).filter(v => (v||"").trim().length>0).length;
  const aDone = Object.values(state.arg).filter(v => (v||"").trim().length>0).length;

  const total = 20 + univoche.length + arg.length; // 20 + 10 + 5 = 35
  const done = qDone + uDone + aDone;
  const pct = Math.round((done/total)*100);

  pctEl.textContent = `${pct}%`;
  fillEl.style.width = `${pct}%`;
  $("#progressFill").parentElement.setAttribute("aria-valuenow", String(pct));
}

/* ---------- CHECK / SAVE / RESET ---------- */
btnCheck.addEventListener("click", ()=>{
  const answered = Object.keys(state.quizAnswers).length;
  if (!answered){
    toast("Rispondi almeno a una domanda 🙂");
    beep({freq: 240, dur: 0.10, type:"sine", gain:0.06});
    return;
  }

  let correct = 0;
  const wrong = [];
  quiz.forEach(q=>{
    const ans = state.quizAnswers[q.id];
    if (ans === q.a) correct++;
    else if (ans) wrong.push(q.id);
  });

  state.stats.score = correct;
  save();
  updateStatsLive();
  updateProgress();

  const msg = `Punteggio: <b>${correct}/20</b> • Errate: ${wrong.length ? wrong.join(", ") : "nessuna 🎉"}`;
  quizResultEl.innerHTML = msg;
  quizResultEl.classList.remove("hidden");

  if (correct >= 16){
    spawnConfetti(140);
    fanfare();
    toast("Boom 💥 ottimo livello!");
  } else if (correct >= 12){
    spawnConfetti(90);
    beep({freq: 660, dur: 0.09, type:"triangle", gain:0.06});
    toast("Bene! Ora vai a rifinire i punti deboli 🔧");
  } else {
    beep({freq: 300, dur: 0.10, type:"sine", gain:0.07});
    toast("Ok: questa è palestra. Ripassa con le flashcards e ritenta 🏋️");
  }
});

btnSave.addEventListener("click", ()=>{
  save();
  toast("Salvato ✅");
  beep({freq: 520, dur: 0.06, type:"sine", gain:0.05});
});
btnSaveB.addEventListener("click", ()=>{
  save();
  toast("Risposte univoche salvate ✅");
  beep({freq: 540, dur: 0.06});
});
btnSaveC.addEventListener("click", ()=>{
  save();
  toast("Argomentative salvate ✅");
  beep({freq: 560, dur: 0.06});
});

btnReset.addEventListener("click", ()=>{
  localStorage.removeItem(STORAGE_KEY);
  Object.assign(state, {
    started:false, soundOn:false, focus:false,
    quizAnswers:{}, univoche:{}, arg:{},
    stats:{ score:null, done:0, streak:0 }
  });
  renderAll();
  toast("Reset completo ↺");
  beep({freq: 220, dur: 0.12, type:"square", gain:0.05});
});

/* ---------- START + SOUND + FOCUS ---------- */
btnStart.addEventListener("click", async ()=>{
  state.started = true;
  // su mobile, serve interazione: qui “sblocchiamo” l’audio context
  try{
    ensureAudio();
    if (audioCtx.state === "suspended") await audioCtx.resume();
  }catch(e){}
  save();
  toast("Simulazione avviata ✨");
  spawnConfetti(70);
  beep({freq: 660, dur: 0.08, type:"triangle", gain:0.06});
  btnStart.disabled = true;
  btnStart.classList.add("disabled");
});

btnSound.addEventListener("click", async ()=>{
  // se non avviato, avvia (così audio permesso)
  if (!state.started){
    toast("Prima avvia la simulazione ▶");
    return;
  }
  state.soundOn = !state.soundOn;
  btnSound.setAttribute("aria-pressed", String(state.soundOn));
  btnSound.querySelector(".btnIcon").textContent = state.soundOn ? "🔊" : "🔇";
  save();
  beep({freq: state.soundOn ? 740 : 260, dur: 0.08, type:"sine", gain:0.06});
});

toggleFocus.addEventListener("change", ()=>{
  state.focus = toggleFocus.checked;
  save();
  toast(state.focus ? "Focus mode ON 🧘" : "Focus mode OFF 🎉");
});

/* ---------- TOAST ---------- */
let toastTimer = null;
function toast(text){
  let el = document.querySelector(".toast");
  if (!el){
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> el.classList.remove("show"), 2200);
}

// toast styles injected
const toastStyle = document.createElement("style");
toastStyle.textContent = `
.toast{
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: 16px;
  z-index: 10;
  padding: 12px 14px;
  border-radius: 16px;
  background: rgba(10,14,30,.72);
  border: 1px solid rgba(255,255,255,.14);
  backdrop-filter: blur(12px);
  color: rgba(234,240,255,.92);
  box-shadow: 0 18px 60px rgba(0,0,0,.45);
  opacity: 0;
  pointer-events: none;
  transition: opacity .18s ease, transform .18s ease;
}
.toast.show{opacity:1; transform: translateX(-50%) translateY(-2px)}
`;
document.head.appendChild(toastStyle);

/* ---------- HELPERS ---------- */
function shuffle(arr){
  for (let i=arr.length-1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function escapeHtml(s){
  return String(s)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}
function escapeAttr(s){
  return escapeHtml(s).replaceAll("\n"," ");
}

/* ---------- INIT ---------- */
function renderAll(){
  resizeConfetti();
  renderQuiz();
  renderUnivoche();
  renderArg();
  renderFlash();
  renderTree();

  // UI sync
  btnStart.disabled = state.started;
  btnSound.setAttribute("aria-pressed", String(state.soundOn));
  btnSound.querySelector(".btnIcon").textContent = state.soundOn ? "🔊" : "🔇";
  toggleFocus.checked = !!state.focus;

  updateStatsLive();
  updateProgress();
}

load();
renderAll();

/* ---------- SAVE ON EXIT ---------- */
window.addEventListener("beforeunload", save);

/* ---------- SERVICE WORKER ---------- */
if ("serviceWorker" in navigator){
  window.addEventListener("load", ()=>{
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  });
}