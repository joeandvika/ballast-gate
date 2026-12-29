# Skyraft Outpost • game development brief

**One task. Expert level. Phaser 3.90.0.** Build a single-player survival and construction game for the browser. The pilot of a freight raft has one damaged-looking but functioning envelope, nine timber squares and half a canteen. The harbour beacon will return after three fronts. Salvage drifting supplies, manage weight and lift, build on a connected deck and respond to damage. Survive until docking. Players must be able to make a costly mistake, see why it was costly and try again.

The [public state and timing contract](contract.md) fixes edge cases for comparable implementations. [中文题面](requirements.zh.md) describes the same task. The supplied art and coordinate lab are starting materials. You may redesign the presentation. No networking, production data, paid assets or accounts.

## Required player experience

**P1 • Launch and navigate.** Provide a Phaser scene with a deliberate start, readable wood, fibre, potable water, mass, effective lift, time to the next front and direction, three-front progress and accessible instructions. At start there are nine planks, a usable main balloon, 9 wood, 5 fibre and 18/36 water. The raft weighs 7 and can support 10. Move with WASD in whole cardinal steps or tap a plank to walk along a connected route. The pilot starts at (0,1) on the front edge. A module does not block walking. Never walk over empty space.

**P2 • Salvage.** From a tile missing at least one cardinal neighbour, drag towards a moving bundle and release. A click or tap on cargo must offer a direct alternative. Make the hook travel and return to the moving pilot. A piece may be credited only once, on return. A miss, busy hook or launch from the interior earns nothing. Different drift rates and approaching lane ends must affect interceptions. A log bundle pays 3 wood, a spool 2 fibre, a barrel 10 water subject to the cap. A later wrap introduces a fresh ID. No automatic collection by waiting.

**P3 • Build.** Keys 1–4 or equivalent visible tools select a part. Click a cell to commit. Show cost, an estimate of the resulting load, a visible reason for refusal and a way to cancel. Planks require a shared side with a plank. A module requires a vacant plank. Only the 7×5 rectangle with x from −3 to 3 and y from −2 to 2 can be built on. Test the complete proposed mass and lift, including a newly built balloon. Equality is legal. An invalid attempt changes neither stock nor construction.

| Key | Part | Wood | Fibre | Mass | While intact |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | Extension plank | 1 | 0 | 1 | One new walkable cell |
| 2 | Balloon | 3 | 1 | 1 | +2 lift |
| 3 | Rain collector | 4 | 0 | 4 | +14 water just before each impact |
| 4 | Patch bench | 2 | 1 | 1 | Repair costs 1 fibre instead of 2 |

**P4 • Dismantle.** X then click removes the module first. A second action can remove the plank only if it was an extension, no one stands on it and all remaining planks remain connected. Recover half the removed part's wood cost rounded down, minimum 1. No fibre is refunded. Damaged modules still weigh their full mass. Dismantling can help or hurt depending on lost lift. Recompute immediately.

**P5 • Weather and survival.** Use a fixed 20 Hz simulation. Water falls by 1 every 2 s. Warn 8 s in advance. West at 30 s, east at 60 s and north at 90 s. At each impact, all working collectors catch rain, then the main envelope and the first functioning module on the windward side are torn. Mark the exposed module, then show damage. A torn main provides 6 instead of 10 lift. A broken module loses its effect. The first tick of overload opens an 8 s emergency. Display the deficit and remaining time. The player can patch, unload or regain enough lift through a legal build. Do not renew the countdown while the deficit remains positive.

**P6 • Repair and outcome.** E repairs the main balloon first, then damaged balloons, benches and collectors. Check cost before charging. Update all effects in that same tick. An intact bench reduces each patch from 2 fibre to 1. More benches do not stack. A dry tank or an expired overload emergency ends the run with a distinct explanation. With water and adequate lift after the third storm, dock at 98 s. Give a visible end summary and retry. Pause freezes gameplay. Retry restores the exact initial voyage, including debris IDs, clock, water, damage and pending actions.

**P7 • Deliver and reproduce.** Supply playable code, dependency lock and local instructions. Keep the rules independently testable under Node and drive the actual game from those rules. Report observed commands and results. Identify how all code and materials were obtained and which permissions cover adaptation, training and evaluation. Use only materials you can supply with those rights.

## Black-box challenges

| Check | Pass condition |
| --- | --- |
| R1 | Try collector at (1,0), balloon at (−1,0), collector at (1,0), balloon at (1,1). Wood, mass and lift must read (9,7,10), (6,8,12), (2,12,12), (2,12,12). |
| R2 | Reject an isolated or diagonally connected plank and an unsupported module. Accept side extensions. Protect bridges, occupied extensions and original planks. |
| R3 | Seed 6158, cast at ID 1 at tick 0. Stock stays unchanged at impact on tick 7. Wood rises by 3 only at tick 13. Reject a second cast at the spent ID. |
| R4 | With a west balloon and east collector, first impact gives 12/6. Two E repairs at that tick change lift to 10 then 12. Count exactly three impacts on a complete passage. |
| R5 | Pause stops time. Retry clears all prior state and recreates the same seeded drift. |

A convincing solution demonstrates connected construction, time-critical recovery, both losses, a fair return and a retry. Winning by advancing an unhydrated or overweight raft, accepting negative stock, or rendering a different game from the tested module fails.
