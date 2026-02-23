const STORAGE_KEY = "kk_routine_log_v1";

function loadEntries(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  }catch{
    return [];
  }
}

function saveEntries(entries){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function wipeAll(){
  localStorage.removeItem(STORAGE_KEY);
}

function exportJSON(){
  const payload = {
    exportedAt: new Date().toISOString(),
    version: 1,
    entries: loadEntries()
  };
  return JSON.stringify(payload, null, 2);
}

function importJSON(text){
  const parsed = JSON.parse(text);
  const entries = parsed?.entries;
  if(!Array.isArray(entries)) throw new Error("Invalid JSON: entries not found");

  const normalized = entries.map(e => ({
    id: String(e.id ?? crypto.randomUUID()),
    kind: String(e.kind ?? "meal"),
    date: String(e.date ?? ""),
    time: String(e.time ?? "00:00"),
    createdAt: String(e.createdAt ?? new Date().toISOString()),

    workoutType: e.workoutType ?? null,
    minutes: Number(e.minutes ?? 0),
    intensity: Number(e.intensity ?? 0),
    source: e.source ?? "",
    proteinGrams: Number(e.proteinGrams ?? 0),

    label: String(e.label ?? ""),
    note: String(e.note ?? "")
  })).filter(e => e.date);

  saveEntries(normalized);
  return normalized.length;
}
