// Demonstration samples. Wording is in English and Chinese; quantities, prices, and scores are shared.
(function (root) {
  const bi = (en, zh) => ({ en, zh });
  const DATA = {
    disclaimer: bi("The projects, ingredient prices, trial records, and sensory scores are demonstration samples.", "项目、原料价格、打样记录和感官评分都是演示样例。"),
    materials: [
      {
        id: "eth-yirg",
        name: bi("Ethiopia Yirgacheffe washed green coffee", "埃塞俄比亚耶加雪菲水洗生豆"),
        category: "Green coffee",
        unit: bi("g", "克"),
        price: 98,
        priceUnit: 1000,
        priceLabel: bi("CNY/kg", "元/公斤"),
        roastLoss: 0.16,
        supplier: bi("Sample green-coffee supplier A", "演示用生豆供应商 A")
      },
      {
        id: "col-hui",
        name: bi("Colombia Huila washed green coffee", "哥伦比亚慧兰水洗生豆"),
        category: "Green coffee",
        unit: bi("g", "克"),
        price: 72,
        priceUnit: 1000,
        priceLabel: bi("CNY/kg", "元/公斤"),
        roastLoss: 0.15,
        supplier: bi("Sample green-coffee supplier A", "演示用生豆供应商 A")
      },
      {
        id: "bra-cerrado",
        name: bi("Brazil Cerrado natural green coffee", "巴西喜拉多日晒生豆"),
        category: "Green coffee",
        unit: bi("g", "克"),
        price: 52,
        priceUnit: 1000,
        priceLabel: bi("CNY/kg", "元/公斤"),
        roastLoss: 0.17,
        supplier: bi("Sample green-coffee supplier B", "演示用生豆供应商 B")
      },
      {
        id: "yn-catimor",
        name: bi("Yunnan Catimor washed green coffee", "云南卡蒂姆水洗生豆"),
        category: "Green coffee",
        unit: bi("g", "克"),
        price: 46,
        priceUnit: 1000,
        priceLabel: bi("CNY/kg", "元/公斤"),
        roastLoss: 0.16,
        supplier: bi("Sample green-coffee supplier C", "演示用生豆供应商 C")
      },
      {
        id: "oat-milk",
        name: bi("Oat milk (barista)", "燕麦奶（咖啡师款）"),
        category: "Dairy / plant milk",
        unit: bi("ml", "毫升"),
        price: 22,
        priceUnit: 1000,
        priceLabel: bi("CNY/L", "元/升")
      },
      {
        id: "milk",
        name: bi("Whole fresh milk", "全脂鲜奶"),
        category: "Dairy / plant milk",
        unit: bi("ml", "毫升"),
        price: 12,
        priceUnit: 1000,
        priceLabel: bi("CNY/L", "元/升")
      },
      {
        id: "coconut-milk",
        name: bi("Thick coconut milk", "厚椰乳"),
        category: "Dairy / plant milk",
        unit: bi("ml", "毫升"),
        price: 18,
        priceUnit: 1000,
        priceLabel: bi("CNY/L", "元/升")
      },
      {
        id: "coconut-water",
        name: bi("Coconut water", "椰子水"),
        category: "Juice / water",
        unit: bi("ml", "毫升"),
        price: 14,
        priceUnit: 1000,
        priceLabel: bi("CNY/L", "元/升")
      },
      {
        id: "syrup-vanilla",
        name: bi("Vanilla syrup", "香草糖浆"),
        category: "Syrup",
        unit: bi("ml", "毫升"),
        price: 45,
        priceUnit: 1000,
        priceLabel: bi("CNY/L", "元/升")
      },
      {
        id: "cup-16oz",
        name: bi("16oz paper cup + lid", "16 盎司纸杯连盖"),
        category: "Packaging",
        unit: bi("pc", "个"),
        price: 0.42,
        priceUnit: 1,
        priceLabel: bi("CNY/set", "元/套")
      },
      {
        id: "drip-filter",
        name: bi("Drip filter bag (with hangers)", "挂耳滤袋（带挂耳）"),
        category: "Packaging",
        unit: bi("pc", "个"),
        price: 0.28,
        priceUnit: 1,
        priceLabel: bi("CNY/pc", "元/个")
      },
      {
        id: "outer-bag",
        name: bi("Drip outer bag (foil)", "挂耳外袋（铝箔）"),
        category: "Packaging",
        unit: bi("pc", "个"),
        price: 0.09,
        priceUnit: 1,
        priceLabel: bi("CNY/pc", "元/个")
      },
      {
        id: "box-10",
        name: bi("10-pack carton", "10 袋装纸盒"),
        category: "Packaging",
        unit: bi("pc", "个"),
        price: 1.2,
        priceUnit: 1,
        priceLabel: bi("CNY/pc", "元/个")
      },
      {
        id: "nitro-can",
        name: bi("330ml aluminum can + liquid nitrogen + seaming", "330 毫升铝罐 + 液氮 + 封罐"),
        category: "Packaging",
        unit: bi("pc", "个"),
        price: 1.35,
        priceUnit: 1,
        priceLabel: bi("CNY/can", "元/罐")
      },
      {
        id: "label",
        name: bi("Can label", "罐标"),
        category: "Packaging",
        unit: bi("pc", "个"),
        price: 0.18,
        priceUnit: 1,
        priceLabel: bi("CNY/sheet", "元/张")
      }
    ],
    projects: [
      {
        id: "oat-latte",
        name: bi("Oat latte · autumn/winter launch", "燕麦拿铁 · 秋冬新品"),
        form: bi("Made-to-order drink", "门店现做饮品"),
        brief: bi("An autumn/winter latte for people who prefer oat milk. Flavor target: oat grain sweetness stands out, and the coffee is not bitter.", "给更喜欢燕麦奶的人做的秋冬拿铁。口味目标：燕麦的谷物甜要出来，咖啡不要苦。"),
        servingUnit: bi("cup", "杯"),
        servingsPerBatch: 1,
        batchNote: bi("Recipe is for 1 cup", "配方按 1 杯计"),
        targetCost: 7.2,
        targetPrice: 22,
        trials: [
          {
            id: "ol-v1",
            version: "v1",
            date: "2026-10-12",
            stage: bi("Bench sample", "台面试样"),
            goal: bi("Set the baseline: double espresso + oat milk.", "先定一个底：双份浓缩 + 燕麦奶。"),
            changeNote: bi("First version, no comparison.", "第一版，没有上一版可比。"),
            process: bi("Grind 18g roasted coffee, extract 36g espresso; oat milk 240ml, steam to 60°C.", "研磨 18 克熟豆，萃取 36 克浓缩；燕麦奶 240 毫升，蒸汽打到 60°C。"),
            lines: [
              {
                materialId: "bra-cerrado",
                qty: 18,
                basis: "roasted"
              },
              {
                materialId: "oat-milk",
                qty: 240
              },
              {
                materialId: "cup-16oz",
                qty: 1
              }
            ],
            sensory: {
              Aroma: 6.5,
              Acidity: 5,
              Sweetness: 6,
              Bitterness: 6.5,
              Body: 7,
              Overall: 6.5
            },
            sensoryNote: bi("Bitterness is heavy, and the oat sweetness is held back.", "苦味重，燕麦的甜被压住了。"),
            panel: bi("Internal tasting panel of 5 (sample)", "内部杯测 5 人（示例）"),
            decision: "Keep adjusting"
          },
          {
            id: "ol-v2",
            version: "v2",
            date: "2026-10-20",
            stage: bi("Bench sample", "台面试样"),
            goal: bi("Reduce bitterness and let the oat sweetness come through.", "把苦味降下来，让燕麦的甜出来。"),
            changeNote: bi("Espresso dose 18g → 16g; oat milk 240ml → 260ml.", "浓缩粉量 18 克 → 16 克；燕麦奶 240 毫升 → 260 毫升。"),
            process: bi("16g roasted coffee, extract 32g espresso; oat milk 260ml, 60°C.", "16 克熟豆，萃取 32 克浓缩；燕麦奶 260 毫升，60°C。"),
            lines: [
              {
                materialId: "bra-cerrado",
                qty: 16,
                basis: "roasted"
              },
              {
                materialId: "oat-milk",
                qty: 260
              },
              {
                materialId: "cup-16oz",
                qty: 1
              }
            ],
            sensory: {
              Aroma: 6,
              Acidity: 5,
              Sweetness: 7,
              Bitterness: 5,
              Body: 6.5,
              Overall: 7
            },
            sensoryNote: bi("Bitterness down, sweetness up; coffee aroma a little thin.", "苦味下来了，甜感上来了；咖啡香气偏淡。"),
            panel: bi("Internal tasting panel of 5 (sample)", "内部杯测 5 人（示例）"),
            decision: "Keep adjusting"
          },
          {
            id: "ol-v3",
            version: "v3",
            date: "2026-10-29",
            stage: bi("Internal test", "内部测试"),
            goal: bi("Bring back coffee aroma, and check the cost.", "把咖啡香气拉回来，同时看成本。"),
            changeNote: bi("Add Colombia Huila to the blend (Brazil 70% / Colombia 30%, on roasted weight); add 10ml vanilla syrup.", "拼配里加上哥伦比亚慧兰（熟豆重量巴西 70% / 哥伦比亚 30%）；加 10 毫升香草糖浆。"),
            process: bi("16g roasted coffee (Brazil 11.2g + Colombia 4.8g), extract 32g; oat milk 250ml; vanilla syrup 10ml.", "16 克熟豆（巴西 11.2 克 + 哥伦比亚 4.8 克），萃取 32 克；燕麦奶 250 毫升；香草糖浆 10 毫升。"),
            lines: [
              {
                materialId: "bra-cerrado",
                qty: 11.2,
                basis: "roasted"
              },
              {
                materialId: "col-hui",
                qty: 4.8,
                basis: "roasted"
              },
              {
                materialId: "oat-milk",
                qty: 250
              },
              {
                materialId: "syrup-vanilla",
                qty: 10
              },
              {
                materialId: "cup-16oz",
                qty: 1
              }
            ],
            sensory: {
              Aroma: 7.5,
              Acidity: 6,
              Sweetness: 7.5,
              Bitterness: 4.5,
              Body: 7,
              Overall: 7.8
            },
            sensoryNote: bi("Aroma and sweetness are both better; the most liked version so far.", "香气和甜感都更好；到目前为止最受欢迎的一版。"),
            panel: bi("Internal tasting panel of 8 (sample)", "内部杯测 8 人（示例）"),
            decision: "Finalist"
          },
          {
            id: "ol-v4",
            version: "v4",
            date: "2026-11-06",
            stage: bi("Internal test", "内部测试"),
            goal: bi("Cut cost while keeping the v3 flavor.", "保住 v3 的口味，把成本降下来。"),
            changeNote: bi("Vanilla syrup 10ml → 5ml; oat milk 250ml → 230ml.", "香草糖浆 10 毫升 → 5 毫升；燕麦奶 250 毫升 → 230 毫升。"),
            process: bi("Same blend and dose as v3; oat milk 230ml; vanilla syrup 5ml.", "拼配和粉量与 v3 相同；燕麦奶 230 毫升；香草糖浆 5 毫升。"),
            lines: [
              {
                materialId: "bra-cerrado",
                qty: 11.2,
                basis: "roasted"
              },
              {
                materialId: "col-hui",
                qty: 4.8,
                basis: "roasted"
              },
              {
                materialId: "oat-milk",
                qty: 230
              },
              {
                materialId: "syrup-vanilla",
                qty: 5
              },
              {
                materialId: "cup-16oz",
                qty: 1
              }
            ],
            sensory: {
              Aroma: 7.3,
              Acidity: 6,
              Sweetness: 6.8,
              Bitterness: 4.8,
              Body: 6.8,
              Overall: 7.3
            },
            sensoryNote: bi("Slightly lighter than v3, sweetness down, still acceptable.", "比 v3 略淡，甜感下降，还可以接受。"),
            panel: bi("Internal tasting panel of 8 (sample)", "内部杯测 8 人（示例）"),
            decision: "Pending review"
          }
        ]
      },
      {
        id: "drip-blend",
        name: bi("Drip-bag blend · floral and fruity", "挂耳拼配 · 花香果香"),
        form: bi("Retail drip bags", "零售挂耳"),
        brief: bi("E-commerce retail drip bags, 10g per bag, 10 bags per box. Flavor target: floral aroma, citrus acidity, sweet finish.", "电商零售挂耳，每袋 10 克，每盒 10 袋。口味目标：花香、柑橘酸、甜感收尾。"),
        servingUnit: bi("bag", "袋"),
        servingsPerBatch: 10,
        batchNote: bi("Counted per box (10 bags)", "按盒计（10 袋）"),
        targetCost: 1.6,
        targetPrice: 6.9,
        trials: [
          {
            id: "db-v1",
            version: "v1",
            date: "2026-09-15",
            stage: bi("Bench sample", "台面试样"),
            goal: bi("A floral-fruity profile led by Yirgacheffe.", "以耶加雪菲为主的花香果香。"),
            changeNote: bi("First version.", "第一版。"),
            process: bi("Medium-light roast, 10g roasted coffee per bag.", "中浅烘焙，每袋 10 克熟豆。"),
            lines: [
              {
                materialId: "eth-yirg",
                qty: 70,
                basis: "roasted"
              },
              {
                materialId: "col-hui",
                qty: 30,
                basis: "roasted"
              },
              {
                materialId: "drip-filter",
                qty: 10
              },
              {
                materialId: "outer-bag",
                qty: 10
              },
              {
                materialId: "box-10",
                qty: 1
              }
            ],
            sensory: {
              Aroma: 8,
              Acidity: 7.5,
              Sweetness: 6.5,
              Bitterness: 3.5,
              Body: 5.5,
              Overall: 7.6
            },
            sensoryNote: bi("Clear floral aroma, body is not enough.", "花香清楚，醇厚度不够。"),
            panel: bi("Cupping panel of 3 (sample)", "杯测 3 人（示例）"),
            decision: "Keep adjusting"
          },
          {
            id: "db-v2",
            version: "v2",
            date: "2026-09-28",
            stage: bi("Bench sample", "台面试样"),
            goal: bi("Increase body and lower green-coffee cost.", "把醇厚度加上，同时降低生豆成本。"),
            changeNote: bi("Yirgacheffe 70% → 50%, Colombia 30% → 30%, add Yunnan Catimor 20%.", "耶加雪菲 70% → 50%，哥伦比亚保持 30%，加入云南卡蒂姆 20%。"),
            process: bi("Medium-light roast, 10g roasted coffee per bag.", "中浅烘焙，每袋 10 克熟豆。"),
            lines: [
              {
                materialId: "eth-yirg",
                qty: 50,
                basis: "roasted"
              },
              {
                materialId: "col-hui",
                qty: 30,
                basis: "roasted"
              },
              {
                materialId: "yn-catimor",
                qty: 20,
                basis: "roasted"
              },
              {
                materialId: "drip-filter",
                qty: 10
              },
              {
                materialId: "outer-bag",
                qty: 10
              },
              {
                materialId: "box-10",
                qty: 1
              }
            ],
            sensory: {
              Aroma: 7,
              Acidity: 6.5,
              Sweetness: 7,
              Bitterness: 4,
              Body: 6.5,
              Overall: 7.2
            },
            sensoryNote: bi("Body increased, floral aroma weaker.", "醇厚度上来了，花香弱了一些。"),
            panel: bi("Cupping panel of 3 (sample)", "杯测 3 人（示例）"),
            decision: "Pending review"
          }
        ]
      },
      {
        id: "coconut-nitro",
        name: bi("Young coconut cold brew nitro can · RTD", "椰青冷萃气泡罐 · 即饮"),
        form: bi("Ready-to-drink coffee (canned)", "即饮咖啡（罐装）"),
        brief: bi("330ml canned cold brew on a coconut-water base. Flavor target: refreshing, low bitterness, coconut aroma.", "330 毫升罐装冷萃，椰水打底。口味目标：清爽、低苦、有椰子香。"),
        servingUnit: bi("can", "罐"),
        servingsPerBatch: 1,
        batchNote: bi("Recipe is for 1 can", "配方按 1 罐计"),
        targetCost: 7,
        targetPrice: 12.9,
        trials: [
          {
            id: "cn-v1",
            version: "v1",
            date: "2026-11-02",
            stage: bi("Bench sample", "台面试样"),
            goal: bi("Cold brew concentrate + coconut water.", "冷萃浓缩 + 椰子水。"),
            changeNote: bi("First version.", "第一版。"),
            process: bi("Cold brew concentrate extracted from 20g roasted coffee; coconut water 250ml; nitrogen infused.", "用 20 克熟豆做冷萃浓缩；椰子水 250 毫升；充氮。"),
            lines: [
              {
                materialId: "col-hui",
                qty: 20,
                basis: "roasted"
              },
              {
                materialId: "coconut-water",
                qty: 250
              },
              {
                materialId: "nitro-can",
                qty: 1
              },
              {
                materialId: "label",
                qty: 1
              }
            ],
            sensory: {
              Aroma: 6.5,
              Acidity: 6,
              Sweetness: 6,
              Bitterness: 4,
              Body: 5,
              Overall: 6.6
            },
            sensoryNote: bi("Refreshing but watery, coconut aroma weak.", "清爽，但偏水，椰子香弱。"),
            panel: bi("Internal tasting panel of 6 (sample)", "内部杯测 6 人（示例）"),
            decision: "Keep adjusting"
          },
          {
            id: "cn-v2",
            version: "v2",
            date: "2026-11-14",
            stage: bi("Bench sample", "台面试样"),
            goal: bi("Strengthen coconut aroma and mouthfeel.", "把椰子香和口感做出来。"),
            changeNote: bi("Coconut water 250ml → 180ml, add thick coconut milk 70ml.", "椰子水 250 毫升 → 180 毫升，加入厚椰乳 70 毫升。"),
            process: bi("Cold brew concentrate extracted from 20g roasted coffee; coconut water 180ml; thick coconut milk 70ml; nitrogen infused.", "用 20 克熟豆做冷萃浓缩；椰子水 180 毫升；厚椰乳 70 毫升；充氮。"),
            lines: [
              {
                materialId: "col-hui",
                qty: 20,
                basis: "roasted"
              },
              {
                materialId: "coconut-water",
                qty: 180
              },
              {
                materialId: "coconut-milk",
                qty: 70
              },
              {
                materialId: "nitro-can",
                qty: 1
              },
              {
                materialId: "label",
                qty: 1
              }
            ],
            sensory: {
              Aroma: 7.5,
              Acidity: 5.5,
              Sweetness: 7,
              Bitterness: 3.5,
              Body: 6.5,
              Overall: 7.5
            },
            sensoryNote: bi("Coconut aroma is clear, mouthfeel smoother.", "椰子香清楚，口感更顺。"),
            panel: bi("Internal tasting panel of 6 (sample)", "内部杯测 6 人（示例）"),
            decision: "Finalist"
          }
        ]
      }
    ],
    roastFee: {
      price: 8,
      priceUnit: 1000,
      label: bi("Roasting fee 8 CNY/kg green coffee (sample)", "烘焙加工费 8 元/公斤生豆（示例）")
    },
    sensoryDims: [
      "Aroma",
      "Acidity",
      "Sweetness",
      "Bitterness",
      "Body"
    ]
  };

  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
  root.COFFEE_DATA = DATA;
})(typeof window !== "undefined" ? window : globalThis);
