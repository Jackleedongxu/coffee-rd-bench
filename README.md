# Coffee RD Bench · R&D trial records and recipe costing for coffee

[中文版 README](README.zh-CN.md)

A web tool for R&D staff at coffee brands, coffee roasters, and drip-bag and ready-to-drink coffee contract manufacturers. It keeps each trial version of a new product (recipe quantities, process notes, sensory scores, decision) together with the recipe cost of that version. Two versions can be compared directly: which ingredients changed, how much the cost changed, which ingredient the difference comes from, how the sensory scores moved, and whether the version is over the target cost.

## Open it locally

No installation, no internet connection and no API key needed.

1. Download or clone this repository.
2. Double-click `index.html` to open it in a browser.

Direct links for the demo:

- R&D records (Oat latte · autumn/winter launch): `index.html?project=oat-latte&view=record`
- Costing: `index.html?project=oat-latte&view=cost`
- Version comparison (v3 vs v4): `index.html?project=oat-latte&view=compare`
- Drip-bag blend: `index.html?project=drip-blend&view=record`
- Young coconut cold brew nitro can: `index.html?project=coconut-nitro&view=compare`
- Direction & evidence: `index.html?view=about`

## Files

- `index.html`: page structure
- `styles.css`: styles
- `samples.js`: three sample projects and the ingredient price library (all fictional samples)
- `engine.js`: costing and comparison-analysis rules
- `app.js`: page interaction and local saving
- `README.md`: this file (English)
- `README.zh-CN.md`: Chinese README
- `screens/`: screenshots of the views (English UI)

## The four views

1. **R&D records**: on the left are the project details and the list of trial versions, each marked with whether its cost is within target. In the middle are the current version's goal, change notes, process notes, recipe quantities and sensory scores. On the right are the cost per cup / bag / can, the cost breakdown, and a project summary (lowest-cost version, highest sensory score, and highest sensory score among versions within the target cost). Recipe quantities and sensory scores can be edited, and a new version can be created from the current one. Changes are saved in the local browser.
2. **Costing**: lists the recipe cost line by line, with the cost per serving, share and calculation. On the right is the ingredient price library; after a price or a roast weight loss is changed, every version that uses that ingredient is recalculated. Below is an ingredient price-increase simulation: choose an ingredient and a percentage, and see whether each version is still within the target cost after the increase.
3. **Version comparison**: choose an earlier and a later version to see recipe changes, the cost change breakdown (by ingredient), the sensory score comparison, and a comparison analysis text.
4. **Direction & evidence**: who uses it, what problem it solves, the difference between an R&D director and a product director, similar products that already exist, where the users are in China, and what was built and what was left out.

## How the cost is calculated

- Green coffee: when the recipe records a roasted-coffee quantity, green-coffee input = roasted quantity ÷ (1 − roast weight loss); green-coffee cost = green-coffee input × green-coffee unit price.
- Roasting fee: charged on the green-coffee input.
- Other ingredients and packaging: quantity × unit price.
- A recipe counted per box (e.g. 10 bags per box) is divided by the number of servings per box to get the cost per bag.
- Gross margin = (target price − cost per serving) ÷ target price. It deducts ingredients, processing and packaging only, not labor, store or channel costs.
- Amounts are in CNY.

## Similar products that already exist

These are public statements by each company. They show that “food / drink R&D records + recipe cost” is a need that companies pay for and that companies invest in. **They do not mean that Coffee RD Bench already has users or revenue.** Customer lists and performance figures in vendor articles have not been verified by a third party.

| Product | China / overseas | What it does | Paid / adoption evidence |
| --- | --- | --- | --- |
| [Yiban Tech Aiyan PLM (一半科技 爱研 PLM)](https://yiban.com.cn/jjfa/xiaofeipinxingye/shipin) | China | Formula R&D management for food and tea drinks: ingredient library, formula versions, cost calculation, AI formula engine | A vendor article says its food and beverage customers include Yili, Three Squirrels, Toly Bread and Mixue Ice Cream & Tea ([source](https://www.cet.com.cn/cms/show-10683388.html)) |
| [Puhua Yiyan PLM (璞华易研 PLM)](https://www.ruanfujia.com/post/11679254/) | China | Formula PLM: formulas, electronic lab notebook, formula material cost | The vendor announced in November 2026 a partnership with Chubang to build an R&D PLM ([source](https://www.ruanfujia.com/post/11728925/)) |
| [Yonyou Chanjet Haoyecai (用友畅捷通 好业财)](https://www.chanjet.com/sem/hangye-c9hb7sl4ldpn5zf.html) | China | Formula BOM and production cost accounting for coffee factories, focused on production and finance | Paid SaaS, 14-day free trial |
| [Centric PLM Food & Beverage](https://www.centricsoftwarechina.com/success-stories/coffee-industry-leading-brand) | Overseas vendor, with business in China | Product development process, supplier and specification management | Official case study: an unnamed global coffee chain |
| [AKA Studio](https://aka-food.com/platform/) | Overseas | Food R&D records: recipes, trials, sensory and lab data together, cost calculated from the recipe, AI queries over R&D records | Announced a USD 17.2 million seed round in November 2025 ([source](https://www.prnewswire.com/news-releases/aka-foods-secures-17-2-million-dollars-in-seed-funding-to-launch-the-worlds-first-secure-ai-system-for-food-innovation-302615548.html)) |
| [beCPG](https://www.becpg.net/zh/plm-software/formulation-rd/) | Overseas (France) | Open-source food PLM and formulation software: cost, nutrition, labels, Chef AI | Enterprise pricing |
| [Specright](https://www.specright.com/food-and-beverage-plm/) | Overseas (United States) | Food and beverage specification and PLM, AI R&D workbench | Enterprise pricing |
| [Givaudan ATOM 3.0](https://www.givaudan.com/media/trade-media/2026/givaudan-launches-atom) | Overseas (Switzerland) | AI formulation for food and beverages, balancing taste, nutrition and cost | Launched on December 8, 2026 |
| [RecipeMate](https://recipemate.io/cafe-menu-pricing-tool) | Overseas | Café menu costing and pricing | USD 30/month (founding member) |
| [DrinkLab (饮力实验室)](https://apps.apple.com/us/app/drinklab-%E9%A5%AE%E5%8A%9B%E5%AE%9E%E9%AA%8C%E5%AE%A4/id6821263329) | China (individual developer) | Drink recipes, per-cup cost, AI recipe ideas | Free on the App Store, too few ratings, no public evidence of paid use |

## Where the users are in China

- Beverage R&D teams at coffee chains, and R&D roles for coffee-adjacent products such as concentrate, freeze-dried coffee, drip bags and ready-to-drink coffee.
- R&D at coffee roasters and at drip-bag and instant-coffee contract manufacturers, who have to manage blend ratios, roast weight loss and cost at the same time.
- Small and mid-sized coffee brands and specialty roasting studios, which mostly still record R&D in Excel and personal notes.

## Notes

- The comparison analysis text is generated by rules written into the page; no large language model is connected.
- All projects, ingredients, prices, trial records and sensory scores are fictional samples. The page shows no user counts, accuracy figures or similar metrics.
- Coffee RD Bench itself has no users or revenue.
- Everything is processed and saved only in the local browser and is not uploaded.
