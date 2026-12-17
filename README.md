# 世界往哪走 · Which Way Is AI Going?

**当机器越来越聪明，人会越来越自由吗？**  
As machines grow smarter, do we grow freer?

一个以现实证据为起点的双语互动思想实验。页面不预测未来，也不把自由折成一个分数。

## 01 · 消失的七个小时

早上十点，译者用 AI 做完了过去一整天的工作。剩下七小时，归谁？

- 先选一种整日排法，再轻点任一小时，轮换带薪留白、原价加单、平价名额、无薪削班。键盘左右键移动，上下键切换。
- 留下一天作对照。试试两种同样十点下班、工资却不一样的日子，再换到顾客和店主的视角。
- 挑战「周三的演出」。当一份急单让原来的约定无法同时兑现，你会跟谁重新谈？

**设定。** 09:00–10:00 完成第一份原价稿。每份稿件连复核占一小时，订单充足，时薪不变。折扣来自店规。这里不推算需求、利润、失业或现实中的提效幅度。

## 02 · 现实证据与判断

三项研究分别观察单位时间产出、软件使用时间、收入与登记工时。来源、日期和适用范围见页面。研究不作为虚构排班的输入。

另用「用得起吗」「换得走吗」区分可及性与选择权。初版五项参数和模拟器位于「复看初版的五个信号」：2026-12-17 是编辑快照日期，部分输入是更早的估算、外推或编辑判断。假设读数不会改动档案。参阅[初版源码及图表](https://github.com/llkkk/which-way-is-ai-going/blob/3ddb293e3c3a8db43ad9f24257079bf0a6bc4ee2/index.html)。

## 打开、分享与测试

直接用现代浏览器打开 `index.html`，也可以放在静态服务器。无需构建、后端、账号或外部字体。外部文献需要联网。右上角切换中英文，不重置排班。

「分享或复现」在网站上生成带片段的链接，在离线文件中生成排班码。对方可在同版页面粘贴复现。编码包含语言、排班、对照、视角、挑战与世界选择；不含浏览历史、文件路径或初版滑杆。刷新前请保留想重看的排班码。

有 Node.js 时，在项目根目录运行 `node tests/verify.cjs`。无需安装依赖。它直接检查页面内的逻辑，穷举 16,384 种排班和复现码，并与初版公式比较。

---

## The missing seven hours

A bilingual interactive essay, not a forecast. At ten in the morning a translator has finished a full day’s work with AI. Who gets the remaining seven hours? Try paid time off, more full-price orders, reduced-price slots or unpaid cuts. Edit individual hours, compare two schedules and switch voices. Then try the Wednesday recital.

The eight-to-one change is fictional. Orders are plentiful, each takes one hour including review, the hourly wage is fixed, and discounts are a shop policy. The separate evidence section links studies on output, time in software and payroll. The atlas separates affordability from the ability to leave a provider. The original five inputs and dial remain in a dated archive, distinct from simulated values.

Open `index.html` in a modern browser, or serve it statically. No build or network is needed for the experiment. Use the language switch at the top. Tap a slot to cycle its rule, or use the left/right keys to move and up/down to change it. Share a replay link online or a replay code offline. Run `node tests/verify.cjs` for dependency-free model checks.
