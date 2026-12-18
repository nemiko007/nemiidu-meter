const KEY = "nemiidu-meter-records-v1";
const presets = [[0,"すっきり"],[25,"ちょっとねみい"],[50,"ねみい"],[70,"かなり"],[90,"限界"]];
const range = document.querySelector("#range");
const levelEl = document.querySelector("#level");
const labelEl = document.querySelector("#label");
const shadow = document.querySelector("#shadow");
const zzz = document.querySelector("#zzz");
const sky = document.querySelector("#sky");

for (let i = 0; i < 42; i++) {
  const star = document.createElement("span");
  star.className = "star";
  star.textContent = "✦";
  star.style.left = (Math.random() * 96) + "%";
  star.style.top = (Math.random() * 88) + "%";
  star.style.fontSize = (8 + Math.random() * 12) + "px";
  sky.appendChild(star);
}
const stars = [...document.querySelectorAll(".star")];

function labelFor(level) {
  if (level < 15) return "すっきり";
  if (level < 40) return "ちょっとねみい";
  if (level < 65) return "ねみい";
  if (level < 85) return "かなりねみい";
  return "限界ねみい";
}
function renderLevel() {
  const level = Number(range.value);
  levelEl.textContent = level;
  labelEl.textContent = labelFor(level);
  shadow.style.setProperty("--level", level);
  shadow.style.transform = `translateX(${(100 - level) * 1.18}px)`;
  zzz.style.opacity = level >= 65 ? 1 : 0;
  stars.forEach((star, i) => star.style.opacity = i / stars.length < level / 100 ? .95 : .18);
  document.querySelectorAll("#chips button").forEach(b => b.classList.toggle("active", Number(b.dataset.level) === level));
}
presets.forEach(([level, text]) => {
  const button = document.createElement("button");
  button.textContent = `${level} ${text}`;
  button.dataset.level = level;
  button.onclick = () => { range.value = level; renderLevel(); };
  document.querySelector("#chips").appendChild(button);
});
range.addEventListener("input", renderLevel);

function todayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
function store(records) { localStorage.setItem(KEY, JSON.stringify(records)); }
function mokoComment(record) {
  const memo = record.memo ? `「${record.memo}」ってメモも残してくれたね。` : "";
  if (record.level >= 85) return `ねみい度${record.level}は、もうがんばりすぎのサインだよ。${memo}今日はできるだけ早く、あったかくして休もう。`;
  if (record.level >= 65) return `ねみい度${record.level}、かなり来てるね。${memo}短い休憩と水分を挟んで、無理のないペースでいこう。`;
  if (record.level >= 40) return `ねみい度${record.level}、安定のねみいだね。${memo}眠気が強くなる前に、少し目を休ませよう。`;
  if (record.level >= 15) return `ねみい度${record.level}、まだ余裕がありそう。${memo}その調子で、夜はしっかり眠れますように。`;
  return `ねみい度${record.level}、すっきりしてる！${memo}今日のねみさんは冴えてるね。`;
}
function render() {
  const records = load().sort((a, b) => b.date.localeCompare(a.date));
  document.querySelector("#days").textContent = records.length;
  document.querySelector("#average").textContent = records.length ? Math.round(records.reduce((s, r) => s + r.level, 0) / records.length) : "-";
  let streak = 0;
  const dates = new Set(records.map(r => r.date));
  for (let d = new Date(); dates.has(todayKey(d)); d.setDate(d.getDate() - 1)) streak++;
  document.querySelector("#streak").textContent = streak;

  const graph = document.querySelector("#graph");
  graph.innerHTML = "";
  for (let i = 6; i >= 0; i--) {
    const date = new Date(); date.setDate(date.getDate() - i);
    const record = records.find(r => r.date === todayKey(date));
    const wrap = document.createElement("div");
    wrap.className = "bar-wrap";
    wrap.innerHTML = `<div>${record ? record.level : ""}</div><div class="bar" style="height:${record ? Math.max(4, record.level) : 4}px"></div><div>${date.getMonth() + 1}/${date.getDate()}</div>`;
    graph.appendChild(wrap);
  }

  const history = document.querySelector("#history");
  history.innerHTML = "";
  document.querySelector("#empty").style.display = records.length ? "none" : "block";
  records.forEach(record => {
    const li = document.createElement("li");
    li.innerHTML = `<b>${record.date}</b>　ねみい度 ${record.level}（${labelFor(record.level)}）${record.memo ? "　" + record.memo.replace(/[<>&"]/g, "") : ""}`;
    const del = document.createElement("button");
    del.className = "delete"; del.textContent = "削除";
    del.onclick = () => { store(load().filter(r => r.date !== record.date)); render(); };
    li.appendChild(del);
    history.appendChild(li);
  });
}
document.querySelector("#save").onclick = () => {
  const record = { date: todayKey(), level: Number(range.value), memo: document.querySelector("#memo").value.trim() };
  store([...load().filter(r => r.date !== record.date), record]);
  document.querySelector("#moko").textContent = mokoComment(record);
  document.querySelector("#mokoCard").classList.add("show");
  document.querySelector("#save").textContent = "記録済み（もう一度押すと上書き）";
  render();
};
renderLevel();
render();
