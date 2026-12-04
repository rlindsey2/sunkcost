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
      looked like the blocker never came up. **The family pass has run out of names**: Apriel-1.6-15b-Thinker went in on
      2026-11-29, Hermes-4.3-36B on 2026-11-30, Trinity-Large-Thinking on 2026-12-01, and **Solar-Open2-250B is out** on
      2026-12-02, the one ruling GigaChat4 already holds: the community GGUFs declare `solar-open2`, master's table has no
      solar architecture of any version, and the quantiser ships a 951-line patch to build by hand, as does the MLX build.
      Re-read it the week the architecture lands on master, because the weights fit and the cache is cheap. Raon-1-mini went in
      on 2026-12-03 and MiniCPM5-15B-A2.5B on 2026-12-04, and **Qwen/Qwen4-35B-A3B is the one to read next**: out 2026-12-03 with
      3,981 likes in a day, Apache 2.0, 56,823,261,843 parameters against a name that says 35B, ggml-org's `Q4_K_M` at
      32,897,838,496 bytes, and `qwen4exp` already on llama.cpp master. Its two hard parts are in the watch entry: an indexer at
      `top_k` 2048 on the 10 full-attention layers of 40, so the cache is two kinds at once, and a vision tower with an `mmproj`
      of its own, so the row wants the `vision` field and a projector figure. Behind it
      **Aleph-Alpha/Bienenelfe-1.1** (2026-11-20, 75,112,665,344 parameters, its own GGUFs at 45.51 GB for `Q4_K_M`) is the
      `kolibri1_1` architecture the Kolibri 1 entries have been waiting on since 2026-10-12, and **master carries `kolibri1` now**
      (read 2026-12-04), which is the first half of that wait; its cache is still the hard kind:
      four `indexed_attention` layers over a 16,384-slot pool at `index_topk` 2048, and a `kv_source_layers` list of layers
      reading other layers' keys and values, so the count of distinct caches is not the count of layers. A run of its own. Then
      **Lucebox/LuceLoop-26B-Fast-GGUF** (2026-11-23, 33,965 downloads) is an `inkling2_loop` build of 26,070,385,152
      parameters in 15.03 GB of files, close to but not the same as the Inkling 2 Mini row's 26.39B at 17.63 GB, so a read of
      its card decides whether it is an alias of those weights or a row. **Xing4.1-Preview** is new to the
      watch on 2026-11-30 and wants re-reading the week a GGUF of it appears: 286.5B, which four-bit would fit here.

- [ ] **The Raon-1 nano row prices a file a stock llama.cpp cannot load, and nothing on its page says so.** That file's
      header declares `raon1nano`, master's architecture table has no such name (read 2026-12-03), and KRAFTON's own nano GGUF
      card says the files were converted with the company's `raon-1-nano` branch. The same fact is the whole reason
      GigaChat4-37B-A4B and Solar-Open2-250B are out of the data, so one row is being held to a weaker standard than the
      candidates this site rejects, and a reader who downloads the 2.08 GB priced here and runs a current build gets
      `unknown model architecture`. Raon-1 mini, added the same day, is the other way round: master carries `raon1`. Either the
      nano row's note says what it needs, or the row comes out with a 301. Nothing in the data holds a runtime claim either way,
      which is the same unheld-field shape as the licence item below.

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

- [ ] **Two Flint rows sit 6.8% apart in memory and no page puts them side by side.** `familyMemoryPairs()` cuts the
      pair on the one condition that does not fit it: both sides have to carry the same quantisation label, and Flint is
      unsloth's `UD-Q4_K_XL` where Flint 1.1 is ggml-org's `Q4_K_M`. The condition's own reason is the same model at two
      precisions, which these are not — they are two post-trainings of one base, each priced off the quantiser that
      published it, and "Flint or Flint 1.1" is the question a reader with 32 GB types. The rule is in `src/versus-card.ts`,
      so a push, and it wants reading against every other same-family pair before it moves.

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
      Ling 3.2 air's, whose new family neighbour added one more. Recounted 2026-12-04 with MiniCPM5 15B-A2.5B in, which is
      scored 11 on v5.0.2: **39 pages print that lede and 12 of them name one of the five rows the index has placed on a later
      version**, so eleven runs of new rows have grown both halves and nothing has shrunk them.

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

- [ ] **A note may restate the cache at 8k and at 32k and nothing reads either figure.** `noteFigureFault()` holds a
      window figure only in the form "the full 256k window costs about 7.6 GB"; the same number written "0.27 GB per 8k"
      or "0.98 GB at 32k" is prose. Mutation walked through both on the row added 2026-12-02, which is the shape most
      notes here use, and the per-8k one is a straight restatement of `kv_cache_gb_per_8k`. Both are one more regex
      beside the window one, against `kvCacheGb()` at the length the words name.

- [ ] **`noteFigureFault()` reads `architecture.note` and nothing else, and the longer note beside it is the page's
      first paragraph.** `capability_note` opens every model page, and on the row added 2026-12-04 it states the cache
      at 32k, the token at which the cache passes the weights, the cost of the full window and the footprint at it;
      mutation moved two of those — 318,000 tokens to 118,000, and 0.94 GB of cache to 1.94 — and validate, 487 tests
      and the whole build stayed clean, because the guard was pointed at the shorter note. 30 of the 89 rows state a
      figure in gigabytes or bytes in `capability_note`. The crossover is the one new shape in it, the weights divided
      by what a token costs across the model; the rest are the window and footprint forms the architecture-note
      regexes already read, so the fix is to run the same figures over both fields. **One figure outside either note goes with it**: `frontier_equivalent.basis` is printed
      under the score on every scored row's page and in full on an unscored one, and on a row the index has placed on a
      later version it is the only place the score appears. Raising this row's "scores it 11" to 31 passed everything,
      so the number a reader sees for a model's intelligence is held by nothing where `score` is null.

- [ ] **Two fields decide what a model page claims about a model and neither is held.** `vision` says whether the
      row reads images: setting the text-only row added 2026-12-04 to `reads_images: true` with a `projector_TODO`
      passed validate, 487 tests and the build, and the page then says it reads images and that a projector loads on
      top of every figure, for a model Artificial Analysis and the card both list as text only. `generation` says
      whether a model is superseded: setting the same row to `legacy` passed too, so a current row can print as last
      generation wherever the pages read that flag. Neither has a source to check it against the way a byte count
      does, so what holds them is a cross-read — the card's own modality line for one, a named superseding row in the
      data for the other, which is the same thing the Bonsai 2 item above needs from the other direction.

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
      make a plausibility check possible: every four-bit row here is 4.34 to 5.47 bits a parameter except Nemotron
      3.5 Lightning at 6.45, which is bartowski's real Q4_K_M, where the two XHToken files that were wrong came
      to 6.89 and 8.29. 67 rows to fill, so several runs; the field and the guard are one change. It would hold the
      quantisation label with them: relabelling the row added 2026-11-29 from `Q4_K_M` to `Q8_0`, where its 8.79 GB
      over 14.43B parameters is 4.87 bits a parameter and an eight-bit file is twice that, passed every check here.

## Runs

### 2026-12-04 — MiniCPM5 15B-A2.5B is priced here, and its own 512k window costs more than its weights
`minicpm5-15b-a2.5b-q4` is in `data/models.json`: openbmb's on-device mixture of experts, Apache 2.0, 15.00B parameters with 2.5B active a token from 16 of 160 routed experts plus one
shared, 9.12 GB at the publisher's own `Q4_K_M` (9,115,883,936 bytes, 4.86 bits a parameter against the 15,002,556,640 the safetensors index counts). All three fields the 2026-12-03 watch
left open closed today: 2.5B active off the card's own Model Information table, where Artificial Analysis says 2.8B and the row says so; the window, which the GGUF counts at 524,288 like
the config and openbmb's own vLLM and SGLang commands, so 512k with nothing to qualify; and no price, since nothing on OpenRouter's 474 models, DeepInfra's 415 or Vercel's 530 serves it
and the one provider Artificial Analysis records is openbmb's own platform at nothing per million. So the row stands in on Qwen3.5 9B at nearest size, re-read today and unmoved at $0.0425
and $0.0625. The page's point is the window against the download: the file's own GGUF header, read today, is `minicpm5_moe`, `block_count` 28, `head_count_kv` 2 by a 128-wide head and no
sliding-window key at all, so every layer grows at 1,024 bytes a token, 28,672 across the model, 0.235 GB per 8k. That is 0.94 GB at 32k, which a 12 GB card holds beside the weights, and
15.03 GB at the full 512k window, which the weights are passed at about 318,000 tokens. Straight to main. Verified: 487 tests, typecheck, validate and the whole build with build:functions
clean, 396 pages every guard passing, 3 added and 1 retired with a 301 (Granite 4.2 8B against Qwen3 8B, which this row now sits between at 10.06 GB at 32k), the model page and a
head-to-head read rendered; of 24 mutations 15 caught and the control clean, 5 of the 9 misses backlog lines already and 4 new on two new lines. Watch done: Qwen4-35B-A3B came out
yesterday with 3,981 likes, `qwen4exp` already on master, and it is the next run. Next: Qwen4-35B-A3B.

### 2026-12-03 — Raon-1 mini is priced here, and 18 of its 25 layers never cache a token
`raon-1-mini-q4` is in `data/models.json`: KRAFTON's 30B-A4B mixture of experts, Apache 2.0, 28.78B parameters with 4.3B active a token, 19.69 GB at the publisher's own `Q4_K_M`
(19,686,485,760 bytes, 5.47 bits a parameter). The 2026-11-25 watch left three fields open and all three closed today: 4.3B active off the card's own specification table; Apache 2.0 over the
weights and the configuration with KRAFTON's training data, undistributed software and its own playground and hosted API carved out; and no price anywhere, since nothing on OpenRouter's 468
models, DeepInfra's 413 or Vercel's 529 serves it, so the row stands in on GLM-4.7-Flash at nearest size, re-read today and unmoved at $0.0605 and $0.40. The page's point is the cache against
the download: the `Q4_K_M` file's own GGUF header, read today, is `raon1`, `block_count` 25, `head_count_kv` 1 on seven layers and 0 on the other 18, `kv_lora_rank` 512 and
`rope.dimension_count` 64, so seven latent-attention layers cache 1,152 bytes a token and 18 Raon Delta Attention layers hold a fixed state: 8,064 bytes a token, 0.066 GB per 8k, and the whole
256k window costs 2.11 GB, the 2.0 GiB KRAFTON's own memory table states. 21.8 GB in all, so a 24 GB card holds it at its longest context. Straight to main. Verified: 487 tests, typecheck,
validate and the whole build with build:functions clean, 394 pages every guard passing, 2 added and 1 retired with a 301 (GLM-4.7-Flash against Devstral Small 2 24B, which this row now sits
between at 19.95 GB at 32k), both read rendered; of 16 mutations 12 applied, 5 caught and the control clean, all 7 misses backlog lines already. Watch done: master carries `raon1` where
KRAFTON's own card still says to build its fork, and master has no `raon1nano`, which the nano row prices, a new backlog line. Two oldest entries archived. Next: MiniCPM5-15B-A2.5B.

### 2026-12-02 — Flint 1.1 is priced here the day it shipped, and its whole 256k window costs a third of its weights
`flint-v1.1-40b-a2.5b-q4` is in `data/models.json`: Recursive's second Flint release, Apache 2.0, 39.79B parameters with about 2.5B active a token, 23.39 GB at
ggml-org's own `Q4_K_M` (23,387,911,136 bytes, 4.70 bits a parameter against the 39,785,287,456 the file counts). ggml-org published the GGUFs the same day the
weights went up, which answers the runtime question before it is asked: `flint` is on llama.cpp master. The cache is the file's own GGUF metadata, read today:
`block_count` 49, `head_count_kv` 4 by a 128-wide head, `attention.sliding_window` 513 and a pattern of 35 windowed layers to 14 full, which `layer_types` lists
the same way. So 14 layers grow at 2,048 bytes a token each, 28,672 across them, 0.27 GB per 8k, and the whole 256k window costs about 7.6 GB against 23.39 GB of
weights: the download decides the machine and the context is nearly free. Nobody sells it — OpenRouter's one Flint endpoint is version 1.0 at zero, Vercel's
gateway the same, Recursive publishes no price list, and Artificial Analysis has no page for either Flint — so the price stands in on Qwen3.6 35B-A3B at nearest
size, re-read today and unmoved at $0.05 and $0.70, Darkbloom, cheapest of 12. Both Flint rows stay `current`. Straight to main. Verified: 487 tests, typecheck,
validate and the whole build with build:functions clean, 393 pages every guard passing, 2 added and none retired, both read rendered; 20 mutations, 11 caught and
the control clean, 6 of the 8 misses backlog lines already, the two new ones a note's per-8k and at-32k cache figures, now a backlog line. Watch done:
Solar-Open2-250B is out, its GGUF and its MLX build both wanting a hand-built patch. Two oldest archived. Next: Raon-1-mini, or the Flint pair below.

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
