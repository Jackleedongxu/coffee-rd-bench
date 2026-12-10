// Costing and comparison rules. The written comparison is produced by these rules.
(function (root) {
  const round = (n, d = 2) => Math.round((n + Number.EPSILON) * 10 ** d) / 10 ** d;
  const money = (n) => round(n, 2).toFixed(2);
  let lang = "en";
  function setLang(next) { lang = next === "zh" ? "zh" : "en"; }
  function tx(v) {
    if (v && typeof v === "object" && (Object.prototype.hasOwnProperty.call(v, "en") || Object.prototype.hasOwnProperty.call(v, "zh"))) {
      return v[lang] || v.en || v.zh || "";
    }
    return v == null ? "" : v;
  }
  const DIM_ZH = { Aroma: "香气", Acidity: "酸质", Sweetness: "甜感", Bitterness: "苦味", Body: "醇厚度", Overall: "综合" };
  function dimName(d) { return lang === "zh" ? (DIM_ZH[d] || d) : d; }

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
        note = lang === "zh"
          ? `熟豆 ${line.qty} 克 ÷（1 − ${Math.round(loss * 100)}%）= 生豆 ${round(greenG, 2)} 克`
          : `Roasted ${line.qty}g ÷ (1 − ${Math.round(loss * 100)}%) = green ${round(greenG, 2)}g`;
      } else {
        greenG = line.qty;
        note = lang === "zh" ? `生豆 ${line.qty} 克` : `Green ${line.qty}g`;
      }
      cost = greenG * unitPrice;
    } else {
      cost = line.qty * unitPrice;
      note = `${line.qty}${tx(mat.unit)} × ${price} ${tx(mat.priceLabel)}`;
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
        idx, materialId: mat.id, name: tx(mat.name), group, qty: line.qty, unit: tx(mat.unit),
        basis: line.basis || "", cost: r.cost, fee: r.fee, note: r.note, priceUsed: r.priceUsed, priceLabel: tx(mat.priceLabel)
      });
    });
    if (fee > 0) {
      rows.push({
        idx: rows.length, materialId: "__roastfee",
        name: lang === "zh" ? "烘焙加工费（按生豆投料）" : "Roasting fee (on green-coffee input)",
        group: "Processing", qty: null, unit: "", basis: "", cost: fee, fee: 0,
        note: tx(roastFee.label), priceUsed: roastFee.price,
        priceLabel: lang === "zh" ? "元/公斤生豆" : "CNY/kg green coffee"
      });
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
      let type = qa === 0 ? "Added" : qb === 0 ? "Removed" : "Changed";
      changes.push({ materialId: id, name: mat ? tx(mat.name) : id, type, from: qa, to: qb, unit: mat ? tx(mat.unit) : "" });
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
    const unit = tx(project.servingUnit);
    const cny = lang === "zh" ? "元" : "CNY";
    const pc = trialCost(prev, project, materials, roastFee, priceOverrides);
    const cc = trialCost(curr, project, materials, roastFee, priceOverrides);
    const bridge = costBridge(prev, curr, project, materials, roastFee, priceOverrides);
    const sd = sensoryDelta(prev, curr, root.COFFEE_DATA ? root.COFFEE_DATA.sensoryDims : ["Aroma", "Acidity", "Sweetness", "Bitterness", "Body"]);
    const out = [];
    const dCost = cc.perServing - pc.perServing;
    const dir = dCost > 0.005 ? "up" : dCost < -0.005 ? "down" : "little changed";
    const moved = dir === "little changed"
      ? (lang === "zh" ? "变化不大。" : "Little changed.")
      : (lang === "zh"
        ? (dir === "up" ? "上升 " : "下降 ") + money(Math.abs(dCost)) + " 元。"
        : (dir === "up" ? "Up " : "Down ") + money(Math.abs(dCost)) + " CNY.");
    out.push({
      kind: "cost",
      text: lang === "zh"
        ? `${curr.version} 每${unit} ${money(cc.perServing)} ${cny}；${prev.version} 每${unit} ${money(pc.perServing)} ${cny}。${moved}`
        : `${curr.version} costs ${money(cc.perServing)} CNY per ${unit}; ${prev.version} costs ${money(pc.perServing)} CNY. ${moved}`
    });

    if (bridge.length) {
      const top = bridge.slice(0, 3).map((b) => `${b.name} ${b.delta > 0 ? "+" : "−"}${money(Math.abs(b.delta))} ${cny}`);
      out.push({
        kind: "bridge",
        text: lang === "zh" ? `成本变化主要来自：${top.join("；")}。` : `The cost change mainly comes from: ${top.join("; ")}.`
      });
    }

    const tgt = project.targetCost;
    if (tgt != null) {
      const over = cc.perServing - tgt;
      out.push({
        kind: over > 0.005 ? "over" : "ok",
        text: over > 0.005
          ? (lang === "zh"
            ? `${curr.version} 高出目标成本 ${money(tgt)} ${cny}，超出 ${money(over)} ${cny}。`
            : `${curr.version} is above the target cost of ${money(tgt)} CNY, by ${money(over)} CNY.`)
          : (lang === "zh"
            ? `${curr.version} 在目标成本 ${money(tgt)} ${cny}以内，还剩 ${money(-over)} ${cny}。`
            : `${curr.version} is within the target cost of ${money(tgt)} CNY, with ${money(-over)} CNY of room.`)
      });
    }

    const overall = round((curr.sensory.Overall || 0) - (prev.sensory.Overall || 0), 1);
    const bitter = sd.find((x) => x.dim === "Bitterness");
    const ups = sd.filter((x) => x.delta >= 0.5).map((x) => `${dimName(x.dim)} +${x.delta}`);
    const downs = sd.filter((x) => x.delta <= -0.5).map((x) => `${dimName(x.dim)} −${Math.abs(x.delta)}`);
    const sign = overall > 0 ? "+" : overall < 0 ? "−" : "±";
    let s = lang === "zh"
      ? `综合感官 ${prev.sensory.Overall} → ${curr.sensory.Overall}（${sign}${Math.abs(overall)}）。`
      : `Overall sensory score ${prev.sensory.Overall} → ${curr.sensory.Overall} (${sign}${Math.abs(overall)}).`;
    if (ups.length) s += lang === "zh" ? `上升：${ups.join("，")}。` : ` Up: ${ups.join(", ")}.`;
    if (downs.length) s += lang === "zh" ? `下降：${downs.join("，")}。` : ` Down: ${downs.join(", ")}.`;
    if (bitter && bitter.delta <= -0.5) {
      s += lang === "zh"
        ? "（苦味是强度分：数字更低表示没那么苦，不是更差。）"
        : " (Bitterness is an intensity score: a lower number means less bitter, not worse.)";
    }
    out.push({ kind: "sensory", text: s });

    let tradeoff = "";
    if (dCost > 0.005 && overall > 0) {
      tradeoff = lang === "zh"
        ? `这一版用更高的成本换了更好的感官。要决定的是：每${unit}多出来的 ${money(dCost)} ${cny}，值不值得综合 +${overall}？`
        : `This version trades a higher cost for better sensory scores. The question to decide: is the extra ${money(dCost)} CNY per ${unit} worth an overall +${overall}?`;
    } else if (dCost < -0.005 && overall < 0) {
      tradeoff = lang === "zh"
        ? `这一版成本降了，感官也降了。要决定的是：省下的 ${money(Math.abs(dCost))} ${cny}，能不能补上综合 −${Math.abs(overall)}？`
        : `This version lowered cost, and sensory scores went down too. The question to decide: does the ${money(Math.abs(dCost))} CNY saved make up for an overall −${Math.abs(overall)}?`;
    } else if (dCost < -0.005 && overall >= 0) {
      tradeoff = lang === "zh"
        ? "这一版成本降了，感官没有降，两边都更好。"
        : "This version lowered cost without lowering sensory scores, so it is better on both sides.";
    } else if (dCost > 0.005 && overall <= 0) {
      tradeoff = lang === "zh"
        ? "这一版成本升了，感官没有更好。要留这一版，得有别的理由。"
        : "This version raised cost without improving sensory scores, so keeping it needs a reason.";
    } else {
      tradeoff = lang === "zh" ? "成本和感官都没有明显变化。" : "Neither cost nor sensory scores changed much.";
    }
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

  const api = { round, money, trialCost, diffLines, costBridge, sensoryDelta, compareNarrative, priceShock, projectSummary, materialMap, setLang };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CoffeeEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
