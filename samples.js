// Sample data: all projects, ingredients, prices, trial records and sensory scores are fictional and for demonstration only.
(function (root) {
  const DATA = {
    disclaimer: "All projects, ingredients, prices, trial records and sensory scores on this page are fictional samples.",
    // Units: unit = base unit of the ingredient (g / ml / pc); priceUnit = how many base units one purchase price covers
    materials: [
      { id: "eth-yirg", name: "Ethiopia Yirgacheffe washed green coffee", category: "Green coffee", unit: "g", price: 98, priceUnit: 1000, priceLabel: "CNY/kg", roastLoss: 0.16, supplier: "Sample green-coffee supplier A" },
      { id: "col-hui", name: "Colombia Huila washed green coffee", category: "Green coffee", unit: "g", price: 72, priceUnit: 1000, priceLabel: "CNY/kg", roastLoss: 0.15, supplier: "Sample green-coffee supplier A" },
      { id: "bra-cerrado", name: "Brazil Cerrado natural green coffee", category: "Green coffee", unit: "g", price: 52, priceUnit: 1000, priceLabel: "CNY/kg", roastLoss: 0.17, supplier: "Sample green-coffee supplier B" },
      { id: "yn-catimor", name: "Yunnan Catimor washed green coffee", category: "Green coffee", unit: "g", price: 46, priceUnit: 1000, priceLabel: "CNY/kg", roastLoss: 0.16, supplier: "Sample green-coffee supplier C" },
            { id: "oat-milk", name: "Oat milk (barista)", category: "Dairy / plant milk", unit: "ml", price: 22, priceUnit: 1000, priceLabel: "CNY/L" },
      { id: "milk", name: "Whole fresh milk", category: "Dairy / plant milk", unit: "ml", price: 12, priceUnit: 1000, priceLabel: "CNY/L" },
      { id: "coconut-milk", name: "Thick coconut milk", category: "Dairy / plant milk", unit: "ml", price: 18, priceUnit: 1000, priceLabel: "CNY/L" },
      { id: "coconut-water", name: "Coconut water", category: "Juice / water", unit: "ml", price: 14, priceUnit: 1000, priceLabel: "CNY/L" },
      { id: "syrup-vanilla", name: "Vanilla syrup", category: "Syrup", unit: "ml", price: 45, priceUnit: 1000, priceLabel: "CNY/L" },
      { id: "cup-16oz", name: "16oz paper cup + lid", category: "Packaging", unit: "pc", price: 0.42, priceUnit: 1, priceLabel: "CNY/set" },
      { id: "drip-filter", name: "Drip filter bag (with hangers)", category: "Packaging", unit: "pc", price: 0.28, priceUnit: 1, priceLabel: "CNY/pc" },
      { id: "outer-bag", name: "Drip outer bag (foil)", category: "Packaging", unit: "pc", price: 0.09, priceUnit: 1, priceLabel: "CNY/pc" },
      { id: "box-10", name: "10-pack carton", category: "Packaging", unit: "pc", price: 1.2, priceUnit: 1, priceLabel: "CNY/pc" },
      { id: "nitro-can", name: "330ml aluminum can + liquid nitrogen + seaming", category: "Packaging", unit: "pc", price: 1.35, priceUnit: 1, priceLabel: "CNY/can" },
      { id: "label", name: "Can label", category: "Packaging", unit: "pc", price: 0.18, priceUnit: 1, priceLabel: "CNY/sheet" }
    ],

    projects: [
      {
        id: "oat-latte",
        name: "Oat latte · autumn/winter launch",
        form: "Made-to-order drink",
        brief: "An autumn/winter latte for people who prefer oat milk. Flavor target: oat grain sweetness stands out, and the coffee is not bitter.",
        servingUnit: "cup",
        servingsPerBatch: 1,
        batchNote: "Recipe is for 1 cup",
        targetCost: 7.2,
        targetPrice: 22,
        trials: [
          {
            id: "ol-v1", version: "v1", date: "2026-10-12", stage: "Bench sample",
            goal: "Set the baseline: double espresso + oat milk.",
            changeNote: "First version, no comparison.",
            process: "Grind 18g roasted coffee, extract 36g espresso; oat milk 240ml, steam to 60°C.",
            lines: [
              { materialId: "bra-cerrado", qty: 18, basis: "roasted" },
              { materialId: "oat-milk", qty: 240 },
              { materialId: "cup-16oz", qty: 1 }
            ],
            sensory: { Aroma: 6.5, Acidity: 5.0, Sweetness: 6.0, Bitterness: 6.5, Body: 7.0, Overall: 6.5 },
            sensoryNote: "Bitterness is heavy, and the oat sweetness is held back.",
            panel: "Internal tasting panel of 5 (sample)",
            decision: "Keep adjusting"
          },
          {
            id: "ol-v2", version: "v2", date: "2026-10-20", stage: "Bench sample",
            goal: "Reduce bitterness and let the oat sweetness come through.",
            changeNote: "Espresso dose 18g → 16g; oat milk 240ml → 260ml.",
            process: "16g roasted coffee, extract 32g espresso; oat milk 260ml, 60°C.",
            lines: [
              { materialId: "bra-cerrado", qty: 16, basis: "roasted" },
              { materialId: "oat-milk", qty: 260 },
              { materialId: "cup-16oz", qty: 1 }
            ],
            sensory: { Aroma: 6.0, Acidity: 5.0, Sweetness: 7.0, Bitterness: 5.0, Body: 6.5, Overall: 7.0 },
            sensoryNote: "Bitterness down, sweetness up; coffee aroma a little thin.",
            panel: "Internal tasting panel of 5 (sample)",
            decision: "Keep adjusting"
          },
          {
            id: "ol-v3", version: "v3", date: "2026-10-29", stage: "Internal test",
            goal: "Bring back coffee aroma, and check the cost.",
            changeNote: "Add Colombia Huila to the blend (Brazil 70% / Colombia 30%, on roasted weight); add 10ml vanilla syrup.",
            process: "16g roasted coffee (Brazil 11.2g + Colombia 4.8g), extract 32g; oat milk 250ml; vanilla syrup 10ml.",
            lines: [
              { materialId: "bra-cerrado", qty: 11.2, basis: "roasted" },
              { materialId: "col-hui", qty: 4.8, basis: "roasted" },
              { materialId: "oat-milk", qty: 250 },
              { materialId: "syrup-vanilla", qty: 10 },
              { materialId: "cup-16oz", qty: 1 }
            ],
            sensory: { Aroma: 7.5, Acidity: 6.0, Sweetness: 7.5, Bitterness: 4.5, Body: 7.0, Overall: 7.8 },
            sensoryNote: "Aroma and sweetness are both better; the most liked version so far.",
            panel: "Internal tasting panel of 8 (sample)",
            decision: "Finalist"
          },
          {
            id: "ol-v4", version: "v4", date: "2026-11-06", stage: "Internal test",
            goal: "Cut cost while keeping the v3 flavor.",
            changeNote: "Vanilla syrup 10ml → 5ml; oat milk 250ml → 230ml.",
            process: "Same blend and dose as v3; oat milk 230ml; vanilla syrup 5ml.",
            lines: [
              { materialId: "bra-cerrado", qty: 11.2, basis: "roasted" },
              { materialId: "col-hui", qty: 4.8, basis: "roasted" },
              { materialId: "oat-milk", qty: 230 },
              { materialId: "syrup-vanilla", qty: 5 },
              { materialId: "cup-16oz", qty: 1 }
            ],
            sensory: { Aroma: 7.3, Acidity: 6.0, Sweetness: 6.8, Bitterness: 4.8, Body: 6.8, Overall: 7.3 },
            sensoryNote: "Slightly lighter than v3, sweetness down, still acceptable.",
            panel: "Internal tasting panel of 8 (sample)",
            decision: "Pending review"
          }
        ]
      },
      {
        id: "drip-blend",
        name: "Drip-bag blend · floral and fruity",
        form: "Retail drip bags",
        brief: "E-commerce retail drip bags, 10g per bag, 10 bags per box. Flavor target: floral aroma, citrus acidity, sweet finish.",
        servingUnit: "bag",
        servingsPerBatch: 10,
        batchNote: "Counted per box (10 bags)",
        targetCost: 1.6,
        targetPrice: 6.9,
        trials: [
          {
            id: "db-v1", version: "v1", date: "2026-09-15", stage: "Bench sample",
            goal: "A floral-fruity profile led by Yirgacheffe.",
            changeNote: "First version.",
            process: "Medium-light roast, 10g roasted coffee per bag.",
            lines: [
              { materialId: "eth-yirg", qty: 70, basis: "roasted" },
              { materialId: "col-hui", qty: 30, basis: "roasted" },
              { materialId: "drip-filter", qty: 10 },
              { materialId: "outer-bag", qty: 10 },
              { materialId: "box-10", qty: 1 }
            ],
            sensory: { Aroma: 8.0, Acidity: 7.5, Sweetness: 6.5, Bitterness: 3.5, Body: 5.5, Overall: 7.6 },
            sensoryNote: "Clear floral aroma, body is not enough.",
            panel: "Cupping panel of 3 (sample)",
            decision: "Keep adjusting"
          },
          {
            id: "db-v2", version: "v2", date: "2026-09-28", stage: "Bench sample",
            goal: "Increase body and lower green-coffee cost.",
            changeNote: "Yirgacheffe 70% → 50%, Colombia 30% → 30%, add Yunnan Catimor 20%.",
            process: "Medium-light roast, 10g roasted coffee per bag.",
            lines: [
              { materialId: "eth-yirg", qty: 50, basis: "roasted" },
              { materialId: "col-hui", qty: 30, basis: "roasted" },
              { materialId: "yn-catimor", qty: 20, basis: "roasted" },
              { materialId: "drip-filter", qty: 10 },
              { materialId: "outer-bag", qty: 10 },
              { materialId: "box-10", qty: 1 }
            ],
            sensory: { Aroma: 7.0, Acidity: 6.5, Sweetness: 7.0, Bitterness: 4.0, Body: 6.5, Overall: 7.2 },
            sensoryNote: "Body increased, floral aroma weaker.",
            panel: "Cupping panel of 3 (sample)",
            decision: "Pending review"
          }
        ]
      },
      {
        id: "coconut-nitro",
        name: "Young coconut cold brew nitro can · RTD",
        form: "Ready-to-drink coffee (canned)",
        brief: "330ml canned cold brew on a coconut-water base. Flavor target: refreshing, low bitterness, coconut aroma.",
        servingUnit: "can",
        servingsPerBatch: 1,
        batchNote: "Recipe is for 1 can",
        targetCost: 7.0,
        targetPrice: 12.9,
        trials: [
          {
            id: "cn-v1", version: "v1", date: "2026-11-02", stage: "Bench sample",
            goal: "Cold brew concentrate + coconut water.",
            changeNote: "First version.",
            process: "Cold brew concentrate extracted from 20g roasted coffee; coconut water 250ml; nitrogen infused.",
            lines: [
              { materialId: "col-hui", qty: 20, basis: "roasted" },
              { materialId: "coconut-water", qty: 250 },
              { materialId: "nitro-can", qty: 1 },
              { materialId: "label", qty: 1 }
            ],
            sensory: { Aroma: 6.5, Acidity: 6.0, Sweetness: 6.0, Bitterness: 4.0, Body: 5.0, Overall: 6.6 },
            sensoryNote: "Refreshing but watery, coconut aroma weak.",
            panel: "Internal tasting panel of 6 (sample)",
            decision: "Keep adjusting"
          },
          {
            id: "cn-v2", version: "v2", date: "2026-11-14", stage: "Bench sample",
            goal: "Strengthen coconut aroma and mouthfeel.",
            changeNote: "Coconut water 250ml → 180ml, add thick coconut milk 70ml.",
            process: "Cold brew concentrate extracted from 20g roasted coffee; coconut water 180ml; thick coconut milk 70ml; nitrogen infused.",
            lines: [
              { materialId: "col-hui", qty: 20, basis: "roasted" },
              { materialId: "coconut-water", qty: 180 },
              { materialId: "coconut-milk", qty: 70 },
              { materialId: "nitro-can", qty: 1 },
              { materialId: "label", qty: 1 }
            ],
            sensory: { Aroma: 7.5, Acidity: 5.5, Sweetness: 7.0, Bitterness: 3.5, Body: 6.5, Overall: 7.5 },
            sensoryNote: "Coconut aroma is clear, mouthfeel smoother.",
            panel: "Internal tasting panel of 6 (sample)",
            decision: "Finalist"
          }
        ]
      }
    ],

    roastFee: { price: 8, priceUnit: 1000, label: "Roasting fee 8 CNY/kg green coffee (sample)" },

    sensoryDims: ["Aroma", "Acidity", "Sweetness", "Bitterness", "Body"]
  };

  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
  root.COFFEE_DATA = DATA;
})(typeof window !== "undefined" ? window : globalThis);
