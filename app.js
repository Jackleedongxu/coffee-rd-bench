(function () {
  const E = window.CoffeeEngine;
  const I = window.CoffeeI18n;
  const STORE_KEY = "coffee-rd-bench-i18n-v1";
  const LANG_KEY = "coffee-rd-bench-lang";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = E.money;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const DECISIONS = ["Keep adjusting", "Pending review", "Finalist", "Dropped"];

  let lang = readLang();
  let state = load() || fresh();
  let pid = state.projects[0].id;
  let tid = state.projects[0].trials[state.projects[0].trials.length - 1].id;
  let view = "record";
  const VIEWS = ["record", "cost", "compare", "walkthrough"];
  let cmpA = null, cmpB = null;

  function readLang() {
    try {
      const s = localStorage.getItem(LANG_KEY);
      if (s === "zh" || s === "en") return s;
    } catch (e) {}
    return (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
  }
  function t(key) { return I.t(lang, key); }
  function fmt(key, vars) { return I.fmt(lang, key, vars); }
  function tx(v) { return I.tx(lang, v); }
  function decLabel(v) {
    const s = t("dec." + v);
    return s === "dec." + v ? v : s;
  }
  function fresh() { return clone({ materials: window.COFFEE_DATA.materials, projects: window.COFFEE_DATA.projects, roastFee: window.COFFEE_DATA.roastFee }); }
  function load() {
    try { const s = localStorage.getItem(STORE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); $("save-hint").textContent = t("save.saved"); }
    catch (e) { $("save-hint").textContent = t("save.blocked"); }
  }

  const project = () => state.projects.find((p) => p.id === pid);
  const trial = () => project().trials.find((x) => x.id === tid) || project().trials[0];
  const mat = (id) => state.materials.find((m) => m.id === id);
  const cost = (tr, p = project(), ov) => E.trialCost(tr, p, state.materials, state.roastFee, ov);
  const dims = () => window.COFFEE_DATA.sensoryDims;
  const pct = (x) => (x == null ? "—" : (x * 100).toFixed(1) + "%");
  const signed = (n, d = 2) => (n > 0.0005 ? "+" : n < -0.0005 ? "−" : "") + Math.abs(n).toFixed(d);
  const unitOf = (p) => tx(p.servingUnit);

  function applyChrome() {
    E.setLang(lang);
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = t("docTitle");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $("walk-panel").innerHTML = t("walk.html");
    const dec = $("f-decision");
    const cur = dec.value || "Keep adjusting";
    dec.innerHTML = DECISIONS.map((v) => `<option value="${esc(v)}">${esc(decLabel(v))}</option>`).join("");
    if (DECISIONS.includes(cur)) dec.value = cur;
    $("lang-switch").setAttribute("aria-label", t("langLabel"));
    document.querySelectorAll("#lang-switch .lang").forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function trialCards(p, current) {
    return p.trials.map((x) => {
      const c = cost(x, p);
      const within = c.overTarget <= 0.005;
      const mark = within ? t("within") : fmt("overBy", { n: money(c.overTarget) });
      return `<div class="trial-item ${x.id === current.id ? "active" : ""}" data-tid="${x.id}">
        <div class="th"><span class="tv">${esc(x.version)}</span><span class="st ${within ? "ok" : "over"}">${esc(mark)}</span></div>
        <div class="tm"><span>${esc(x.date)} · ${esc(tx(x.stage))}</span><span>${esc(fmt("moneyPer", { n: money(c.perServing), unit: unitOf(p) }))}</span></div>
        <div class="tm"><span>${esc(fmt("overallLine", { n: x.sensory.Overall }))}</span><span>${esc(decLabel(x.decision))}</span></div>
      </div>`;
    }).join("");
  }

  function renderProjectPills() {
    $("project-list").innerHTML = state.projects.map((p) =>
      `<button class="pill ${p.id === pid ? "active" : ""}" data-pid="${p.id}">${esc(tx(p.name))}<span class="muted small"> · ${esc(tx(p.form))}</span></button>`).join("");
  }

  function renderRecord() {
    const p = project();
    const tr = trial();
    $("project-brief").innerHTML = `
      <b>${esc(tx(p.name))}</b>
      <div class="small">${esc(tx(p.brief))}</div>
      <div class="kv"><span>${esc(t("kv.serving"))}</span><span>${esc(unitOf(p))}</span></div>
      <div class="kv"><span>${esc(t("kv.basis"))}</span><span>${esc(tx(p.batchNote))}</span></div>
      <div class="kv"><span>${esc(t("kv.targetCost"))}</span><span>${esc(fmt("moneyPer", { n: money(p.targetCost), unit: unitOf(p) }))}</span></div>
      <div class="kv"><span>${esc(t("kv.targetPrice"))}</span><span>${esc(fmt("moneyPer", { n: money(p.targetPrice), unit: unitOf(p) }))}</span></div>`;

    $("trial-list").innerHTML = trialCards(p, tr);
    $("trial-title").textContent = fmt("trialTitle", { v: tr.version });
    $("trial-stage").textContent = `${tr.date} · ${tx(tr.stage)}`;
    $("f-goal").value = tx(tr.goal);
    $("f-change").value = tx(tr.changeNote);
    $("f-process").value = tx(tr.process);
    $("f-snote").value = tx(tr.sensoryNote);
    $("f-decision").value = tr.decision || "Keep adjusting";

    renderRecipeTable(tr, p);
    renderSensory(tr);
    renderAddMaterial();
    renderCostSide(tr, p);
  }

  function basisSelect(line, m) {
    if (m.category !== "Green coffee") return `<span class="muted">—</span>`;
    const b = line.basis || "green";
    return `<select data-basis="${line.__i}"><option value="roasted" ${b === "roasted" ? "selected" : ""}>${esc(t("basis.roasted"))}</option><option value="green" ${b === "green" ? "selected" : ""}>${esc(t("basis.green"))}</option></select>`;
  }

  function renderRecipeTable(tr, p) {
    const c = cost(tr, p);
    const rows = tr.lines.map((l, i) => {
      const m = mat(l.materialId);
      const cr = c.rows.find((r) => r.idx === i);
      const loss = m.roastLoss ? fmt("lossNote", { n: Math.round(m.roastLoss * 100) }) : "";
      return `<tr>
        <td>${esc(tx(m.name))}<div class="muted small">${esc(t("cat." + m.category))} · ${m.price} ${esc(tx(m.priceLabel))}${esc(loss)}</div>${cr && m.category === "Green coffee" ? `<div class="muted small calc">${esc(cr.note)}</div>` : ""}</td>
        <td class="num nowrap"><input type="number" min="0" step="0.1" value="${l.qty}" data-qty="${i}" /> ${esc(tx(m.unit))}</td>
        <td>${basisSelect(Object.assign({ __i: i }, l), m)}</td>
        <td class="num">${cr ? money(cr.cost) : ""}</td>
        <td><button class="del" data-del="${i}" title="${esc(t("delTitle"))}">✕</button></td>
      </tr>`;
    }).join("");
    const fee = c.rows.find((r) => r.materialId === "__roastfee");
    $("recipe-table").innerHTML = `<thead><tr><th>${esc(t("th.ingredient"))}</th><th class="num">${esc(t("th.qty"))}</th><th>${esc(t("th.basis"))}</th><th class="num">${esc(t("th.lineCost"))}</th><th></th></tr></thead>
      <tbody>${rows}${fee ? `<tr><td>${esc(fee.name)}<div class="muted small">${esc(fee.note)}</div></td><td></td><td></td><td class="num">${money(fee.cost)}</td><td></td></tr>` : ""}</tbody>`;
  }

  function renderSensory(tr) {
    const all = [...dims(), "Overall"];
    $("sensory-inputs").innerHTML = all.map((d) => `<div><label>${esc(t("dim." + d))}</label><input type="number" min="0" max="10" step="0.1" value="${tr.sensory[d] ?? ""}" data-sens="${d}" /></div>`).join("");
  }

  function renderAddMaterial() {
    $("add-material").innerHTML = state.materials.map((m) => `<option value="${m.id}">${esc(tx(m.name))}</option>`).join("");
  }

  function renderCostSide(tr, p) {
    const c = cost(tr, p);
    const over = c.overTarget > 0.005;
    const unit = unitOf(p);
    $("cost-cards").innerHTML = `
      <div class="card"><div class="k">${esc(fmt("card.costPer", { unit }))}</div><div class="v">${money(c.perServing)}</div></div>
      <div class="card ${over ? "over" : "ok"}"><div class="k">${esc(fmt("card.vsTarget", { n: money(p.targetCost) }))}</div><div class="v">${esc(over ? fmt("card.over", { n: money(Math.abs(c.overTarget)) }) : fmt("card.under", { n: money(Math.abs(c.overTarget)) }))}</div></div>
      <div class="card"><div class="k">${esc(t("card.targetPrice"))}</div><div class="v">${money(p.targetPrice)}</div></div>
      <div class="card"><div class="k">${esc(t("card.margin"))}</div><div class="v">${pct(c.margin)}</div></div>`;
    const g = c.groups;
    const total = c.batchCost || 1;
    const colors = { "Coffee beans": "var(--bean)", "Roasting": "var(--roast)", "Other ingredients": "var(--other)", "Packaging": "var(--pack)" };
    $("cost-bars").innerHTML = Object.keys(g).filter((k) => g[k] > 0).map((k) => `
      <div class="bar-row"><span>${esc(t("group." + k))}</span><div class="bar"><span style="width:${(g[k] / total * 100).toFixed(1)}%;background:${colors[k]}"></span></div><span style="text-align:right">${money(g[k] / c.servings)} ${esc(t("moneyUnit"))}</span></div>`).join("") +
      `<div class="muted small">${esc(fmt("barNote", { unit }))}</div>`;

    const s = E.projectSummary(p, state.materials, state.roastFee);
    const tail = s.bestWithin ? fmt("summaryWithin", { v: s.bestWithin.version }) : t("summaryNone");
    $("project-summary").innerHTML = `
      <table><thead><tr><th>${esc(t("th.version"))}</th><th class="num">${esc(t("th.cost"))}</th><th class="num">${esc(t("th.overall"))}</th><th>${esc(t("th.target"))}</th></tr></thead><tbody>
      ${s.rows.map((r) => `<tr><td>${esc(r.version)}</td><td class="num">${money(r.cost)}</td><td class="num">${r.overall}</td><td>${r.withinTarget ? `<span class="st ok">${esc(t("within"))}</span>` : `<span class="st over">${esc(t("overShort"))}</span>`}</td></tr>`).join("")}
      </tbody></table>
      <p class="small" style="margin-top:8px">${esc(fmt("summaryLead", { cheapV: s.cheapest.version, cheapC: money(s.cheapest.cost), bestV: s.bestSensory.version, bestS: s.bestSensory.overall }))} ${esc(tail)}</p>`;
  }

  function costTableHtml(c, p) {
    const unit = unitOf(p);
    return `<thead><tr><th>${esc(t("th.item"))}</th><th>${esc(t("th.category"))}</th><th class="num">${esc(t("th.recipeCost"))}</th><th class="num">${esc(fmt("th.perServing", { unit }))}</th><th class="num">${esc(t("th.share"))}</th><th>${esc(t("th.calc"))}</th></tr></thead><tbody>
      ${c.rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(t("group." + r.group))}</td><td class="num">${money(r.cost)}</td><td class="num">${money(r.cost / c.servings)}</td><td class="num">${(r.cost / (c.batchCost || 1) * 100).toFixed(1)}%</td><td class="muted small">${esc(r.note)}</td></tr>`).join("")}
      </tbody>`;
  }
  function costTotalHtml(c, p) {
    const unit = unitOf(p);
    return `
      <div>${esc(t("card.recipeTotal"))}<br><b>${money(c.batchCost)} ${esc(t("moneyUnit"))}</b></div>
      ${c.servings > 1 ? `<div>${esc(fmt("card.per", { unit, n: c.servings }))}<br><b>${money(c.perServing)} ${esc(t("moneyUnit"))}</b></div>` : ""}
      <div>${esc(t("card.targetCost"))}<br><b>${money(p.targetCost)} ${esc(t("moneyUnit"))}</b></div>
      <div>${esc(t("card.diffTarget"))}<br><b class="${c.overTarget > 0.005 ? "pos" : "neg"}">${signed(c.overTarget)} ${esc(t("moneyUnit"))}</b></div>
      <div>${esc(fmt("card.marginAt", { n: money(p.targetPrice) }))}<br><b>${pct(c.margin)}</b></div>`;
  }

  function renderCost() {
    const p = project();
    const tr = trial();
    $("cost-title").textContent = fmt("costTitle", { name: tx(p.name) });
    $("cost-trial-list").innerHTML = p.trials.map((x) => `<button class="pill ${x.id === tr.id ? "active" : ""}" data-tid="${x.id}">${esc(x.version)}</button>`).join("");
    const c = cost(tr, p);
    $("cost-table").innerHTML = costTableHtml(c, p);
    $("cost-total").innerHTML = costTotalHtml(c, p);

    const used = new Set();
    p.trials.forEach((x) => x.lines.forEach((l) => used.add(l.materialId)));
    const prevShock = $("shock-material").dataset.project === p.id ? $("shock-material").value : "";
    $("shock-material").innerHTML = state.materials.filter((m) => used.has(m.id)).map((m) => `<option value="${m.id}">${esc(tx(m.name))} (${m.price} ${esc(tx(m.priceLabel))})</option>`).join("");
    $("shock-material").dataset.project = p.id;
    if (prevShock) $("shock-material").value = prevShock;
    else {
      const top = c.rows.filter((r) => r.materialId !== "__roastfee").sort((x, y) => y.cost - x.cost)[0];
      if (top) $("shock-material").value = top.materialId;
    }
    renderShock();

    $("material-table").innerHTML = `<thead><tr><th>${esc(t("th.ingredient"))}</th><th class="num">${esc(t("th.price"))}</th><th class="num">${esc(t("th.loss"))}</th></tr></thead><tbody>
      ${state.materials.map((m) => `<tr><td>${esc(tx(m.name))}<div class="muted small">${esc(t("cat." + m.category))}</div></td>
        <td class="num"><input type="number" min="0" step="0.01" value="${m.price}" data-price="${m.id}" /> <span class="muted small">${esc(tx(m.priceLabel))}</span></td>
        <td class="num">${m.category === "Green coffee" ? `<input type="number" min="0" max="40" step="1" value="${Math.round((m.roastLoss || 0) * 100)}" data-loss="${m.id}" /> %` : '<span class="muted">—</span>'}</td></tr>`).join("")}
      </tbody>`;
    $("roast-fee").value = state.roastFee.price;
  }

  function renderShock() {
    const p = project();
    const mid = $("shock-material").value;
    const rate = Number($("shock-pct").value || 0) / 100;
    const m = mat(mid);
    if (!m) { $("shock-table").innerHTML = ""; return; }
    const ov = { [mid]: m.price * (1 + rate) };
    const rows = p.trials.map((tr) => {
      const base = cost(tr, p);
      const sh = cost(tr, p, ov);
      return { v: tr.version, base: base.perServing, sh: sh.perServing, d: sh.perServing - base.perServing, over: sh.overTarget };
    });
    $("shock-table").innerHTML = `<thead><tr><th>${esc(t("th.version"))}</th><th class="num">${esc(t("th.original"))}</th><th class="num">${esc(t("th.after"))}</th><th class="num">${esc(t("th.change"))}</th><th>${esc(t("th.vsAfter"))}</th></tr></thead><tbody>
      ${rows.map((r) => `<tr><td>${esc(r.v)}</td><td class="num">${money(r.base)}</td><td class="num">${money(r.sh)}</td><td class="num">${signed(r.d)}</td><td>${r.over > 0.005 ? `<span class="st over">${esc(fmt("shockOver", { n: money(r.over) }))}</span>` : `<span class="st ok">${esc(t("within"))}</span>`}</td></tr>`).join("")}
      </tbody>`;
  }

  function renderCompare() {
    const p = project();
    const opts = p.trials.map((x) => `<option value="${x.id}">${esc(x.version)} (${esc(x.date)})</option>`).join("");
    if (!p.trials.find((x) => x.id === cmpA) || !p.trials.find((x) => x.id === cmpB)) {
      cmpB = tid;
      const i = p.trials.findIndex((x) => x.id === tid);
      cmpA = p.trials[Math.max(0, i - 1)].id;
      if (cmpA === cmpB && p.trials.length > 1) cmpB = p.trials[1].id;
    }
    $("cmp-a").innerHTML = opts; $("cmp-b").innerHTML = opts;
    $("cmp-a").value = cmpA; $("cmp-b").value = cmpB;
    const a = p.trials.find((x) => x.id === cmpA), b = p.trials.find((x) => x.id === cmpB);
    if (a.id === b.id) {
      $("cmp-recipe").innerHTML = `<tbody><tr><td class="muted">${esc(t("empty.sameVersion"))}</td></tr></tbody>`;
      $("cmp-bridge").innerHTML = ""; $("cmp-sensory").innerHTML = ""; $("cmp-narrative").innerHTML = ""; $("cmp-callout").innerHTML = "";
      return;
    }
    const changes = E.diffLines(a, b, state.materials);
    $("cmp-recipe").innerHTML = `<thead><tr><th>${esc(t("th.ingredient"))}</th><th>${esc(t("th.change"))}</th><th class="num">${esc(a.version)}</th><th class="num">${esc(b.version)}</th></tr></thead><tbody>
      ${changes.length ? changes.map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(t("chg." + c.type))}</td><td class="num">${c.from || "—"} ${c.from ? esc(c.unit) : ""}</td><td class="num">${c.to || "—"} ${c.to ? esc(c.unit) : ""}</td></tr>`).join("") : `<tr><td colspan="4" class="muted">${esc(t("empty.noRecipeChange"))}</td></tr>`}
      <tr><td>${esc(t("row.process"))}</td><td></td><td class="small">${esc(tx(a.process))}</td><td class="small">${esc(tx(b.process))}</td></tr>
      </tbody>`;
    const bridge = E.costBridge(a, b, p, state.materials, state.roastFee);
    const ca = cost(a, p), cb = cost(b, p);
    $("cmp-bridge").innerHTML = `<thead><tr><th>${esc(t("th.ingredient"))}</th><th class="num">${esc(a.version)}</th><th class="num">${esc(b.version)}</th><th class="num">${esc(t("th.diff"))}</th></tr></thead><tbody>
      ${bridge.map((x) => `<tr><td>${esc(x.name)}</td><td class="num">${money(x.from)}</td><td class="num">${money(x.to)}</td><td class="num ${x.delta > 0 ? "pos" : "neg"}">${signed(x.delta)}</td></tr>`).join("")}
      <tr><td><b>${esc(fmt("row.total", { unit: unitOf(p) }))}</b></td><td class="num"><b>${money(ca.perServing)}</b></td><td class="num"><b>${money(cb.perServing)}</b></td><td class="num"><b>${signed(cb.perServing - ca.perServing)}</b></td></tr>
      </tbody>`;
    const sd = E.sensoryDelta(a, b, dims());
    $("cmp-sensory").innerHTML = `<thead><tr><th>${esc(t("th.dimension"))}</th>${sd.map((x) => `<th class="num">${esc(t("dim." + x.dim))}</th>`).join("")}<th class="num">${esc(t("dim.Overall"))}</th></tr></thead><tbody>
      <tr><td>${esc(a.version)}</td>${sd.map((x) => `<td class="num">${x.from}</td>`).join("")}<td class="num">${a.sensory.Overall}</td></tr>
      <tr><td>${esc(b.version)}</td>${sd.map((x) => `<td class="num">${x.to}</td>`).join("")}<td class="num">${b.sensory.Overall}</td></tr>
      <tr><td>${esc(t("row.change"))}</td>${sd.map((x) => `<td class="num">${signed(x.delta, 1)}</td>`).join("")}<td class="num">${signed((b.sensory.Overall || 0) - (a.sensory.Overall || 0), 1)}</td></tr>
      <tr><td>${esc(t("row.tasting"))}</td><td colspan="${sd.length + 1}" class="small">${esc(a.version)}: ${esc(tx(a.sensoryNote))}<br>${esc(b.version)}: ${esc(tx(b.sensoryNote))}</td></tr>
      </tbody>`;
    const nar = E.compareNarrative(a, b, p, state.materials, state.roastFee);
    $("cmp-narrative").innerHTML = nar.map((n) => `<div class="n-item ${n.kind}">${esc(n.text)}</div>`).join("");
    $("cmp-callout").innerHTML = t("callout");
  }

  function render() {
    renderProjectPills();
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    VIEWS.forEach((v) => { $("view-" + v).hidden = v !== view; });
    if (view === "record") renderRecord();
    if (view === "cost") renderCost();
    if (view === "compare") renderCompare();
  }

  document.querySelector(".tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b) return;
    view = b.dataset.view; updateUrl(); render();
  });
  $("lang-switch").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]"); if (!b) return;
    const next = b.dataset.lang;
    if (next !== "zh" && next !== "en" || next === lang) return;
    lang = next;
    try { localStorage.setItem(LANG_KEY, lang); } catch (err) {}
    applyChrome();
    render();
  });
  $("project-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pid]"); if (!b) return;
    pid = b.dataset.pid;
    const p = project();
    tid = p.trials[p.trials.length - 1].id;
    cmpA = cmpB = null;
    updateUrl(); render();
  });
  document.addEventListener("click", (e) => {
    const ti = e.target.closest(".trial-item[data-tid], .pill[data-tid]");
    if (ti) { tid = ti.dataset.tid; updateUrl(); render(); return; }
    const del = e.target.closest("[data-del]");
    if (del) { trial().lines.splice(Number(del.dataset.del), 1); save(); render(); }
  });

  const bindText = (id, key) => $(id).addEventListener("input", () => { I.writeText(lang, trial(), key, $(id).value); save(); });
  bindText("f-goal", "goal"); bindText("f-change", "changeNote"); bindText("f-process", "process"); bindText("f-snote", "sensoryNote");
  $("f-decision").addEventListener("change", () => { trial().decision = $("f-decision").value; save(); renderRecord(); });

  $("recipe-table").addEventListener("input", (e) => {
    const q = e.target.dataset.qty;
    if (q != null) {
      const v = Number(e.target.value);
      if (!isNaN(v) && v >= 0) { trial().lines[Number(q)].qty = v; save(); refreshCosts(); }
    }
  });
  $("recipe-table").addEventListener("change", (e) => {
    const b = e.target.dataset.basis;
    if (b != null) { trial().lines[Number(b)].basis = e.target.value; save(); render(); }
  });
  $("sensory-inputs").addEventListener("input", (e) => {
    const d = e.target.dataset.sens; if (!d) return;
    const v = Number(e.target.value);
    if (!isNaN(v)) { trial().sensory[d] = v; save(); renderSideOnly(); }
  });

  function renderSideOnly() {
    const p = project(); const tr = trial();
    const list = $("trial-list");
    const scrollKeep = list.scrollTop;
    $("trial-list").innerHTML = trialCards(p, tr);
    list.scrollTop = scrollKeep;
    renderCostSide(tr, p);
  }
  function refreshCosts() {
    const p = project(); const tr = trial(); const c = cost(tr, p);
    const trs = $("recipe-table").querySelectorAll("tbody tr");
    tr.lines.forEach((l, i) => {
      const cr = c.rows.find((r) => r.idx === i);
      const row = trs[i]; if (!row || !cr) return;
      row.children[3].textContent = money(cr.cost);
      const calc = row.querySelector(".calc");
      if (calc) calc.textContent = cr.note;
    });
    const fee = c.rows.find((r) => r.materialId === "__roastfee");
    const last = trs[trs.length - 1];
    if (fee && last && tr.lines.length < trs.length) last.children[3].textContent = money(fee.cost);
    renderSideOnly();
  }

  $("btn-add-line").addEventListener("click", () => {
    const m = mat($("add-material").value);
    const unitEn = m.unit && typeof m.unit === "object" ? m.unit.en : m.unit;
    const line = { materialId: m.id, qty: unitEn === "pc" ? 1 : 10 };
    if (m.category === "Green coffee") line.basis = "roasted";
    trial().lines.push(line); save(); render();
  });

  $("btn-new-trial").addEventListener("click", () => {
    const p = project(); const tr = trial();
    const n = clone(tr);
    const nums = p.trials.map((x) => Number(String(x.version).replace(/\D/g, "")) || 0);
    n.version = "v" + (Math.max(...nums) + 1);
    n.id = p.id + "-" + n.version + "-" + Date.now().toString(36);
    n.date = new Date().toISOString().slice(0, 10);
    n.stage = { en: I.t("en", "newStage"), zh: I.t("zh", "newStage") };
    n.changeNote = { en: I.fmt("en", "copiedFrom", { v: tr.version }), zh: I.fmt("zh", "copiedFrom", { v: tr.version }) };
    n.decision = "Keep adjusting";
    p.trials.push(n); tid = n.id; save(); render();
  });

  $("btn-reset").addEventListener("click", () => {
    state = fresh();
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    if (!project()) pid = state.projects[0].id;
    const p = project();
    if (!p.trials.find((x) => x.id === tid)) tid = p.trials[p.trials.length - 1].id;
    cmpA = cmpB = null;
    render();
  });

  $("material-table").addEventListener("input", (e) => {
    const priceId = e.target.dataset.price, lossId = e.target.dataset.loss;
    const v = Number(e.target.value);
    if (e.target.value === "" || isNaN(v) || v < 0) return;
    if (priceId) { mat(priceId).price = v; save(); renderCostNumbers(); }
    if (lossId) { mat(lossId).roastLoss = v / 100; save(); renderCostNumbers(); }
  });
  function renderCostNumbers() {
    const p = project(); const tr = trial();
    const c = cost(tr, p);
    $("cost-table").innerHTML = costTableHtml(c, p);
    $("cost-total").innerHTML = costTotalHtml(c, p);
    renderShock();
  }
  $("roast-fee").addEventListener("input", () => {
    const v = Number($("roast-fee").value);
    if (isNaN(v) || v < 0) return;
    state.roastFee.price = v;
    state.roastFee.label = {
      en: `Roasting fee ${v} CNY/kg green coffee (sample)`,
      zh: `烘焙加工费 ${v} 元/公斤生豆（示例）`
    };
    save();
    renderCostNumbers();
  });
  $("btn-shock").addEventListener("click", renderShock);

  $("cmp-a").addEventListener("change", () => { cmpA = $("cmp-a").value; renderCompare(); });
  $("cmp-b").addEventListener("change", () => { cmpB = $("cmp-b").value; renderCompare(); });

  function updateUrl() {
    const u = new URL(location.href);
    u.searchParams.set("project", pid);
    u.searchParams.set("trial", tid);
    u.searchParams.set("view", view);
    try { history.replaceState(null, "", u); } catch (e) {}
  }

  try {
    applyChrome();
    const params = new URLSearchParams(location.search);
    if (params.get("project") && state.projects.find((p) => p.id === params.get("project"))) pid = params.get("project");
    const p0 = project();
    if (params.get("trial") && p0.trials.find((x) => x.id === params.get("trial"))) tid = params.get("trial");
    else tid = p0.trials[p0.trials.length - 1].id;
    if (params.get("view") === "about") view = "walkthrough";
    else if (VIEWS.includes(params.get("view"))) view = params.get("view");
    if (params.get("a")) cmpA = params.get("a");
    if (params.get("b")) cmpB = params.get("b");
    render();
  } finally {
    document.documentElement.classList.add("i18n-ready");
  }
})();
