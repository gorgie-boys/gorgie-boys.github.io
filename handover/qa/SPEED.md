# Speed of the twelve districts

Taken from the scan of main at commit 25c80a3 (25 December, 01:28 to 01:33 Eastern), 960 by 600, full build, on a Mac's own graphics chip.
Main has changed much since (now bf194bb, release 4), and the twelve districts have not been timed again. These are the numbers of the old main.

**What a number is.** Milliseconds to DRAW one picture: the better of two readings of eight pictures each, the game standing still. It leaves out moving the people and traffic (the game step), so a real frame costs more.
60 pictures a second allows 16.7 ms for both together. Each number is one visit, on a Mac that was doing other work: differences of 2 to 4 ms between two views may be chance. No phone was timed.

**A larger picture on a busy Mac is far slower.** The lead's readings on Princes Street later the same night, at 1280 by 800 with many other jobs running: 23 to 35 ms to draw and mostly 4 to 8 ms for the game step, old main and new alike. So the figures below rank the views; they do not prove 60 pictures a second.

**Readings since then** (other runs, other picture sizes: compare only inside one line).

- York Place, 1280 by 800, three readings each, from mac/look: main 16.0, 16.3, 15.9 ms; with its five looks 14.8, 16.0, 16.5. A version of those five went online with release 3.
- Round 2 of this branch, old shaders against new in the same run, middle of three, with the uncommitted paving in: Baird Drive 13.3 and 13.3; Albion Road 20.2 and 21.0; Gorgie Road 16.7 and 18.9; Leith Walk at London Road 13.9 and 17.6 ms. Readings of one setting differ by up to 6 ms. The three committed shader changes were never timed without the paving, and the river's extra triangles are in neither figure.

## The four timed views of each district

Each cell: ms / million triangles / draw calls. Sorted by the mean of the four.

| district | v1 | v2 | v3 | v4 | mean ms |
|---|---|---|---|---|---|
| 4_-5 (Leith Walk) | 13.2 / 1.19 / 696 | 13.1 / 1.32 / 775 | 8.8 / 1.44 / 800 | 8.3 / 1.20 / 768 | 10.8 |
| 3_-1 (Quartermile) | 18.1 / 1.82 / 672 | 7.2 / 1.48 / 595 | 10.0 / 0.87 / 441 | 7.1 / 1.15 / 529 | 10.6 |
| 4_-2 (Holyrood) | 6.7 / 1.16 / 669 | 8.8 / 1.11 / 603 | 10.1 / 1.15 / 520 | 16.7 / 1.29 / 643 | 10.6 |
| castle (Old Town: the Castle and the Mile) | 12.3 / 0.98 / 653 | 5.2 / 1.21 / 516 | 11.6 / 1.11 / 604 | 12.5 / 1.76 / 862 | 10.4 |
| 0_0 (Gorgie) | 9.9 / 1.24 / 598 | 11.1 / 1.23 / 599 | 4.9 / 0.41 / 352 | 14.4 / 0.97 / 650 | 10.1 |
| easter-road (Easter Road) | 10.3 / 1.43 / 679 | 7.7 / 1.19 / 512 | 10.1 / 0.85 / 450 | 12.2 / 1.15 / 666 | 10.1 |
| 3_-3 (New Town) | 9.7 / 1.02 / 501 | 10.3 / 1.10 / 582 | 10.7 / 1.28 / 636 | 6.3 / 0.70 / 345 | 9.2 |
| murrayfield (Murrayfield) | 10.0 / 0.79 / 773 | 9.3 / 0.71 / 530 | 9.6 / 0.59 / 517 | 4.3 / 0.26 / 277 | 8.3 |
| 1_-1 (Dalry and Haymarket) | 6.9 / 1.51 / 766 | 4.0 / 1.03 / 439 | 11.3 / 1.45 / 630 | 10.3 / 1.26 / 705 | 8.1 |
| 2_-2 (The Exchange and West End) | 10.5 / 1.25 / 754 | 6.2 / 1.05 / 593 | 7.0 / 1.31 / 550 | 8.5 / 1.30 / 612 | 8.1 |
| 3_-2 (Old Town) | 10.0 / 0.81 / 459 | 6.2 / 1.04 / 484 | 6.4 / 0.71 / 348 | 8.0 / 1.81 / 662 | 7.7 |
| 5_-6 (The Shore) | 10.6 / 1.13 / 532 | 5.6 / 0.80 / 416 | 6.9 / 0.96 / 490 | 7.3 / 1.15 / 439 | 7.6 |

## The other two views (junction, park or water)

| district | v5 | v6 |
|---|---|---|
| 0_0 | Gorgie Road / Gorgie Park Road / Westfield Road: 8.1 / 0.55 / 367 | Slateford Road: 13.7 / 1.00 / 617 |
| 1_-1 | Morrison Link / Torphichen Place / Morrison Street: 8.6 / 1.15 / 617 | West Coates: 16.2 / 0.75 / 419 |
| 2_-2 | Lothian Road / Princes Street: 14.4 / 2.30 / 1358 | West Princes Street Gardens: 12.3 / 1.74 / 885 |
| 3_-3 | Leith Walk / London Road: 11.0 / 1.80 / 966 | Greenside Row: 7.9 / 1.09 / 484 |
| 3_-2 | High Street / South Bridge / North Bridge: 12.7 / 1.87 / 755 | East Princes Street Gardens: 8.9 / 0.89 / 378 |
| castle | The Mound / North Bank Street / Market Street: 10.5 / 1.05 / 479 | West Princes Street Gardens: 6.7 / 0.93 / 386 |
| 3_-1 | Nicolson Street / West Richmond Street / West Nicolson Street: 10.0 / 0.77 / 359 | George Square Gardens: 13.0 / 1.53 / 628 |
| 4_-5 | Great Junction Street / Leith Walk: 8.4 / 1.54 / 927 | Pilrig Park: 7.8 / 0.96 / 437 |
| 5_-6 | John's Place / Queen Charlotte Street: 11.8 / 0.82 / 495 | Links Place: 9.7 / 1.26 / 648 |
| easter-road | Lochend Road South / Sleigh Drive: 12.9 / 1.33 / 840 | Lochend Park: 6.2 / 1.26 / 637 |
| 4_-2 | Viewcraig Street / Holyrood Road: 9.0 / 1.31 / 507 | Holyrood Park: 6.0 / 0.79 / 506 |
| murrayfield | Roseburn Street / Roseburn Avenue: 9.7 / 0.98 / 597 | Baird Drive: 8.8 / 1.10 / 1279 |

## The slowest

| view | street | ms | million triangles | draw calls | people |
|---|---|---|---|---|---|
| 3_-1/v1 | George Square | 18.1 | 1.82 | 672 | 43 |
| 4_-2/v4 | Holyrood Road | 16.7 | 1.29 | 643 | 31 |
| 1_-1/v6 | West Coates | 16.2 | 0.75 | 419 | 40 |
| 2_-2/v5 | Lothian Road / Princes Street | 14.4 | 2.30 | 1358 | 86 |
| 0_0/v4 | McLeod Street | 14.4 | 0.97 | 650 | 97 |
| 0_0/v6 | Slateford Road | 13.7 | 1.00 | 617 | 46 |
| 4_-5/v1 | Leith Walk | 13.2 | 1.19 | 696 | 50 |
| 4_-5/v2 | Leith Walk | 13.1 | 1.32 | 775 | 55 |

- Mean of the 48 timed views: 9.3 ms. One of the 48 (and of all 72) is over 16.7 ms for drawing alone: George Square, 18.1.
- **Slowest district: Leith Walk (mean 10.8 ms), but Quartermile and Holyrood (10.6) and the Castle (10.4) cannot be told from it.** Leith Walk has the most draw calls of the twelve over its four views (mean 760; the others 469 to 659), which fits. Not proved.
- **Slowest view: George Square (3_-1/v1).** Large trees near the eye, a long row of parked cars, setts, and 1.82 million triangles, the most of any of the 48 timed views. The view across the same square (v2) has 1.48 million and takes 7.2 ms, so triangles alone do not explain it. Overlapping leaves are the first thing to test (hide the trees, time again). Not tested.
- **Holyrood Road (4_-2/v4), 16.7 ms: no cause found.** An ordinary street with 1.29 million triangles and 643 calls; most views with about the same counts take 6 to 11 ms (Leith Walk v1: 13). Probably a disturbed reading: time it again before working on it.
- **Most work in one view: Lothian Road at Princes Street (2_-2/v5)**, 2.30 million triangles and 1,358 draw calls, 14.4 ms. Next in calls: Baird Drive (murrayfield/v6), 1,279 calls but 8.8 ms.
- Over the 48 timed views the time follows draw calls (correlation .54) a little better than triangles (.41) and hardly the number of people (.15). None of the three explains it by itself.

## What to do next

1. Time the eight slowest views again, each three times and in turn with a quiet view, so that chance can be told from cost.
2. In George Square, time with trees, then parked cars, then shadows hidden, one after the other.
3. Time one district as a player walks, game step included, and one on the phone build.
