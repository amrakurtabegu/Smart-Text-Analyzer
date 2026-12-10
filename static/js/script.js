const $ = (s) => document.querySelector(s);
const EXAMPLES = {
  tr: "Microsoft, Nisan 2024'te İstanbul'da yeni bir yapay zekâ merkezi açtı. Ahmet Yılmaz açılışta konuştu ve kullanıcılar hizmetten çok memnun kaldı.",
  en: "Satya Nadella announced that Microsoft will open a new data center in London next March. Customers love the fast service and the friendly support team.",
  sq: "Universiteti i Prishtinës organizoi një konferencë në Tiranë më 15 maj. Pjesëmarrësit ishin shumë të kënaqur me organizimin."
};
const LABELS = { positive: "Olumlu", negative: "Olumsuz", neutral: "Nötr", mixed: "Karışık" };
const COLORS = { positive: "var(--pos)", neutral: "var(--neu)", negative: "var(--neg)" };
const text = $("#text");

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
}
function toast(msg, type = "success") {
  const t = el("div", "toast " + type, msg);
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), 3500);
}
function updateCounts() {
  const v = text.value.trim();
  $("#chars").textContent = text.value.length;
  $("#words").textContent = v ? v.split(/\s+/).length : 0;
}
function setLoading(on) {
  $("#btnAnalyze").disabled = on;
  $("#btnAnalyze").classList.toggle("loading", on);
  $("#btnLabel").textContent = on ? "Analiz ediliyor..." : "Analiz Et";
}
function body(id) { const b = $(id + " .body"); b.replaceChildren(); return b; }
function setCount(id, n) {
  const h = $(id + " h3");
  const old = h.querySelector(".count-chip");
  if (old) old.remove();
  if (n !== null) h.appendChild(el("span", "count-chip", String(n)));
}
function showError(id, r) {
  setCount(id, null);
  body(id).appendChild(el("p", "err", r.error));
}

function renderSentiment(r) {
  if (!r.ok) return showError("#cSent", r);
  const b = body("#cSent");
  const { sentiment, scores } = r.data;
  b.appendChild(el("span", "badge " + sentiment, LABELS[sentiment] || sentiment));
  [["positive", "Olumlu"], ["neutral", "Nötr"], ["negative", "Olumsuz"]].forEach(([k, name]) => {
    const row = el("div", "row"), track = el("div", "track"), fill = el("div", "fill");
    fill.style.background = COLORS[k];
    track.appendChild(fill);
    row.append(el("span", "", name), track, el("b", "", Math.round(scores[k] * 100) + "%"));
    b.appendChild(row);
    requestAnimationFrame(() => requestAnimationFrame(() => (fill.style.width = scores[k] * 100 + "%")));
  });
}
function renderLang(r) {
  if (!r.ok) return showError("#cLang", r);
  const b = body("#cLang"), d = r.data;
  b.appendChild(el("div", "big", d.name));
  const meta = el("div", "meta");
  meta.appendChild(el("span", "pill", "Dil kodu: " + d.code));
  meta.appendChild(el("span", "pill", "Güven: " + Math.round((d.confidence || 0) * 100) + "%"));
  b.appendChild(meta);
}
// Every key phrase is its own <li>; text is inserted untouched via textContent.
function renderKeys(r) {
  if (!r.ok) return showError("#cKey", r);
  const b = body("#cKey");
  setCount("#cKey", r.data.length);
  if (!r.data.length) return b.appendChild(el("p", "empty", "Bu metinde anahtar ifade bulunamadı."));
  const list = el("ul", "chips");
  r.data.forEach((phrase) => list.appendChild(el("li", "tag", phrase)));
  b.appendChild(list);
}
// Every entity is its own <li>: original text + the category exactly as Azure returned it.
function renderEntities(r) {
  if (!r.ok) return showError("#cEnt", r);
  const b = body("#cEnt");
  setCount("#cEnt", r.data.length);
  if (!r.data.length) return b.appendChild(el("p", "empty", "Bu metinde varlık bulunamadı."));
  const list = el("ul", "chips");
  r.data.forEach((e) => {
    const safe = String(e.category).replace(/[^A-Za-z0-9]/g, "");
    const li = el("li", "ent e-" + safe);
    if (e.confidence != null) li.title = "Güven: " + Math.round(e.confidence * 100) + "%";
    li.append(el("span", "ent-text", e.text), el("span", "ent-cat", e.category));
    list.appendChild(li);
  });
  b.appendChild(list);
}
function resetResults() { $("#sonuclar").hidden = true; }

async function analyze() {
  const v = text.value.trim();
  if (!v) return toast("Lütfen analiz edilecek bir metin girin.", "error");
  setLoading(true);
  try {
    const res = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: v }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Beklenmeyen bir hata oluştu.");
    renderSentiment(data.sentiment); renderLang(data.language); renderKeys(data.keyPhrases); renderEntities(data.entities);
    $("#sonuclar").hidden = false;
    $("#sonuclar").scrollIntoView({ behavior: "smooth" });
    toast("Analiz tamamlandı.");
  } catch (err) {
    toast(err.message || "Sunucuya bağlanılamadı.", "error");
  } finally { setLoading(false); }
}

text.addEventListener("input", updateCounts);
$("#btnAnalyze").addEventListener("click", analyze);
$("#btnClear").addEventListener("click", () => { text.value = ""; updateCounts(); resetResults(); text.focus(); });
$("#btnExample").addEventListener("click", () => { text.value = EXAMPLES[$("#example").value]; updateCounts(); });
$("#burger").addEventListener("click", () => $("#side").classList.toggle("open"));
document.querySelectorAll(".side nav a").forEach((a) => a.addEventListener("click", () => $("#side").classList.remove("open")));
updateCounts();
