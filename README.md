# Coffee RD Bench · 咖研台

[中文版](README.zh-CN.md)

A working bench for the R&D director and the founder of an independent coffee brand that runs several stores and keeps developing new drinks.

Each trial of a new drink is kept as its own version: recipe quantities, process notes, sensory scores, and the decision. The recipe cost of that same version sits beside it. Put two versions side by side and you can see which ingredients changed, how much the cost moved, which ingredient caused the difference, how the sensory scores moved, and whether the version is still within the target cost.

The question this bench is built to answer: **which version is worth launching, once both flavor and target cost are on the table.**

## See the demo

No installation, no account, and no API key.

1. Download this repository.
2. Double-click `index.html`.

The header has one switch, **中文 / English**. It changes the whole page, including the sample records and the written comparison. The choice stays in this browser after a refresh.

A suggested order when you walk someone through it:

1. **R&D records** — oat latte, autumn/winter launch. Each trial version on the left is marked as within the target cost or over it.
2. **Costing** — cost per cup, line by line, plus a price-increase check: if one ingredient goes up, is each version still within the target cost?
3. **Version comparison** — oat latte v3 vs v4. Recipe changes, cost change by ingredient, and sensory scores.

The other two sample projects are a drip-bag blend and a canned young-coconut cold brew. They show the same bench used for a retail coffee product, not only an in-store drink.

## What is on each screen

**R&D records.** Project brief and the list of trial versions. For the selected version: the goal of this trial, what changed, process notes, recipe quantities, and sensory scores. On the right: cost per cup, bag, or can, the cost breakdown, and a short project summary (lowest-cost version, highest sensory score, and the highest sensory score among versions that stay within the target cost). Quantities and scores can be edited. A new version can be started from the current one.

**Costing.** Recipe cost line by line. An ingredient price library: change a price or a roast weight loss, and every version that uses that ingredient is recalculated. A price-increase simulation for one ingredient.

**Version comparison.** Choose an earlier version and a later one. Recipe changes, cost change broken down by ingredient, sensory comparison, and a short written comparison.

**Walkthrough.** How an R&D lead would use the bench in a meeting: the launch decision above, then the oat latte records, the costing, and the v3 vs v4 comparison.

## How the cost is calculated

- Green coffee: when the recipe records a roasted quantity, green-coffee input = roasted quantity ÷ (1 − roast weight loss). Green-coffee cost = green-coffee input × green-coffee unit price.
- Roasting fee: charged on the green-coffee input.
- Other ingredients and packaging: quantity × unit price.
- A recipe counted per box (for example 10 bags) is divided by the number of servings to get the cost per bag.
- Gross margin = (target price − cost per serving) ÷ target price. It deducts ingredients, processing, and packaging only. It does not include labor, store, or channel costs.
- Amounts are in CNY.

## About the samples

The three projects, the ingredient prices, the trial records, and the sensory scores are demonstration samples. They are there so the screens can be walked through. Changes you make are saved only in the browser on that computer.
