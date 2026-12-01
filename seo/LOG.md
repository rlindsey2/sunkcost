# SEO log

Read this file and seo/SEARCH-CONSOLE.md before doing anything. The log before 2026-10-21 is in
seo/archive/ and is not required reading; it grew to 10,000 lines, which is why this one has rules.

## Rules for this file

- A run entry is at most 12 lines: date, what changed, commit or PR, how it was verified, what next.
  No essays, no restating earlier entries, no commentary on the deploy unless it failed.
- The backlog holds open items only, one to three lines each. Move a finished item into the run
  entry that finished it and delete it here. Do not keep "nothing to do" items.
- Once this file passes 300 lines, move the oldest run entries to seo/archive/.

## Standing orders (from Ryan)

- (Ryan, 2026-10-20) **The 2026-09-23 freeze is lifted, and data edits are the agent's now.** This
  replaces the 2026-09-23 freeze and every line in this repo that says the agent does not edit
  `data/*.json` or that a data edit is Ryan's call. The agent may:
  - add, correct and retire rows in `data/*.json`: models from the watch, throughput rows, notes,
    prices, architecture fields;
  - change the data model itself (new fields, a new quantisation label, a vision flag), with
    `validate-data.ts`, the types and the tests changed to match in the same push;
  - add new page types and new head-to-heads, where the page answers a search people make
    (model name + machine, "tokens per second", "can a <machine> run <model>").
- What does not change: no figure is invented. Every new number carries its source URL and the
  date it was read; anything a source does not state is `null` with a TODO. A new page holds its
  claims with a build check, the way existing pages are held. Taking a page down needs a 301.
- Still Ryan's: anything that costs money or touches secrets, DNS, the deploy workflow or the
  calculator's maths in `src/compute.ts`.
- The model watch (`npm run model-watch`, seo/MODEL-WATCH.md) stays daily and comes first.
- Deploys are not free: one push per run, with the log change in the same push as the work.
- (agent, 2026-09-26) `git fetch origin main` before judging what main has. This container clones
  shallow and stores a stale `origin/main`, a commit behind the branch actually deployed. Confirm a
  push landed against the Actions run list, not the local ref.

## Ryan's side

- [ ] Links from outside: the two news articles, r/LocalLLaMA, hardware reviewers who publish tok/s.

## Backlog (ordered by expected traffic impact)

- [ ] **Add the watch's waiting candidates as rows, best-sourced first.** One model per run, with its model
      page and sitemap entry; seo/MODEL-WATCH.md has the figures and the open field for each. **Read the older watch
      entries too.** Mellum2.1 Thinking sat there from 2026-10-13 as short of the fields its entry listed, and both
      were the stand-in price and the index score, which stopped being blockers on 2026-10-20; it went in on
      2026-11-21 with no new research. Kolibri 1, Reka Edge 2603, Apodex 1.1 Mini, MiMo-V2.6-Flash and
      Index-Translate-35B-A3B are entries from those same weeks and want the same read: an entry whose only gap is
      a judgement is addable now. **Of the recent queue, every candidate is blocked today.** **Whittle-Next-27B-A3B** (2026-11-16) is the one to re-read first: its figures
      are there and its cache is two kinds at once. **Maxwell-V1-Flash** and **Tencent Hy4-flash** both ship a
      four-bit file that needs an unmerged llama.cpp patch, and Hy4-flash's compressed indexer is not a geometry
      this site can state yet. **SenseNova-Loop-9B** runs its middle layers twice, so the bandwidth estimate would
      read about double the speed it reaches, and **Dory 1.0 4B** is gated. **The queue is not the only place a
      row comes from**: Mistral Medium 3.5 128B went in on 2026-11-23 having been addable for seven months, because
      this watch looks for what came out yesterday. Models this site should price and never looked at are worth a
      pass of their own, family by family against `data/models.json`, before a run falls back to a guard below.
      **GigaChat4-37B-A4B is out**: llama.cpp's support for it is an open draft pull request and master has no `gigachat4`
      architecture, so the publisher's own four-bit file loads in nothing you can install, and the indexer question that
      looked like the blocker never came up. **The family pass is the queue now**: Apriel-1.6-15b-Thinker went in on
      2026-11-29, Hermes-4.3-36B on 2026-11-30 and Trinity-Large-Thinking on 2026-12-01, and the name left from it is
      **Solar-Open2-250B**, the one to read next: the 2026-11-28 reading blocked it for having no GGUF, and community
      ones were found on 2026-12-01, IQ4_XS at 136.24 GB inside the 384 GB here, so what it wants now is the
      architecture those files declare, since the config says `solar_open2` and master's table has no solar entry at
      all. Raon-1-mini stays queued from 2026-11-25, wanting an active-parameter count and a price. **Xing4.1-Preview** is new to the
      watch on 2026-11-30 and wants re-reading the week a GGUF of it appears: 286.5B, which four-bit would fit here.

- [ ] **Two rows give their licence as "other (see repo)", which is the one field on a model page that answers a
      question of law.** Devstral 2 123B and MiniMax M2.7 print that string in their own specifics and in every
      head-to-head table they appear in, beside rows that name Apache 2.0 or MIT, and a reader comparing them cannot
      tell whether either may be used at work. Both repositories publish terms; EXAONE 4.5 33B went in on 2026-11-28
      with a licence that forbids commercial use, so the distinction now matters on this site. Read the two texts and
      name them. **Nothing holds the field at all either**: changing the new row's MIT to Apache 2.0 on 2026-11-29
      passed validate, 487 tests and the whole build, so the name of a licence is as unheld as the prose counts below.
      **A stand-in's basis is the same shape**: swapping the row added 2026-11-30 from `base_model` to `nearest_size`
      moved the words the page prints about where its price came from and no check noticed, because only `predecessor`
      is held. And on an unscored row `index_version` is read by nothing at all, so it can say any index.

- [ ] **Bonsai 2 should be `legacy` and the flag alone will not do it.** Ternary Bonsai 2.5 27B supersedes it, and
      setting `generation: legacy` fails the build: 56 machine pages name every superseded model they hold and send a
      reader to its "still worth running?" section, and `betterInLessMemory()` writes none on a row the index has not
      scored. The scored answer would not be true here either, since 2.5 asks 0.04 GB more at 32k rather than less, so
      that section wants a second form for a pair the index has placed neither side of. The stand-in moves with it:
      `calc.test.ts` refuses a price borrowed from a legacy row, so 2.5 would go back to the base model's and the
      head-to-head between the two would print two different API bills for one pair of near-identical builds again.

- [ ] **Nine of the 27 models that read images have no projector figure**, so their pages say a projector loads
      beside the weights without saying what it costs: the six Qwen rows, GLM-5.3-Flash, KAT-Coder V2.5 and the two
      Gemma 4 builds whose own GGUF repositories publish none this site cites. Each needs the repository its
      `weights_gb` actually came from pinned down first, which is the same thing the `weights_bytes` item below
      needs, so the two want doing together.

- [ ] A cited source on a live page is gone: `bartowski/google_gemma-4-12B-it-GGUF`, in the Gemma 4 12B row's
      `sources` and linked in its Sources line, now answers 401 to the Hugging Face API and to an anonymous fetch.
      `checkSourceLinks()` reads the shape of a URL and never asks whether it resolves, so every one of the 295
      source links on this site could rot the same way without a page saying so.

- [ ] **The version the index has moved to wants re-reading before anything else here.** A model page read 2026-11-24
      states **v5.0.2**, where `frontier_basis.superseded_by` says v5.0.1, and that name is printed under the score on every
      page of a scored row, so the switch starts with the leaderboard's own current version.
      **The move to Intelligence Index v5.0.1 waits on Artificial Analysis.** It scores 10 of the 54 rows here and
      not the other 44 (read 2026-11-08, count in `frontier_basis.superseded_by`; Qwen3.8 Flash Next has one now too,
      found 2026-11-12, so the figure the leaderboard prints is a read that has aged rather than a count that is
      wrong), so switching would null 44 and take the ladder, the "smartest first" sort and the generation pair
      rule with it. **The open endpoint the count was read off is retired** (read 2026-11-20): `/api/v2/data/*`
      answers 410 and ended 2026-11-04, the replacement `/api/v2/language/models/free` answers 401 without a key, and the
      leaderboard page renders only 61 models. The reading left is model by model off each scored row's own
      `frontier_equivalent.url`, 54 fetches, which is a run of its own rather than a line in the watch. When
      most of the 54 are covered, move every scored row, `frontier_reference` (v5.0.1 scores Opus 5.5, Sonnet 5.5 and
      Haiku 5.5, not the Opus 5, Sonnet 5 and Haiku 4.5 the bands are set from), the band rule and
      `frontier_scale_max` in one edit. Nanbeige4.3 33B stays unscored until then, on 20.11 and nothing on v4.3.

- [ ] The calculator's own score line has none of what the generated pages gained on 2026-11-08: it prints each row's
      `basis` string, "Artificial Analysis Intelligence Index v4.3: N", with no read date and no word that the index
      has moved. One more line in the same file belongs in the same PR: the memory-fit line writes the cache formula
      "over `n_layers` layers", which on Inkling 2 Mini is 24 where the cache is summed over 48 layer evaluations;
      `cachedLayerSlots()` is the figure it wants. `src/render.ts` is a PR, not a push.

- [ ] **A head-to-head still says a row is unplaced where the index has placed it on a later version.** The model
      page prints the row's own basis since 2026-11-23, so Inkling 2 Mini, Nanbeige4.3 33B and Mistral Medium 3.5 all
      say on their own pages that Artificial Analysis scores them on v5.0.1. The head-to-heads do not: the lede reads
      "has not been placed on it" and the table cell "not placed", over 109 pages. The sentence cannot carry the whole
      basis without bloating every one of them, so the fix is a shorter form of it, in `build-pages.ts`. Counted 2026-11-25
      off the built pages: 28 print that lede and 8 of them name a row the index has placed on a later version, 5 of the 8
      Ling 3.2 air's, whose new family neighbour added one more.

- [ ] Sixteen measurements carry the source's own figure at 32k in their `notes` and nothing reads it.
      Each row in `data/throughput.json` is quoted at one window, usually empty or 4k, and this site
      reads it to 32k with its own decay. Nine of the 16 land within 5% of the source's own 32k
      number; the four Corsair AI Workstation 300 rows read high by 19 to 92% (gpt-oss-120b at 39.0
      against the chart's 20.4, Llama 3.1 8B at 21.8 against 13.0), and Qwen3 30B-A3B on the RTX 5090
      reads 104 against 143. The machine and model pages print all of them as measured. The fix is a
      row quoted at the window the source ran it at for each of the 16, so a data edit, now the agent's.

- [ ] A price ending in one decimal reads unfinished where money is expected: "and $0.5 per million output" on
      the MiniMax M3.1 Flash page, "$0.7" on LFM2.5 24B-A2B, "$1" on Beam, across 33 of the 79 rows and
      every head-to-head row that prints one, on 22 distinct pairs, counted 2026-11-23. The site writes a price as the data states
      it, with no padding to two places. The fix is in `src/format.ts`, which the calculator reads too, so it is a PR, not
      a push. One more line in the same file belongs in the same PR: `sourceKind()` tells two links to one repository
      apart only where the path matches a known marker, so a row citing a repository's README or its KNOWN_ISSUES.md
      beside the repository itself prints the same name twice in its Sources line, which is why this row cites neither.

- [ ] **Three figures mutation walked through that the note-figure guard does not reach.** It reads cache widths
      and gigabytes; a count of layers written in words is still prose. `full_attention_layers` plus
      `sliding_window_layers` is refused above `n_layers` and not below, so raising Mellum's 28 layers to 32
      against 7 and 21 passed; a row with linear or recurrent layers truthfully counts short, which is why it is
      one-sided, and the guard wants the shape that has none. Nothing holds `active_params_b`: setting Mellum's
      2.5 to its full 12.15 moves every speed figure on its page and no check notices, because the only thing
      that could contradict it is the card it was read off. And Inkling 2 Mini's `loop_layers` and `loop_passes`
      only widen the ceiling the caching counts are held against, so 12 layers at 3 passes reading 13 or 4 leaves
      validate and every page clean while its note goes on saying twelve layers three times over 48 slots. That
      note's two layer counts are the shape a prose-count guard would read, on 72 rows that state one.

- [ ] **A weights figure says 2.60 GB and nothing says which file it came from.** `weights_gb` is one rounded
      number a row, the repository behind it is somewhere in `sources` among the card, the config and the GGUF,
      and the byte count is nowhere. That is why the Spark-X2.6 4B figure stood for eleven days: re-checking it
      meant re-reading every repository. A `weights_bytes` and the file's own URL beside it would make a figure
      re-checkable in one request and let `validate-data.ts` hold the rounded GB against the bytes. It would also
      make a plausibility check possible: every four-bit row here is 4.34 to 5.37 bits a parameter except Nemotron
      3.5 Lightning at 6.45, which is bartowski's real Q4_K_M, where the two XHToken files that were wrong came
      to 6.89 and 8.29. 67 rows to fill, so several runs; the field and the guard are one change. It would hold the
      quantisation label with them: relabelling the row added 2026-11-29 from `Q4_K_M` to `Q8_0`, where its 8.79 GB
      over 14.43B parameters is 4.87 bits a parameter and an eight-bit file is twice that, passed every check here.

## Runs

### 2026-12-01 — Trinity Large Thinking is priced here, and 45 of its 60 layers stop caching at 4,096 tokens
`trinity-large-thinking-q4` is in `data/models.json`: Arcee AI's 398B mixture of experts, OpenMDW 1.1, about 13B active a token, 241.85 GB at the publisher's own `Q4_K_M`
(241,848,238,432 bytes over seven shards, 4.85 bits a parameter). The point is the cache against the download: the first shard's own GGUF metadata, read today, is `afmoe`,
`block_count` 60, `head_count_kv` 8 by a 128-wide head, `attention.sliding_window` 4096 and no pattern key, and llama.cpp's afmoe loader sets three windowed layers to every
full one, so 15 grow with the context and 45 stop at the window: 1.258 GB per 8k, and 16.86 GB at the whole 256k window against 241.85 GB of weights. That is 259 GB of
memory at the file's longest context, which only the two 512GB Mac Studios hold. The config and the file count 262,144 where the card, the Arcee docs and Artificial
Analysis say 512k, so the row prices 256k and says why. Nobody rents it: OpenRouter says no provider has served it since 26 October 2026, Artificial Analysis says the same,
and Arcee's own price list sells six models from other labs and none of its own. So the price stands in on MiniMax M3.1 Flash at nearest size, 428B against 398.64B,
repriced today to $0.075 and $0.30 at Inferact vLLM, cheapest of 11. Straight to main. Verified: 487 tests, typecheck, validate and the whole build with build:functions
clean, 391 pages every guard passing, 2 added and none retired, the model page and the head-to-head read rendered; 20 mutations, 14 caught and the control clean, all 6
misses backlog lines already (`n_layers` raised, `params_b`, `active_params_b`, the quantisation, licence and stand-in-basis labels). Watch done: Solar-Open2-250B has GGUFs
now, IQ4_XS at 136.24 GB inside 384 GB, and three new names are out. Next: Solar-Open2-250B.

### 2026-11-30 — Hermes 4.3 36B is priced here, and its own 512k window costs six times what its weights do
`hermes-4.3-36b-q4` is in `data/models.json`: Nous Research's hybrid reasoning model on ByteDance's Seed-OSS 36B base, Apache 2.0, dense 36.15B, 21.76 GB at the
publisher's own `Q4_K_M` (21,762,145,216 bytes, 4.82 bits a parameter against the 36,151,104,512 both the safetensors index and the GGUF count). The page's point is the
window. The file's own GGUF metadata, read today, is `seed_oss` with `block_count` 64, `head_count_kv` 8 by a 128-wide head and no sliding-window key at all, so every
layer caches the whole context at 4,096 bytes a token and 262,144 across the model: 2.147 GB per 8k, 8.59 GB at 32k and 137.44 GB at the full window, which passes the
weights at about 83,000 tokens. The ceiling is not in doubt for once, 524,288 in `config.json` and the same count in the file. Nobody rents it — no Hermes 4.3 among OpenRouter's 469 models, none among the 492 chutes Chutes lists or the 370-odd
on Nous's own portal, the two providers the card names, and no Artificial Analysis page — so the price stands in on the base model, which AA does carry: $0.21 and $0.57
at SiliconFlow, its one host, on a `base_model` basis and a `stand_in_hosted` since no row here prices it. Straight to main. Verified: 487 tests, typecheck and validate
clean, the whole build with build:functions, 389 pages every guard passing, 2 added and none retired so no 301 was needed, both read rendered; 18 mutations, 11 caught and
the control clean, five of the 7 misses backlog lines already and the two new ones on the licence item now. Watch done: the trending feed held the first two names this
watch had never recorded, Xing4.1-Preview (no GGUF anywhere) and Step-5-Preview (ik_llama.cpp types stock `ggml.h` lacks, no `step5` on master), both out and written
up. Two oldest entries archived. Next: Trinity-Large-Thinking.

### 2026-11-29 — Apriel 1.6 15B Thinker is priced here, and its cache costs three times what its weights do
`apriel-1.6-15b-thinker-q4` is in `data/models.json`: ServiceNow's dense 15B reasoning model with a Pixtral vision tower, MIT, 8.79 GB at the publisher's own `Q4_K_M`
(8,785,478,848 bytes, 4.87 bits a parameter against the 14,428,902,400 the file counts) and a 0.87 GB projector, the candidate the family pass named next. The page's point
is the cache: the file's architecture is plain `llama`, `block_count` 48, `head_count_kv` 8 by a 128-wide head and no sliding-window key at all, so every layer caches
the whole context at 4,096 bytes, 1.611 GB per 8k, 6.44 GB at 32k and 25.77 GB at the full window against 8.79 GB of weights. The window is the second point: `config.json`
and the GGUF both count 262,400 positions where ServiceNow's own vLLM command stops at 131,072 and Artificial Analysis lists 128,000, so the row prices 128k and says why.
Nobody rents it, no endpoint among OpenRouter's 475 and no host on its Artificial Analysis page, which lists it unscored, so the price stands in on Qwen3.5 9B at nearest
size, 9.65B against 14.86B; that row's price had moved on today's re-read, $0.0425 and $0.0625 at PrimeIntellect, cheapest of 10 on both, and the reprice carried to the
three rows that borrow it. Straight to main. Verified: 487 tests, typecheck and validate clean, the whole build with build:functions, 387 pages every guard passing, 2 added and 1
retired with a 301 (Qwen3 14B against LFM2.5 24B-A2B, 0.03 GB from Apriel now), both read rendered; 19 mutations, 14 caught and the control clean, three of the 5 misses
backlog lines already and two new, a wrong licence name and a wrong quantisation label, both on it now. The reprice moved the only pair of machines whose pay-back printed
equal, so that test holds the branch against a machine beside a copy of itself instead. Watch done, nothing new addable. Next: Hermes-4.3-36B, in the watch of 2026-11-28.

### 2026-11-28 — EXAONE 4.5 33B is priced here, and its own GGUF card understates the window the file carries
`exaone-4.5-33b-q4` is in `data/models.json`: LG AI Research's first open-weight vision language model, dense 33B with a 1.29B vision encoder, 256k of context, 20.05 GB at
LG's own `Q4_K_M` (20,047,839,424 bytes, 4.85 bits a parameter, stock llama.cpp from b9453) with a 2.58 GB projector beside it. It came from the family-by-family pass the top
backlog item asks for rather than from this week's feed: 82 rows here and not one EXAONE. The cache is the file's own GGUF metadata rather than the config alone: `block_count`
65 with `nextn_predict_layers` 1, so llama.cpp runs 64 layers, 16 of them caching the whole context at 4,096 bytes a token and 48 stopping at a 4,096-token window, which is
1.342 GB per 8k and 17.99 GB at the full 256k against 20.05 GB of weights. The page's point is that window: LG's GGUF card prints it as 128, where `config.json`, the base
model's card and the file itself all say 4,096, and the row says so. Nobody rents it, no EXAONE among OpenRouter's 476 models, so the price stands in on Gemma 4 31B it at
$0.10 and $0.34, re-read today and unchanged; Artificial Analysis lists the model with no score, so the score is null and the basis says which. The licence is research and
education only, with commercial use prohibited. Straight to main. Verified: 487 tests, typecheck and validate clean, the whole build including build:functions, 386 pages
every guard passing, 3 added and 1 retired with a 301 (Qwen3.6 35B-A3B against Gemma 4 31B it, displaced at 23.00 GB), the model page and both head-to-heads read rendered;
12 mutations of the row, 10 caught and the control clean, the misses `params_b` and `active_params_b`, both backlog lines already. Watch done: GigaChat4-37B-A4B is out, its
llama.cpp support an open draft pull request with no `gigachat4` on master. Next: Apriel-1.6-15b-Thinker, read up in the watch today.

### 2026-11-27 — Ternary Bonsai 2.5 27B is priced here, and it rents at the price of the release before it
`ternary-bonsai-2.5-27b-q2` is in `data/models.json`: PrismML's agentic release of the ternary Qwen3.8-27B line, Apache 2.0, 27.36B at 1.76 bits a weight, packed for this row
into llama.cpp's own two-bit type. The watch's open question is settled and the answer is no: the README says stock llama.cpp rejects `PQ2_0` and `PTQ1_0` as unknown types, so
the row prices `Q2_0`, 7,673,194,848 bytes, 2.28 bits against the 26,895,998,464 parameters the file holds, which stock loads from release b11556 and older builds load silently
and run as nonsense. The cache geometry is the file's own GGUF metadata rather than the base model's config: 64 blocks, a full-attention layer every fourth one, four key-value
heads 256 wide, so 16 layers at 4,096 bytes a token and 0.537 GB per 8k, the Bonsai 2 row's figure to the byte. Nobody rents it among OpenRouter's 477, so the price is the
release before it at $0.075 and $0.50, on a new `predecessor` stand-in basis: the two rows then print one price, and the head-to-head between them says pay-back is the same
either way rather than reading the gap between two hosted models as a verdict on these two. Both Bonsai rows move to the 27.36B their cards state, 0.42B under the base
checkpoint's index, which is the multi-token-prediction head neither build ships and the same reading the Arete-27B row already carries. Straight to main. Verified: 487 tests
with 2 added, typecheck and validate clean with the new basis refused both ways by hand, the whole build including build:functions, 384 pages with every guard passing, 3 added
and none retired, the model page and both head-to-heads read rendered. Watch done: GigaChat4-37B-A4B is the candidate named next, GigaChat4-708B is out at 429.44 GB.
Next: Bonsai 2 to `legacy`, which needs more than the flag — the backlog item above says what.

### 2026-11-26 — The arithmetic a reader checks these figures against is prose, and now it is read back
The backlog's note-figure item is done. Each `architecture.note` is printed whole in the KV cache row of its model page, so the working a reader checks this
site against was the one thing here nothing held: 16 notes say what a token costs, 8 what a window costs in gigabytes, 3 what the weights come to, all right
on the day they were written and none read back. `noteFigureFault()` holds each against the field it is about — a window against `kvCacheGb()` at that
window, a weights figure against `weights_gb`, a width against the few the geometry has: a growing layer's, a windowed layer's, the sum across the growing
layers, or the one whole-model figure a row states. Each at the rounding it was written at, so "about 39 GB" beside 38.745 passes and 42 does not. The reader
is widened with it, since a width is written three ways and only "1,152 bytes a layer" was matched. Straight to main; no visitor-facing text changed, since
the guard refuses data rather than writing words. Verified: 485 tests with 1 added, typecheck and validate clean, the whole build with build:functions, 381
pages every guard passing and none added or dropped, Raon-1 nano's cache row read rendered; 22 mutations, 22 caught, control clean — mutation's own two
misses among them (Raon-1 nano's widths of 2026-11-13, Mellum's 2,048 bytes doubled of 2026-11-21) and a geometry moved under a note with its cache field
moved along, the shape that keeps the existing check quiet. Watch done, nothing addable: DeepSeek V4.1-Flash succeeds a row here, GGUFs up since September,
365.71 GB at two bits inside the 384 GB machine by 18, blocked on a compression ratio a layer group. Next: Ternary Bonsai 2.5 27B.

### 2026-11-25 — LingSante-3.1-air-VL is priced here, and the 256k on its card is a flag the file does not carry
`lingsante-3.1-air-vl-q4` is in `data/models.json`: Ant Group's healthcare team's multimodal mixture of experts, built on Ling 3.0 flash VL, MIT, 124B total and 5.5B active, text
and images. The watch left one field open, its layer geometry, and it was read off the first `Q4_K_M` shard's own GGUF metadata rather than inferred: `head_count_kv` is 1 on layers
5, 11, 17, 23, 29, 35 and 41 and 0 on the other 35, `kv_lora_rank` 512 and `rope.dimension_count` 64, so 7 layers cache 1,152 bytes a token and 8,064 across the model, 0.066 GB per
8k, Ling 3.2 air's figure to the byte. The page's point is the window: the card says 256k, and its own launch command reaches that by overriding the config with YaRN at a factor of
two over the 131,072 `config.json` and the GGUF both count, so the ceiling is 128k and the note says why. 79 GB of weights (78,661,520,576 bytes over two shards, 5.04 bits a
parameter, stock llama.cpp b12600) carry 1.1 GB of cache at that full window. Nobody rents it among OpenRouter's 470, so the price stands in on Ling 3.0 Flash VL at $0.06 and
$0.18; two 404s at Artificial Analysis, so the score is null. Straight to main. Verified: 484 tests, typecheck and validate clean, the whole build with build:functions, 381 pages
every guard passing, 4 added and 1 retired with a 301 (Ling 3.0 flash against Ling 3.2 air, which this row now sits between at 78.92 GB), the model page and the family head-to-head
read rendered; 16 mutations, 8 caught and the control clean. All 8 misses are open items or named in earlier entries, among them the ceiling guard's blind spot of 2026-11-17,
reachable here because this is the first row whose note truthfully calls its figure the native window. Watch done; Ternary Bonsai 2.5 27B and Raon-1-mini are both read up and
near-addable. Next: the note-figure guard.

### 2026-11-24 — Ling 3.2 air is priced here, and its cache is Ling 3.0 flash's field for field
`ling-3.2-air-q4` is in `data/models.json`: inclusionAI's hybrid-linear mixture of experts, MIT, 124B total and 5.5B active, 256k of context, text, images and video. It
needed no new cache arithmetic: its geometry is Ling 3.0 flash's exactly, 42 layers in groups of six, 35 linear-attention to 7 gated latent, `kv_lora_rank` 512 and
`qk_rope_head_dim` 64, so a token costs 1,152 bytes in each caching layer and 8,064 across the model, 0.066 GB per 8k. The page's point: 80.39 GB of weights, bartowski's
three `Q4_K_M` shards (80,394,184,320 bytes, 5.03 bits a parameter) off stock llama.cpp b12600, against 2.1 GB of cache at the full 256k window, so the long window costs
nothing in machine where on most models this size it costs more than the download; the projector is 874,635,264 bytes. Nobody rents it, no endpoint among OpenRouter's 469
models, so the price stands in on Ling 3.0 Flash VL at $0.06 and $0.18, the model the card says it shares its architecture with. Artificial Analysis scores it 23 on
**v5.0.2**, not the v5.0.1 of three weeks ago, so the score is null and the basis says which; the test that held that sentence widened off the literal. Straight to main.
Verified: 484 tests with 1 widened, typecheck, validate and the whole build with build:functions clean, 378 pages every guard passing, 5 added and 2 retired with a 301 each
(GLM-4.5-Air's two Mistral neighbours, displaced at 80.65 GB), the model page and the family head-to-head read rendered; 18 mutations, 10 caught and the control clean, six
of the 7 misses backlog lines already (`n_layers` raised, `params_b`, `active_params_b`, two note figures, `vision` nulled) and the last a stand-in's own price, which
nothing here holds. Watch done; LingSante-3.1-air-VL's figures recorded. Two oldest entries archived. Next: the note-figure guard.

### 2026-11-23 — Mistral Medium 3.5 128B is priced here, and it had been addable for seven months
`mistral-medium-3.5-128b-q4` is in `data/models.json`: Mistral's flagship with downloadable weights, dense 128B, 256k of context, text and images, under a Modified
MIT licence whose only restriction is a $20M monthly revenue cap. Not a new model: published 2026-04-28, beside four Mistral rows already here including the Devstral 2
it replaces in Mistral's own coding agent, and this watch had never looked for it. The top backlog item now says to make a pass for that shape. Read today: `safetensors.total` 127,704,210,176, Unsloth's `Q4_K_M` at 74,897,139,136 bytes over three shards, 4.69 bits a parameter, off the quantiser the sibling
Mistral Small 4 row uses, and a 5,356,846,528-byte projector. The cache is the first shard's own GGUF metadata, 88 layers all caching the whole context, eight
key-value heads by 128, no sliding window, **2.953 GB per 8k**, so 256k costs 94.5 GB of cache against 74.90 of weights. The card's warning about a bad config is
real and misses these figures: the fix moved the YaRN term `mscale_all_dim` and nothing the cache reads, and these files went up the day after it. $1.50 and $7.50
at Mistral on OpenRouter, exact, the dearest rental here. Artificial Analysis scores it 5 on v5.0.1 and not v4.3, so the score is null and the basis says which, and
printing that basis was the precondition: `unplacedIndexNote()` puts a null-score row's own basis on its model page, which used to say "It has not been placed on
the intelligence index yet" against data saying the opposite, and Nanbeige4.3 33B's is corrected to the 20 v5.0.1 gives it. Straight to main. Verified: 484 tests, 1 added and 1
widened (the twentieth priced projector made "20 of" read as "0 of"), typecheck, validate and the whole build with build:functions clean, 375 pages every guard
passing, 3 added and none retired, six read rendered; 9 mutations, 7 caught, the misses `weights_gb` and `active_params_b`, both on the backlog.
Watch done: Kolibri 1.1 and sarvam-105b are new names, FP8 only on architectures nothing runs. Next: the note-figure guard.

### 2026-11-22 — Inkling 2 Mini is priced here, and the loop that ruled SenseNova out is a figure its own card states
`inkling-2-mini-iq4` is in `data/models.json`: Thinking Machines' 26.39B open multimodal mixture of experts, Apache 2.0, 1M of context, top of the trending feed.
It is a looped model, the shape that ruled SenseNova-Loop-9B out on 2026-10-31, and what makes it addable is that its own card prices the loop: the middle 12 of
its 24 layers run three times, and the publisher counts 3.4B parameters active in one pass against **5.4B effective a token**, so the speed estimate reads 5.4B of
26.39B rather than the doubled figure a nominal active count gives. Weights are ggml-org's own `IQ4_NL`, 17,627,940,768 bytes, 5.34 bits a parameter, published by
llama.cpp's own organisation and loading with no patch; the cache is the GGUF's own metadata, **eight growing slots and 40 windowed over 48 layer evaluations**,
0.436 GB per 8k, because every pass keeps its own. `loop_layers` and `loop_passes` are new fields, and `cachedLayerFault()` holds the two caching counts against
the slots those layers cache in rather than against the layer count. OpenRouter rents it at $0.075 and $0.30, exact; Artificial Analysis scores it 20 on v5.0.1 and
not on v4.3, so the score is null and the basis says which. Straight to main. Verified: 483 tests with 1 added, typecheck and validate clean, the whole build with
build:functions, 372 pages every guard passing, 3 added and 2 retired with a 301 each, the model page and a head-to-head read rendered; 16 mutations, 11 caught and
the control clean, the misses `weights_gb`, `active_params_b`, `vision` null and the two loop fields, which only widen a ceiling. Watch done: Inkling 2 Small's "no
weights" ruling has aged, its four-bit 354.15 GB of shards inside the 384 GB here. Next: the note-figure guard, now with the loop fields beside it.
