(function () {
  const E = window.CoffeeEngine;
  const STORE_KEY = "coffee-rd-bench-en-v1";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = E.money;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  let state = load() || fresh();
  let pid = state.projects[0].id;
  let tid = state.projects[0].trials[state.projects[0].trials.length - 1].id;
  let view = "record";
  const VIEWS = ["record", "cost", "compare", "walkthrough"];
  let cmpA = null, cmpB = null;

  function fresh() { return clone({ materials: window.COFFEE_DATA.materials, projects: window.COFFEE_DATA.projects, roastFee: window.COFFEE_DATA.roastFee }); }
  function load() {
    try { const s = localStorage.getItem(STORE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); $("save-hint").textContent = "Changes saved in this browser."; }
    catch (e) { $("save-hint").textContent = "This browser does not allow local saving. Changes will be lost after a refresh."; }
  }

  const project = () => state.projects.find((p) => p.id === pid);
  const trial = () => project().trials.find((t) => t.id === tid) || project().trials[0];
  const mat = (id) => state.materials.find((m) => m.id === id);
  const cost = (t, p = project(), ov) => E.trialCost(t, p, state.materials, state.roastFee, ov);
  const dims = () => window.COFFEE_DATA.sensoryDims;
  const pct = (x) => (x == null ? "—" : (x * 100).toFixed(1) + "%");
  const signed = (n, d = 2) => (n > 0.0005 ? "+" : n < -0.0005 ? "−" : "") + Math.abs(n).toFixed(d);

  // ---------- Project pills ----------
  function renderProjectPills() {
    $("project-list").innerHTML = state.projects.map((p) =>
      `<button class="pill ${p.id === pid ? "active" : ""}" data-pid="${p.id}">${esc(p.name)}<span class="muted small"> · ${esc(p.form)}</span></button>`).join("");
  }

  // ---------- R&D records ----------
  function renderRecord() {
    const p = project();
    const t = trial();
    $("project-brief").innerHTML = `
      <b>${esc(p.name)}</b>
      <div class="small">${esc(p.brief)}</div>
      <div class="kv"><span>Serving unit</span><span>${esc(p.servingUnit)}</span></div>
      <div class="kv"><span>Recipe basis</span><span>${esc(p.batchNote)}</span></div>
      <div class="kv"><span>Target cost</span><span>${money(p.targetCost)} CNY/${esc(p.servingUnit)}</span></div>
      <div class="kv"><span>Target price</span><span>${money(p.targetPrice)} CNY/${esc(p.servingUnit)}</span></div>`;

    $("trial-list").innerHTML = p.trials.map((x) => {
      const c = cost(x, p);
      const within = c.overTarget <= 0.005;
      return `<div class="trial-item ${x.id === t.id ? "active" : ""}" data-tid="${x.id}">
        <div class="th"><span class="tv">${esc(x.version)}</span><span class="st ${within ? "ok" : "over"}">${within ? "Within target" : "Over target by " + money(c.overTarget)}</span></div>
        <div class="tm"><span>${esc(x.date)} · ${esc(x.stage)}</span><span>${money(c.perServing)} CNY/${esc(p.servingUnit)}</span></div>
        <div class="tm"><span>Overall sensory ${x.sensory.Overall}</span><span>${esc(x.decision)}</span></div>
      </div>`;
    }).join("");

    $("trial-title").textContent = `${t.version} trial record`;
    $("trial-stage").textContent = `${t.date} · ${t.stage}`;
    $("f-goal").value = t.goal || "";
    $("f-change").value = t.changeNote || "";
    $("f-process").value = t.process || "";
    $("f-snote").value = t.sensoryNote || "";
    $("f-decision").value = t.decision || "Keep adjusting";

    renderRecipeTable(t, p);
    renderSensory(t);
    renderAddMaterial();
    renderCostSide(t, p);
  }

  function basisSelect(line, m) {
    if (m.category !== "Green coffee") return `<span class="muted">—</span>`;
    const b = line.basis || "green";
    return `<select data-basis="${line.__i}"><option value="roasted" ${b === "roasted" ? "selected" : ""}>Roasted</option><option value="green" ${b === "green" ? "selected" : ""}>Green</option></select>`;
  }

  function renderRecipeTable(t, p) {
    const c = cost(t, p);
    const rows = t.lines.map((l, i) => {
      const m = mat(l.materialId);
      const cr = c.rows.find((r) => r.idx === i);
      return `<tr>
        <td>${esc(m.name)}<div class="muted small">${esc(m.category)} · ${m.price} ${esc(m.priceLabel)}${m.roastLoss ? " · roast weight loss " + Math.round(m.roastLoss * 100) + "%" : ""}</div>${cr && m.category === "Green coffee" ? `<div class="muted small calc">${esc(cr.note)}</div>` : ""}</td>
        <td class="num nowrap"><input type="number" min="0" step="0.1" value="${l.qty}" data-qty="${i}" /> ${esc(m.unit)}</td>
        <td>${basisSelect(Object.assign({ __i: i }, l), m)}</td>
        <td class="num">${cr ? money(cr.cost) : ""}</td>
        <td><button class="del" data-del="${i}" title="Remove">✕</button></td>
      </tr>`;
    }).join("");
    const fee = c.rows.find((r) => r.materialId === "__roastfee");
    $("recipe-table").innerHTML = `<thead><tr><th>Ingredient</th><th class="num">Quantity</th><th>Weight basis</th><th class="num">Cost (CNY/recipe)</th><th></th></tr></thead>
      <tbody>${rows}${fee ? `<tr><td>${esc(fee.name)}<div class="muted small">${esc(fee.note)}</div></td><td></td><td></td><td class="num">${money(fee.cost)}</td><td></td></tr>` : ""}</tbody>`;
  }

  function renderSensory(t) {
    const all = [...dims(), "Overall"];
    $("sensory-inputs").innerHTML = all.map((d) => `<div><label>${d}</label><input type="number" min="0" max="10" step="0.1" value="${t.sensory[d] ?? ""}" data-sens="${d}" /></div>`).join("");
  }

  function renderAddMaterial() {
    $("add-material").innerHTML = state.materials.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join("");
  }

  function renderCostSide(t, p) {
    const c = cost(t, p);
    const over = c.overTarget > 0.005;
    $("cost-cards").innerHTML = `
      <div class="card"><div class="k">Cost per ${esc(p.servingUnit)}</div><div class="v">${money(c.perServing)}</div></div>
      <div class="card ${over ? "over" : "ok"}"><div class="k">vs target ${money(p.targetCost)} CNY</div><div class="v">${over ? "Over " : "Under "}${money(Math.abs(c.overTarget))}</div></div>
      <div class="card"><div class="k">Target price</div><div class="v">${money(p.targetPrice)}</div></div>
      <div class="card"><div class="k">Gross margin (ingredients + packaging)</div><div class="v">${pct(c.margin)}</div></div>`;
    const g = c.groups;
    const total = c.batchCost || 1;
    const colors = { "Coffee beans": "var(--bean)", "Roasting": "var(--roast)", "Other ingredients": "var(--other)", "Packaging": "var(--pack)" };
    $("cost-bars").innerHTML = Object.keys(g).filter((k) => g[k] > 0).map((k) => `
      <div class="bar-row"><span>${k}</span><div class="bar"><span style="width:${(g[k] / total * 100).toFixed(1)}%;background:${colors[k]}"></span></div><span style="text-align:right">${money(g[k] / c.servings)} CNY</span></div>`).join("") +
      `<div class="muted small">Amounts on the right are per ${esc(p.servingUnit)}. Gross margin = (target price − cost per ${esc(p.servingUnit)}) ÷ target price; it deducts ingredients, processing and packaging only, not labor, store or channel costs.</div>`;

    const s = E.projectSummary(p, state.materials, state.roastFee);
    $("project-summary").innerHTML = `
      <table><thead><tr><th>Version</th><th class="num">Cost</th><th class="num">Overall sensory</th><th>Target</th></tr></thead><tbody>
      ${s.rows.map((r) => `<tr><td>${esc(r.version)}</td><td class="num">${money(r.cost)}</td><td class="num">${r.overall}</td><td>${r.withinTarget ? '<span class="st ok">Within target</span>' : '<span class="st over">Over target</span>'}</td></tr>`).join("")}
      </tbody></table>
      <p class="small" style="margin-top:8px">Lowest cost: <b>${esc(s.cheapest.version)}</b> (${money(s.cheapest.cost)} CNY); highest overall sensory score: <b>${esc(s.bestSensory.version)}</b> (${s.bestSensory.overall}). ${
        s.bestWithin ? `Among the versions within the target cost, <b>${esc(s.bestWithin.version)}</b> scores highest on sensory.` : "No version is within the target cost yet."}</p>`;
  }

  // ---------- Costing ----------
  function renderCost() {
    const p = project();
    const t = trial();
    $("cost-title").textContent = `Cost breakdown · ${p.name}`;
    $("cost-trial-list").innerHTML = p.trials.map((x) => `<button class="pill ${x.id === t.id ? "active" : ""}" data-tid="${x.id}">${esc(x.version)}</button>`).join("");
    const c = cost(t, p);
    $("cost-table").innerHTML = `<thead><tr><th>Item</th><th>Category</th><th class="num">Recipe cost (CNY)</th><th class="num">Per ${esc(p.servingUnit)} (CNY)</th><th class="num">Share</th><th>Calculation</th></tr></thead><tbody>
      ${c.rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(r.group)}</td><td class="num">${money(r.cost)}</td><td class="num">${money(r.cost / c.servings)}</td><td class="num">${(r.cost / (c.batchCost || 1) * 100).toFixed(1)}%</td><td class="muted small">${esc(r.note)}</td></tr>`).join("")}
      </tbody>`;
    $("cost-total").innerHTML = `
      <div>Recipe total<br><b>${money(c.batchCost)} CNY</b></div>
      ${c.servings > 1 ? `<div>Per ${esc(p.servingUnit)} (÷${c.servings})<br><b>${money(c.perServing)} CNY</b></div>` : ""}
      <div>Target cost<br><b>${money(p.targetCost)} CNY</b></div>
      <div>Difference from target<br><b class="${c.overTarget > 0.005 ? "pos" : "neg"}">${signed(c.overTarget)} CNY</b></div>
      <div>Gross margin (at target price ${money(p.targetPrice)} CNY)<br><b>${pct(c.margin)}</b></div>`;

    const used = new Set();
    p.trials.forEach((x) => x.lines.forEach((l) => used.add(l.materialId)));
    const prevShock = $("shock-material").dataset.project === p.id ? $("shock-material").value : "";
    $("shock-material").innerHTML = state.materials.filter((m) => used.has(m.id)).map((m) => `<option value="${m.id}">${esc(m.name)} (${m.price} ${esc(m.priceLabel)})</option>`).join("");
    $("shock-material").dataset.project = p.id;
    if (prevShock) $("shock-material").value = prevShock;
    else {
      // Default: the ingredient with the largest cost share in the current version
      const top = c.rows.filter((r) => r.materialId !== "__roastfee").sort((x, y) => y.cost - x.cost)[0];
      if (top) $("shock-material").value = top.materialId;
    }
    renderShock();

    $("material-table").innerHTML = `<thead><tr><th>Ingredient</th><th class="num">Purchase price</th><th class="num">Roast weight loss</th></tr></thead><tbody>
      ${state.materials.map((m) => `<tr><td>${esc(m.name)}<div class="muted small">${esc(m.category)}</div></td>
        <td class="num"><input type="number" min="0" step="0.01" value="${m.price}" data-price="${m.id}" /> <span class="muted small">${esc(m.priceLabel)}</span></td>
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
    const rows = p.trials.map((t) => {
      const base = cost(t, p);
      const sh = cost(t, p, ov);
      return { v: t.version, base: base.perServing, sh: sh.perServing, d: sh.perServing - base.perServing, over: sh.overTarget };
    });
    $("shock-table").innerHTML = `<thead><tr><th>Version</th><th class="num">Original cost</th><th class="num">After increase</th><th class="num">Change</th><th>vs target after increase</th></tr></thead><tbody>
      ${rows.map((r) => `<tr><td>${esc(r.v)}</td><td class="num">${money(r.base)}</td><td class="num">${money(r.sh)}</td><td class="num">${signed(r.d)}</td><td>${r.over > 0.005 ? `<span class="st over">Over by ${money(r.over)}</span>` : `<span class="st ok">Within target</span>`}</td></tr>`).join("")}
      </tbody>`;
  }

  // ---------- Version comparison ----------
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
      $("cmp-recipe").innerHTML = `<tbody><tr><td class="muted">Please select two different versions.</td></tr></tbody>`;
      $("cmp-bridge").innerHTML = ""; $("cmp-sensory").innerHTML = ""; $("cmp-narrative").innerHTML = ""; $("cmp-callout").innerHTML = "";
      return;
    }
    const changes = E.diffLines(a, b, state.materials);
    $("cmp-recipe").innerHTML = `<thead><tr><th>Ingredient</th><th>Change</th><th class="num">${esc(a.version)}</th><th class="num">${esc(b.version)}</th></tr></thead><tbody>
      ${changes.length ? changes.map((c) => `<tr><td>${esc(c.name)}</td><td>${c.type}</td><td class="num">${c.from || "—"} ${c.from ? esc(c.unit) : ""}</td><td class="num">${c.to || "—"} ${c.to ? esc(c.unit) : ""}</td></tr>`).join("") : `<tr><td colspan="4" class="muted">No change in recipe quantities.</td></tr>`}
      <tr><td>Process</td><td></td><td class="small">${esc(a.process)}</td><td class="small">${esc(b.process)}</td></tr>
      </tbody>`;
    const bridge = E.costBridge(a, b, p, state.materials, state.roastFee);
    const ca = cost(a, p), cb = cost(b, p);
    $("cmp-bridge").innerHTML = `<thead><tr><th>Ingredient</th><th class="num">${esc(a.version)}</th><th class="num">${esc(b.version)}</th><th class="num">Difference</th></tr></thead><tbody>
      ${bridge.map((x) => `<tr><td>${esc(x.name)}</td><td class="num">${money(x.from)}</td><td class="num">${money(x.to)}</td><td class="num ${x.delta > 0 ? "pos" : "neg"}">${signed(x.delta)}</td></tr>`).join("")}
      <tr><td><b>Total per ${esc(p.servingUnit)}</b></td><td class="num"><b>${money(ca.perServing)}</b></td><td class="num"><b>${money(cb.perServing)}</b></td><td class="num"><b>${signed(cb.perServing - ca.perServing)}</b></td></tr>
      </tbody>`;
    const sd = E.sensoryDelta(a, b, dims());
    $("cmp-sensory").innerHTML = `<thead><tr><th>Dimension</th>${sd.map((x) => `<th class="num">${x.dim}</th>`).join("")}<th class="num">Overall</th></tr></thead><tbody>
      <tr><td>${esc(a.version)}</td>${sd.map((x) => `<td class="num">${x.from}</td>`).join("")}<td class="num">${a.sensory.Overall}</td></tr>
      <tr><td>${esc(b.version)}</td>${sd.map((x) => `<td class="num">${x.to}</td>`).join("")}<td class="num">${b.sensory.Overall}</td></tr>
      <tr><td>Change</td>${sd.map((x) => `<td class="num">${signed(x.delta, 1)}</td>`).join("")}<td class="num">${signed((b.sensory.Overall || 0) - (a.sensory.Overall || 0), 1)}</td></tr>
      <tr><td>Tasting notes</td><td colspan="${sd.length + 1}" class="small">${esc(a.version)}: ${esc(a.sensoryNote)}<br>${esc(b.version)}: ${esc(b.sensoryNote)}</td></tr>
      </tbody>`;
    const nar = E.compareNarrative(a, b, p, state.materials, state.roastFee);
    $("cmp-narrative").innerHTML = nar.map((n) => `<div class="n-item ${n.kind}">${esc(n.text)}</div>`).join("");
    $("cmp-callout").innerHTML = `<b>Product judgment:</b> The version a team finalizes is rarely “the best-tasting version”, but “the best-tasting version within the target cost”. This page breaks the cost difference down by ingredient and the sensory difference down by dimension, so R&amp;D and product can decide together whether a version is worth it.`;
  }

  // ---------- Views ----------
  function render() {
    renderProjectPills();
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    VIEWS.forEach((v) => { $("view-" + v).hidden = v !== view; });
    if (view === "record") renderRecord();
    if (view === "cost") renderCost();
    if (view === "compare") renderCompare();
  }

  // ---------- Events ----------
  document.querySelector(".tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b) return;
    view = b.dataset.view; updateUrl(); render();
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

  // Editable fields
  const bindText = (id, key) => $(id).addEventListener("input", () => { trial()[key] = $(id).value; save(); });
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
    // Re-render the left version list and the right cost panel without rebuilding the table being edited
    const p = project(); const t = trial();
    const list = $("trial-list");
    const scrollKeep = list.scrollTop;
    renderRecord_trialListOnly();
    list.scrollTop = scrollKeep;
    renderCostSide(t, p);
  }
  function renderRecord_trialListOnly() {
    const p = project(); const t = trial();
    $("trial-list").innerHTML = p.trials.map((x) => {
      const c = cost(x, p);
      const within = c.overTarget <= 0.005;
      return `<div class="trial-item ${x.id === t.id ? "active" : ""}" data-tid="${x.id}">
        <div class="th"><span class="tv">${esc(x.version)}</span><span class="st ${within ? "ok" : "over"}">${within ? "Within target" : "Over target by " + money(c.overTarget)}</span></div>
        <div class="tm"><span>${esc(x.date)} · ${esc(x.stage)}</span><span>${money(c.perServing)} CNY/${esc(p.servingUnit)}</span></div>
        <div class="tm"><span>Overall sensory ${x.sensory.Overall}</span><span>${esc(x.decision)}</span></div>
      </div>`;
    }).join("");
  }
  function refreshCosts() {
    const p = project(); const t = trial(); const c = cost(t, p);
    // Update the cost and calculation columns in the recipe table
    const trs = $("recipe-table").querySelectorAll("tbody tr");
    t.lines.forEach((l, i) => {
      const cr = c.rows.find((r) => r.idx === i);
      const tr = trs[i]; if (!tr || !cr) return;
      tr.children[3].textContent = money(cr.cost);
      const calc = tr.querySelector(".calc");
      if (calc) calc.textContent = cr.note;
    });
    const fee = c.rows.find((r) => r.materialId === "__roastfee");
    const last = trs[trs.length - 1];
    if (fee && last && t.lines.length < trs.length) last.children[3].textContent = money(fee.cost);
    renderSideOnly();
  }

  $("btn-add-line").addEventListener("click", () => {
    const m = mat($("add-material").value);
    const line = { materialId: m.id, qty: m.unit === "pc" ? 1 : 10 };
    if (m.category === "Green coffee") line.basis = "roasted";
    trial().lines.push(line); save(); render();
  });

  $("btn-new-trial").addEventListener("click", () => {
    const p = project(); const t = trial();
    const n = clone(t);
    const nums = p.trials.map((x) => Number(String(x.version).replace(/\D/g, "")) || 0);
    n.version = "v" + (Math.max(...nums) + 1);
    n.id = p.id + "-" + n.version + "-" + Date.now().toString(36);
    n.date = new Date().toISOString().slice(0, 10);
    n.stage = "Bench sample";
    n.changeNote = `Copied from ${t.version}.`;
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
    const pid2 = e.target.dataset.price, lid = e.target.dataset.loss;
    const v = Number(e.target.value);
    if (e.target.value === "" || isNaN(v) || v < 0) return;
    if (pid2) { mat(pid2).price = v; save(); renderCostNumbers(); }
    if (lid) { mat(lid).roastLoss = v / 100; save(); renderCostNumbers(); }
  });
  // When typing in the price library, refresh only the cost results and do not rebuild the price table, so typing is not interrupted
  function renderCostNumbers() {
    const p = project(); const t = trial();
    const c = cost(t, p);
    $("cost-table").innerHTML = `<thead><tr><th>Item</th><th>Category</th><th class="num">Recipe cost (CNY)</th><th class="num">Per ${esc(p.servingUnit)} (CNY)</th><th class="num">Share</th><th>Calculation</th></tr></thead><tbody>
      ${c.rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(r.group)}</td><td class="num">${money(r.cost)}</td><td class="num">${money(r.cost / c.servings)}</td><td class="num">${(r.cost / (c.batchCost || 1) * 100).toFixed(1)}%</td><td class="muted small">${esc(r.note)}</td></tr>`).join("")}
      </tbody>`;
    $("cost-total").innerHTML = `
      <div>Recipe total<br><b>${money(c.batchCost)} CNY</b></div>
      ${c.servings > 1 ? `<div>Per ${esc(p.servingUnit)} (÷${c.servings})<br><b>${money(c.perServing)} CNY</b></div>` : ""}
      <div>Target cost<br><b>${money(p.targetCost)} CNY</b></div>
      <div>Difference from target<br><b class="${c.overTarget > 0.005 ? "pos" : "neg"}">${signed(c.overTarget)} CNY</b></div>
      <div>Gross margin (at target price ${money(p.targetPrice)} CNY)<br><b>${pct(c.margin)}</b></div>`;
    renderShock();
  }
  $("roast-fee").addEventListener("input", () => {
    const v = Number($("roast-fee").value);
    if (isNaN(v) || v < 0) return;
    state.roastFee.price = v; state.roastFee.label = `Roasting fee ${v} CNY/kg green coffee (sample)`;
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

  // URL parameters
  const params = new URLSearchParams(location.search);
  if (params.get("project") && state.projects.find((p) => p.id === params.get("project"))) pid = params.get("project");
  const p0 = project();
  if (params.get("trial") && p0.trials.find((t) => t.id === params.get("trial"))) tid = params.get("trial");
  else tid = p0.trials[p0.trials.length - 1].id;
  if (params.get("view") === "about") view = "walkthrough";
  else if (VIEWS.includes(params.get("view"))) view = params.get("view");
  if (params.get("a")) cmpA = params.get("a");
  if (params.get("b")) cmpB = params.get("b");

  render();
})();
