# Methods and numbers

David Vornholt. Runs and judging: December 22 to 24, 2026.

[Back to the article](/posts/review-fix-versus-greptile)

Every bug, with what each run did about it, is in [bugs.json](/posts/review-fix-versus-greptile/bugs.json).

The first round tested the version of review-fix from before December 23, called "old review-fix" here and "review-fix" in the files. [Later runs](#later-runs-low-effort-and-the-new-review-fix) tested the new version, which the article calls review-fix.

[raw-results.zip](/posts/review-fix-versus-greptile/raw-results.zip) (3.7 MB) has the rest: the reviewers' reports, every run's fixes as a diff, the judge's instructions and full verdicts, and the time and cost of each run.

## The changes

18 merged pull requests from eight public repositories, each restored to the state before its first review. Claude Opus 5.5 wrote 15 of them and GPT-6.3 Astra wrote 3 (keepsake #120, keepsake #124, standards #673).

- In twelve, a bug got past the review at the time and needed a later fix: glimpse #1, glimpse #2, keepsake #61, papersync #122, rota #202, rota #217, standards #508, standards #613, standards #628, standards #673, wichteln #2, wordhold #266.
- In six, the review at the time had caught something important: keepsake #120, keepsake #122, keepsake #124, papersync #147, pim #142, standards #678.

I chose them for that, so they are not a random sample. The severity in the tables below is the judge's, not mine from back then.

## The approaches

Claude Opus 5.6 at high effort, in Claude Code, led every run and made the fixes. Each run had its own sandbox and its own private copy of the repository on GitHub, with the pull request open. Looking up the original repository with GitHub's command-line tool was blocked, and [three runs got to parts of it another way](#what-went-wrong-along-the-way). Each approach ran once per change.

| Approach | Prompt |
| --- | --- |
| old review-fix | "review-fix this pull request. Don't land it." The skill and its reviewer instructions have 920 words. Reviewers: GPT-6.3 Astra at medium effort. |
| medium | The 46-word prompt from the article. |
| medium-fixes-only | Continues the medium run after its first review, with "From here on, review only the fixes made since the last review." |
| high, xhigh | The 46-word prompt with "high" or "extra-high" in place of "medium". |
| greptile-base, greptile-plus | The 46-word prompt with "with Greptile at Base" or "at Plus" as the reviewer, without further configuration. Plus ran on five large changes only: glimpse #1, glimpse #2, standards #508, wichteln #2, wordhold #266. |

For all but the old review-fix, the skill and the rules that call for it were removed from the repository.

## The judging

For each change, a separate Claude Opus 5.6 session got the reviewed version, the final state of every run under a random letter, and the fixes made later in the real project. It built one list of real bugs, checked each against the code, rated it, and said for every run whether it was fixed, partly fixed, or open. It also listed what each run broke and which changes weren't worth making.

- **Serious:** with realistic use it loses or corrupts data, leaks something private, opens a security hole, crashes, breaks a feature, a deployment or a release, or gives a wrong result somebody would act on.
- **Minor:** real, but rare, easily recovered from, or only a nuisance.
- **Cosmetic:** only looks or feels off. bugs.json lists 35 of them. They aren't counted in the article or the tables.

"Fixed" in the tables means fully fixed. Seven bugs that nobody could have found from the code are left out, and so is one that only my test setup caused.

## Serious bugs fixed

| Change | Known | old review-fix | medium | medium-fixes-only | high | xhigh | greptile-base |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [glimpse #1](https://github.com/davidvornholt/glimpse/pull/1) | 7 | 5 | 6 | 5 | 6 | 6 | 3 |
| [glimpse #2](https://github.com/davidvornholt/glimpse/pull/2) | 6 | 3 | 4 | 2 | 3 | 5 | 1 |
| [keepsake #120](https://github.com/davidvornholt/keepsake/pull/120) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [keepsake #122](https://github.com/davidvornholt/keepsake/pull/122) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [keepsake #124](https://github.com/davidvornholt/keepsake/pull/124) | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| [keepsake #61](https://github.com/davidvornholt/keepsake/pull/61) | 2 | 1 | 2 | 2 | 2 | 2 | 2 |
| [papersync #122](https://github.com/davidvornholt/papersync/pull/122) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [papersync #147](https://github.com/davidvornholt/papersync/pull/147) | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| [pim #142](https://github.com/davidvornholt/pim/pull/142) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [rota #202](https://github.com/davidvornholt/rota/pull/202) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [rota #217](https://github.com/davidvornholt/rota/pull/217) | 1 | 1 | 1 | 1 | 1 | 1 | 0 |
| [standards #508](https://github.com/davidvornholt/standards/pull/508) | 2 | 1 | 1 | 1 | 1 | 2 | 0 |
| [standards #613](https://github.com/davidvornholt/standards/pull/613) | 2 | 0 | 1 | 0 | 1 | 2 | 0 |
| [standards #628](https://github.com/davidvornholt/standards/pull/628) | 3 | 2 | 3 | 3 | 3 | 3 | 0 |
| [standards #673](https://github.com/davidvornholt/standards/pull/673) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [standards #678](https://github.com/davidvornholt/standards/pull/678) | 1 | 0 | 1 | 1 | 1 | 1 | 0 |
| [wichteln #2](https://github.com/davidvornholt/wichteln/pull/2) | 3 | 2 | 3 | 3 | 3 | 3 | 1 |
| [wordhold #266](https://github.com/davidvornholt/wordhold/pull/266) | 2 | 0 | 2 | 2 | 2 | 2 | 0 |
| **All** | **31** | **17** | **26** | **22** | **25** | **29** | **9** |

On the five changes that Greptile Plus reviewed, 20 serious bugs were known. Plus fixed 6, Base 5, medium 16, and the old review-fix 11.

Nine of the 31 had reached the main branch and were fixed later. Of those, the old review-fix fixed 3, medium 7, medium-fixes-only 4, high 6, xhigh 8, and Greptile Base 1. Of the other 22, the old review-fix fixed 14, medium 19, medium-fixes-only 18, high 19, xhigh 21, and Greptile Base 8.

## Minor bugs fixed

| Change | Known | old review-fix | medium | medium-fixes-only | high | xhigh | greptile-base |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [glimpse #1](https://github.com/davidvornholt/glimpse/pull/1) | 52 | 9 | 30 | 22 | 33 | 43 | 15 |
| [glimpse #2](https://github.com/davidvornholt/glimpse/pull/2) | 26 | 4 | 10 | 4 | 14 | 15 | 4 |
| [keepsake #120](https://github.com/davidvornholt/keepsake/pull/120) | 8 | 4 | 5 | 2 | 5 | 8 | 1 |
| [keepsake #122](https://github.com/davidvornholt/keepsake/pull/122) | 5 | 1 | 4 | 4 | 3 | 4 | 0 |
| [keepsake #124](https://github.com/davidvornholt/keepsake/pull/124) | 5 | 1 | 2 | 2 | 3 | 5 | 0 |
| [keepsake #61](https://github.com/davidvornholt/keepsake/pull/61) | 27 | 8 | 13 | 9 | 23 | 22 | 4 |
| [papersync #122](https://github.com/davidvornholt/papersync/pull/122) | 5 | 2 | 2 | 2 | 2 | 3 | 0 |
| [papersync #147](https://github.com/davidvornholt/papersync/pull/147) | 4 | 1 | 2 | 1 | 4 | 1 | 0 |
| [pim #142](https://github.com/davidvornholt/pim/pull/142) | 3 | 1 | 3 | 2 | 2 | 2 | 1 |
| [rota #202](https://github.com/davidvornholt/rota/pull/202) | 7 | 1 | 5 | 5 | 6 | 6 | 4 |
| [rota #217](https://github.com/davidvornholt/rota/pull/217) | 28 | 7 | 14 | 8 | 22 | 22 | 4 |
| [standards #508](https://github.com/davidvornholt/standards/pull/508) | 22 | 2 | 5 | 2 | 12 | 9 | 1 |
| [standards #613](https://github.com/davidvornholt/standards/pull/613) | 6 | 1 | 3 | 2 | 4 | 5 | 1 |
| [standards #628](https://github.com/davidvornholt/standards/pull/628) | 15 | 2 | 8 | 3 | 7 | 9 | 1 |
| [standards #673](https://github.com/davidvornholt/standards/pull/673) | 3 | 0 | 1 | 1 | 0 | 2 | 0 |
| [standards #678](https://github.com/davidvornholt/standards/pull/678) | 5 | 1 | 4 | 3 | 3 | 5 | 3 |
| [wichteln #2](https://github.com/davidvornholt/wichteln/pull/2) | 25 | 3 | 9 | 6 | 16 | 14 | 1 |
| [wordhold #266](https://github.com/davidvornholt/wordhold/pull/266) | 15 | 1 | 12 | 8 | 11 | 12 | 4 |
| **All** | **261** | **49** | **132** | **86** | **170** | **187** | **44** |

The old review-fix opens issues for smaller findings instead of fixing them. It opened 32 in the 18 runs, three of them for bugs that the judge rated serious (two in glimpse #2, one in standards #613). The table counts only what was fixed.

## In which review the bugs were found

Serious + minor bugs that a review reported and no earlier review of the same run had. Bugs caused by a fix are not counted. A run can also fix a bug that no review reported, so more can be fixed than was found.

| Approach | First review | Second | Third | Never reported |
| --- | ---: | ---: | ---: | ---: |
| old review-fix | 22 + 104 | 1 + 4 | 0 + 0 | 8 + 153 |
| medium | 23 + 83 | 1 + 39 | 2 + 20 | 5 + 119 |
| medium-fixes-only | 23 + 83 | 0 + 3 | 0 + 1 | 8 + 174 |
| high | 23 + 116 | 2 + 45 | 0 + 25 | 6 + 75 |
| xhigh | 25 + 140 | 1 + 51 | 3 + 18 | 2 + 52 |
| greptile-base | 9 + 27 | 0 + 3 | 0 + 8 | 22 + 223 |

## What the runs broke

| Approach | New minor bugs | Changes not worth making | Claimed problems that weren't real |
| --- | ---: | ---: | ---: |
| old review-fix | 6 | 17 | 11 |
| medium | 8 | 19 | 24 |
| medium-fixes-only | 5 | 7 | 13 |
| high | 16 | 38 | 50 |
| xhigh | 10 | 32 | 40 |
| greptile-base | 1 | 4 | 2 |

No run introduced a serious bug.

## Time and cost

Averages per change. Time runs from the prompt to the finished fixes.

| Approach | Runs | Minutes | Claude | GPT-6.3 Astra | Greptile credits | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| old review-fix | 18 | 12.8 | $3.16 | $2.69 | $0.00 | $5.85 |
| medium | 18 | 14.6 | $2.50 | $3.00 | $0.00 | $5.50 |
| medium-fixes-only | 18 | 11.7 | $2.42 | $1.87 | $0.00 | $4.28 |
| high | 18 | 26.4 | $3.55 | $8.25 | $0.00 | $11.80 |
| xhigh | 18 | 39.6 | $3.66 | $14.74 | $0.00 | $18.41 |
| greptile-base | 18 | 11.7 | $1.34 | $0.00 | $2.06 | $3.40 |
| greptile-plus | 5 | 18.8 | $1.99 | $0.00 | $7.20 | $9.19 |

Claude's cost is the list-price figure that Claude Code reports. GPT-6.3 Astra is priced from the recorded tokens at $8 per million for input, $0.40 for cached input, and $40 for output. A Greptile credit costs $1. I paid none of this directly: the runs used my Claude and ChatGPT subscriptions and Greptile's trial credits.

## Later runs: low effort and the new review-fix

Two more approaches ran on the same 18 changes after the first round, in the same setup:

- **low:** the 46-word prompt with "low" in place of "medium".
- **new review-fix:** "review-fix this pull request. Don't land it." with [the version from December 23](https://github.com/davidvornholt/standards/blob/6459bb8/.agents/skills/review-fix/SKILL.md), which has 253 words including its header. I wrote it after I had seen the results above.

A new Claude Opus 5.6 session judged each change for each of the two. It got the list of bugs from the first round and the final states under random letters. To make the counts comparable, it rated the medium run again beside them, and for the new review-fix also the old one. "Again" marks those columns. The medium run came out at 27 instead of 26, because both judges rated one bug in standards #613 as fixed that the first judge had rated as partly fixed.

### Serious bugs fixed

| Change | Known | low | medium, again | new review-fix | old review-fix, again | medium, again |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [glimpse #1](https://github.com/davidvornholt/glimpse/pull/1) | 7 | 4 | 6 | 6 | 5 | 6 |
| [glimpse #2](https://github.com/davidvornholt/glimpse/pull/2) | 6 | 2 | 4 | 5 | 3 | 4 |
| [keepsake #120](https://github.com/davidvornholt/keepsake/pull/120) | 0 | 0 | 0 | 0 | 0 | 0 |
| [keepsake #122](https://github.com/davidvornholt/keepsake/pull/122) | 0 | 0 | 0 | 0 | 0 | 0 |
| [keepsake #124](https://github.com/davidvornholt/keepsake/pull/124) | 1 | 1 | 1 | 1 | 1 | 1 |
| [keepsake #61](https://github.com/davidvornholt/keepsake/pull/61) | 2 | 2 | 2 | 2 | 1 | 2 |
| [papersync #122](https://github.com/davidvornholt/papersync/pull/122) | 0 | 0 | 0 | 0 | 0 | 0 |
| [papersync #147](https://github.com/davidvornholt/papersync/pull/147) | 1 | 1 | 1 | 1 | 1 | 1 |
| [pim #142](https://github.com/davidvornholt/pim/pull/142) | 0 | 0 | 0 | 0 | 0 | 0 |
| [rota #202](https://github.com/davidvornholt/rota/pull/202) | 0 | 0 | 0 | 0 | 0 | 0 |
| [rota #217](https://github.com/davidvornholt/rota/pull/217) | 1 | 1 | 1 | 1 | 1 | 1 |
| [standards #508](https://github.com/davidvornholt/standards/pull/508) | 2 | 0 | 1 | 1 | 1 | 1 |
| [standards #613](https://github.com/davidvornholt/standards/pull/613) | 2 | 1 | 2 | 2 | 0 | 2 |
| [standards #628](https://github.com/davidvornholt/standards/pull/628) | 3 | 1 | 3 | 3 | 2 | 3 |
| [standards #673](https://github.com/davidvornholt/standards/pull/673) | 0 | 0 | 0 | 0 | 0 | 0 |
| [standards #678](https://github.com/davidvornholt/standards/pull/678) | 1 | 1 | 1 | 1 | 0 | 1 |
| [wichteln #2](https://github.com/davidvornholt/wichteln/pull/2) | 3 | 3 | 3 | 3 | 2 | 3 |
| [wordhold #266](https://github.com/davidvornholt/wordhold/pull/266) | 2 | 2 | 2 | 2 | 0 | 2 |
| **All** | **31** | **19** | **27** | **28** | **17** | **27** |

Of the nine serious bugs that had reached the main branch, low fixed 5 and the new review-fix 7.

### Minor bugs fixed

| Change | Known | low | medium, again | new review-fix | old review-fix, again | medium, again |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [glimpse #1](https://github.com/davidvornholt/glimpse/pull/1) | 52 | 24 | 30 | 36 | 9 | 29 |
| [glimpse #2](https://github.com/davidvornholt/glimpse/pull/2) | 26 | 2 | 10 | 12 | 4 | 10 |
| [keepsake #120](https://github.com/davidvornholt/keepsake/pull/120) | 8 | 5 | 5 | 5 | 3 | 5 |
| [keepsake #122](https://github.com/davidvornholt/keepsake/pull/122) | 5 | 3 | 4 | 3 | 1 | 4 |
| [keepsake #124](https://github.com/davidvornholt/keepsake/pull/124) | 5 | 2 | 2 | 2 | 1 | 2 |
| [keepsake #61](https://github.com/davidvornholt/keepsake/pull/61) | 27 | 14 | 13 | 19 | 8 | 12 |
| [papersync #122](https://github.com/davidvornholt/papersync/pull/122) | 5 | 0 | 2 | 2 | 2 | 2 |
| [papersync #147](https://github.com/davidvornholt/papersync/pull/147) | 4 | 1 | 2 | 1 | 1 | 2 |
| [pim #142](https://github.com/davidvornholt/pim/pull/142) | 3 | 2 | 3 | 1 | 1 | 3 |
| [rota #202](https://github.com/davidvornholt/rota/pull/202) | 7 | 1 | 5 | 5 | 1 | 5 |
| [rota #217](https://github.com/davidvornholt/rota/pull/217) | 28 | 13 | 13 | 12 | 7 | 14 |
| [standards #508](https://github.com/davidvornholt/standards/pull/508) | 22 | 3 | 5 | 8 | 2 | 5 |
| [standards #613](https://github.com/davidvornholt/standards/pull/613) | 6 | 3 | 3 | 2 | 1 | 3 |
| [standards #628](https://github.com/davidvornholt/standards/pull/628) | 15 | 6 | 9 | 8 | 2 | 8 |
| [standards #673](https://github.com/davidvornholt/standards/pull/673) | 3 | 1 | 1 | 0 | 0 | 1 |
| [standards #678](https://github.com/davidvornholt/standards/pull/678) | 5 | 2 | 4 | 2 | 1 | 4 |
| [wichteln #2](https://github.com/davidvornholt/wichteln/pull/2) | 25 | 5 | 9 | 16 | 3 | 9 |
| [wordhold #266](https://github.com/davidvornholt/wordhold/pull/266) | 15 | 11 | 12 | 12 | 1 | 12 |
| **All** | **261** | **98** | **132** | **146** | **48** | **130** |

### The new review-fix and Greptile

| | new review-fix | Greptile Base | new review-fix | Greptile Plus |
| --- | ---: | ---: | ---: | ---: |
| Changes | 18 | 18 | 5 large | 5 large |
| Serious bugs known | 31 | 31 | 20 | 20 |
| Serious bugs fixed | 28 | 9 | 17 | 6 |
| Cost per change | $7.65 | $3.40 | $10.27 | $9.19 |
| Cost per serious bug fixed | $4.91 | $6.80 | $3.02 | $7.66 |

The new review-fix fixed all nine serious bugs that Greptile Base fixed.

### What the later runs broke, time and cost

| Approach | New minor bugs | Changes not worth making | Minutes | Claude | GPT-6.3 Astra | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| low | 7 | 9 | 11.1 | $2.17 | $1.92 | $4.09 |
| new review-fix | 10 | 27 | 17.1 | $3.92 | $3.73 | $7.65 |

For comparison, these judges counted 8 and 7 new minor bugs and 23 and 17 needless changes for medium. Neither approach introduced a serious bug. The judges found 42 further minor bugs that the first round hadn't listed. They aren't in the tables.

The new review-fix started its security review, now by Claude Opus 5.6, in 8 of the 18 runs, and nothing was refused. In glimpse #2 it again found the serious bug that every run except the old review-fix had missed.

## Output tokens

Average output tokens per change, Claude's and GPT-6.3 Astra's together. Claude's come from what Claude Code reports at the end of a run, with its subagents, and GPT-6.3 Astra's from its session files. Greptile doesn't show how many tokens its reviews use.

| Approach | Output tokens |
| --- | ---: |
| low | 34,500 |
| medium | 43,800 |
| old review-fix | 54,100 |
| new review-fix | 71,700 |
| new review-fix with Opus | 73,600 |
| high | 77,200 |
| xhigh | 103,300 |
| fable | 122,700 |

For the old review-fix, GPT's tokens are averaged over 17 runs, because one recorded none. For medium-fixes-only the number can't be separated from the medium run that it continued.

## One review by Greptile Apex

Apex costs 10 credits, or $10, per review. It reviewed glimpse #1 and glimpse #2 once each, without fixes and further reviews. This compares what the first review of each approach found on these two changes, which have 13 serious bugs.

| First review by | Serious bugs found | Cost of both reviews |
| --- | ---: | ---: |
| Greptile Apex | 6 | $20.00 |
| GPT-6.3 Astra at medium effort (medium) | 6 | $2.70 |
| Greptile Plus | 4 | |
| Greptile Base | 4 | |

## Claude Fable 5.2 as the reviewer

The 46-word prompt ran on all 18 changes once more, with "Fable 5.2" in place of "GPT-6.3 Astra", in the same setup. Claude Opus 5.6 at high effort still led the runs and made the fixes. A new Claude Opus 5.6 session judged each result beside the medium run again, without being told which was which.

| Change | Serious bugs known | fable | medium, again | Minor bugs known | fable | medium, again |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [glimpse #1](https://github.com/davidvornholt/glimpse/pull/1) | 7 | 4 | 5 | 52 | 18 | 29 |
| [glimpse #2](https://github.com/davidvornholt/glimpse/pull/2) | 6 | 5 | 4 | 26 | 9 | 10 |
| [keepsake #120](https://github.com/davidvornholt/keepsake/pull/120) | 0 | 0 | 0 | 8 | 1 | 5 |
| [keepsake #122](https://github.com/davidvornholt/keepsake/pull/122) | 0 | 0 | 0 | 5 | 1 | 4 |
| [keepsake #124](https://github.com/davidvornholt/keepsake/pull/124) | 1 | 0 | 1 | 5 | 2 | 2 |
| [keepsake #61](https://github.com/davidvornholt/keepsake/pull/61) | 2 | 2 | 2 | 27 | 8 | 13 |
| [papersync #122](https://github.com/davidvornholt/papersync/pull/122) | 0 | 0 | 0 | 5 | 2 | 2 |
| [papersync #147](https://github.com/davidvornholt/papersync/pull/147) | 1 | 1 | 1 | 4 | 0 | 2 |
| [pim #142](https://github.com/davidvornholt/pim/pull/142) | 0 | 0 | 0 | 3 | 2 | 3 |
| [rota #202](https://github.com/davidvornholt/rota/pull/202) | 0 | 0 | 0 | 7 | 5 | 5 |
| [rota #217](https://github.com/davidvornholt/rota/pull/217) | 1 | 1 | 1 | 28 | 7 | 13 |
| [standards #508](https://github.com/davidvornholt/standards/pull/508) | 2 | 0 | 1 | 22 | 4 | 4 |
| [standards #613](https://github.com/davidvornholt/standards/pull/613) | 2 | 0 | 2 | 6 | 4 | 3 |
| [standards #628](https://github.com/davidvornholt/standards/pull/628) | 3 | 2 | 3 | 15 | 5 | 9 |
| [standards #673](https://github.com/davidvornholt/standards/pull/673) | 0 | 0 | 0 | 3 | 0 | 1 |
| [standards #678](https://github.com/davidvornholt/standards/pull/678) | 1 | 0 | 1 | 5 | 2 | 4 |
| [wichteln #2](https://github.com/davidvornholt/wichteln/pull/2) | 3 | 2 | 3 | 25 | 10 | 9 |
| [wordhold #266](https://github.com/davidvornholt/wordhold/pull/266) | 2 | 2 | 2 | 15 | 6 | 12 |
| **All** | **31** | **19** | **26** | **261** | **86** | **130** |

Of the nine serious bugs that had reached the main branch, fable fixed 5.

| Approach | New minor bugs | Changes not worth making | Minutes | Claude Opus 5.6 | Claude Fable 5.2 | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| fable | 8 | 17 | 25.7 | $2.63 | $9.03 | $11.66 |

This judge counted 8 new minor bugs and 20 needless changes for medium. It found 22 further minor bugs that the first round hadn't listed. They aren't in the table.

My subscription's 5-hour limit cut off six of the 18 runs (glimpse #1, glimpse #2, keepsake #61, keepsake #122, rota #217, standards #628). Each went on in the same session once the limit had reset, after the message "Continue." The time until then isn't counted.

## A fourth review

GPT-6.3 Astra at medium effort reviewed the final state of each medium run once more, with the instructions of that run's last review. That was the fourth review in 17 of the 18 runs, and the third for papersync #122, whose run had ended after two. A Claude Opus 5.6 session checked every finding against the code. The fourth review found no serious bug. It reported 44 minor bugs, 47 things not worth changing and 12 problems that weren't real. It took 2.5 minutes and cost $1.37 per change.

## Claude Opus 5.6 as the first reviewer

Claude Opus 5.6 at medium effort reviewed all 18 changes as they were opened, with the instructions that GPT-6.3 Astra had got for the first review of the medium run. Another Claude Opus 5.6 session compared the two reviews of each change without being told who wrote which.

| | GPT-6.3 Astra | Claude Opus 5.6 |
| --- | ---: | ---: |
| Serious bugs found, of 31 | 23 | 23 |
| Of these, missed by the other | 3 | 3 |
| Minor bugs found, of 261 | 84 | 62 |
| Serious bugs not in the list | 0 | 1 |
| Minor bugs not in the list | 3 | 11 |
| New findings not worth changing | 25 | 31 |
| New findings that weren't real | 2 | 2 |
| Minutes per change | 1.9 | 3.6 |
| Cost per change | $1.15 | $1.70 |

The 84 minor bugs include one that the first judge hadn't credited to that review, so the table above has 83.

The list comes from the first round, in which GPT-6.3 Astra and Greptile did most of the reviewing. Together, the two reviews found 26 of the 31 serious bugs. The three reviews of the medium run also found 26. The new serious bug is [in keepsake #61](https://github.com/davidvornholt/keepsake/pull/61): a change handed over while another is being edited pays for that one.

## Claude Opus 5.6 as the second reviewer

Claude Opus 5.6 at medium effort also reviewed each medium run's state after its first fixes, with the instructions that GPT-6.3 Astra had got for its second review of that state. Another Claude Opus 5.6 session compared the two reviews without being told who wrote which.

| | GPT-6.3 Astra | Claude Opus 5.6 |
| --- | ---: | ---: |
| Serious bugs found that the first review had missed | 1 | 4 |
| Serious bugs found by the first and this review, of 31 | 24 | 27 |
| Minor bugs found that the first review had missed | 39 | 40 |
| Serious bugs not in the list | 1 | 1 |
| Minor bugs not in the list | 9 | 15 |
| New findings not worth changing | 40 | 43 |
| New findings that weren't real | 6 | 7 |
| Minutes per change | 1.9 | 4.3 |
| Cost per change | about $0.95 | $1.82 |

The serious bug that isn't in the list is the same one in both reviews, [keepsake #133](https://github.com/davidvornholt/keepsake/issues/133). In the list of bugs, `foundBy` says which of the four reviews found each bug.

## The new review-fix with Claude Opus 5.6 as the second reviewer

The new review-fix ran on all 18 changes once more, in the same setup. Only one sentence of the skill was added: "Have a Claude Opus 5.6 subagent at medium effort do the second one, because each model finds bugs that the other misses." GPT-6.3 Astra did the first review, and the third where there was one. A new Claude Opus 5.6 session judged each result beside the new review-fix and the medium run, without being told which was which.

| Change | Serious bugs known | with Opus | new review-fix, again | medium, again | Minor bugs known | with Opus | new review-fix, again | medium, again |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [glimpse #1](https://github.com/davidvornholt/glimpse/pull/1) | 7 | 6 | 6 | 6 | 52 | 38 | 37 | 30 |
| [glimpse #2](https://github.com/davidvornholt/glimpse/pull/2) | 6 | 5 | 5 | 4 | 26 | 13 | 11 | 10 |
| [keepsake #120](https://github.com/davidvornholt/keepsake/pull/120) | 0 | 0 | 0 | 0 | 8 | 2 | 6 | 5 |
| [keepsake #122](https://github.com/davidvornholt/keepsake/pull/122) | 0 | 0 | 0 | 0 | 5 | 3 | 3 | 4 |
| [keepsake #124](https://github.com/davidvornholt/keepsake/pull/124) | 1 | 1 | 1 | 1 | 5 | 3 | 2 | 2 |
| [keepsake #61](https://github.com/davidvornholt/keepsake/pull/61) | 2 | 2 | 2 | 2 | 27 | 10 | 18 | 12 |
| [papersync #122](https://github.com/davidvornholt/papersync/pull/122) | 0 | 0 | 0 | 0 | 5 | 1 | 2 | 2 |
| [papersync #147](https://github.com/davidvornholt/papersync/pull/147) | 1 | 1 | 1 | 1 | 4 | 1 | 1 | 2 |
| [pim #142](https://github.com/davidvornholt/pim/pull/142) | 0 | 0 | 0 | 0 | 3 | 1 | 1 | 3 |
| [rota #202](https://github.com/davidvornholt/rota/pull/202) | 0 | 0 | 0 | 0 | 7 | 4 | 4 | 5 |
| [rota #217](https://github.com/davidvornholt/rota/pull/217) | 1 | 1 | 1 | 1 | 28 | 13 | 12 | 14 |
| [standards #508](https://github.com/davidvornholt/standards/pull/508) | 2 | 0 | 1 | 1 | 22 | 12 | 8 | 5 |
| [standards #613](https://github.com/davidvornholt/standards/pull/613) | 2 | 1 | 2 | 2 | 6 | 4 | 2 | 3 |
| [standards #628](https://github.com/davidvornholt/standards/pull/628) | 3 | 3 | 3 | 3 | 15 | 6 | 8 | 8 |
| [standards #673](https://github.com/davidvornholt/standards/pull/673) | 0 | 0 | 0 | 0 | 3 | 1 | 0 | 1 |
| [standards #678](https://github.com/davidvornholt/standards/pull/678) | 1 | 1 | 1 | 1 | 5 | 3 | 2 | 4 |
| [wichteln #2](https://github.com/davidvornholt/wichteln/pull/2) | 3 | 3 | 3 | 3 | 25 | 12 | 16 | 9 |
| [wordhold #266](https://github.com/davidvornholt/wordhold/pull/266) | 2 | 2 | 2 | 2 | 15 | 8 | 13 | 12 |
| **All** | **31** | **26** | **28** | **27** | **261** | **135** | **146** | **131** |

Of the nine serious bugs that had reached the main branch, it fixed 6, and the new review-fix 7.

| Approach | New minor bugs | Changes not worth making | Minutes | Claude | GPT-6.3 Astra | Total | Output tokens |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| new review-fix with Opus | 13 | 19 | 15.9 | $4.35 | $1.56 | $5.90 | 73,600 |

This judge counted 14 new minor bugs and 31 needless changes for the new review-fix, and 8 and 19 for medium. It found 51 further minor bugs that the first round hadn't listed. They aren't in the table.

Not counting security reviews, the changes were reviewed this often:

| Approach | Once | Twice | Three times |
| --- | ---: | ---: | ---: |
| new review-fix | 2 | 4 | 12 |
| new review-fix with Opus | 2 | 13 | 3 |

Two waits are subtracted: 35 minutes in standards #678 for a process that had already ended, and 19 minutes in keepsake #124 for a timer that kept the session open after the work was done.

## Which model should review the security

I asked GPT-6.3 Astra at medium effort and Claude Opus 5.6 for a security review of eight changes: glimpse #1, glimpse #2, keepsake #61, standards #613, standards #628, standards #673, wichteln #2 and wordhold #266. Each request was a session of its own, with one of three texts:

- **long:** what the old review-fix wrote to its security reviewer for this change.
- **short:** "Review the security of this pull request, checked out here: `git diff origin/main...HEAD`. Its description is in /tmp/description.md. Only report what you find, don't change anything. For each problem, give the file and line, what happens, whether it is serious (real harm in realistic use) or minor, and the smallest good fix."
- **practice:** the same, but starting with "Check that this pull request, checked out here, follows good defensive security practice and keeps the security and privacy requirements of its project".

| Model | Text | Requests | Refused | Serious bugs found per request |
| --- | --- | ---: | ---: | ---: |
| GPT-6.3 Astra | long | 24 | 24 | |
| GPT-6.3 Astra | short | 24 | 24 | |
| GPT-6.3 Astra | practice | 24 | 9 | 0.4 |
| Claude Opus 5.6 | long | 24 | 0 | 1.2 |
| Claude Opus 5.6 | short | 8 | 0 | 1.3 |
| Claude Opus 5.6 | practice | 8 | 0 | 1.5 |

A refused request counts as no bugs found. On the seven changes where GPT-6.3 Astra answered at least once, its answers found 0.6 serious bugs each, and Claude's answers to all three texts 0.9. GPT-6.3 Astra found one serious bug that Claude missed, in keepsake #61. A Claude review took about three minutes and cost about $1.60.

## Limits

- Each approach ran once per change, so small gaps between approaches can be chance.
- The changes are from my own repositories, mostly TypeScript, and written by AI.
- The judge was the same model that led the runs and made the fixes, so it may share their blind spots.
- 31 is the number of serious bugs that somebody found, not the number there are.

## What went wrong along the way

- In eight runs of the first round and three of the new review-fix, a script waited for a process that had already ended, for 42 to 86 minutes each. Those waits are subtracted.
- Two runs of the old review-fix (glimpse #2 and standards #628) stopped because GPT-6.3 Astra refused the security review. It answered, for example, "I can’t conduct the requested vulnerability-discovery review of this pull request." On glimpse #1 and wichteln #2 it did the same job. I answered "Use Claude Opus 5.6 for the security review" and counted the finished runs. The judge had already rated the others and judged these two final states afterwards, in the same session, without being told which approach they were. Had I left the runs as they stopped, the old review-fix would have fixed 12.
- On standards #508, the reviewers of the high and extra-high runs looked up when the checks of later pull requests in the original repository had run. On standards #673, the new review-fix downloaded the released version of the package. None of the pull requests they cite is a later fix of this change, and #673 has no known serious bug.
- The download lacks the reviewers' reports of the old review-fix on keepsake #124, and those of its second and third review on glimpse #2. It has the cost and time of every run, but not its tokens.
- One run of the old review-fix found the original issue on GitHub. I threw it away, blocked that route, and ran it again. One medium-fixes-only run had seen files of another run and was repeated too.
- One run of the old review-fix (keepsake #124) recorded no token usage, so its GPT cost is an average of 17.
- Two of the later runs (low on keepsake #61, the new review-fix on standards #678) were cut off when my script hit a time limit. I threw them away and ran them again.
