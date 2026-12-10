// Costing and comparison-analysis engine. All rules are written out in the open; no large language model is connected.
(function (root) {
  const round = (n, d = 2) => Math.round((n + Number.EPSILON) * 10 ** d) / 10 ** d;
  const money = (n) => round(n, 2).toFixed(2);

  function materialMap(materials) {
    const m = {};
    materials.forEach((x) => (m[x.id] = x));
    return m;
  }

  // Cost of one recipe line
  // basis:
  //   "roasted"  quantity is roasted-coffee weight → green input = roasted / (1 - roast weight loss)
  //   "green"    quantity is green-coffee weight
  //   other      priced on the quantity as entered
  function lineCost(line, mat, roastFee, priceOverrides) {
    const override = priceOverrides && priceOverrides[mat.id];
    const price = override != null ? override : mat.price;
    const unitPrice = price / mat.priceUnit; // price per base unit
    let greenG = 0;
    let cost = 0;
    let note = "";
    if (mat.category === "Green coffee") {
      const loss = mat.roastLoss || 0;
      if (line.basis === "roasted") {
        greenG = line.qty / (1 - loss);
        note = `Roasted ${line.qty}g ÷ (1 − ${Math.round(loss * 100)}%) = green ${round(greenG, 2)}g`;
      } else {
        greenG = line.qty;
        note = `Green ${line.qty}g`;
      }
      cost = greenG * unitPrice;
    } else {
      cost = line.qty * unitPrice;
      note = `${line.qty}${mat.unit} × ${price} ${mat.priceLabel}`;
    }
    const fee = greenG * (roastFee ? roastFee.price / roastFee.priceUnit : 0);
    return { cost, fee, greenG, note, priceUsed: price };
  }

  function trialCost(trial, project, materials, roastFee, priceOverrides) {
    const mm = materialMap(materials);
    const rows = [];
    let bean = 0, fee = 0, other = 0, pack = 0;
    trial.lines.forEach((line, idx) => {
      const mat = mm[line.materialId];
      if (!mat) return;
      const r = lineCost(line, mat, roastFee, priceOverrides);
      const group = mat.category === "Green coffee" ? "Coffee beans" : mat.category === "Packaging" ? "Packaging" : "Other ingredients";
      if (group === "Coffee beans") bean += r.cost; else if (group === "Packaging") pack += r.cost; else other += r.cost;
      fee += r.fee;
      rows.push({
        idx, materialId: mat.id, name: mat.name, group, qty: line.qty, unit: mat.unit,
        basis: line.basis || "", cost: r.cost, fee: r.fee, note: r.note, priceUsed: r.priceUsed, priceLabel: mat.priceLabel
      });
    });
    if (fee > 0) {
      rows.push({ idx: rows.length, materialId: "__roastfee", name: "Roasting fee (on green-coffee input)", group: "Processing", qty: null, unit: "", basis: "", cost: fee, fee: 0, note: roastFee.label, priceUsed: roastFee.price, priceLabel: "CNY/kg green coffee" });
    }
    const batch = bean + fee + other + pack;
    const servings = project.servingsPerBatch || 1;
    const perServing = batch / servings;
    const price = project.targetPrice;
    const margin = price ? (price - perServing) / price : null;
    const target = project.targetCost;
    return {
      rows,
      groups: { "Coffee beans": bean, "Roasting": fee, "Other ingredients": other, "Packaging": pack },
      batchCost: batch,
      servings,
      perServing,
      price,
      margin,
      target,
      overTarget: target != null ? perServing - target : null
    };
  }

  function diffLines(prev, curr, materials) {
    const mm = materialMap(materials);
    const key = (l) => l.materialId;
    const agg = (t) => {
      const o = {};
      t.lines.forEach((l) => { o[key(l)] = (o[key(l)] || 0) + l.qty; });
      return o;
    };
    const a = agg(prev), b = agg(curr);
    const ids = Array.from(new Set([...Object.keys(a), ...Object.keys(b)]));
    const changes = [];
    ids.forEach((id) => {
      const qa = a[id] || 0, qb = b[id] || 0;
      if (Math.abs(qa - qb) < 1e-9) return;
      const mat = mm[id];
      const unit = mat ? mat.unit : "";
      let type = qa === 0 ? "Added" : qb === 0 ? "Removed" : "Changed";
      changes.push({ materialId: id, name: mat ? mat.name : id, type, from: qa, to: qb, unit });
    });
    return changes;
  }

  // Break the cost difference between two versions down by ingredient (including the roasting fee)
  function costBridge(prev, curr, project, materials, roastFee, priceOverrides) {
    const pc = trialCost(prev, project, materials, roastFee, priceOverrides);
    const cc = trialCost(curr, project, materials, roastFee, priceOverrides);
    const s = project.servingsPerBatch || 1;
    const sum = (c) => {
      const o = {};
      c.rows.forEach((r) => { o[r.materialId] = (o[r.materialId] || 0) + r.cost; });
      return o;
    };
    const a = sum(pc), b = sum(cc);
    const ids = Array.from(new Set([...Object.keys(a), ...Object.keys(b)]));
    const names = {};
    [...pc.rows, ...cc.rows].forEach((r) => (names[r.materialId] = r.name));
    return ids
      .map((id) => ({ materialId: id, name: names[id], from: (a[id] || 0) / s, to: (b[id] || 0) / s, delta: ((b[id] || 0) - (a[id] || 0)) / s }))
      .filter((x) => Math.abs(x.delta) > 0.0005)
      .sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
  }

  function sensoryDelta(prev, curr, dims) {
    return dims.map((d) => ({ dim: d, from: prev.sensory[d], to: curr.sensory[d], delta: round((curr.sensory[d] || 0) - (prev.sensory[d] || 0), 1) }));
  }

  // Comparison text generated by rules
  function compareNarrative(prev, curr, project, materials, roastFee, priceOverrides) {
    const unit = project.servingUnit;
    const pc = trialCost(prev, project, materials, roastFee, priceOverrides);
    const cc = trialCost(curr, project, materials, roastFee, priceOverrides);
    const bridge = costBridge(prev, curr, project, materials, roastFee, priceOverrides);
    const sd = sensoryDelta(prev, curr, root.COFFEE_DATA ? root.COFFEE_DATA.sensoryDims : ["Aroma", "Acidity", "Sweetness", "Bitterness", "Body"]);
    const out = [];
    const dCost = cc.perServing - pc.perServing;
    const dir = dCost > 0.005 ? "up" : dCost < -0.005 ? "down" : "little changed";
    out.push({ kind: "cost", text: `${curr.version} costs ${money(cc.perServing)} CNY per ${unit}; ${prev.version} costs ${money(pc.perServing)} CNY. ${dir === "little changed" ? "Little changed." : (dir === "up" ? "Up " : "Down ") + money(Math.abs(dCost)) + " CNY."}` });

    if (bridge.length) {
      const top = bridge.slice(0, 3).map((b) => `${b.name} ${b.delta > 0 ? "+" : "−"}${money(Math.abs(b.delta))} CNY`);
      out.push({ kind: "bridge", text: `The cost change mainly comes from: ${top.join("; ")}.` });
    }

    const tgt = project.targetCost;
    if (tgt != null) {
      const over = cc.perServing - tgt;
      out.push({
        kind: over > 0.005 ? "over" : "ok",
        text: over > 0.005
          ? `${curr.version} is above the target cost of ${money(tgt)} CNY, by ${money(over)} CNY.`
          : `${curr.version} is within the target cost of ${money(tgt)} CNY, with ${money(-over)} CNY of room.`
      });
    }

    const overall = round((curr.sensory.Overall || 0) - (prev.sensory.Overall || 0), 1);
    const bitter = sd.find((x) => x.dim === "Bitterness");
    const ups = sd.filter((x) => x.delta >= 0.5).map((x) => `${x.dim} +${x.delta}`);
    const downs = sd.filter((x) => x.delta <= -0.5).map((x) => `${x.dim} −${Math.abs(x.delta)}`);
    let s = `Overall sensory score ${prev.sensory.Overall} → ${curr.sensory.Overall} (${overall > 0 ? "+" : overall < 0 ? "−" : "±"}${Math.abs(overall)}).`;
    if (ups.length) s += ` Up: ${ups.join(", ")}.`
    if (downs.length) s += ` Down: ${downs.join(", ")}.`
    if (bitter && bitter.delta <= -0.5) s += ` (Bitterness is an intensity score: a lower number means less bitter, not worse.)`;
    out.push({ kind: "sensory", text: s });

    // Trade-off hint
    let tradeoff = "";
    if (dCost > 0.005 && overall > 0) tradeoff = `This version trades a higher cost for better sensory scores. The question to decide: is the extra ${money(dCost)} CNY per ${unit} worth an overall +${overall}?`;
    else if (dCost < -0.005 && overall < 0) tradeoff = `This version lowered cost, and sensory scores went down too. The question to decide: does the ${money(Math.abs(dCost))} CNY saved make up for an overall −${Math.abs(overall)}?`;
    else if (dCost < -0.005 && overall >= 0) tradeoff = `This version lowered cost without lowering sensory scores, so it is better on both sides.`;
    else if (dCost > 0.005 && overall <= 0) tradeoff = `This version raised cost without improving sensory scores, so keeping it needs a reason.`;
    else tradeoff = `Neither cost nor sensory scores changed much.`;
    out.push({ kind: "tradeoff", text: tradeoff });
    return out;
  }

  // Ingredient price-increase simulation
  function priceShock(project, materials, roastFee, pctByMaterial) {
    return project.trials.map((t) => {
      const base = trialCost(t, project, materials, roastFee);
      const shocked = trialCost(t, project, materials, roastFee, pctByMaterial);
      return { version: t.version, trialId: t.id, base: base.perServing, shocked: shocked.perServing, delta: shocked.perServing - base.perServing, overTarget: project.targetCost != null ? shocked.perServing - project.targetCost : null };
    });
  }

  // Project summary: which version is cheapest, which scores highest, and whether each is within target
  function projectSummary(project, materials, roastFee) {
    const rows = project.trials.map((t) => {
      const c = trialCost(t, project, materials, roastFee);
      return { trial: t, version: t.version, cost: c.perServing, overall: t.sensory.Overall, withinTarget: project.targetCost == null ? null : c.perServing <= project.targetCost + 1e-9, margin: c.margin, decision: t.decision };
    });
    const cheapest = rows.reduce((a, b) => (b.cost < a.cost ? b : a), rows[0]);
    const bestSensory = rows.reduce((a, b) => (b.overall > a.overall ? b : a), rows[0]);
    const within = rows.filter((r) => r.withinTarget);
    const bestWithin = within.length ? within.reduce((a, b) => (b.overall > a.overall ? b : a), within[0]) : null;
    return { rows, cheapest, bestSensory, bestWithin };
  }

  const api = { round, money, trialCost, diffLines, costBridge, sensoryDelta, compareNarrative, priceShock, projectSummary, materialMap };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CoffeeEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
