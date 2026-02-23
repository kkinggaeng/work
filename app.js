// ===== helpers =====
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function todayStr(){
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,"0");
  const day = String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}
function nowTimeStr(){
  const d = new Date();
  const hh = String(d.getHours()).padStart(2,"0");
  const mm = String(d.getMinutes()).padStart(2,"0");
  return `${hh}:${mm}`;
}
function fmtDate(dateStr){ return dateStr.replaceAll("-", "."); }
function sum(arr, fn){ return arr.reduce((a,x)=>a+fn(x),0); }
function groupBy(arr, keyFn){
  const m = new Map();
  arr.forEach(x=>{
    const k = keyFn(x);
    m.set(k, (m.get(k) ?? []).concat(x));
  });
  return m;
}
function countWorkoutDays(entries, monthKey){
  const inMonth = entries.filter(e => e.kind==="workout" && yyyyMm(e.date)===monthKey);
  const byDate = groupBy(inMonth, e=>e.date);
  let days = 0;
  for(const [d, list] of byDate.entries()){
    const minutes = sum(list, x=>Number(x.minutes||0));
    if(minutes >= 5) days++;
  }
  return days;
}
function shiftMonth(key, delta){
  const [y,m] = key.split("-").map(Number);
  const d = new Date(y, m-1+delta, 1);
  const yy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,"0");
  return `${yy}-${mm}`;
}
function escapeHtml(s){
  return String(s)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

// ===== state =====
let entries = loadEntries();
let currentMonth = yyyyMm(todayStr());
let statsMode = "workout";
let modalMode = "workout";

let formState = {
  workoutType: "strength",
  intensity: 3,
  source: "home",
  minutes: 20,
  mealKey: "normal",
  drinkKey: "water",
  proteinGrams: 20
};

// ===== chips =====
function renderChips(container, items, onClick){
  container.innerHTML = "";
  items.forEach(it=>{
    const btn = document.createElement("div");
    btn.className = "chip";
    btn.textContent = it.label;
    btn.dataset.value = it.key ?? it.value ?? "";
    btn.addEventListener("click", ()=> onClick(it, btn));
    container.appendChild(btn);
  });
}
function setActiveChip(container, value){
  container.querySelectorAll(".chip").forEach(ch=>{
    ch.classList.toggle("is-active", ch.dataset.value === String(value));
  });
}

// ===== tabs =====
function showScreen(name){
  $$(".screen").forEach(s=>s.classList.remove("is-active"));
  $(`#screen-${name}`).classList.add("is-active");
  $$(".bottomTab").forEach(b=>b.classList.toggle("is-active", b.dataset.screen===name));

  if(name==="home") renderHome();
  if(name==="month") renderMonth();
  if(name==="stats") renderStats();
  if(name==="settings") renderSettings();
}
function setupTabs(){
  $$(".bottomTab").forEach(btn=>{
    btn.addEventListener("click", ()=> showScreen(btn.dataset.screen));
  });
}

// ===== modal =====
function openModal(mode){
  modalMode = mode;
  $("#modal").classList.add("is-open");
  $("#modal").setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";

  $("#fDate").value = todayStr();
  $("#fTime").value = nowTimeStr();
  $("#fNote").value = "";

  // hide all blocks
  [
    "#blockWorkoutType","#blockMinutes","#blockIntensity","#blockSource","#blockStrengthMemo",
    "#blockProteinChips","#blockProteinGrams",
    "#blockDrinkChips","#blockMealChips"
  ].forEach(sel=>$(sel).classList.add("is-hidden"));

  if(mode==="workout"){
    $("#modalTitle").textContent = "운동 기록";
    $("#blockWorkoutType").classList.remove("is-hidden");
    $("#blockMinutes").classList.remove("is-hidden");
    $("#blockIntensity").classList.remove("is-hidden");
    $("#blockSource").classList.remove("is-hidden");
    $("#blockStrengthMemo").classList.remove("is-hidden");

    setActiveChip($("#fWorkoutTypes"), formState.workoutType);
    setActiveChip($("#fIntensityChips"), formState.intensity);
    setActiveChip($("#fSourceChips"), formState.source);
  }

  if(mode==="meal"){
    $("#modalTitle").textContent = "식사";
    $("#blockMealChips").classList.remove("is-hidden");
    setActiveChip($("#fMealChips"), formState.mealKey);
    $("#fNote").placeholder = "예: 포케 / 일반식 / 집밥… (짧게만)";
  }

  if(mode==="protein"){
    $("#modalTitle").textContent = "단백질";
    $("#blockProteinChips").classList.remove("is-hidden");
    $("#blockProteinGrams").classList.remove("is-hidden");
    $("#fProteinGrams").value = String(formState.proteinGrams ?? 20);
    $("#fNote").placeholder = "예: 쉐이크 / 달걀 / 연어… (선택)";
  }

  if(mode==="drink"){
    $("#modalTitle").textContent = "음료";
    $("#blockDrinkChips").classList.remove("is-hidden");
    setActiveChip($("#fDrinkChips"), formState.drinkKey);
    $("#fNote").placeholder = "예: 얼음 많이 / 디카페인… (선택)";
  }
}
function closeModal(){
  $("#modal").classList.remove("is-open");
  $("#modal").setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
}
function setupModal(){
  $("#btnModalClose").addEventListener("click", closeModal);
  $("#modalBackdrop").addEventListener("click", closeModal);

  $("#btnAddWorkout").addEventListener("click", ()=> openModal("workout"));
  $("#btnAddMeal").addEventListener("click", ()=> openModal("meal"));
  $("#btnAddProtein").addEventListener("click", ()=> openModal("protein"));
  $("#btnAddDrink").addEventListener("click", ()=> openModal("drink"));
  $("#btnQuickAdd").addEventListener("click", ()=> openModal("workout"));
}

// ===== quick add =====
function quickAddProtein(p){
  const e = {
    id: crypto.randomUUID(),
    kind: "protein",
    date: todayStr(),
    time: nowTimeStr(),
    createdAt: new Date().toISOString(),
    proteinGrams: p?.grams ?? 20,
    label: p?.label ?? "단백질",
    note: p?.label ?? ""
  };
  entries.unshift(e);
  saveEntries(entries);
  renderAll();
}
function quickAddDrink(drinkKey){
  const label = DRINK_CHIPS.find(x=>x.key===drinkKey)?.label ?? "음료";
  const e = {
    id: crypto.randomUUID(),
    kind: "drink",
    date: todayStr(),
    time: nowTimeStr(),
    createdAt: new Date().toISOString(),
    label,
    note: ""
  };
  entries.unshift(e);
  saveEntries(entries);
  renderAll();
}

// ===== setup chips =====
function setupChips(){
  renderChips($("#homeWorkoutChips"), WORKOUT_TYPES, (it)=>{
    formState.workoutType = it.key;
    openModal("workout");
    setActiveChip($("#fWorkoutTypes"), it.key);
  });

  renderChips($("#homeProteinChips"), PROTEIN_CHIPS, (it)=>{
    const p = PROTEIN_CHIPS.find(x=>x.key===it.key);
    quickAddProtein(p);
  });

  renderChips($("#homeDrinkChips"), DRINK_CHIPS, (it)=>{
    quickAddDrink(it.key);
  });

  renderChips($("#fWorkoutTypes"), WORKOUT_TYPES, (it)=>{
    formState.workoutType = it.key;
    setActiveChip($("#fWorkoutTypes"), it.key);
  });

  renderChips($("#fMinuteChips"), MINUTE_CHIPS.map(m=>({key:String(m),label:`${m}분`})), (it)=>{
    formState.minutes = Number(it.key);
    $("#fMinutes").value = "";
    setActiveChip($("#fMinuteChips"), it.key);
  });

  renderChips($("#fIntensityChips"), INTENSITIES.map(i=>({key:String(i.value),label:`${i.label}`})), (it)=>{
    formState.intensity = Number(it.key);
    setActiveChip($("#fIntensityChips"), it.key);
  });

  renderChips($("#fSourceChips"), SOURCES, (it)=>{
    formState.source = it.key;
    setActiveChip($("#fSourceChips"), it.key);
  });

  renderChips($("#fStrengthMemoChips"), STRENGTH_MEMO_CHIPS, (it)=>{
    const current = ($("#fNote").value || "").trim();
    $("#fNote").value = current ? `${current} / ${it.label}` : it.label;
  });

  renderChips($("#fProteinChips"), PROTEIN_CHIPS, (it)=>{
    const p = PROTEIN_CHIPS.find(x=>x.key===it.key);
    if(p){
      $("#fProteinGrams").value = String(p.grams);
      $("#fNote").value = p.label.split(" ").slice(0,2).join(" ");
    }
  });

  renderChips($("#fDrinkChips"), DRINK_CHIPS, (it)=>{
    formState.drinkKey = it.key;
    setActiveChip($("#fDrinkChips"), it.key);
    $("#fNote").value = it.label;
  });

  renderChips($("#fMealChips"), MEAL_CHIPS, (it)=>{
    formState.mealKey = it.key;
    setActiveChip($("#fMealChips"), it.key);
    $("#fNote").value = it.label;
  });
}

// ===== form submit =====
function setupForm(){
  $("#entryForm").addEventListener("submit", (ev)=>{
    ev.preventDefault();

    const date = $("#fDate").value;
    const time = $("#fTime").value;
    const note = ($("#fNote").value || "").trim();

    const base = {
      id: crypto.randomUUID(),
      kind: modalMode,
      date,
      time,
      createdAt: new Date().toISOString(),
      note
    };

    if(modalMode==="workout"){
      const minutesInput = Number($("#fMinutes").value || 0);
      const minutes = minutesInput > 0 ? minutesInput : Number(formState.minutes || 0);

      entries.unshift({
        ...base,
        kind: "workout",
        workoutType: formState.workoutType,
        minutes,
        intensity: Number(formState.intensity || 3),
        source: formState.source,
        label: typeLabel(formState.workoutType)
      });
    }else if(modalMode==="meal"){
      const label = MEAL_CHIPS.find(x=>x.key===formState.mealKey)?.label ?? "🍽 식사";
      entries.unshift({ ...base, kind:"meal", label });
    }else if(modalMode==="protein"){
      const grams = Number($("#fProteinGrams").value || 0);
      entries.unshift({ ...base, kind:"protein", proteinGrams: grams>0?grams:20, label:"🧬 단백질" });
    }else if(modalMode==="drink"){
      const label = DRINK_CHIPS.find(x=>x.key===formState.drinkKey)?.label ?? "🥤 음료";
      entries.unshift({ ...base, kind:"drink", label });
    }

    saveEntries(entries);
    closeModal();
    renderAll();
  });
}

// ===== timeline =====
function entryIcon(e){
  if(e.kind==="workout"){
    const map = { strength:"💪", yoga:"🧘", run:"🏃", cycle:"🚴" };
    return map[e.workoutType] ?? "🏋️";
  }
  if(e.kind==="meal") return "🍽";
  if(e.kind==="protein") return "🧬";
  if(e.kind==="drink") return "🥤";
  return "•";
}
function entryTitle(e){
  if(e.kind==="workout"){
    const tag = intensityEmoji(Number(e.intensity||3));
    return `${typeLabel(e.workoutType)} ${tag}`;
  }
  if(e.kind==="protein"){
    return `단백질 ${Number(e.proteinGrams||0)}g`;
  }
  return e.label || "기록";
}
function entryMeta(e){
  const parts = [`${fmtDate(e.date)} ${e.time}`];
  if(e.kind==="workout" && e.source) parts.push(sourceLabel(e.source));
  if(e.kind==="workout" && e.minutes) parts.push(`${e.minutes}분`);
  if(e.note) parts.push(e.note);
  return parts.join(" · ");
}
function renderTimeline(container, list){
  container.innerHTML = "";
  if(!list.length){
    container.innerHTML = `<div class="muted">아직 기록이 없어요. 버튼 한 번이면 앱이 살아남 😈</div>`;
    return;
  }

  list.forEach(e=>{
    const el = document.createElement("div");
    el.className = "entry";
    el.innerHTML = `
      <div class="entry__left">
        <div class="entry__title">
          <span class="tag">${entryIcon(e)}</span>
          <span>${escapeHtml(entryTitle(e))}</span>
          ${e.kind==="workout" && e.source ? `<span class="tag">${escapeHtml(sourceLabel(e.source))}</span>` : ``}
        </div>
        <div class="entry__meta">${escapeHtml(entryMeta(e))}</div>
      </div>
      <div class="entry__right">
        ${e.kind==="workout" ? `<div><strong>${e.minutes||0}</strong> min</div>` : ``}
        ${e.kind==="protein" ? `<div><strong>${e.proteinGrams||0}</strong> g</div>` : ``}
      </div>
    `;

    let timer = null;
    el.addEventListener("pointerdown", ()=>{
      timer = setTimeout(()=>{
        if(confirm("이 기록 삭제할까?")){
          entries = entries.filter(x=>x.id !== e.id);
          saveEntries(entries);
          renderAll();
        }
      }, 650);
    });
    el.addEventListener("pointerup", ()=> clearTimeout(timer));
    el.addEventListener("pointerleave", ()=> clearTimeout(timer));

    container.appendChild(el);
  });
}

// ===== render home/month/stats/settings =====
function renderHome(){
  $("#todayLabel").textContent = `오늘 ${fmtDate(todayStr())}`;

  const today = todayStr();
  const list = entries
    .slice()
    .sort((a,b)=> (b.date+b.time).localeCompare(a.date+a.time))
    .filter(e=> e.date === today);

  const todayWorkout = list.filter(e=>e.kind==="workout");
  const todayProtein = list.filter(e=>e.kind==="protein");
  const minutes = sum(todayWorkout, e=>Number(e.minutes||0));
  const grams = sum(todayProtein, e=>Number(e.proteinGrams||0));

  $("#kpiTodayWorkout").textContent = `${minutes}분`;
  $("#kpiTodayProtein").textContent = `${grams}g`;

  renderTimeline($("#timelineToday"), list);
}

function renderMonth(){
  $("#monthTitle").textContent = currentMonth;

  const inMonth = entries.filter(e=> yyyyMm(e.date)===currentMonth);
  const workout = inMonth.filter(e=>e.kind==="workout");
  const protein = inMonth.filter(e=>e.kind==="protein");

  const totalMinutes = sum(workout, e=>Number(e.minutes||0));
  const days = countWorkoutDays(entries, currentMonth);
  const grams = sum(protein, e=>Number(e.proteinGrams||0));

  $("#kpiMonthMinutes").textContent = `${totalMinutes}분`;
  $("#kpiMonthDays").textContent = `${days}일`;
  $("#kpiMonthProtein").textContent = `${grams}g`;

  const list = inMonth.slice().sort((a,b)=> (b.date+b.time).localeCompare(a.date+a.time));
  renderTimeline($("#timelineMonth"), list);
}

function renderBarChart(items, { hot=false, unit="" }){
  const wrap = $("#barChart");
  const legend = $("#chartLegend");
  wrap.innerHTML = "";
  legend.textContent = "";

  const max = Math.max(1, ...items.map(x=>x.value));
  items.forEach((x)=>{
    const col = document.createElement("div");
    col.className = "barCol";

    const bar = document.createElement("div");
    bar.className = "bar" + (hot ? " bar--hot" : "");
    const h = Math.round((x.value / max) * 100);
    bar.style.height = `${Math.max(6, h)}%`;

    const cap = document.createElement("div");
    cap.className = "bar__cap";
    cap.textContent = `${x.value}${unit}`;
    bar.appendChild(cap);

    const label = document.createElement("div");
    label.className = "bar__label";
    label.textContent = x.label;

    col.appendChild(bar);
    col.appendChild(label);
    wrap.appendChild(col);
  });

  const total = items.reduce((a,x)=>a+x.value,0);
  legend.textContent = `합계: ${total}${unit}`;
}

function renderStats(){
  if(statsMode === "workout"){
    $("#chartTitle").textContent = "운동 타입별 누적(분) · 이번달";
    const monthKey = yyyyMm(todayStr());
    const inMonth = entries.filter(e=> e.kind==="workout" && yyyyMm(e.date)===monthKey);

    const byType = new Map();
    WORKOUT_TYPES.forEach(t=> byType.set(t.key, 0));
    inMonth.forEach(e=>{
      byType.set(e.workoutType, (byType.get(e.workoutType)||0) + Number(e.minutes||0));
    });

    const items = WORKOUT_TYPES.map(t=>({
      label: t.label.split(" ")[0],
      value: byType.get(t.key)||0
    }));
    renderBarChart(items, { hot:false, unit:"" });
  }else{
    $("#chartTitle").textContent = "단백질(최근 14일) · g";
    const today = new Date();
    const days = [];
    for(let i=13;i>=0;i--){
      const d = new Date(today);
      d.setDate(today.getDate()-i);
      const y = d.getFullYear();
      const m = String(d.getMonth()+1).padStart(2,"0");
      const dd = String(d.getDate()).padStart(2,"0");
      days.push(`${y}-${m}-${dd}`);
    }

    const items = days.map(ds=>{
      const g = sum(entries.filter(e=>e.kind==="protein" && e.date===ds), e=>Number(e.proteinGrams||0));
      return { label: ds.slice(8,10), value: g };
    });

    renderBarChart(items, { hot:true, unit:"g" });
  }
}

function renderSettings(){
  const bytes = new Blob([JSON.stringify(entries)]).size;
  $("#storageInfo").textContent = `현재 기록 ${entries.length}개 · 저장용량 약 ${Math.round(bytes/1024)}KB`;
}

function renderAll(){
  renderHome();
  renderMonth();
  renderStats();
  renderSettings();
}

// ===== settings actions =====
function setupSettings(){
  $("#btnWipeAll").addEventListener("click", ()=>{
    if(confirm("진짜 전체 삭제할까? (되돌리기 불가)")){
      wipeAll();
      entries = [];
      renderAll();
    }
  });

  $("#btnExport").addEventListener("click", ()=>{
    const data = exportJSON();
    const blob = new Blob([data], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kkinggaeng-routine-log_${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  $("#fileImport").addEventListener("change", async (ev)=>{
    const file = ev.target.files?.[0];
    if(!file) return;
    const text = await file.text();
    try{
      const n = importJSON(text);
      entries = loadEntries();
      alert(`가져오기 완료: ${n}개`);
      renderAll();
      ev.target.value = "";
    }catch(err){
      alert(`가져오기 실패: ${err?.message ?? err}`);
    }
  });
}

// ===== month nav & stats toggle =====
function setupMonthNav(){
  $("#btnPrevMonth").addEventListener("click", ()=>{
    currentMonth = shiftMonth(currentMonth, -1);
    renderMonth();
  });
  $("#btnNextMonth").addEventListener("click", ()=>{
    currentMonth = shiftMonth(currentMonth, 1);
    renderMonth();
  });
}
function setupStatsToggle(){
  $$(".toggle__btn").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      $$(".toggle__btn").forEach(b=>b.classList.remove("is-active"));
      btn.classList.add("is-active");
      statsMode = btn.dataset.stat;
      renderStats();
    });
  });
}

// ===== boot =====
function boot(){
  setupTabs();
  setupModal();
  setupChips();
  setupForm();
  setupSettings();
  setupMonthNav();
  setupStatsToggle();
  renderAll();
}
document.addEventListener("DOMContentLoaded", boot);
