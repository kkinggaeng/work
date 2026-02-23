// ===== Fixed definitions (낑갱 최적화) =====
const WORKOUT_TYPES = [
  { key: "strength", label: "💪 근력" },
  { key: "yoga",     label: "🧘 요가" },
  { key: "run",      label: "🏃 러닝" },
  { key: "cycle",    label: "🚴 실내사이클" },
];

const SOURCES = [
  { key: "youtube",  label: "📺 유튜브" },
  { key: "nintendo", label: "🎮 닌텐도" },
  { key: "home",     label: "🏠 집" },
  { key: "outside",  label: "🌳 밖" },
];

const INTENSITIES = [
  { value: 1, label: "😌" },
  { value: 2, label: "🙂" },
  { value: 3, label: "😐" },
  { value: 4, label: "😵" },
  { value: 5, label: "🔥" },
];

const MINUTE_CHIPS = [10, 20, 30, 45, 60];

const STRENGTH_MEMO_CHIPS = [
  { key: "squat",  label: "🦵 스쿼트" },
  { key: "lunge",  label: "🦵 런지" },
  { key: "bridge", label: "🍑 브릿지" },
  { key: "etc",    label: "✨ 기타" },
];

const PROTEIN_CHIPS = [
  { key: "shake",   label: "🥤 쉐이크 20g", grams: 20 },
  { key: "egg",     label: "🥚 달걀 6g", grams: 6 },
  { key: "chicken", label: "🐔 닭가슴살 23g", grams: 23 },
  { key: "salmon",  label: "🐟 연어 25g", grams: 25 },
  { key: "tuna",    label: "🥫 참치 20g", grams: 20 },
];

const DRINK_CHIPS = [
  { key: "water", label: "💧 물" },
  { key: "hot_ame", label: "☕ 핫 아메리카노" },
  { key: "ice_ame", label: "🧊 아이스 아메리카노" },
];

const MEAL_CHIPS = [
  { key: "home", label: "🍽 집밥" },
  { key: "normal", label: "🍽 일반식" },
  { key: "poke", label: "🍽 포케" },
  { key: "out", label: "🍽 외식" },
  { key: "snack", label: "🍪 간식" },
];

function typeLabel(key){ return WORKOUT_TYPES.find(x => x.key === key)?.label ?? key; }
function sourceLabel(key){ return SOURCES.find(x => x.key === key)?.label ?? ""; }
function intensityEmoji(v){ return INTENSITIES.find(x => x.value === v)?.label ?? String(v); }
function yyyyMm(dateStr){ return dateStr.slice(0,7); }
