# Agent playtest · Evaluator copy

Use a browser with WebGL2 and a keyboard, pointer or touch. This is a **screen-only** exercise. Give the player just the running candidate and this protocol. Close source views and developer tools. Use the ordinary page without query parameters. Score what is visible. Record the viewport, input method, actions and the tick on the instrument panel. Keep a screenshot for each failed check.

**Goal** · Guide the orange ballast to the plate. Use the resulting opening to get the mint pearl through the shutter and into the left dock. Prove that both the puzzle and its failure boundaries work.

## Controls

- Start at **Setup**. **Restore original layout** clears prior paths and returns all controls to the initial puzzle. The curved arrow beside Launch, or R, keeps your edits. After a result, **Adjust** also keeps them.
- Select a rail by letter. Tap an empty numbered socket to move, or the centre of another rail to swap. You can also drag between centres. Socket numbers run top to bottom on the left (1, 2), then the right (3, 4), then the middle-right pair (5, 6). Check the socket and signed angle on the panel.
- A/B/C followed by 1–6 sets a socket. Q lowers the angle by 6°, E raises it by 6°. Positive values slope down to the right. Left/right arrows move the pearl delay by 0.1 seconds.
- Click **Launch**, **Pause** or **Resume**. Space also operates the lab unless a keyboard-focused button is active. In pause, **+1 tick** advances one step and **+0.1 s** advances twelve.
- On a result choose **Review**. Drag the timeline or use Home, End and arrow keys on it. **Prev** and **Next** jump between significant events, including the tick before clearance or success. **Done** restores the actual result. **Replay** computes a fresh run. Review never edits the run.

## Trials

1. **Baseline.** Launch the original setup. H should miss the plate, with a visible correction. Adjust, switch Last path off and on, and confirm the rails and delay were retained. Drag A onto B, check that both exchange places, cancel a second drag with Escape, then restore the original layout.
2. **Two solutions.** Recreate S and T below from the original layout, once with physical dragging and once with keys or taps. Before launching, compare all three socket/angle pairs and delay. During one launch press Q, 1 and right arrow. Pause, wait a second, take one step and then twelve. Open and close How to play. The run must stay paused. Resume. Check both wins, their routes, and the timeline. Replay S and compare the events. Verify that resetting either winner leaves no completed dock or running timer.
3. **One-notch failure.** From S, change only the delay to 0.0. This must end at a closed gate. Review ticks 430 and 431. The plate must return from 35/36 to zero. At 0.1 it can complete a later 36-tick interval. Changing the geometry here invalidates the comparison.
4. **Near the closing edge.** With the S rails use 1.1 seconds, then 1.2 and 1.6. Look for clearance on the last possible step, a trapped trailing edge, then a closed-door hit. The latter two must lose. Try the flat setup with zero delay and check the eight-second limit.
5. **Edge of the dock.** Review S. Between ticks 581 and 587 the centre reaches the dock before the entire pearl fits. The dock must still read zero. Check 588, 646 and 647 for 1, 59 and 60. The same test on T uses 536, 594 and 595. Watch the actual pearl, the dashed line and the meter together.
6. **Challenge.** Choose a fresh change to a tilt or a delay before pressing Launch. Predict its effect and note the first changed bounce. A solution outside the table is valid if all R1–R4 conditions hold. A correct program should still simulate an unsolvable arrangement. Keep a screenshot and the seven input values for follow-up.

### Reference card

Values in each rail column are socket / degrees. Read tick values in Review. The card gives measurements for the pinned reference. Judge a different implementation against the rules and the paired clocks in the brief.

| Trial | A | B | C | Delay | Reference observation |
| --- | --- | --- | --- | --- | --- |
| Original | 2 / −12 | 4 / +12 | 5 / +6 | 0.6 s | Loss of ballast at 207 |
| S | 1 / +12 | 6 / −24 | 4 / −24 | 0.1 s | H on A, L on C then B. Open 469, clear 499, close 619, win 647. |
| T | 6 / −24 | 3 / −24 | 2 / +24 | 0.1 s | H on C, L on B then A. Open 337, clear 456, close 487, win 595. |
| Early | S | S | S | 0.0 s | Closed-door collision at 458 |
| Limit | S | S | S | 1.1 s | Clearance and closure at 619, then win |
| Pinch | S | S | S | 1.2 s | Trailing edge trapped at 619 |
| Late | S | S | S | 1.6 s | Closed-door collision at 650 |
| Flat | 1 / 0 | 3 / 0 | 5 / 0 | 0.0 s | Timeout at 960 |

**Fast keyboard check for S.** Restore the original setup, then press each key in order. Each space between keys below separates keystrokes. Click Launch at the end.

```text
A 1 E E E E
B 6 Q Q Q Q Q Q
C 4 Q Q Q Q Q
Left Left Left Left Left
```

## Score sheet · 100 points

Give each subcheck its full value only if demonstrated. Record unobserved items as pending. A full pass requires **100/100**, both solutions and no blocking defect. Use the numerical score to explain partial progress. A failure to launch, an animation that wins without physical collisions, or a victory on a known negative blocks acceptance regardless of score.

| Requirement | Points | Independently scored observations |
| --- | ---: | --- |
| R1 · Physical layout and collisions | 30 | 8 for move, swap and cancel. 6 for angle and delay limits. 6 for locking and the two releases. 10 for real, different rail contacts on S and T. |
| R2 · Plate and gate | 30 | 8 for 35 interrupted vs 36 consecutive. 7 for one opening of at most 150 steps. 8 for valid trailing-edge passage on S and T. 7 for blocking early, pinched and late failures. |
| R3 · Dock and losses | 25 | 8 for full-entry geometry. 8 for 59 vs 60 and both wins. 5 for out-of-bounds and timeout. 4 for visible result and actionable retry feedback. |
| R4 · Control of time | 15 | 5 for pause, help and exact step sizes. 5 for clean reset with retained plan. 5 for equivalent replay, read-only review and restore. |

R5 is a separate repeatability check for the executable evaluator. A screen-only run cannot certify the internal step grouping. If the two assessments disagree, record the exact input and earliest disagreement, then rerun the executable case and inspect the saved screenshot.

```text
Run / viewport / method
A socket/angle · B socket/angle · C socket/angle · delay
First contacts · pressure break · gate opened / cleared / closed
First full entry · final tick / reason · screen evidence
R1 __/30   R2 __/30   R3 __/25   R4 __/15   Total __/100
Blocking issue, first divergent tick and reproduction
```
