# 咖研台 · 咖啡新品研发记录与配方成本

[English README](README.md)

给咖啡品牌、咖啡烘焙厂、挂耳和即饮咖啡代工厂的研发人员用的网页工具。它把新品研发里的每一版打样（配方用量、工艺记录、感官评分、结论）和这一版的配方成本放在一起，两版之间可以直接对比：这版比上版改了哪些原料、成本差多少、差在哪种原料、感官评分怎么变，以及有没有超过目标成本。

## 本地打开

不需要安装，不需要联网，不需要 API Key。

1. 下载或克隆本仓库。
2. 双击 `index.html`，用浏览器打开。

演示直达：

- 研发记录（燕麦拿铁 · 秋冬新品）：`index.html?project=oat-latte&view=record`
- 成本核算：`index.html?project=oat-latte&view=cost`
- 版本对比（v3 与 v4）：`index.html?project=oat-latte&view=compare`
- 挂耳拼配：`index.html?project=drip-blend&view=record`
- 椰青冷萃气泡罐：`index.html?project=coconut-nitro&view=compare`
- 方向与依据：`index.html?view=about`

## 文件

- `index.html`：页面结构
- `styles.css`：样式
- `samples.js`：三个示例项目、原料价格库（全部为虚构示例）
- `engine.js`：成本核算与对比分析规则
- `app.js`：页面交互与本地保存
- `README.md`：英文 README（GitHub 默认展示）
- `README.zh-CN.md`：本文件（中文）
- `screens/`：各页面截图（英文界面）

## 四个页面

1. **研发记录**：左边是项目信息和打样版本列表，每个版本标出成本是否达标；中间是当前版本的本版目标、改动说明、工艺记录、配方用量和感官评分；右边是本版每杯 / 每袋 / 每罐成本和成本构成，以及项目小结（成本最低的版本、感官最高的版本、目标成本内感官最高的版本）。配方用量、感官评分都可以改，也可以基于当前版本新建一版。修改保存在本机浏览器。
2. **成本核算**：逐项列出配方成本和每份成本、占比和算法。右侧是原料价格库，改价格或烘焙失重率后，所有用到该原料的版本重新计算。下方是原料涨价试算：选一种原料和涨幅，看每个版本涨价后是否还在目标成本内。
3. **版本对比**：选前后两版，看配方变化、成本变化拆解（按原料）、感官评分对比，以及一段对比分析文字。
4. **方向与依据**：谁用、解决什么、研发总监和产品总监的区别、已经有人做的同类产品、国内用户在哪里、做了什么和砍掉了什么。

## 成本怎么算

- 生豆：配方里写的是熟豆用量时，生豆投料 = 熟豆用量 ÷（1 − 烘焙失重率）；生豆成本 = 生豆投料 × 生豆单价。
- 烘焙加工费：按生豆投料量计。
- 其他原料和包材：用量 × 单价。
- 按盒计的配方（如 10 袋 / 盒）除以每盒份数，得到每袋成本。
- 毛利率 =（目标售价 − 每份成本）÷ 目标售价，只扣原料、加工和包材，不含人工、门店和渠道费用。

## 已经有人做的同类产品

这些是各家公开的信息，说明「食品 / 饮品研发记录 + 配方成本」这个需求有企业在买、有公司在投入，**不代表咖研台已经有用户或收入**。厂商稿里的客户名单和效果数字没有经过第三方核实。

| 产品 | 海内 / 海外 | 做什么 | 付费 / 采用证据 |
| --- | --- | --- | --- |
| [一半科技 爱研 PLM](https://yiban.com.cn/jjfa/xiaofeipinxingye/shipin) | 国内 | 食品、茶饮配方研发管理：原料库、配方版本、成本计算、AI 配方引擎 | 厂商稿称食品饮料客户有伊利、三只松鼠、桃李面包、蜜雪冰城（[来源](https://www.cet.com.cn/cms/show-10683388.html)） |
| [璞华易研 PLM](https://www.ruanfujia.com/post/11679254/) | 国内 | 配方 PLM：配方、电子实验记录本、配方材料成本、AI 配方优化 | 厂商公布 2026 年 11 月与厨邦合作建设研发 PLM（[来源](https://www.ruanfujia.com/post/11728925/)） |
| [用友畅捷通 好业财](https://www.chanjet.com/sem/hangye-c9hb7sl4ldpn5zf.html) | 国内 | 咖啡工厂配方 BOM 与生产成本核算，偏生产与财务 | 付费 SaaS，14 天试用 |
| [Centric PLM 食品饮料](https://www.centricsoftwarechina.com/success-stories/coffee-industry-leading-brand) | 海外厂商，有中国业务 | 产品开发流程、供应商与规格管理 | 官方案例：一家全球咖啡连锁品牌（未具名） |
| [AKA Studio](https://aka-food.com/platform/) | 海外 | 食品研发记录：配方、打样、感官、实验室数据，成本随配方计算，AI 查询研发记录 | 2025 年 11 月公布 1720 万美元种子轮（[来源](https://www.prnewswire.com/news-releases/aka-foods-secures-17-2-million-dollars-in-seed-funding-to-launch-the-worlds-first-secure-ai-system-for-food-innovation-302615548.html)） |
| [beCPG](https://www.becpg.net/zh/plm-software/formulation-rd/) | 海外（法国） | 开源食品 PLM 与配方软件，成本、营养、标签，Chef AI | 企业报价 |
| [Specright](https://www.specright.com/food-and-beverage-plm/) | 海外（美国） | 食品饮料规格与 PLM，AI 研发工作台 | 企业报价 |
| [Givaudan ATOM 3.0](https://www.givaudan.com/media/trade-media/2026/givaudan-launches-atom) | 海外（瑞士） | AI 食品饮料配方，平衡口味、营养、成本 | 2026 年 12 月 8 日发布 |
| [RecipeMate](https://recipemate.io/cafe-menu-pricing-tool) | 海外 | 咖啡馆菜单成本与定价 | 30 美元/月（创始会员） |
| [DrinkLab 饮力实验室](https://apps.apple.com/us/app/drinklab-%E9%A5%AE%E5%8A%9B%E5%AE%9E%E9%AA%8C%E5%AE%A4/id6821263329) | 国内（个人开发者） | 饮品配方、单杯成本、AI 配方方案 | App Store 免费，评分不足，无公开付费证据 |

## 国内用户在哪里

- 咖啡连锁品牌的饮品研发部门，以及做浓缩液、冻干、挂耳、即饮咖啡的咖啡周边研发岗位。
- 咖啡烘焙厂、挂耳和速溶咖啡代工厂的研发：要同时管拼配比例、烘焙失重和成本。
- 中小咖啡品牌和精品烘焙工作室：多半还在用 Excel 和个人笔记记研发。

## 说明

- 对比分析文字由写在页面里的规则生成，没有接入大模型。
- 所有项目、原料、价格、打样记录和感官评分均为虚构示例。页面没有任何用户量、准确率等指标。
- 咖研台本身没有用户或收入。
- 所有内容只在本机浏览器中处理和保存，不上传。
