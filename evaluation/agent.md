# Independent playtest • ten observable points

**Mission** — Starting with 9 wood, prove that the raft refuses an overweight collector, raise the lift and build one. Recover timber, respond to three storms and dock with water. Demonstrate a failure and start over. Record the browser and viewport, language, actual input, before/after values, elapsed time, any interruptions and the files or screenshots that support each point. Record unobserved checks as such. A game that cannot run receives no points.

## Conditions

* Run `npm ci`, then `npm run dev` from the game root. Open [the local game](http://127.0.0.1:4173/reference/?lang=en). For an alternative submission use its stated entry page. Default seed 6158. Use a 1280×720 browser and repeat the salvage and retry checks at 390×844 with touch emulation.
* Use the visible game and ordinary input. Do not read the implementation, edit runtime state, use developer commands, jump time, automate a victory flag or pass answers into the page. The optional read-only observer in the instrumented tests is unnecessary for a manual run.
* Start each run from a fresh title or retry. Use the manual before starting the clock. If an object wraps out of view, choose the next of the same material. If the browser loses focus, resume. Record observations, not a guess about cause. The test takes roughly four minutes including the two loss controls.

## Suggested route

1. Start. **Do the four placement probes before collecting wood.** Coordinates are relative to the centre tile, positive x right and positive y down. Select 3 then click (1,0). Read the rejection and check stock. Select 2 then click (−1,0). Select 3 and click (1,0) again. Select 2 and click (1,1). Cancel with Esc. Capture the four wood / mass / lift triples. An invalid tool stays selected until cancelled or changed.
2. From the bow drag to a moving wood bundle and release. Watch the return, read stock, then try to collect that same bundle again. Try walking to the centre with W, then a cast. Come back with S. A legal cargo tap, or Q to cycle and Space to cast, should now work. Recover at least two spools before the first storm.
3. Optional preparation for the reference route uses the reclaimed timber to install another balloon at (0,−1), then a bench at (0,0). With all four buildings the load reads 14/14. Stand at an edge and gather an extra spool. Save water by collecting rain. If you need slack, X then click a heavy part to dismantle it. Rebuild before relying on the next rain.
4. Watch the west warning at 22 s. At 30 s read the rain gain, torn balloon and red deficit. E repairs the main, then E again repairs the exposed balloon. Confirm that load and the remaining emergency time respond immediately. At 60 s restore the main and collector. At 90 s patch the main and remaining damaged balloon. Keep watching through 98 s and capture the result. E always uses the current bench discount.
5. Retry. Wait without acting. Water reaches zero at 36 s. Capture the explanation. Retry, hook **only one** blue barrel before the first storm and leave the main torn. Capture the different fall explanation at 38 s. Retry and compare stock, deck, clock and opening cargo. Repeat selected actions by touch. For a second complete strategy, skip construction, hook at least four blue barrels at spaced intervals without overflowing, gather fibre and repair the main once per front.

## Rubric

Each row is worth one point. Give credit only for the observation described. The player may repeat a section, but a single successful voyage must include all three storms. Record which run supports each row.

| Category | Point | Evidence needed |
| --- | ---: | --- |
| Salvage | 1 | Launch from the edge, hook a moving log bundle, receive +3 only on return. |
| Salvage | 1 | One other kind of cargo is paid correctly. A busy hook, interior cast or spent bundle gives zero. |
| Construction | 1 | First collector blocked at 9/7/10, with a readable reason and no stock loss. |
| Construction | 1 | Balloon at 6/8/12, collector at 2/12/12. Equality works. A further balloon is refused without a debit. |
| Construction | 1 | Reject an unsupported or diagonally isolated placement. Extend from a shared side, walk onto it, leave it, then dismantle safely. This probe may use a separate fresh voyage. |
| Storms | 1 | Read the warning, identify the side and verify that rain arrives before damage to the exposed part. |
| Storms | 1 | See an actual overload. Recover by patch or removal before grace expires. Verify the count/cost of repairs and effective lift. |
| Storms | 1 | Three distinct fronts in one run and no spurious fourth. Water stays positive. |
| Outcome | 1 | Dock at 98 s with adequate lift. No free dock while idle. |
| Outcome | 1 | Both losses have distinct explanations. Retry clears construction, time, damage, supplies and hook state. |

**Pass** requires at least 8/10, one legal three-storm return, nonnegative resources throughout and no unconditional victory. A disconnected rules demo cannot pass. The coding-task requirements and source checks are separate gates. Manual scoring does not replace those gates.

## 中文速查

任务目标为先验证超重拒绝、补升力后建造集水舱，再打捞木材、修补或卸重并带水抵港。按 3、2、3、2 依次试放在右中、左中、右中、右下格。拒绝后按 Esc 取消。在船头拖向木料，收取纤维，用余料加一个气囊和修补台。三次风暴后分别按 E 修复。另开一局验证斜角建造和拆板。重试后完全不操作，应在第 36 秒缺水。再试一次，只取一桶水且不修，观察第 38 秒坠落。分别记录截图和真实读数。

打捞 2 分、建造 3 分、风暴 3 分、结算与重试 2 分。每个可观察动作各 1 分。至少 8 分、完整返回一次、库存不为负且不能无条件获胜。真实试玩反馈与自动回放结果分开报告。
