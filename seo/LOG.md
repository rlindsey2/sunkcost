# SEO log

Read this file and seo/SEARCH-CONSOLE.md before doing anything. The log before today is in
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
- [ ] **A dense looped model cannot be priced here, and the fix is one line in `src/fit.ts`.** `bytesReadPerTokenGb()` is
      `weights_gb × (active_params_b / params_b)` and `validate-data.ts` refuses an active count above the total, so a model
      that reads its layers twice a token has no way to say so. Nanbeige4.3-3B, read in full on 2026-12-09 and otherwise the
      best-sourced candidate on the watch, reads 4.33 GB a token against the 2.79 GB the formula would use, which is 55% fast
      on its own page and on every machine page that holds it; SenseNova-Loop-9B is out for the same reason. Inkling 2 Mini
      got in only because a mixture of experts can fold the loop into an active fraction below its total. A
      `bytes_read_per_token_gb` the formula prefers where a row states it, or a loop term in it, adds both models. `fit.ts` is
      off limits to the agent, so this one is yours. **It is not only looped models and not only candidates.** DeepSeek
      V4.1-Flash-1214, read in full on 2026-12-16, reads 10.76 GB a token against the formula's 7.21, because its trunk is
      Q8_0 at 1.06 bytes a parameter where its experts are two- and three-bit at 0.28 and no one bits-a-parameter average
      stands for both. The V4-Flash row already on the site has the same shape: 10.81 GB against the 7.10 the formula gives
      it, which is the speed printed on its page and on the five machine pages that hold it. **On 2026-12-24 this line
      holds five models in four families**: Pack-of-Pups, the front of the candidate queue, reads 3.32 GB a token against
      1.20, and Dory2.0-4B loops 24 of its 52 layers twice a token and cannot say so at all. **On 2026-12-26 it holds
      seven, and the two it took that day are the week's two biggest names.** Tencent's Hy4.1-flash reads 10.31 GB a
      token against the 7.25 the formula gives it, because a 63.36B per-layer embedding table it barely touches is 29% of
      its parameters while the 7.00B trunk it reads whole is quantised at 8.75 bits; Ling 3.3 flash reads 23.11 GB
      against 14.91 for the same reason, a 16.41B trunk at 8.84 bits over experts at 4.66. Both are read off their own
      files in seo/MODEL-WATCH.md. What that pair settles is where the fault falls: it is the trunk's bits, not the
      experts'. Vultr's IQ3_M of Ling 3.2 flash put the trunk at 4.28 bits and the estimate landed within 3.9%, which is
      why that model is a row; every other build read since keeps the trunk at Q8_0, and none of them can be priced.
      **On 2026-12-27 it holds eight, and the eighth proves a loop term would not be enough.** GLM-5.4 reads 38.98 GB a
      token against the 24.29 the formula gives it, 38% short, and counting its loop out leaves 28.85 against 17.95, the
      same 38%: a second pass over 28 of 78 layers scales the bytes and the active count together, so the ratio never
      moves. The gap is a trunk at 8.50 bits against experts at 3.44, and the lightest rung of the same ladder widens it
      to 6.64 against 1.75. So of the two shapes this line was opened for, the bits are the one that matters; a loop
      alone is priceable, which Inkling 2 Mini already shows.

## Backlog (ordered by expected traffic impact)

- [ ] **Add the watch's waiting candidates as rows, best-sourced first.** One model per run, with its model
      page and sitemap entry; seo/MODEL-WATCH.md has the figures and the open field for each. **Read the older watch
      entries too.** Mellum2.1 Thinking sat there from 2026-10-13 as short of the fields its entry listed, and both
      were the stand-in price and the index score, which stopped being blockers on 2026-10-20; it went in on
      2026-11-21 with no new research. Apodex 1.1 mini was the same: it went in on 2026-12-13 on figures that had been
      readable since August. Kolibri 1, MiMo-V2.6-Flash and Index-Translate-35B-A3B are entries from those same weeks and
      want the same read, and **Reka Edge 2603 is not among them** — it has been out on licence since 2026-11-09 and the
      line here went on naming it for a month, so a name in this item is worth checking against its own watch entry first. **Of the recent queue, every candidate is blocked today.** **Maxwell-V1-Flash** and **Tencent Hy4-flash** both ship a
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
      on 2026-12-03, MiniCPM5-15B-A2.5B on 2026-12-04, Qwen4-35B-A3B on 2026-12-05, MedGemma 2 26B-A4B on 2026-12-06 and
      MedGemma 2 E4B on 2026-12-07 and Amazon Ergo on 2026-12-08.
      **A ranged read of a GGUF header is a tool this watch now has**: `curl -H "Range: bytes=0-40000000"` against the first
      shard of Ergo's 361 GB file gave the whole key-value block, so no candidate is blocked on a file too big to download
      again. Next is `LumineResearch/Lumine2` (2026-12-02,
      Apache 2.0) counts 9,653,104,368 parameters, which the 2026-12-11 read settles as Qwen/Qwen3.5-9B's whole checkpoint:
      8,953,803,264 in the trunk, 456,010,480 in the 333 vision tensors, 243,290,624 in the 15 `mtp.*` ones. So Lumine2 at that
      count holds the tower rather than adding one, and the read left is what the post-training changed; GGUFs third-party only. **Aleph-Alpha/Bienenelfe-1.1 is out**, on the ruling
      GigaChat4 and Solar-Open2 already hold, and its own GGUF card is the source: llama.cpp cannot load it until
      ggml-org/llama.cpp#32891 merges, which is open and not merged (read 2026-12-06). Master bears it out from the other side.
      The `Q4_K_M` file declares `kolibri1`, which master carries, but `attention.kv_source_map` sends six of its 50 layers to
      another layer's keys and values and those six ship no `attn_k` or `attn_v` at all, while `src/models/kolibri1.cpp` reads
      neither that key nor the `indexer.*` ones and creates K and V as required tensors for every layer, so a stock build stops
      at `missing tensor 'blk.9.attn_k.weight'`. Re-read it the week #32891 merges: the figures are all in hand. Then
      **Lucebox/LuceLoop-26B-Fast-GGUF** (2026-11-23, 33,965 downloads) is an `inkling2_loop` build of 26,070,385,152
      parameters in 15.03 GB of files, close to but not the same as the Inkling 2 Mini row's 26.39B at 17.63 GB, so a read of
      its card decides whether it is an alias of those weights or a row. **Xing4.1-Preview** is new to the
      watch on 2026-11-30 and wants re-reading the week a GGUF of it appears: 286.5B, which four-bit would fit here.
      **Ling 3.2 flash went in on 2026-12-25 and the ruling that held it out for 16 days was wrong**: this item said
      `bailing_moe_v3_vl` is not in master's table, which is true of the Transformers `model_type` and not of the GGUF, whose
      own `general.architecture` is `bailingmoe3` and is on master. A name parked on master's architecture table is parked on a
      reading of `config.json`, so re-read it against a ranged read of the header a quantiser actually wrote before leaving it
      there; `GigaChat4-37B-A4B` and `Solar-Open2-250B` above are the two to check first. The same run also settled that
      `jesdga/Mistral-5-Nano-Basalt` is a build of **Mistral 5 Nano**, which is NemoChonk Nano 95B-A7B under its product name
      and already out on `src/fit.ts`. **`inclusionAI/Ling-3.3-flash`** is new on 2026-12-24, MIT, 560B and 25B active like its
      predecessor, and is the next name here: three GGUF repositories of it exist and all three are at nought downloads, so it
      wants re-reading the week one of them has traction. **Nanbeige4.3-3B (2026-12-08) is out on a ruling none of these share**: every field is in hand, read
      off the files on 2026-12-09, and the blocker is that `src/fit.ts` cannot express a dense model that reads its layers twice
      a token, which is now a line on Ryan's side. Sage-Evolve-35B went in on 2026-12-10, Cadence 9B on 2026-12-11, Apodex
      1.1 mini on 2026-12-13 and ZAYA1.5-8B-Diffusion on 2026-12-15, and Haru-122B and theta-3B both went out on 2026-12-12.
      **`deepseek-ai/DeepSeek-V4.1-Flash-1214` is out, on `src/fit.ts` and on nothing else.** It was read in full on
      2026-12-16 and every field is in hand (seo/MODEL-WATCH.md): 748,494,643,824 parameters off the file's own 1,043 tensor
      records, 334.79 GB at UD-Q2_K_XL of which the 135.17 GB engram table is the `lazy_weights` shape llama.cpp reads from
      disk, 4,224 bytes of cache a token, and a `deepseek41` build every released llama.cpp opens. A token reads 10.76 GB of
      it where `weights_gb × active/params` gives 7.21, so it waits on Ryan's line beside Nanbeige4.3-3B. **Whittle-Next-27B-A3B went in on 2026-12-17**, at Q4_K_M rather than the
      NVFP4 the queue named, which is worth remembering: the file a candidate entry picks is not always the file to price.
      **NemoChonk Nano 95B-A7B is out on `src/fit.ts`, read in full on 2026-12-18** (seo/MODEL-WATCH.md): the GGUFs arrived, `nemochonk` is on master, every field is in hand off the MXFP4 file's 1,075 records, and a token reads 9.57 GB of it where the formula gives 3.70, because the routed experts are MXFP4 at 4.25 bits a parameter and the trunk around them is BF16 at 16.2. No published build escapes it: unsloth's UD-Q4_K_XL reads 66% fast and ggml-org's IQ2_M 131%. It joins Nanbeige4.3-3B and DeepSeek V4.1-Flash-1214 on Ryan's line. **Muse Glimmer 1.5 30B went in on 2026-12-19**, priced at Meta's own quantisation-aware INT4 rather than any quantiser's Q4_K_M, which is the 2026-12-17 lesson a second time: the file a candidate entry would pick is not always the file to price. SmolSwarm-9B went in on 2026-12-20. Relic-Y2K 20B went in on 2026-12-21, and what it found is worth carrying to the next read: a hidden size not divisible by 256 pushes a whole file off the K-quants, so a four-bit label on a model of an unusual width is a claim to check against the header rather than believe. **Matilda Quokka 1 went in on 2026-12-22**, as the `needs_patched_runtime` yes that entry set up, and it carries a
      lesson: the 24,333,398,592 bytes this item quoted for its `Q4_K_M` were right when they were read and wrong by the
      time it was priced, because the publisher added a prediction head to every text file on 2026-12-21 and left the model
      weights alone. A byte count in a candidate entry is a reading of a file on a day, not a property of the model.
      **`LoyalAI/Pack-of-Pups` is out on `src/fit.ts`, read in full on 2026-12-24** (seo/MODEL-WATCH.md): the third-party
      `PTQ1_S` build is 17,131,740,704 bytes over 882 records, every field is in hand, and a token reads 3.32 GB of it
      where the formula gives 1.20 to 1.63, because the ternary experts are 2.25 bits and the trunk around them Q8_0 at
      8.5. It is the fifth model on Ryan's line and the queue's front is gone with it. **Loyal 6GB went in on 2026-12-23 and it was not on this queue at all**: it came off Hugging Face's own
      likes-this-week list, beside Pack-of-Pups, at 873 likes and 386,094 downloads a week after release. The watch reads
      release write-ups and family names; the hub's own weekly list is a third place to look and it found a row here. Behind it, and **`nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B` is out, read 2026-12-24**: it loops 24 of its 52 layers one to four
      times a token, two by default, so it wants the same line Nanbeige4.3-3B does. **The runtime half of that ruling
      went on 2026-12-27**: NVIDIA publishes `Dory2.0-4B-GGUF` itself now, at 122,439 downloads, so only the loop holds it.
      **`allenai/Olmo-Research-Preview-72B-A4B-Base` is out**: gated for manual approval, base only, and `olmo3moe` is
      carried by a Transformers plugin of its own rather than by master. `mistralai/NemoChonk-Flash-422B-A24B-Preview` (2026-12-16) is the Nano's bigger sibling and waits behind the same `src/fit.ts` line. Then `perplexity-ai/hydra-1-flash` is `glm5-next` with 288 experts and a vision config, carried by master but quantised only by Xylolabs, and `nvidia/Nemotron-Labs-Cascade-3-30B-A3B` (2026-12-18) is `nemotron_h` with 128 experts, licence "other", and one 171-download third-party GGUF, so both wait on bartowski, unsloth or ggml-org. `PrimeIntellect/INTELLECT-4` (2026-12-18) is `deepseek_v4` with no GGUF at all. **Three names went out on 2026-12-26
      and one came in.** `tencent/Hy4.1-flash` and `inclusionAI/Ling-3.3-flash` are out on `src/fit.ts`, both read in
      full (seo/MODEL-WATCH.md), and the Hy4-flash line above is settled with them: `hy_v4_flash` is registered on
      master, so the unmerged patch that held it is gone and the indexer was never the question. `FermionResearch/Neutrino-2`
      (2026-12-23) publishes two `.weights` files in a format of its own and no safetensors, so there is nothing to read
      until a GGUF of it has traction. **`zai-org/GLM-5.4` is out, read in full on 2026-12-27**
      (seo/MODEL-WATCH.md): Xylolabs' `IQ3_S`, the largest of its five rungs that fits 384 GB, is 331,086,844,480 bytes
      over 1,501 records holding 743,377,032,194 parameters, every field is in hand, and a token reads 38.98 GB of it
      where the formula gives 24.29. It is the eighth model on Ryan's `src/fit.ts` line and the one that shows a loop
      term alone would not clear it. Xylolabs pins its own llama.cpp branch to build, so `needs_patched_runtime` wants
      reading against a release before any row of it, whatever master's table says. **And two rows wait on Ryan for a reason
      no other candidate has**: `LoyalAI/Loyal-Puli-1.5-30B` and `Loyal-Puli-30B` are ternary builds of two models
      already priced here, with the publisher's own GGUF ladder, under a licence whose section 11 bars Anthropic and
      restricts integration with Claude and Claude Code. Stating a published file size is not using the weights, but the
      agent writing the page is Claude Code, so the call is his. **MiniCPM-o 5.5 went in on 2026-12-30 and the queue has no front now.** The three
      names left on it are `vllm-sr/mobius-1-flash` (2026-12-28, a `qwen3_5` loop transformer that reads images,
      safetensors only), `inclusionAI/LLaDA3.0-Live` (2026-12-28, speech to speech, no GGUF), and the `GSQ-RCO`
      ladders `ISTA-DASLab` has begun publishing, which are a quantiser this watch has never read and cover two of
      the models on Ryan's `src/fit.ts` line, so the precision split in one of those files is worth reading before
      that line is quoted against NemoChonk Nano or DeepSeek V4.1-Flash again (seo/MODEL-WATCH.md, 2026-12-30).

- [ ] **`needs_patched_runtime` is held by its own shape and by nothing outside it.** The field went in 2026-12-09 on
      Raon-1 nano and holds five strings, a date and both links against the row's Sources, and the build check holds the page
      to printing them; what no check reaches is the two things that matter most. Deleting the whole entry passes validate,
      496 tests and the build, which is how the fault stood for 26 days, and it is the same assertion-by-absence on the other
      92 rows: each one says, by stating nothing, that a released llama.cpp opens its file, and not one of them has been
      read for it. And `architecture` can say any word — moving `raon1nano` to `raon1` passes everything — because the only
      thing that could contradict it is the GGUF's own header. A ranged read of a header gives both halves in one request
      (seo/MODEL-WATCH.md, 2026-12-08), so a pass over the 93 rows would fill the field and catch a wrong name at once; it is
      93 reads, so several runs, and the field and the guard are already in. **One half of this shrank on 2026-12-23**:
      the field said why by template, so all three rows claimed an unknown architecture, and Loyal 6GB's `qwen35` is on
      master while its sign mode is not. `refusal` and `refuses_at` are per-row now and the build check reads the row's
      own line, so a wrong reason is no longer free. The other holes in this item are untouched.

- [ ] **A licence's name is held by nothing, and three of the 25 rows that need one cite them.** Six rows that
      pointed at a repository were named on 2026-12-12 and `licenceDeferralFault()` now refuses a deferral, but changing
      a row's MIT to Apache 2.0 still passes everything, so the field is only as good as the read behind it. Of the 25
      rows whose licence is not a plain MIT or Apache 2.0, three link the terms themselves — the two MedGemma 2 rows and
      GLM-5.3-SLIM; the other 22 link the repository and leave the licence file a click away. Citing it wants the
      `sourceKind()` fix in the format.ts PR first, or the Sources line prints the publisher's name twice.
      **A stand-in's basis is the same shape, and the 2026-11-30 entry read it wrong**: `stand_in_basis` is printed on no page
      at all (grepped 2026-12-11: `src/types.ts` and the `predecessor` check in `validate-data.ts`, nowhere else), so swapping
      `base_model` for `nearest_size` moves nothing a reader sees, and the words about where a borrowed price came from are all
      in `cloud_equivalent.note`, which nothing reads back either. Either the field should be what the page prints or the note
      should be held against it. And on an unscored row `index_version` is read by nothing at all, so it can say any index.

- [ ] **Ling 3.2 flash and Ling 3.1 flash get no head-to-head, and the memory gap is why.** The
      quantisation-label condition that held three same-family pairs apart went on 2026-12-26 and this pair was not one
      of them: the two are 270.02 GB against 357.97, 33% apart in what they need at 32k, where `MODEL_MEMORY_GAP`
      allows a tenth. A successor at the same 560B and 25B active and the same 72-layer geometry is the comparison a
      reader comes for, and here the labels mark a real difference rather than hide one, so what would carry it is a
      rule that reaches a release and its successor by their names rather than by their footprints.
      `modelGenerationPairs()` does that already for a row the maker has retired, and neither of these is retired.

- [ ] **Bonsai 2 should be `legacy` and the flag alone will not do it.** **Muse Glimmer 30B wants the same thing from
      2026-12-19**: artificialanalysis.ai calls it deprecated in so many words and points a reader at Muse Glimmer 1.5,
      which is now a row here, and the 1.5 row the index has placed only on a later version is unscored, so
      `betterInLessMemory()` has the same nothing to write. Unlike Bonsai, the successor does ask less memory, 15.69 GB
      against 17.31.
 Ternary Bonsai 2.5 27B supersedes it, and
      setting `generation: legacy` fails the build: 56 machine pages name every superseded model they hold and send a
      reader to its "still worth running?" section, and `betterInLessMemory()` writes none on a row the index has not
      scored. The scored answer would not be true here either, since 2.5 asks 0.04 GB more at 32k rather than less, so
      that section wants a second form for a pair the index has placed neither side of. The stand-in moves with it:
      `calc.test.ts` refuses a price borrowed from a legacy row, so 2.5 would go back to the base model's and the
      head-to-head between the two would print two different API bills for one pair of near-identical builds again.

- [ ] **Three of the 44 models that read images still have no projector figure**, so their pages say a projector
      loads beside the weights without saying what it costs: Qwen3.5 122B-A10B, GLM-5.3-Flash and KAT-Coder V2.5.
      Five of the nine went in on 2026-12-29 and these did not, for the one reason the `weights_source` item below
      is about: **no file published today matches what the row says the weights are**. unsloth's ladders hold no
      UD-Q4_K_M of Qwen3.5 122B-A10B at 78.26 GB (UD-Q4_K_XL is 77.03, Q4_K_M 76.54) and no UD-Q4_K_M of
      GLM-5.3-Flash at 188.99 (UD-Q4_K_XL is 199.71, UD-IQ4_XS 156.82); `Kwaipilot/KAT-Coder-V2.5-Dev-GGUF`
      answers 401. Both unsloth repositories do publish an `mmproj-F16`, 0.91 and 1.13 GB, so the projector is one
      read away once the weights figure is pinned to a file that exists, which means re-reading the weights first.
      **Qwen3.8 Flash Next came off this list on 2026-12-31 and what it cost is the next thing to fix**: its file
      is four shards, `weights_source.file` is one name and `validate-data.ts` checks the row's GB against
      `weights_source.bytes`, so a shard set can only be pinned by naming one shard and giving the whole set's
      bytes, which is a sentence that would read wrong on the page. The row went in with `lazy_weights` holding
      both byte counts and no `weights_source` at all. Every large model here is sharded, so the field cannot
      pin any of them until it can name a set: a `shards` count beside the file, or the first shard's name with
      the set's own total, held by the same check. GLM-5.3-Flash is six shards and Qwen3.5 122B-A10B three.

- [ ] **A source link is held by its shape and never by whether it answers.** `checkSourceLinks()` reads the
      shape of a URL, so any of the 295 source links on this site can rot without a page saying so. The one this
      item was opened for is gone: `bartowski/google_gemma-4-12B-it-GGUF`, 401 to the API and to an anonymous
      fetch, left the Gemma 4 12B row on 2026-12-29 for the unsloth file whose bytes are that row's figure
      exactly. `Kwaipilot/KAT-Coder-V2.5-Dev-GGUF` answers 401 the same way and is cited by no row, which is how
      that row has no projector figure. A pass that resolves all 295 is a run of its own.

- [ ] **The version the index has moved to wants re-reading before anything else here.** It is **v5.1.1** as of
      2026-12-25, read off artificialanalysis.ai/models/ling-3-2-flash, which was **v5.1** on 2026-12-19 off
      artificialanalysis.ai/models/muse-glimmer-1-5 and the Muse Glimmer page beside it, the latter also rescoring Muse Glimmer
      30B at 6 against the 18 its row carries on v4.3. The version moved twice in six days, so read it again on the day of the
      switch rather than trusting a figure in this item. A model page read 2026-11-24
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
      Ling 3.2 air's, whose new family neighbour added one more. Recounted 2026-12-08 with Amazon Ergo in, which is scored
      38 on v5.0.2, counting a page as naming a row where it links that row's page: **seven rows are now placed on a later
      version, 39 pages print the lede and 11 of them name one of the seven**. Thirteen runs of new rows have grown the
      rows and nothing has shrunk them. Recounted 2026-12-10 with Sage-Evolve 35B in, which the index does not list at all:
      **40 pages print the lede and the same 11 name one of the seven**, so an unscored row added now widens the first count and
      not the second.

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
      it, with no padding to two places. **The same file rounds the same price two ways on one page**, counted 2026-12-10: the
      API-price line prints the figure the data holds and `fmtUsd` rounds it to cents in the per-million and per-month sums below
      it, so Amazon Ergo reads "$0.765" and then "$0.77", the row added 2026-12-10 reads "$0.065" and then "$0.07", and 35 of the
      94 rows carry a price that cents rounding moves. The fix is in `src/format.ts`, which the calculator reads too, so it is a PR, not
      a push. One more line in the same file belongs in the same PR: `sourceKind()` tells two links to one repository
      apart only where the path matches a known marker, so a row citing a repository's README or its KNOWN_ISSUES.md
      beside the repository itself prints the same name twice in its Sources line, which is why this row cites neither.
      The row added 2026-12-07 shows it outside Hugging Face: it cites Google's model card and Google's terms, two different
      pages, and its Sources line prints "developers.google.com" twice because no marker in `SOURCE_KINDS` matches either path.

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
      regexes already read, so the fix is to run the same figures over both fields. **A parameter count joined them on
      2026-12-11**: the row added that day opens on 8.95B parameters against the base model's 9.65B, which is `params_b`
      and the field the base row holds, and 7.95B passed everything. A count of tensors joined it on 2026-12-15: that row's
      note says the diffusion draft heads are in none of the file's 1,163 tensor records, and 1,063 passed everything, which is
      the same shape as the parameter count and has no field behind it either. **One figure outside either note goes with it**: `frontier_equivalent.basis` is printed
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
      data for the other, which is the same thing the Bonsai 2 item above needs from the other direction. **`lazy_weights.tensor` joined them on 2026-12-05**: it is
      the tensor a model page names as the part llama.cpp reads from disk, the page prints whatever the field says, and
      renaming it to `token_embd.weight` passed every check. The figures beside it are all held; the name is not. **`cloud_equivalent.is_exact_match` joined them on 2026-12-08**: it decides whether the page says you can rent this very model or only the nearest thing to it, and flipping the row added that day from true to false, with no stand-in fields beside it, passed validate, 492 tests and the build. **`vision` is unheld in the other direction too**, found 2026-12-10: nulling the whole entry on a row that does read images passed everything, and the page then says nothing about pictures for a model whose repository publishes 333 vision tensors and a projector, which is the same assertion-by-absence the 93 rows make about their runtime. **Two names the page prints go with the tensor name**: `vision.projector_file` is the GGUF a reader is told to download beside the weights, and renaming it to a file that does not exist passed; and the runtime flag in a `capability_note` is the same shape, since moving the new row's `--mtp` to `--nextn` left validate, 496 tests and the build clean while the page went on telling a reader which flag to start llama.cpp with. The price itself is the same shape and has no offline answer: moving $0.765 to $0.165 moves every sum on the site and only a refetch could contradict it, so what a `checked` date buys is the knowledge that somebody looked, not that the figure is still right.

- [ ] **Three figures mutation walked through that the note-figure guard does not reach.** It reads cache widths
      and gigabytes; a count of layers written in words is still prose. `full_attention_layers` plus
      `sliding_window_layers` is refused above `n_layers` and not below, so raising Mellum's 28 layers to 32
      against 7 and 21 passed; a row with linear or recurrent layers truthfully counts short, which is why it is
      one-sided, and the guard wants the shape that has none. Nothing holds `active_params_b`: setting Mellum's
      2.5 to its full 12.15 moves every speed figure on its page and no check notices, because the only thing
      that could contradict it is the card it was read off. And Inkling 2 Mini's `loop_layers` and `loop_passes`
      only widen the ceiling the caching counts are held against, so 12 layers at 3 passes reading 13 or 4 leaves
      validate and every page clean while its note goes on saying twelve layers three times over 48 slots. That
      note's two layer counts are the shape a prose-count guard would read, on 72 rows that state one. A fourth shape turned up on 2026-12-10: the row added
      that day states the fixed state its 30 linear-attention layers hold between them, 0.07 GB, which is neither a window nor a
      per-token width nor the weights, so `noteFigureFault()` does not read it and 0.77 GB passed. It is computed from the
      `ssm.*` keys in the GGUF header and the data carries none of them, so holding it means a field first. Mutation walked
      through two more of the same shape on the row added 2026-12-07: `params_b` moves nothing a check reads, the way
      `active_params_b` does not, and dropping two of its twenty windowed layers moved the derived cache by 1.3%, inside
      the 2% the `kv_cache_gb_per_8k` check allows, while its note went on saying twenty.

- [ ] **`weights_source` is in and 100 of the 106 rows still have none.** The field went in 2026-12-29 with its
      guard — the rounded GB against the byte count, the repository against the row's own Sources, the quantisation
      label against the bits a parameter — and five image-reading rows carry it. The other 100 say one rounded
      number and nothing about where it came from, which is why the Spark-X2.6 4B figure stood for eleven days and
      why four image-reading rows above cannot be given a projector. Fill it row by row, newest reads first, since
      a run that adds a model has the bytes in hand anyway. The bands it holds: every four-bit row here is 4.34 to
      5.47 bits a parameter except Nemotron 3.5 Lightning at 6.45, bartowski's real Q4_K_M, where the two XHToken
      files that were wrong came to 6.89 and 8.29. **Three prose figures still want a field of their own, and the
      bytes alone do not reach them**: the 622 GB MXFP4 sibling build the 2026-12-08 row names and does not price,
      which 422 GB passed; the 0.48 GB multi-token-prediction block in the 2026-12-10 row's file, known to the byte
      as 476,956,672 of 21,621,065,440, which 1.48 GB passed; and a row's own bits a parameter written out in its
      opening paragraph, which moved from 2.61 to 4.61 unnoticed. **One hole the field has now closed**: deleting the
      2026-12-05 row's whole `lazy_weights` entry passed everything and left 21.37 GB reading as the download of a
      32.90 GB file, and a `weights_source` on that row would make the bytes and the memory figure disagree.

## Runs

### 2026-12-31 — Qwen3.8 Flash Next is priced off a file that exists, and its n-gram table off disk
The row's 119.6 GB at "Q4_K_M" matched no published file. It is unsloth's UD-Q4_K_XL now, four shards of
111,334,654,778 bytes, of which the 28.80 GB `per_layer_token_embd.weight` shard is read from disk by
`--lazy-mode auto`, on above 4 GiB by default (llama.cpp's own help, read today), so a machine holds 82.53 GB and
the $3,449 Framework Desktop, 128GB runs it at 32k and at 256k where 119.6 wanted 192 GB. Two figures moved with
it: `params_b` is the 125.74B the shards count outside that table, the card's own 125B and not 180B, and the
indexer cache is 512 bytes a token on twelve layers off llama.cpp's `indexer_kpool_row`, not 12% on top. The
projector prices at 0.90 GB, three head-to-heads retired with 301s and four opened, and /how-much-memory/ reads
the whole list for the cheapest machine above its plateau rather than the dearer rung that first changes the
answer. Commit "Pin Qwen3.8 Flash Next to a published file". Verified: validate on 106 models, 502 tests, the
build clean at 431 pages and 250 comparisons, the page read rendered. Watch done: Agnes 3.1 Flash is out today and
its GGUF declares `qwen4exp`, so a released llama.cpp opens it.
Next: a `weights_source` that can name a shard set, which the other three unpinned rows wait on; and a token reads
6.33 GB of this file against the formula's 3.94, so its speeds read 60% fast, on the `src/fit.ts` line.

### 2026-12-30 — MiniCPM-o 5.5 is a row, and the file that feeds it pictures needs a fork
openbmb's omni model goes in at its own `Q4_K_M`, 21,166,323,776 bytes: 34.66B of parameters, 3B active off the
card, 0.168 GB of cache per 8k from ten of forty layers, 256k native, Apache 2.0, priced as Qwen3.5-35B-A3B at
Darkbloom because nobody rents it. Its GGUF repository is at 112 likes and 32,101 downloads, against 47 and nought
when it was read. **The useful half of the read is a runtime split.** The weights declare `qwen35moe` and master
carries it, so the words load in a released llama.cpp; the vision file declares `minicpmo5`, master's own table
names that projector `minicpmo5_5` and compares whole strings, so a stock build throws on the published file and
pictures want openbmb's llama.cpp-omni, as do the three `LCO-` files added today, which pack each layer's 256
experts into one tensor. `/compare/qwen3-coder-30b-a3b-q4-vs-laguna-xs-2-1-q4/` retired with a 301: the new row
needs 21.84 GB at 32k, between that pair's 21.78 and 21.86. Verified: validate on 106 models, 502 tests, the build
clean at 430 pages and 249 comparisons, the model page read rendered. Watch done (seo/MODEL-WATCH.md).
Next: the four image-reading rows with no projector figure, which want their weights re-pinned first.
