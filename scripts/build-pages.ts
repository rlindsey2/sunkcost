/**
 * Generates the static pages: the leaderboard, one page per model, one per
 * machine, and head-to-head comparisons — plus sitemap.xml and robots.txt.
 *
 * These are the pages someone lands on from a search. Everything they need is
 * in the HTML; the calculator is a link away with the configuration pre-filled.
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync, readFileSync } from 'node:fs';
import {
  addJumpLine, anchoredHeading, anchorHeadings, andList, appleChip, bandFit, bestLeftOut, brandOf, calcLink, CAP_SHORT, cheapestPerFamily, cheapestRunsBoth, cheapestThatHolds,
  computeView, contextCappedBy, contextHeadroom, countOfSet, ctxLabel, DESC_MAX, descOf, discontinuedOn, endStop, esc,
  chipStepNames, familyGroup, familyHeading, familyRange, generationNames,
  DAYS_PER_MONTH, familyNoun, familyReach, familyReachNote, fitsOf, fitsShorter, fmtDuration, fmtGb, fmtGb1, fmtHours, fmtNum, fmtTokens, fmtUsd, FONT_PRELOAD, FOOTER_LINKS,
  footerHtml, gbRange,
  cardRankingLine, cardScopeNote, costMachine, fmtPerMtok, gpuCores, gpuPart, graphicsCards, hardwareLabel, hardwareProduct,
  ceilingNoteFault, headingSlug, holdHyphens, hostedSpeedLine, indefiniteArticle, indexBasisNote, JUMP_MIN_SECTIONS, kvWorking, leaderboardBuildsLine, leaderboardRows, longestContext, lowerFirst, machinesConsidered, machinesShorter,
  machineIndexLine, machineMatchUpsLine, machinesAtSize, machinesThatHold, machineVerdict, maxContextNote, median, memoryLevels, memorySizePath, missedMachines, meetAtShorterContext, modelFamilySection, modelGenerationSection, modelLabel, modelMatchUpsLine, modelSoftware, modelVerdict,
  monthlyCost, monthlyCrossing, monthlyOwned, MTOK, SPREAD_MONTHS, type MonthlyCost, paybackSentence,
  nearestCompleteComputer, NUMBER_WORDS, numberWord, otherQuantisations, pageShell, powerSourceLabel, powerWithSource, priceRivals,
  pricePerUsableGb, priceWithScope, priceWithScopeText, publishedPriceLine, rowFor, tokenCost, tokenCosts, type ModelCost, type TokenCost,
  runnersFor, runsOnNote, runsOnlyOn, runsOnlyThere, sameSilicon, sharedHeadroom, shortHardwareLabel, shownTps, SIZE_BANDS, slug,
  SECTIONS, sourceLinks, sourceName, speedFrom, speedWithBasis, splitCapabilityNote, splitHardwareNote, noteSentences, stack,
  lazyWeightsFleetLine, lazyWeightsSpec, patchedRuntimeFleetLine, patchedRuntimeLede, patchedRuntimeSpec, scoredModels, scoresReadLine, strongestShared, supersededIndexLine, swapSentence, tierLabel, tierName, tierScale, titleHardwareLabel, TITLE_MAX, titleOf, unplacedIndexNote, verdictLine, visionFleetLine, visionSpec, weightsFileSpec, weightsOnDisk, widestHeadroom, withModified, type Runner,
  type MissedMachine, type SharedMachine, type ShorterFit, type ShorterMachine,
} from '../src/pagekit';
import {
  chipStepPairs, flagshipMachines, generationPairs, hardwareComparePath, hardwarePairs, headToHeadGroups, memoryTierNames,
  familyMemoryPairs,
  MODEL_GENERATION_SIZE_RATIO, MODEL_MEMORY_GAP, memoryNeighbourPairs, memoryTierPairs, modelComparePath, modelGenerationPairs, modelPairs, pairableModels, rankedModels, sameSiliconPairs,
  versusCardPath,
  PRICE_NEIGHBOUR_GAP, priceNeighbourPairs, priceNeighbours,
} from '../src/versus-card';
import { BEST_CARD, COMPARE_CARD, GPU_CARD, HARDWARE_CARD, LEADERBOARD_CARD, MEMORY_CARD, MONTHLY_CARD, TOKEN_COST_CARD } from '../src/list-card';
import { cumulativeSaving, DAYS_PER_YEAR } from '../src/calc';
import { defaultState } from '../src/state';
import { hasShareCard } from '../src/share';
import { bestByTier, bestUsageLevels } from '../src/best';
import { contextSpeedFactor, fit, footprintGb, kvCacheGb, kvScaleFor, resolveThroughput } from '../src/fit';
import { fingerprint, mainOf, nextDates, publishedDate, type PageDates } from '../src/page-dates';
import { CAPABILITY_KEYS, type Dataset, type Hardware, type Model } from '../src/types';
import type { ModelRow, View } from '../src/compute';

const read = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const data: Dataset = {
  hardware: read('hardware.json'), models: read('models.json'), throughput: read('throughput.json'), defaults: read('defaults.json'),
};
const outRoot = new URL('../public/', import.meta.url);
const site = data.defaults.site_url.replace(/\/$/, '');
const paths: string[] = [];

/**
 * The card for a machine and a model, where there is one. `build:og` draws a card
 * only where the arithmetic behind it exists — a machine with no price, or a model
 * too big for it, has nothing honest to put on a card — so a page for one of those
 * falls back to the site's own card rather than naming an image nobody drew.
 */
const cardFor = (hwId: string | undefined, modelId: string | null | undefined) =>
  hwId && modelId && hasShareCard(hwId, modelId, data) ? `/og/${hwId}--${modelId}.png` : '/og/default.png';

const meta: { path: string; title: string; description: string; canonical: string; ogUrl: string; ogImage: string; links: string[]; html: string; hash: string }[] = [];

// A page's lastmod is the day its own words last changed, read out of
// seo/page-dates.json — see src/page-dates.ts for why it is not the day the
// prices were checked, and why a page whose fingerprint has moved goes into the
// sitemap without a date rather than with a guess at one. It is read here, before
// the first page is built, because each page now carries that day itself.
const datesFile = new URL('../seo/page-dates.json', import.meta.url);
const recordedDates: PageDates | null = existsSync(datesFile)
  ? (JSON.parse(readFileSync(datesFile, 'utf8')) as PageDates)
  : null;
const today = new Date().toISOString().slice(0, 10);
/** which pages link to each page, so the build can refuse to ship one nothing links to */
const inbound = new Map<string, Set<string>>();
const unesc = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/**
 * A section heading whose text begins this way, whatever id it was given. The
 * guards that know a heading whole ask for it through `anchoredHeading`; these
 * are the ones that know only its opening words, because the rest is a machine
 * name or a number the guard is about to read out of the match.
 */
const headingLike = (start: string) => new RegExp(`<h2\\b[^>]*>${start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

/**
 * The names this site's own data holds, as a page prints them. A heading
 * repeating one of these where the page's h1 already carries it is the page
 * saying its subject twice, which is what decides whether a jump line reads as a
 * contents page or as keyword stuffing. See addJumpLine in src/pagekit.ts.
 */
const subjectNames = [
  ...data.hardware.map((hw) => esc(shortHardwareLabel(hw))),
  ...data.models.map((m) => esc(m.display_name)),
];

/**
 * The page with its body's headings anchored and its line of jumps into them
 * written, and its header and footer untouched. The jumps go in after the
 * anchors because each one lands on an id the anchoring has just made.
 */
function anchorBody(html: string): string {
  const body = mainOf(html);
  return body === html ? html : html.replace(body, () => addJumpLine(anchorHeadings(body), subjectNames));
}

function write(path: string, html: string) {
  // Every section heading leaves here with the id a link can land on, so the file
  // on disk, the fingerprint the sitemap dates and the markup every guard below
  // reads are one and the same page. See anchorHeadings in src/pagekit.ts.
  html = anchorBody(html);
  const title = unesc(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  const description = unesc(html.match(/<meta name="description" content="([\s\S]*?)" \/>/)?.[1] ?? '');
  // The page's own words, fingerprinted the moment they are final. Where the ledger
  // still recognises them it can say which day they last moved, and the page says so
  // itself rather than leaving the sitemap to claim it alone. Nothing withModified
  // touches is inside the fingerprint, so the stamp cannot move the date it stamps.
  const hash = fingerprint({ title, description, body: mainOf(html) });
  const changed = publishedDate(recordedDates, path, hash);
  if (changed) html = withModified(html, changed);
  const dir = new URL(`.${path}`, outRoot);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL('index.html', dir), html);
  paths.push(path);
  // Nothing in the head may make the browser wait on another origin before it
  // can paint. The fonts are served from here; a stylesheet somewhere else puts
  // a DNS lookup, a handshake and a round trip in front of the first word.
  const offsite = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(https?:[^"]+)"/g)].map((m) => m[1]);
  if (offsite.length) throw new Error(`${path} loads a stylesheet from another origin: ${offsite[0]}`);
  // Structured data a search engine cannot parse is worse than none, and a
  // stray character in a machine name is all it takes.
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!ld) throw new Error(`${path} has no JSON-LD`);
  try {
    JSON.parse(ld);
  } catch (e) {
    throw new Error(`${path} has JSON-LD that does not parse: ${(e as Error).message}`);
  }
  // A link that lands on a section is still a link to the page the section is
  // on, so the fragment comes off before the page is counted as reached.
  for (const m of (html.split('<body')[1] ?? '').matchAll(/href="(\/[^"#?]*\/)(?:#[^"]*)?"/g))
    if (m[1] !== path) inbound.set(m[1], (inbound.get(m[1]) ?? new Set()).add(path));
  meta.push({
    path,
    title,
    description,
    hash,
    canonical: unesc(html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? ''),
    ogUrl: unesc(html.match(/<meta property="og:url" content="([^"]*)"/)?.[1] ?? ''),
    ogImage: unesc(html.match(/<meta property="og:image" content="([^"]*)"/)?.[1] ?? '').replace(site, ''),
    links: [...(html.split('<body')[1] ?? '').matchAll(/href="([^"]+)"/g)].map((m) => unesc(m[1])),
    html,
  });
}

/**
 * Two pages sharing a title or a description is a real fault: it tells a search
 * engine they are the same page. Over-length is a softer one, so it is reported
 * rather than fatal, since a longer machine or model name can cause it.
 */
function checkMeta() {
  const dupes = (key: 'title' | 'description') =>
    [...meta.reduce((m, p) => m.set(p[key], [...(m.get(p[key]) ?? []), p.path]), new Map<string, string[]>())]
      .filter(([, ps]) => ps.length > 1);
  const problems: string[] = [];
  for (const key of ['title', 'description'] as const) {
    for (const [text, ps] of dupes(key))
      problems.push(`${ps.length} pages share a ${key}: "${text.slice(0, 60)}" (${ps.slice(0, 3).join(', ')}…)`);
    for (const p of meta.filter((p) => !p[key].trim())) problems.push(`${p.path} has no ${key}`);
  }
  if (problems.length) {
    console.error(problems.map((p) => `  ${p}`).join('\n'));
    throw new Error(`${problems.length} duplicate or missing page titles/descriptions`);
  }
  const longT = meta.filter((p) => p.title.length > TITLE_MAX);
  const longD = meta.filter((p) => p.description.length > DESC_MAX);
  for (const [what, list, max] of [['titles', longT, TITLE_MAX], ['descriptions', longD, DESC_MAX]] as const)
    if (list.length)
      console.warn(
        `  note: ${list.length} ${what} over ${max} characters and will be cut in search results, longest ${Math.max(...list.map((p) => p[what === 'titles' ? 'title' : 'description'].length))} (${list[0].path})`,
      );
}

/**
 * A value that was null where a figure was expected, printed. Nothing on this site is
 * allowed to read as a figure gone missing: a reader who sees "null" where a score
 * should be learns only that the page is broken, and the rule here is that a figure the
 * data does not have is said in words. The score column of the match-up list printed one
 * the day the memory rule first reached a model the index has not placed, and no check
 * caught it, because every guard on this build reads one page type and this is a mistake
 * any of them could make. So it is read over all of them at once: the body a reader
 * sees, the title and the description a search result shows.
 */
function checkNoMissingValues() {
  const problems: string[] = [];
  const bare = /\b(?:null|undefined|NaN|Infinity)\b/;
  for (const p of meta) {
    const body = unesc(
      mainOf(p.html)
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
        .replace(/<[^>]*>/g, ' '),
    );
    for (const [what, text] of [['words', body], ['title', p.title], ['description', p.description]] as const) {
      const hit = text.match(bare);
      if (hit) problems.push(`${p.path} prints "${hit[0]}" in its ${what}, where a figure the data does not have should be said in words`);
    }
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page${problems.length === 1 ? ' prints' : 's print'} a value that is missing rather than saying so`);
  }
  console.log(`  no value on any of the ${meta.length} pages reads as a figure gone missing`);
}

/**
 * A description is the page in 155 characters, and a figure in one is a promise:
 * a reader who clicks has to find the same number on the page. Nothing held the
 * two together, so a description could go on quoting a figure the body had
 * stopped printing, or round one differently, and the only person to notice
 * would be the reader who came for it. Every number and price a description
 * prints has to appear in the page's own words, to the character.
 */
function checkDescriptionFigures() {
  const readable = (html: string) =>
    unesc(
      mainOf(html)
        .replace(/<[^>]*>/g, ' ')
        .replace(/[\u00a0\u202f]/g, ' '),
    ).replace(/\s+/g, ' ');
  // a price or a plain number, and nothing that is part of a name: the 3.8 of
  // Qwen3.8 and the 4 of Q4_K_M have no word boundary in front of them
  const FIGURE = /\$?\b\d+(?:,\d{3})*(?:\.\d+)?\b/g;
  const problems: string[] = [];
  let figures = 0;
  for (const p of meta) {
    const text = readable(p.html);
    for (const fig of p.description.replace(/[\u00a0\u202f]/g, ' ').match(FIGURE) ?? []) {
      figures++;
      if (!text.includes(fig)) problems.push(`${p.path} offers ${fig} in a search result and the page never prints it`);
    }
  }
  if (problems.length) {
    console.error(problems.slice(0, 10).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} figures in a search result are not on the page it leads to`);
  }
  console.log(`  ${figures} figures across ${meta.length} descriptions, every one printed on the page it describes`);
}

/**
 * A page in the sitemap that no other page links to is one a crawler is told
 * about and given no reason to want. Adding a machine or a model should not be
 * able to quietly produce one, so this is fatal rather than a warning.
 */
function checkLinks() {
  const orphans = paths.filter((p) => !inbound.get(p)?.size);
  if (orphans.length) {
    console.error(orphans.map((p) => `  nothing links to ${p}`).join('\n'));
    throw new Error(`${orphans.length} generated pages have no inbound link`);
  }
  const counts = paths.map((p) => inbound.get(p)!.size);
  console.log(`  every page is linked from at least ${Math.min(...counts)} other page${Math.min(...counts) === 1 ? '' : 's'}`);
}

/**
 * Four pages here are indexes rather than answers, and the foot of the page is
 * the only thing that offers all of them from everywhere. `/compare/` was not
 * among them: it was reachable only from the 187 pages that happen to name a
 * match-up, against 248 for the other three, so the index of every head-to-head
 * on the site was the one hub a reader could finish a page without meeting.
 *
 * Three things hold, and the first is the one that matters when the site grows:
 * a page written at the top level of this site stands above the machines and
 * the models rather than beside them, so it belongs at the foot of every page,
 * and adding one without adding it there stops the build. The other two are
 * that the footer links nothing this build does not write, and that every page
 * carries the same one, so a page type cannot quietly grow a footer of its
 * own.
 */
function checkFooter() {
  const problems: string[] = [];
  const own = new Set(paths);
  const named = new Set(FOOTER_LINKS.map((l) => l.href));
  // '/best/' splits to ['', 'best', ''] and '/models/x/' to one part more
  for (const p of paths.filter((p) => p.split('/').length === 3))
    if (!named.has(p)) problems.push(`${p} sits at the top level of the site and the foot of every page walks past it`);
  for (const { href } of FOOTER_LINKS)
    if (href !== '/' && !own.has(href)) problems.push(`the foot of every page links ${href}, which no page here writes`);
  const want = footerHtml();
  for (const p of meta) {
    const foot = p.html.match(/<footer class="doc-foot">[\s\S]*?<\/footer>/)?.[0];
    if (!foot) problems.push(`${p.path} ends without the footer every page carries`);
    else if (foot !== want) problems.push(`${p.path} has a footer of its own rather than the site's`);
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} problem${problems.length === 1 ? '' : 's'} with the footer that links every index`);
  }
  console.log(`  ${meta.length} pages end with the same way back to the calculator and all ${FOOTER_LINKS.length - 1} pages above the machines and models`);
}

/**
 * A head-to-head has to be reachable from both things it compares. Machine
 * pages have always carried theirs; the model match-ups did not, so all 47 of
 * them hung off a single link — the leaderboard's last column — while every
 * machine match-up had two. One inbound link from one cell of one table is a
 * page a crawler finds late and a reader never finds at all, and the reader on
 * a model's own page is the one with the comparison in front of them.
 */
function checkHeadToHeads() {
  const sides = new Map<string, string[]>();
  for (const [a, b] of hardwarePairs(data)) sides.set(hardwareComparePath(a, b), [`/hardware/${a.id}/`, `/hardware/${b.id}/`]);
  for (const [a, b] of modelPairs(data)) sides.set(modelComparePath(a, b), [`/models/${a.id}/`, `/models/${b.id}/`]);
  const problems: string[] = [];
  for (const [path, both] of sides)
    for (const side of both)
      if (!inbound.get(path)?.has(side)) problems.push(`${path} is not linked from ${side}, one of the two it compares`);
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} head-to-head link${problems.length === 1 ? '' : 's'} missing, of the two every comparison needs`);
  }
  // The grouped note at the foot of each machine page. The links themselves are held by
  // the loop above, from the other end; what is checked here is that the page names every
  // pair it is in once, adds none, and never spends the line repeating the name of the
  // machine the reader is already on, which is what the ungrouped line did on a memory pair.
  let grouped = 0;
  let widest = 0;
  for (const hw of data.hardware) {
    const pairs = headToHeads.get(hw.id) ?? [];
    if (!pairs.length) continue;
    const page = meta.find((p) => p.path === `/hardware/${hw.id}/`);
    const note = page?.html.match(/<p class="note">Head to head with[\s\S]*?<\/p>/)?.[0];
    if (!note) {
      problems.push(`/hardware/${hw.id}/ is in ${pairs.length} head-to-heads and its page does not list them`);
      continue;
    }
    for (const { href, other } of pairs) {
      // what the link should say, worked out from the data rather than from the grouping:
      // a pair of memory tiers is the same machine twice, so the size is the whole of the
      // difference and the name is already the page's own headline.
      const tier = memoryTierNames(hw, other) ?? memoryTierNames(other, hw);
      const step = chipStepNames(hw, other) ?? chipStepNames(other, hw);
      const want = tier || step ? `${other.unified_memory_gb}GB` : shortHardwareLabel(other);
      const said = [...note.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].filter((m) => m[1] === href);
      if (said.length !== 1) problems.push(`/hardware/${hw.id}/ names ${href} ${said.length} times at the foot of the page, where it should name it once`);
      else if (said[0][2] !== esc(want)) problems.push(`/hardware/${hw.id}/ calls ${href} "${said[0][2]}" at the foot of the page, where it should say "${want}"`);
    }
    const links = note.match(/<a /g)?.length ?? 0;
    if (links !== pairs.length + 1)
      problems.push(`/hardware/${hw.id}/ lists ${links} links where it is in ${pairs.length} head-to-heads and links /compare/ once`);
    if (note.includes(esc(shortHardwareLabel(hw))))
      problems.push(`/hardware/${hw.id}/ repeats its own name in the head-to-heads at the foot of the page`);
    grouped++;
    widest = Math.max(widest, headToHeadGroups(hw, pairs).length);
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} machine page${problems.length === 1 ? '' : 's'} do not list the head-to-heads they are in`);
  }
  const fewest = Math.min(...[...sides.keys()].map((p) => inbound.get(p)!.size));
  console.log(`  ${sides.size} head-to-heads, each linked from both sides and from at least ${fewest} pages in all`);
  console.log(`  ${grouped} machine pages list theirs by the question each one answers, in up to ${widest} groups`);
}

/**
 * The other match-ups, on the head-to-head itself. The links are written by
 * machineSiblingNote() and modelSiblingNote(); this reads them back off the shipped
 * page and cuts the same lists again from the data, so a rule that stops reaching a
 * pair takes the note with it rather than leaving a page quietly short of a link.
 *
 * Three things have to hold on every one of the 143 comparisons. Each side names
 * every other match-up it is in, and names it once: a missing one is the dead end
 * this note exists to end, and a doubled one is a reader following the same link
 * twice. Neither side names the page the reader is already on. And every link says
 * what that pair's own page says it should — the third machine's name, or the memory
 * size where the name would be the page's own headline twice over.
 */
function checkMatchUpSiblings() {
  const problems: string[] = [];
  const notesOn = (path: string) =>
    (meta.find((p) => p.path === path)?.html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '')
      .match(/<p class="note">[\s\S]*?<\/p>/g)
      ?.filter((n) => n.includes('is also head to head')) ?? [];

  /** one comparison, and what each of its two sides should name at the foot of it */
  type Side = { subject: string; want: Map<string, string> };
  const check = (path: string, sides: Side[]): number => {
    const notes = notesOn(path);
    const want = new Map(sides.flatMap((s) => [...s.want]));
    if (!want.size) {
      if (notes.length) problems.push(`${path} names other match-ups where neither side is in one`);
      return 0;
    }
    if (!notes.length) {
      problems.push(`${path} is beside ${want.size} other match-up${want.size === 1 ? '' : 's'} and names none of them`);
      return 0;
    }
    for (const side of sides)
      if (side.want.size && !notes.some((n) => n.includes(`${esc(side.subject)} is also head to head with `)))
        problems.push(`${path} does not say which other match-ups ${side.subject} is in`);
    const said = notes.flatMap((n) => [...n.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((m) => [m[1], m[2]] as const));
    for (const [href, label] of said) {
      if (href === path) { problems.push(`${path} links itself in its own other match-ups`); continue; }
      const wanted = want.get(href);
      if (wanted == null) problems.push(`${path} names ${href}, which is not a match-up either side is in`);
      else if (label !== esc(wanted)) problems.push(`${path} calls ${href} "${label}" where that pair is "${wanted}"`);
    }
    for (const href of want.keys()) {
      const times = said.filter(([h]) => h === href).length;
      if (times !== 1) problems.push(`${path} names ${href} ${times} times, where every other match-up is named once`);
    }
    return said.length;
  };

  const hwPairs = hardwarePairs(data);
  let links = 0;
  let widest = 0;
  let noted = 0;
  let alone = 0;
  for (const [a, b] of hwPairs) {
    const path = hardwareComparePath(a, b);
    const sides = [a, b].map((self) => {
      const want = new Map<string, string>();
      for (const [x, y] of hwPairs) {
        if (x.id !== self.id && y.id !== self.id) continue;
        const href = hardwareComparePath(x, y);
        if (href === path) continue;
        const other = x.id === self.id ? y : x;
        // what that link should say: two memory tiers, or two chips in one box, are the
        // same machine twice, so the size is the whole of the difference and the name
        // would be the page's own headline said again
        const same = memoryTierNames(self, other) ?? memoryTierNames(other, self) ?? chipStepNames(self, other) ?? chipStepNames(other, self);
        want.set(href, same ? `${other.unified_memory_gb}GB` : shortHardwareLabel(other));
      }
      return { subject: shortHardwareLabel(self), want };
    });
    const n = check(path, sides);
    links += n;
    widest = Math.max(widest, n);
    if (sides.some((s) => s.want.size)) noted++;
    else alone++;
  }

  const mPairs = modelPairs(data);
  // recut from the rule rather than read off the map the pages were built from: a pair
  // both rules reach keeps the ladder's address, and it is the address that decides
  // which of the two things the page says about it
  const generations = new Set(modelGenerationPairs(data).map(([old, now]) => modelComparePath(old, now)));
  const ladder = new Set<string>();
  const ranked = rankedModels(data);
  for (let i = 0; i + 1 < ranked.length; i++) ladder.add(modelComparePath(ranked[i], ranked[i + 1]));
  const memories = new Set(
    memoryNeighbourPairs(data)
      .map(([x, y]) => modelComparePath(x, y))
      .filter((href) => !ladder.has(href)),
  );
  const families = new Set(
    familyMemoryPairs(data)
      .map(([x, y]) => modelComparePath(x, y))
      .filter((href) => !ladder.has(href) && !generations.has(href) && !memories.has(href)),
  );
  for (const [a, b] of mPairs) {
    const path = modelComparePath(a, b);
    const reasons: string[] = [];
    let saysMemory = false;
    const sides = [a, b].map((self) => {
      const want = new Map<string, string>();
      for (const [x, y] of mPairs) {
        if (x.id !== self.id && y.id !== self.id) continue;
        const href = modelComparePath(x, y);
        if (href === path) continue;
        const other = x.id === self.id ? y : x;
        want.set(href, other.display_name);
        // and the clause that says why those two are on a page together. The ladder is
        // always written from the higher model to the lower, so the pair's own order
        // says which side of this one the other model sits. A memory neighbour is the
        // one reason that is the same for every model carrying it, so the page says it
        // once for the group rather than after each name.
        if (memories.has(href)) {
          saysMemory = true;
          continue;
        }
        reasons.push(
          generations.has(href)
            ? `${esc(other.display_name)}</a>, the ${x.id === self.id ? 'current' : 'last-generation'} ${esc(self.family ?? '')} nearest it in size`
            : families.has(href)
              ? `${esc(other.display_name)}</a>, the other ${esc(self.family ?? '')} model that needs much the same memory`
              : `${esc(other.display_name)}</a>${x.id === self.id ? ' below it' : ' above it on the leaderboard'}`,
        );
      }
      return { subject: self.display_name, want };
    });
    const n = check(path, sides);
    links += n;
    widest = Math.max(widest, n);
    const notes = notesOn(path).join(' ');
    if (saysMemory && !notes.includes('much the same memory'))
      problems.push(`${path} links a match-up cut by the memory rule and does not say the two models need much the same memory`);
    for (const reason of reasons)
      if (!notes.includes(reason)) problems.push(`${path} does not say why one of its other match-ups exists: ${reason.replace(/<[^>]*>/g, '')}`);
    if (sides.some((s) => s.want.size)) noted++;
    else alone++;
  }

  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} head-to-head${problems.length === 1 ? '' : 's'} do not name the other match-ups their two sides are in`);
  }
  console.log(`  ${noted} head-to-heads name the ${links} others their two sides are in, up to ${widest} on a page; ${alone} set${alone === 1 ? 's' : ''} two machines that are in no other`);
}

/**
 * One page, one address. A search engine that reaches the same content at two
 * URLs splits it in two and ranks neither, so five things have to hold across
 * every generated page:
 *
 *   - each page's canonical is its own address, and no two pages claim the same
 *     one, since a canonical pointing anywhere else takes the page out of the
 *     results it was written for;
 *   - the page's og:url is that same address. A canonical settles it for a
 *     search engine; og:url is what Facebook, LinkedIn and Slack read, and
 *     without it a link shared with a tracking parameter on the end counts as
 *     a page of its own;
 *   - a head-to-head exists in one direction only — A vs B and B vs A are the
 *     same table with the columns swapped;
 *   - the sitemap and the pages on disk are the same set, so nothing is
 *     announced that does not exist and nothing exists unannounced;
 *   - every internal link is the address the page's own canonical uses. A
 *     missing trailing slash is a redirect in front of the reader, a link to a
 *     page that is not there is a dead end, and a link to /s/ spends a link on
 *     a page this site asks search engines to ignore.
 */
function checkCanonicals() {
  const problems: string[] = [];
  const own = new Set(paths);
  for (const p of meta) {
    if (p.canonical !== site + p.path) problems.push(`${p.path} says its address is ${p.canonical || '(none)'}`);
    // A share counts as its own page unless the card says which page it is, so
    // /page/?utm_source=x and /page/ are one object to Facebook, LinkedIn and
    // Slack only while og:url says the same address the canonical does.
    if (p.ogUrl !== p.canonical)
      problems.push(`${p.path} shares as ${p.ogUrl || '(no og:url)'} and is canonically ${p.canonical}`);
    for (const href of p.links) {
      if (!href.startsWith('/')) continue;
      const target = href.split(/[?#]/)[0];
      if (target === '/' || target === '') continue;
      if (!target.endsWith('/')) problems.push(`${p.path} links to ${href}, which redirects before it arrives`);
      else if (target.startsWith('/s/')) problems.push(`${p.path} links to ${href}, a share page search engines are told to ignore`);
      else if (!own.has(target)) problems.push(`${p.path} links to ${href}, which no page here writes`);
    }
  }
  const claimed = new Map<string, string[]>();
  for (const p of meta) claimed.set(p.canonical, [...(claimed.get(p.canonical) ?? []), p.path]);
  for (const [url, ps] of claimed) if (ps.length > 1) problems.push(`${ps.length} pages claim ${url}: ${ps.join(', ')}`);
  for (const p of paths) {
    const pair = p.match(/^\/compare\/(.+)-vs-(.+)\/$/);
    if (pair && own.has(`/compare/${pair[2]}-vs-${pair[1]}/`)) problems.push(`${p} also exists with the two sides swapped`);
  }
  const announced = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const shouldBe = new Set(['/', ...paths].map((p) => site + p));
  if (announced.length !== new Set(announced).size) problems.push('the sitemap lists a URL twice');
  for (const u of announced) if (!shouldBe.has(u)) problems.push(`the sitemap announces ${u}, which is not a page here`);
  for (const u of shouldBe) if (!announced.includes(u)) problems.push(`${u} is a page here and is missing from the sitemap`);
  if (problems.length) {
    console.error(problems.slice(0, 20).map((p) => `  ${p}`).join('\n'));
    throw new Error(`${problems.length} pages are reachable at more than one address, or link to one`);
  }
  console.log(`  ${meta.length} pages, one address each in the head and in the card, ${announced.length} in the sitemap`);
}

/**
 * Structured data that names nothing is a page a crawler can read and still not
 * know what it is about. Every page whose subject is something this site holds
 * data for now says so: a model page is about the model, a machine page about
 * the machine, and a head-to-head about both machines, each under the same
 * `@id` its own page gives it, so the three pages that mention a machine name
 * one thing between them rather than three.
 *
 * The check that matters is the second one. A subject's figures are only worth
 * publishing while they are the figures the page prints, so every property on a
 * subject has to be findable, word for word, in the text of the page that
 * subject is the subject of. Change the way a specification list writes a
 * number and this stops the build rather than leaving a machine-readable copy
 * of the old one behind.
 */
function checkPageSubjects() {
  const readable = (html: string) =>
    unesc(
      mainOf(html)
        .replace(/<[^>]*>/g, ' ')
        .replace(/[\u00a0\u202f]/g, ' ')
        .replace(/[\u2011]/g, '-'),
    ).replace(/\s+/g, ' ');
  const byPath = new Map(meta.map((p) => [p.path, p]));
  const words = new Map<string, string>();
  const textOf = (path: string) => {
    if (!words.has(path)) words.set(path, readable(byPath.get(path)?.html ?? ''));
    return words.get(path)!;
  };
  // the two pages a head-to-head sets against each other, so a comparison that
  // names one side and forgets the other cannot ship as a page about one machine
  const sides = new Map<string, string[]>();
  for (const [a, b] of hardwarePairs(data)) sides.set(hardwareComparePath(a, b), [`/hardware/${a.id}/`, `/hardware/${b.id}/`]);
  for (const [a, b] of modelPairs(data)) sides.set(modelComparePath(a, b), [`/models/${a.id}/`, `/models/${b.id}/`]);
  const problems: string[] = [];
  const subjects = new Map<string, string>();
  let claims = 0;
  for (const p of meta) {
    const ld = p.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    const graph = (JSON.parse(ld![1]) as { '@graph': Record<string, unknown>[] })['@graph'];
    const page = graph.find((n) => n['@type'] === 'WebPage')!;
    const about = page.about as { '@id': string } | { '@id': string }[] | undefined;
    const ids = about ? (Array.isArray(about) ? about : [about]).map((a) => a['@id']) : [];
    if (!/^\/(models|hardware|compare)\/./.test(p.path)) continue;
    if (!ids.length) {
      problems.push(`${p.path} says in its structured data what kind of page it is and not what it is about`);
      continue;
    }
    const named: string[] = [];
    for (const id of ids) {
      const node = graph.find((n) => n['@id'] === id);
      if (!node) {
        problems.push(`${p.path} is about ${id}, which is not in its own structured data`);
        continue;
      }
      const name = String(node.name ?? '');
      const url = String(node.url ?? '');
      const own = url.replace(site, '');
      if (!name) problems.push(`${p.path} is about a ${String(node['@type'])} with no name`);
      else if (!textOf(p.path).includes(name)) problems.push(`${p.path} is about "${name}" and never says so`);
      if (!byPath.has(own)) {
        problems.push(`${p.path} is about something whose own page is ${url || '(none)'}, which is not a page here`);
        continue;
      }
      subjects.set(id, own);
      named.push(own);
      const stated: [string, string][] = [
        ...(node.fileSize ? [['Weights on disk', String(node.fileSize)] as [string, string]] : []),
        ...((node.additionalProperty as { name: string; value: string }[] | undefined) ?? []).map(
          (v) => [v.name, String(v.value)] as [string, string],
        ),
      ];
      for (const [what, value] of stated) {
        claims++;
        if (!textOf(own).includes(value))
          problems.push(`${p.path} publishes ${what} as "${value}" for ${name}, which ${own} does not print`);
      }
    }
    const both = sides.get(p.path);
    if (both && [...named].sort().join() !== [...both].sort().join())
      problems.push(`${p.path} sets ${both.join(' against ')} and is about ${named.join(' and ') || 'nothing'}`);
  }
  if (problems.length) {
    console.error(problems.slice(0, 10).map((t) => `  ${t}`).join('\n'));
    throw new Error(`${problems.length} pages name the wrong subject, or none`);
  }
  const saying = meta.filter((p) => /^\/(models|hardware|compare)\/./.test(p.path)).length;
  console.log(
    `  ${saying} pages name their subject in their structured data: ${subjects.size} machines and models between them, ${sides.size} head-to-heads naming both their sides, and every one of ${claims} figures printed on the subject's own page`,
  );
}

/**
 * The fonts are files in the repository now, not a URL somebody else serves, so
 * a renamed or missing one is a page that silently falls back to the system
 * face. Every file page.css names has to be there, and the two the pages
 * preload have to be among them: preloading a file that does not exist wastes a
 * request and logs a warning in every visitor's console.
 */
/**
 * A card a page names that nothing drew shows up as a broken image in every
 * preview of that link, and only ever where nobody is looking: in somebody
 * else's chat window. The cards come from `npm run build:og`, which runs before
 * this script in the full build; when they have not been drawn at all there is
 * nothing to compare against and the check stands aside.
 */
function checkOgCards() {
  const dir = new URL('og/', outRoot);
  const drawn = new Set(existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png')) : []);
  const named = new Set(meta.map((p) => p.ogImage).filter(Boolean));
  if (!drawn.size) {
    console.log(`  ${named.size} OG cards named, none drawn yet (they come from build:og)`);
    return;
  }
  const missing = meta.filter((p) => p.ogImage && !drawn.has(p.ogImage.replace('/og/', '')));
  if (missing.length) {
    console.error(missing.slice(0, 5).map((p) => `  ${p.path} names ${p.ogImage}, which build:og did not draw`).join('\n'));
    throw new Error(`${missing.length} pages name an OG card that does not exist`);
  }
  console.log(`  ${named.size} OG cards named, all drawn`);
}

/**
 * One machine, one number. The memory page counts what a machine holds with fitCount,
 * and every machine page counts the rows computeView hands it. Both are meant to be the
 * current models at the default context, and a reader moving between the two pages sees
 * both, so the build stops if they ever drift apart.
 */
function checkCounts() {
  const st = defaultState(data);
  for (const hw of buyable) {
    const onMachinePage = fitsOn(hw).length;
    const onMemoryPage = fitCount(hw, st.ctx);
    if (onMachinePage !== onMemoryPage) {
      throw new Error(
        `${hw.id}: its own page counts ${onMachinePage} models that fit, /how-much-memory/ counts ${onMemoryPage}`,
      );
    }
  }
  console.log(`  ${buyable.length} machines, each counted the same on its own page and on /how-much-memory/`);
}

/**
 * A graphics card is priced without the PC around it. Set beside a machine
 * name, that price reads as a whole computer: the $1,299 that buys a Radeon AI
 * PRO R9700 also buys a Mac mini M6 with 32 GB, and the two sit in the same
 * tables here. So wherever a card's price is printed, the row, sentence or
 * description it sits in has to say what it buys.
 */
function checkCardPrices() {
  const cards = data.hardware.filter((h) => h.price_scope === 'card_only' && h.price_usd != null);
  if (!cards.length) return;
  // one row, sentence or answer at a time: the scope has to be where the price
  // is, not further down the page where the reader has already gone
  const chunks = /<tr>[\s\S]*?<\/tr>|<p[^>]*>[\s\S]*?<\/p>|<div class="answer-row">[\s\S]*?<\/div>|<li>[\s\S]*?<\/li>|<h[12][^>]*>[\s\S]*?<\/h[12]>/g;
  const saysScope = (text: string) => /card only|card alone|cards are priced/.test(text);
  const priceOf = (id: string) => data.hardware.find((h) => h.id === id)?.price_usd;
  const problems: string[] = [];
  for (const p of meta) {
    const ownId = p.path.startsWith('/hardware/') ? p.path.slice('/hardware/'.length, -1) : null;
    const places: [string, string][] = [
      ['description', p.description],
      ...[...p.html.matchAll(chunks)].map((m) => ['line', m[0]] as [string, string]),
    ];
    for (const [what, text] of places) {
      if (saysScope(text)) continue;
      const named = new Set([...text.matchAll(/\/hardware\/([a-z0-9.-]+)\//g)].map((m) => m[1]));
      for (const c of cards) {
        const price = fmtUsd(c.price_usd);
        if (!text.includes(price)) continue;
        const isSubject = named.has(c.id) || text.includes(shortHardwareLabel(c)) || (ownId === c.id && !named.size);
        if (!isSubject) continue;
        // a complete computer at the same price on the same line: the figure is that one's
        const sharedWith = data.hardware.filter(
          (h) => h.id !== c.id && h.price_usd === c.price_usd && (named.has(h.id) || text.includes(shortHardwareLabel(h))),
        );
        if (sharedWith.length) continue;
        problems.push(`${p.path} prints ${price} for the ${shortHardwareLabel(c)} in a ${what} that does not say it is the card alone`);
      }
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 10).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} card prices are printed as if they bought a whole computer`);
  }
  console.log(`  ${cards.length} card-priced machines, every price of one says so`);
}

/**
 * A table wider than a phone puts its last column off the right edge, where
 * nobody finds it. Every table on these pages therefore has to say how it reads
 * on a narrow screen: a head-to-head splits its width three ways, and everything
 * else is marked up by stack() to read as a block per row. A new table that says
 * neither stops the build rather than quietly hiding its pay-back column.
 */
function checkTables() {
  const loose = meta.flatMap((p) =>
    [...p.html.matchAll(/<table class="board([^"]*)"/g)]
      .filter((m) => !/\b(compare|stack)\b/.test(m[1]))
      .map(() => p.path),
  );
  if (loose.length) {
    const where = [...new Set(loose)];
    console.error(where.slice(0, 5).map((w) => `  ${w} has a table that says nothing about how it reads on a phone`).join('\n'));
    throw new Error(`${loose.length} tables on ${where.length} pages would swipe sideways on a phone`);
  }
  const stacked = meta.reduce((n, p) => n + (p.html.match(/<table class="board stack"/g)?.length ?? 0), 0);
  console.log(`  ${stacked} tables read as a block on a phone, the rest split their width`);
}

/**
 * Two narrow columns can share a line on a phone instead of taking one each,
 * which is what `pair` in stack() is for. The rule only works if it holds for
 * the whole table: a block where some rows put two figures on a line and others
 * put one reads as a mistake rather than a layout. So every row of a paired
 * table that is a row at all — a heading reaching across the block is not —
 * has to carry both halves, and neither half may be empty.
 *
 * Which columns can pair is a measurement, not a guess: at 320px a row has
 * 271px to give, the two tracks are split by a 12px gap, and the right-hand
 * track is claimed by whichever is wider, the figure or the second of the pair.
 * So a pair fits when first + 12 + max(figure, second) is 271 or less. Three
 * tables that looked like they fit do not once the figure is counted, and they
 * are left alone.
 */
function checkPairedColumns() {
  const tables = meta.flatMap((p) =>
    [...p.html.matchAll(/<table class="board stack"[\s\S]*?<\/table>/g)].map((m) => ({ path: p.path, html: m[0] })),
  );
  let paired = 0;
  let lines = 0;
  let merged = 0;
  for (const t of tables) {
    const rows = [...t.html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1]);
    const body = rows.filter((r) => /class="k-name/.test(r));
    const withPair = body.filter((r) => /class="[^"]*\bk-pair\b/.test(r));
    if (!withPair.length) continue;
    paired++;
    // a row that merges those columns into one — the leaderboard's hosted rows
    // run three together — has no pair to make. Every other row has to carry it.
    const missing = body.filter((r) => !/class="[^"]*\bk-pair\b/.test(r) && !/colspan="/.test(r));
    if (missing.length) {
      throw new Error(
        `${t.path}: ${missing.length} of ${body.length} rows in a paired table keep both columns on lines of their own, and a table that pairs some rows and not others reads worse than one that pairs none`,
      );
    }
    merged += body.length - withPair.length;
    for (const r of withPair) {
      const halves = [...r.matchAll(/<(td|th)[^>]*class="([^"]*\bk-pair\b[^"]*)"[^>]*>([\s\S]*?)<\/\1>/g)];
      const ends = halves.filter((h) => /\bk-pair-end\b/.test(h[2])).length;
      if (halves.length !== 2 || ends !== 1) {
        throw new Error(`${t.path}: a paired line has ${halves.length} halves and ${ends} of them closing it, where it wants two and one`);
      }
      for (const h of halves) {
        // a half can be wordless and still carry its answer — the capability
        // dots are drawn on empty spans — so this turns on an empty cell and on
        // a lone dash, never on the absence of text
        if (!h[3].trim() || /^[—-]$/.test(h[3].replace(/<[^>]*>/g, '').trim())) {
          throw new Error(`${t.path}: half of a paired line says nothing, which leaves the other half alone on the line`);
        }
      }
      lines++;
    }
  }
  console.log(
    `  ${paired} of the ${tables.length} stacked tables put two columns on one line on a phone, ${lines} lines in all${merged ? `, and ${merged} rows run those columns together instead` : ''}`,
  );
}

/**
 * The head-to-head index is the only page that lists every comparison, so a
 * comparison it leaves out is one a reader can reach only by already knowing
 * which two things to start from. Adding a machine family or a model adds
 * comparisons, and this is what stops them being added quietly.
 */
function checkCompareIndex() {
  const index = meta.find((p) => p.path === '/compare/');
  if (!index) throw new Error('no head-to-head index was written');
  const comparisons = paths.filter((p) => p.startsWith('/compare/') && p !== '/compare/');
  const missing = comparisons.filter((p) => !index.links.includes(p));
  if (missing.length) {
    console.error(missing.slice(0, 5).map((p) => `  the head-to-head index does not list ${p}`).join('\n'));
    throw new Error(`${missing.length} comparisons are missing from the head-to-head index`);
  }
  console.log(`  the head-to-head index lists all ${comparisons.length} comparisons`);
}

/**
 * The index says what cuts its two lists, and a rule added to `versus-card.ts` without
 * a clause on the page leaves rows nothing on it explains. This holds the sentence to
 * the rules in both directions: every match-up the page lists is reached by a kind the
 * page names, every kind the page names reaches at least one match-up on it, and the
 * page really carries each clause and the count of them.
 *
 * It is checked against the recut rules rather than against the table, so a kind whose
 * pairs an earlier rule reached first still has to be named: the reader of a row cannot
 * see which rule got there first, only whether the page explains why the two are on a
 * page together.
 */
function checkMatchUpKinds() {
  const index = meta.find((p) => p.path === '/compare/');
  if (!index) throw new Error('no head-to-head index was written');
  const problems: string[] = [];
  let named = 0;

  // a match-up is the same one whichever way round its address is written, and the
  // address is written by whichever rule reached the pair first: four card pairs are
  // cut by both grids and carry the flagship grid's order. So the two sides are matched
  // on the pair rather than on the path.
  const hold = <T extends { id: string }>(
    what: string,
    kinds: MatchUpKind<T>[],
    all: [T, T][],
    label: (a: T, b: T) => string,
  ) => {
    const key = (a: T, b: T) => [a.id, b.id].sort().join(' vs ');
    const listed = new Map(all.map(([a, b]) => [key(a, b), label(a, b)]));
    const explained = new Set<string>();
    for (const kind of kinds) {
      const onPage = kind.pairs.map(([a, b]) => key(a, b)).filter((k) => listed.has(k));
      if (!onPage.length) problems.push(`the head-to-head index names a kind of ${what} match-up that cuts none of them: ${kind.clause}`);
      for (const k of onPage) explained.add(k);
      if (!index.html.includes(esc(kind.clause)))
        problems.push(`the head-to-head index does not say what puts ${onPage.length} ${what} match-ups on it: ${kind.clause}`);
      named++;
    }
    for (const [k, name] of listed)
      if (!explained.has(k)) problems.push(`the head-to-head index lists ${name} and names no kind of match-up that cuts it`);
    const count = `${sentenceCase(numberWord(kinds.length))} kinds of match-up cut this list.`;
    if (!index.html.includes(count)) problems.push(`the head-to-head index does not say it lists ${kinds.length} kinds of ${what} match-up`);
  };

  hold('machine', machineMatchUpKinds(), hardwarePairs(data), (a, b) => `${shortHardwareLabel(a)} vs ${shortHardwareLabel(b)}`);
  hold('model', modelMatchUpKinds(), modelPairs(data), (a, b) => `${a.display_name} vs ${b.display_name}`);

  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      problems.length === 1
        ? '1 thing the head-to-head index says about its own lists does not hold'
        : `${problems.length} things the head-to-head index says about its own lists do not hold`,
    );
  }
  console.log(`  the head-to-head index names the ${named} rules that cut its ${hardwarePairs(data).length} machine and ${modelPairs(data).length} model match-ups, and every one of them is cut by a rule it names`);
}

/**
 * The machine index is a second place the site states what a machine costs, what
 * it holds and what that takes to pay back, and a second statement of a figure is
 * a second chance to be wrong. Every row is recomputed here from the same view the
 * machine's own page is built from, so the two cannot drift apart, and the index
 * has to list every machine the build writes a page for.
 *
 * It also holds the step above: a machine page's breadcrumb has to pass through
 * this index, which is the route a reader who lands deep takes back up.
 */
function checkHardwareIndex() {
  const index = meta.find((p) => p.path === '/hardware/');
  if (!index) throw new Error('no machine index was written');
  const machinePages = paths.filter((p) => p.startsWith('/hardware/') && p !== '/hardware/');
  const problems: string[] = [];

  const body = index.html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
  const rows = body.split('<tr').slice(1).map((r) => `<tr${r}`);

  for (const hw of data.hardware) {
    const page = `/hardware/${hw.id}/`;
    if (!machinePages.includes(page)) continue;
    const row = rows.find((r) => r.includes(`href="${page}"`));
    if (!row) {
      problems.push(`the machine index has no row for ${esc(hardwareLabel(hw))}`);
      continue;
    }
    const view = hwViews.get(hw.id)!;
    const fits = fitsOf(view).length;
    if (!row.includes(`data-label="Models">${fits}</td>`))
      problems.push(`the machine index does not say the ${shortHardwareLabel(hw)} holds ${fits} of the models`);
    const model = view.model;
    if (model) {
      if (!row.includes(`/models/${model.id}/`))
        problems.push(`the machine index does not name ${model.display_name}, the strongest model the ${shortHardwareLabel(hw)} holds`);
      const speed = speedWithBasis(rowFor(view, model));
      if (!row.includes(speed))
        problems.push(`the machine index gives the ${shortHardwareLabel(hw)} a speed on ${model.display_name} that is not the ${speed.replace(/<[^>]*>/g, '')} its own page prints`);
      const link = esc(calcLink({ hw: hw.id, model: model.id }, data));
      if (!row.includes(link))
        problems.push(`the ${shortHardwareLabel(hw)}'s price on the machine index does not open the calculator on it running ${model.display_name}`);
    }
    const days = view.calc ? view.calc.breakevenDays : undefined;
    const want =
      days === undefined
        ? '<span class="dim">needs a price</span>'
        : days === null
          ? '<span class="dim">never</span>'
          : `<b>${esc(fmtDuration(days))}</b>`;
    if (!row.includes(`<td class="k-fig">${want}</td>`))
      problems.push(`the machine index prices the ${shortHardwareLabel(hw)} at something other than "${want.replace(/<[^>]*>/g, '')}"`);
  }

  for (const p of machinePages)
    if (!index.links.includes(p)) problems.push(`the machine index does not list ${p}`);

  const orphanCrumb = meta.filter(
    (p) => machinePages.includes(p.path) && !p.html.includes('<a href="/hardware/">Hardware</a>'),
  );
  for (const p of orphanCrumb.slice(0, 3))
    problems.push(`${p.path} does not put the machine index above it in its breadcrumbs`);

  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} problem${problems.length === 1 ? '' : 's'} with the machine index`);
  }
  console.log(
    `  the machine index lists all ${machinePages.length} machines, each with the count, the strongest model, the speed and the pay-back its own page prints, and sits above every one of them in its breadcrumbs`,
  );
}

/**
 * The machine index opens by saying what is in its table, and one clause of that
 * was a count of what the site prices rather than of what it lists. Two of the 56
 * configurations here have no published price, so the sentence was wrong by two
 * and the rows it was wrong about are the two a reader most needs warning of:
 * their price cell says "not published" and their pay-back cell says "needs a
 * price".
 *
 * Four claims, and the first two are the ones that keep the sentence honest when
 * the data moves. The count in the paragraph is the count of rows the table
 * really prints a price on, read back out of the page rather than taken from the
 * same array that wrote it. Every machine without a published price is named up
 * there. No machine that has one is named among them. And each of those rows
 * offers the calculator instead, which is what the sentence promises.
 */
function checkPricedRows() {
  const index = meta.find((p) => p.path === '/hardware/');
  if (!index) throw new Error('no machine index was written');
  const problems: string[] = [];
  const lede = index.html.match(/<p class="lede">([\s\S]*?)<\/p>/)?.[1] ?? '';
  const said = publishedPriceLine(data);

  const unpriced = data.hardware.filter((h) => h.price_usd == null);
  const priced = data.hardware.filter((h) => h.price_usd != null);

  const tbody = index.html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
  const rows = tbody.split('<tr').slice(1).map((r) => `<tr${r}`).filter((r) => r.includes('c-hw'));
  const withPrice = rows.filter((r) => !r.includes('not published'));
  if (withPrice.length !== priced.length)
    problems.push(
      `the machine index prints a price on ${withPrice.length} of its ${rows.length} rows, where ${priced.length} of the machines here have a published price`,
    );
  if (!lede.includes(said))
    problems.push(
      `the machine index does not open by saying that ${withPrice.length} of its ${rows.length} rows carry a published price`,
    );
  for (const hw of unpriced) {
    if (!said.includes(esc(shortHardwareLabel(hw))))
      problems.push(`the machine index has no price for the ${shortHardwareLabel(hw)} and does not name it in its first paragraph`);
    const row = rows.find((r) => r.includes(`href="/hardware/${esc(hw.id)}/"`));
    if (!row) problems.push(`the machine index has no row for the ${shortHardwareLabel(hw)}`);
    else if (!row.includes('price it yourself'))
      problems.push(`the ${shortHardwareLabel(hw)} is named as a machine you price yourself and its row does not offer the calculator`);
  }
  for (const hw of priced)
    if (said.includes(esc(shortHardwareLabel(hw))))
      problems.push(`the machine index names the ${shortHardwareLabel(hw)} among the machines it has no price for, and it is priced at ${fmtUsd(hw.price_usd!)}`);

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      problems.length === 1
        ? '1 thing the machine index says about its own prices does not hold'
        : `${problems.length} things the machine index says about its own prices do not hold`,
    );
  }
  console.log(
    `  the machine index says ${withPrice.length} of its ${rows.length} rows carry a published price, prints one on exactly those, and names the ${numberWord(unpriced.length)} it prices itself`,
  );
}

/**
 * The two index tables each open with a paragraph that reads the table for you, and
 * until now nothing held those paragraphs to it. Two sentences on `/hardware/` were
 * simply wrong: it said the strongest model a machine holds is *the slowest thing it
 * can run*, which is true of none of the 56 machines, and that a smaller model on the
 * same machine *pays back sooner*, which is false on 39 of the 54 that pay back at
 * all. Both had been written once from a fair guess and left there while the data
 * moved under them, beside figures that are recomputed every build.
 *
 * So every claim in those paragraphs is a figure now, and this holds each one to the
 * table printed underneath it — the rows are parsed back out of the rendered page
 * rather than taken from the arrays that wrote them. On `/hardware/`: the row count,
 * the number of steps in the model ladder, the step most machines are stuck on and
 * the cheapest and dearest machine on it, the machines above it, the ones that hold
 * everything, the quickest and slowest pay-back, the decade sentence, and the count
 * of machines a different model pays back sooner on. On `/leaderboard/`: the best
 * open model's score, name and weights against its own top row, the best hosted score
 * against the hosted block, and the gap as the difference of the two.
 *
 * Every one of them is checked in both directions where the sentence is conditional,
 * the way `/best/` is: a page that stops being able to say "nothing here pays for
 * itself inside a decade" has to stop saying it, and a page that can say it has to.
 */
function checkBoardLedes() {
  const problems: string[] = [];

  /* ---- the machine index ---- */
  const hardware = meta.find((p) => p.path === '/hardware/');
  if (!hardware) throw new Error('no machine index was written');
  const hwBody = hardware.html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
  const hwCells = hwBody.split('<tr').slice(1).map((r) => `<tr${r}`);
  const hwRows = hwCells
    .filter((r) => r.includes('c-hw'))
    .map((r) => ({
      id: r.match(/href="\/hardware\/([^/"]+)\//)?.[1] ?? '',
      price: r.includes('not published') ? null : Number((r.match(/data-label="Price">[\s\S]*?>\$([\d,]+)</)?.[1] ?? '').replace(/,/g, '')) || null,
      fits: Number(r.match(/data-label="Models">(\d+)</)?.[1] ?? NaN),
      model: r.match(/data-label="Strongest model"[^>]*><a href="\/models\/([^/"]+)\//)?.[1] ?? null,
    }));
  const say = (claim: string, why: string) => {
    if (!hardware.html.includes(claim)) problems.push(`/hardware/ does not say ${why}: "${claim.replace(/<[^>]*>/g, '')}"`);
  };

  if (hwRows.length !== data.hardware.length)
    problems.push(`/hardware/ prints ${hwRows.length} machine rows where the site lists ${data.hardware.length} configurations`);
  say(`All ${hwRows.length} configurations this site lists`, `how many machines its table carries`);

  // the ladder: one step per model any machine tops out at, and the step most of them stop on
  const onStep = new Map<string, typeof hwRows>();
  for (const r of hwRows) if (r.model) onStep.set(r.model, [...(onStep.get(r.model) ?? []), r]);
  const scoreOf = (id: string) => data.models.find((m) => m.id === id)?.frontier_equivalent?.score ?? 0;
  say(`in only ${numberWord(onStep.size)} steps`, `how many models its table's last-but-one column names`);

  const plateauId = [...onStep.entries()].sort((a, b) => b[1].length - a[1].length)[0]?.[0];
  if (plateauId) {
    const on = onStep.get(plateauId)!;
    const name = data.models.find((m) => m.id === plateauId)!.display_name;
    say(`Of the ${hwRows.length} machines here, ${on.length} top out at the same model, ${esc(name)}`, `how many of its rows name ${name}`);
    const onPriced = on.filter((r) => r.price != null).sort((a, b) => a.price! - b.price!);
    const ends = [onPriced[0], onPriced[onPriced.length - 1]].filter(Boolean);
    if (ends.length === 2) {
      const hwOf = (r: (typeof hwRows)[number]) => data.hardware.find((h) => h.id === r.id)!;
      say(
        `everything from the ${esc(shortHardwareLabel(hwOf(ends[0])))} at ${priceWithScopeText(hwOf(ends[0]))} to the ${esc(shortHardwareLabel(hwOf(ends[1])))} at ${priceWithScopeText(hwOf(ends[1]))}`,
        `which is the cheapest and which the dearest of the machines that stop at ${name}`,
      );
    }
    const above = hwRows.filter((r) => r.model && scoreOf(r.model) > scoreOf(plateauId));
    if (above.length) {
      say(`${sentenceCase(numberWord(above.length))} hold something stronger`, `how many of its rows name a model scored above ${name}`);
      const cheapestAbove = above.filter((r) => r.price != null).sort((a, b) => a.price! - b.price!)[0];
      if (cheapestAbove) {
        const hw = data.hardware.find((h) => h.id === cheapestAbove.id)!;
        say(`the cheapest of those is the ${esc(shortHardwareLabel(hw))} at ${priceWithScopeText(hw)}`, `which is the cheapest machine on its table that holds something stronger`);
      }
    } else if (/hold something stronger/.test(hardware.html)) {
      problems.push(`/hardware/ says some machines hold something stronger than ${name}, and every row on its table stops there`);
    }
  }

  const total = hwViews.values().next().value!.rows.length;
  const holdAll = hwRows.filter((r) => r.fits === total);
  if (holdAll.length)
    say(
      `${holdAll.length === 1 ? 'one machine holds' : `${numberWord(holdAll.length)} hold`} all ${total} current models`,
      `how many of its rows hold every model`,
    );

  // pay-back: the two ends of the column, the decade sentence, and the swap count
  const paying = data.hardware
    .map((hw) => ({ hw, days: hwViews.get(hw.id)!.calc?.breakevenDays ?? null }))
    .filter((x): x is { hw: Hardware; days: number } => typeof x.days === 'number')
    .sort((a, b) => a.days - b.days);
  if (paying.length) {
    const [first] = paying;
    const last = paying[paying.length - 1];
    say(
      `the quickest figure in the table is <b>${esc(fmtDuration(first.days))}</b>, on the ${esc(shortHardwareLabel(first.hw))}, and the slowest is ${esc(fmtDuration(last.days))}`,
      `which machine on its table pays back soonest and which last`,
    );
    const decade = 'Nothing here pays for itself inside a decade at that usage.';
    const inside = paying.filter((x) => x.days < DAYS_PER_DECADE);
    if (!inside.length) say(decade, 'that nothing on its table pays back inside ten years');
    else if (hardware.html.includes(decade))
      problems.push(
        `/hardware/ says nothing here pays for itself inside a decade, and the ${shortHardwareLabel(inside[0].hw)} does it in ${fmtDuration(inside[0].days)}`,
      );
  }
  const swap = paybackBeaten();
  if (swap.paying !== paying.length)
    problems.push(`/hardware/ counts ${swap.paying} machines that pay back where its own table prints ${paying.length}`);
  const swapSaid = swapSentence(swap);
  if (swapSaid)
    say(swapSaid, 'on how many of its machines another model pays back sooner than the one in the table');
  const fastest = strongestAlsoFastest();
  if (!fastest.length) say('the strongest model a machine holds is never the fastest thing it can run', 'why a dearer machine takes longer to pay for itself');
  else
    problems.push(
      `/hardware/ says the strongest model a machine holds is never the fastest thing it can run, and on the ${shortHardwareLabel(fastest[0])} it is`,
    );

  // the lede promises the family order the table is built in
  const from = hwCells
    .filter((r) => r.includes('is-frontier'))
    .map((r) => Number((r.match(/from \$([\d,]+)/)?.[1] ?? '').replace(/,/g, '')) || Infinity);
  const outOfOrder = from.findIndex((x, i) => i > 0 && x < from[i - 1]);
  if (outOfOrder > 0) problems.push(`/hardware/ says its families are in price order and its ${numberWord(outOfOrder + 1)} heading opens under the one above it`);
  else say('Families are in order of what the cheapest of them costs', 'that its headings run from the cheapest family up');

  /* ---- the leaderboard ---- */
  const board = meta.find((p) => p.path === '/leaderboard/');
  if (!board) throw new Error('no leaderboard was written');
  const boardBody = board.html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
  const boardRows = boardBody.split('<tr').slice(1).map((r) => `<tr${r}`);
  const scoreIn = (r: string) => Number(r.match(/c-score[^>]*>[\s\S]*?<b>(\d+)<\/b>/)?.[1] ?? NaN);
  const openRows = boardRows.filter((r) => r.includes('c-gb'));
  const hostedRows = boardRows.filter((r) => r.includes('is-hosted'));

  if (!board.html.includes(`<p class="lede">${openRows.length} open-weight models`))
    problems.push(`/leaderboard/ prints ${openRows.length} rows of open models and does not open by counting them`);

  const best = openRows[0];
  const bestHosted = hostedRows[0];
  if (best && bestHosted) {
    const score = scoreIn(best);
    const hosted = scoreIn(bestHosted);
    const top = Math.max(...openRows.map(scoreIn));
    const topHosted = Math.max(...hostedRows.map(scoreIn));
    if (score !== top) problems.push(`/leaderboard/ heads its open rows with a model scored ${score} and carries one scored ${top} below it`);
    if (hosted !== topHosted) problems.push(`/leaderboard/ heads its hosted rows with a model scored ${hosted} and carries one scored ${topHosted} below it`);
    const id = best.match(/href="\/models\/([^/"]+)\//)?.[1] ?? '';
    const model = data.models.find((m) => m.id === id);
    const gb = best.match(/data-label="Weights">([^<]+)</)?.[1] ?? '';
    const claim = `the best open model here scores <b>${score}</b> — that is ${esc(model?.display_name ?? '')}, and it wants ${gb} of memory. The best hosted model scores <b>${hosted}</b>. That gap of ${hosted - score} points`;
    if (!board.html.includes(claim))
      problems.push(`/leaderboard/ does not open on its own top row: "${claim.replace(/<[^>]*>/g, '')}"`);
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      problems.length === 1
        ? '1 thing an index page says about its own table does not hold'
        : `${problems.length} things the index pages say about their own tables do not hold`,
    );
  }
  console.log(
    `  /hardware/ reads its own ${hwRows.length} rows back in its first three paragraphs — ${numberWord(onStep.size)} steps of model, the two ends of the pay-back column and the ${swap.beaten} machines another model pays back sooner on — and /leaderboard/ opens on the top row of each half of its table`,
  );
}

/**
 * Every head-to-head answers pay-back at one usage above the fold, and the section
 * below it answers the same question across the five levels the calculator names.
 * Two things can go quietly wrong there: a page can lose the section, and a figure a
 * machine is too slow to reach can print as though it were a race. Both stop the
 * build, on the machine pairs and on the model ones.
 *
 * A model head-to-head only has the section where one machine runs both models, which
 * is the same condition that gives it the side-by-side table above. Two of the 47 pairs
 * share no machine at the context the site assumes; they run both sections at the
 * shorter context where one machine does hold both, and checkMeetingPoint below is
 * what holds them to saying so.
 */

function checkPayback() {
  const levels = bestUsageLevels(data);
  const problems: string[] = [];
  const check = (path: string, heading: string, exempt = false) => {
    const html = meta.find((m) => m.path === path)?.html ?? '';
    const section = html.split(anchoredHeading(heading))[1]?.split('<h2')[0];
    if (!section) {
      if (!exempt) problems.push(`${path} does not say how much use it takes to pay back`);
      return 0;
    }
    const rows = (section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr>/g) ?? []).length;
    if (rows !== levels.length) problems.push(`${path} prices ${rows} levels of use, not the ${levels.length} the calculator names`);
    const capped = section.match(/its ceiling/g)?.length ?? 0;
    const explained = (section.match(/at most/g)?.length ?? 0) > 0;
    if (capped && !explained) problems.push(`${path} marks ${capped} figure${capped === 1 ? '' : 's'} as a ceiling without saying what the ceiling is`);
    return 1;
  };
  for (const [a, b] of hardwarePairs(data)) check(hardwareComparePath(a, b), 'How much use it takes to pay back');
  let priced = 0;
  for (const [a, b] of modelPairs(data)) {
    const path = modelComparePath(a, b);
    // no machine runs both, so there is no machine for either of them to pay for
    const noShared = !headingLike('Side by side on the ').test(meta.find((m) => m.path === path)?.html ?? '');
    priced += check(path, 'How much use it takes to pay for the machine', noShared);
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} head-to-head${problems.length === 1 ? '' : 's'} do not answer pay-back across the levels of use`);
  }
  const ceilings = meta.reduce((n, m) => n + (m.html.match(/its ceiling/g)?.length ?? 0), 0);
  console.log(`  ${hardwarePairs(data).length} machine and ${priced} model head-to-heads price pay-back at ${levels.length} levels of use, ${ceilings} figures capped by what a machine can generate`);
}

/**
 * Two model head-to-heads have no machine in common at 32k of context, so they used to
 * skip the like-for-like table and the pay-back-by-usage section that every other
 * comparison carries, and were the thinnest pages on the site at 409 and 504 words.
 * They are not thin because there is nothing to say: what puts the bigger model past
 * every machine is the cache, which shrinks with the context you ask for, and at 16k
 * one machine holds both. So those pages run the same two sections at that context.
 *
 * A page that quietly moved to a shorter context without saying so would be the worst
 * of both: figures that look like the ones above them and are not. The rule is that a
 * page running the race at a shorter context names that context in the heading, in the
 * assumptions, and in every calculator link those sections carry.
 */
function checkMeetingPoint() {
  const problems: string[] = [];
  let met = 0;
  for (const [a, b] of modelPairs(data)) {
    const path = modelComparePath(a, b);
    const html = meta.find((m) => m.path === path)?.html ?? '';
    const ra = runnersFor(a, data);
    const rb = runnersFor(b, data);
    if (cheapestRunsBoth(a, b, ra, rb)) continue;
    const meeting = meetAtShorterContext(a, b, data);
    if (!meeting) {
      // nothing here holds both at any context the calculator offers, so there is no
      // race to run and the page says only what each model needs
      if (headingLike('Side by side on the ').test(html)) problems.push(`${path} runs a side-by-side race on a machine that holds both at no context`);
      continue;
    }
    met++;
    const k = Math.round(meeting.ctx / 1024);
    if (!html.includes(anchoredHeading(`Side by side on the ${esc(shortHardwareLabel(meeting.shared.hw))} at ${k}k of context`)))
      problems.push(`${path} meets at ${k}k on the ${shortHardwareLabel(meeting.shared.hw)} and its heading does not say so`);
    if (!html.includes(`are at ${k}k of context instead`))
      problems.push(`${path} runs its race at ${k}k and the assumptions still claim ${Math.round(data.defaults.context.default_tokens / 1024)}k`);
    // a link that opens the calculator at the default context would land the reader on
    // the configuration the page has just said does not fit
    const sections = html.split(headingLike('Side by side on the '))[1]?.split(headingLike('Machines that run one'))[0] ?? '';
    const links = [...sections.matchAll(/href="\/\?([^"]+)"/g)].map((m) => unesc(m[1]));
    if (!links.length) problems.push(`${path} runs its race at ${k}k with no link into the calculator`);
    for (const q of links)
      if (!q.includes(`ctx=${meeting.ctx}`)) problems.push(`${path} links into the calculator at the wrong context: ${q}`);
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} head-to-head${problems.length === 1 ? '' : 's'} run a race at a context they do not name`);
  }
  console.log(`  ${met} model head-to-head${met === 1 ? '' : 's'} with no machine in common at 32k run the race at the context where one holds both`);
}

/**
 * The 7 head-to-heads where both machines hold the same models used to stop at
 * "memory is not what separates them", which was true at 32k and left the next
 * question open. Memory can still separate two machines further up the context,
 * because the cache grows with every token you keep. The rule this holds them
 * to: a page whose two machines differ nowhere names no models and says so, and
 * a page where they do differ names every model they differ on, with the longest
 * context each machine holds it at, worked out again here from the data rather
 * than read back off the page.
 */
function checkHeadroom() {
  const problems: string[] = [];
  let named = 0;
  let flat = 0;
  for (const [a, b] of hardwarePairs(data)) {
    const st = defaultState(data);
    const va = computeView({ ...st, hw: a.id }, data);
    const vb = computeView({ ...st, hw: b.id }, data);
    // the other 53 pages answer with the models one machine holds and the other does not,
    // and checkSharedHeadroom() holds the second half of their answer
    if (runsOnlyOn(va, vb).length || runsOnlyOn(vb, va).length) continue;
    const path = hardwareComparePath(a, b);
    const html = meta.find((m) => m.path === path)?.html ?? '';
    const rows = contextHeadroom(va.rows.map((r) => r.model), a, b, data);
    const section = html.split(anchoredHeading('The same models, not to the same length'))[1]?.split('<h2')[0] ?? '';
    if (!rows.length) {
      flat++;
      if (section) problems.push(`${path} holds both machines to the same length everywhere and still claims a difference`);
      // a same-silicon pair says it under its own heading, where the equal memory is
      // one line of a longer answer rather than the whole of the finding
      const saidIt = sameSilicon(a, b)
        ? html.includes(anchoredHeading('The same machine inside'))
        : html.includes(anchoredHeading('Memory is not what separates them'));
      if (!saidIt) problems.push(`${path} does not say that memory separates the two machines nowhere`);
      if (!html.includes('there is no model one holds and the other does not')) problems.push(`${path} does not say the two machines hold the same models at every context`);
      continue;
    }
    named++;
    if (!section) {
      problems.push(`${path} takes ${rows.length} model${rows.length === 1 ? '' : 's'} further on one machine than the other and names none of them`);
      continue;
    }
    const printed = (section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr>/g) ?? []).length;
    if (printed !== rows.length) problems.push(`${path} lists ${printed} models where the two machines reach different lengths, not the ${rows.length} they do`);
    for (const r of rows) {
      if (!section.includes(`>${esc(r.model.display_name)}</a>`)) problems.push(`${path} does not name ${r.model.display_name}, which the two machines take to different lengths`);
      for (const tokens of [r.a, r.b])
        if (tokens !== null && !section.includes(`<td>${ctxLabel(tokens)}</td>`))
          problems.push(`${path} does not print ${ctxLabel(tokens)}, the longest one of the machines holds ${r.model.display_name} at`);
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} head-to-head${problems.length === 1 ? '' : 's'} do not say what the memory they do not share buys`);
  }
  console.log(`  ${named + flat} head-to-heads between machines holding the same models: ${named} name what the spare memory buys in context, ${flat} that it buys nothing`);
}

/**
 * The mirror of checkHeadroom(), for the 53 pages it skips. Where one machine holds models
 * the other cannot, the page names those models and then says what the same memory buys on
 * the models the two machines share, which is length. The figures in that sentence are easy
 * to get subtly wrong — the wrong machine named as the roomier one, a count that drifts from
 * the data, a window that is not the longest the calculator offers — so every one of them is
 * worked out again here from the data rather than read back off the page. The rule: a page
 * with an extra-models section says it when at least one shared model reaches different
 * lengths, says nothing when none does, and no other page says it at all.
 */
function checkSharedHeadroom() {
  const problems: string[] = [];
  let said = 0;
  let silent = 0;
  const MARK = '<p>The extra memory buys context as well.';
  for (const [a, b] of hardwarePairs(data)) {
    const st = defaultState(data);
    const va = computeView({ ...st, hw: a.id }, data);
    const vb = computeView({ ...st, hw: b.id }, data);
    const extraA = runsOnlyOn(va, vb);
    const extraB = runsOnlyOn(vb, va);
    const path = hardwareComparePath(a, b);
    const html = meta.find((m) => m.path === path)?.html ?? '';
    const para = html.split(MARK)[1]?.split('</p>')[0] ?? '';
    if (!extraA.length && !extraB.length) {
      // these say it under their own heading, in the words checkHeadroom() holds them to
      if (para) problems.push(`${path} holds the same models on both machines and still claims the extra memory buys context`);
      continue;
    }
    const [roomier, tighter, tighterView] = extraA.length >= extraB.length ? [a, b, vb] : [b, a, va];
    if ((roomier.usable_memory_gb ?? 0) < (tighter.usable_memory_gb ?? 0))
      problems.push(`${path} names the ${shortHardwareLabel(roomier)} as the roomier machine, and it has the less usable memory of the two`);
    const rows = sharedHeadroom(roomier, tighter, tighterView, data);
    const widest = widestHeadroom(rows);
    if (!rows.length || !widest) {
      silent++;
      if (para) problems.push(`${path} takes every shared model to the same length on both machines and still claims the extra memory buys context`);
      continue;
    }
    said++;
    if (!para) {
      problems.push(`${path} takes ${rows.length} shared model${rows.length === 1 ? '' : 's'} further on the ${shortHardwareLabel(roomier)} and does not say so`);
      continue;
    }
    const shared = fitsOf(tighterView).length;
    if (!para.includes(`Of the ${shared} current models both machines hold`))
      problems.push(`${path} does not say the two machines share ${shared} models at ${Math.round(st.ctx / 1024)}k`);
    const counted = rows.length === 1 ? 'one runs' : `${rows.length} run`;
    if (!para.includes(`${counted} to a longer window on the ${esc(hardwareLabel(roomier))}`))
      problems.push(`${path} does not say that ${rows.length} of those reach a longer window on the ${shortHardwareLabel(roomier)}`);
    // the model named has to be the one whose two windows are furthest apart, and both of
    // its figures have to be the ones the data gives, not the pair of some other model
    if (!para.includes(`${esc(widest.model.display_name)} reaches ${ctxLabel(widest.a!)}</a> there against ${ctxLabel(widest.b!)} on the ${esc(hardwareLabel(tighter))}`))
      problems.push(`${path} does not name ${widest.model.display_name} at ${ctxLabel(widest.a!)} against ${ctxLabel(widest.b!)}, the widest gap between the two machines`);
    const link = esc(calcLink({ hw: roomier.id, model: widest.model.id, ctx: widest.a! }, data));
    if (!para.includes(`href="${link}"`))
      problems.push(`${path} does not open the calculator on ${widest.model.display_name} on the ${shortHardwareLabel(roomier)} at ${ctxLabel(widest.a!)}`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} head-to-head${problems.length === 1 ? '' : 's'} do not say what the extra memory buys on the models both machines hold`);
  }
  console.log(`  ${said + silent} head-to-heads where one machine holds models the other cannot: ${said} also say how much further the shared models go, ${silent} that they go no further`);
}

/**
 * Seven Strix Halo boxes carry the same GPU with the same memory at the same bandwidth,
 * and they sit $2,095 apart. A page putting two of them together is the one place on the
 * site where the interesting figure is the price and every other row is a tie, so it is
 * also the one place where the page could quietly say the wrong thing: print a gap that
 * is not the gap, or let the table's two speed cells read as a race between machines
 * that are the same part benchmarked twice.
 *
 * So this holds three claims. The pair really is the same GPU, memory and bandwidth in
 * the data. The money the page names is the money between the two prices. And no such
 * page calls one side faster than the other.
 */
function checkSameSilicon() {
  const problems: string[] = [];
  let pages = 0;
  for (const [a, b] of sameSiliconPairs(data)) {
    pages++;
    const path = hardwareComparePath(a, b);
    const html = meta.find((m) => m.path === path)?.html ?? '';
    if (!html) {
      problems.push(`${path} is a same-silicon pair with no page`);
      continue;
    }
    if (gpuPart(a) !== gpuPart(b) || a.unified_memory_gb !== b.unified_memory_gb || a.memory_bandwidth_gbs !== b.memory_bandwidth_gbs || a.usable_memory_gb !== b.usable_memory_gb)
      problems.push(`${path} pairs two machines that are not the same GPU, memory and bandwidth`);
    const gap = fmtUsd(Math.abs((a.price_usd ?? 0) - (b.price_usd ?? 0)), { cents: false });
    if (!html.includes(`the whole question on this page is the ${gap} between them`))
      problems.push(`${path} does not name ${gap}, the gap between its two prices`);
    if (unesc(html).includes('× faster'))
      problems.push(`${path} calls one of two identical parts faster than the other`);
    if (!html.includes(`${a.usable_memory_gb} GB of that memory to the GPU`))
      problems.push(`${path} does not say how much of the memory either machine leaves to the GPU`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} same-silicon head-to-head${problems.length === 1 ? '' : 's'} do not hold to the data`);
  }
  console.log(`  ${pages} head-to-heads between boxes built on the same GPU, memory and bandwidth, each naming the price between them and neither side faster`);
}

/**
 * A model page's table says what each machine does with the model at 32k of context.
 * That was the whole of it, and it left the question people actually ask next —
 * how long a window can this machine hold it at — to be guessed from the memory
 * figures on another page. The "Longest context" column answers it, and this is
 * what holds the column and the sentence above it to the data.
 *
 * Two ways it could go quietly wrong. A figure could drift from what fit() says,
 * which is the only thing that makes it worth printing. And the sentence could
 * claim a spread the table does not show, or miss one it does: on 32 of the 54
 * models the machines do reach different lengths, and on the rest they do not,
 * and those are opposite claims.
 *
 * The figure is also the way in, so there is a third: a page may not print one
 * length and send the reader to another, name the wrong machine or the wrong
 * model, or offer a way in to a length it has just said the machine does not
 * hold.
 */
function checkModelContexts() {
  const problems: string[] = [];
  let spread = 0;
  let level = 0;
  let links = 0;
  for (const m of data.models) {
    const perFamily = cheapestPerFamily(runnersFor(m, data));
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const section = sectionUnder(html, runnersHeading(m)) ?? '';
    if (!perFamily.length) {
      if (section) problems.push(`${path} has a machines table and no machine on the list runs it`);
      continue;
    }
    if (!section) {
      problems.push(`${path} does not say what machines run it`);
      continue;
    }
    const lengths = perFamily.map((r) => longestContext(m, r.hw, data));
    const rows = section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
    if (rows.length !== perFamily.length) {
      problems.push(`${path} lists ${rows.length} machines, not the ${perFamily.length} that run it`);
      continue;
    }
    rows.forEach((row, i) => {
      const want = lengths[i];
      const raw = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
      const cells = raw.map((c) => c.replace(/<[^>]*>/g, '').trim());
      const printed = cells[3];
      const should = want == null ? 'unknown' : ctxLabel(want);
      if (printed !== should)
        problems.push(`${path} prints ${printed || 'nothing'} as the longest context on the ${hardwareLabel(perFamily[i].hw)}, where it holds this model to ${should}`);
      // a machine may never be shown taking a model past its own published limit
      if (want != null && m.max_context_tokens != null && want > m.max_context_tokens)
        problems.push(`${path} takes the ${hardwareLabel(perFamily[i].hw)} to ${ctxLabel(want)}, past this model's own ${ctxLabel(m.max_context_tokens)} limit`);
      // The printed length is the way in, so it opens the calculator on this
      // machine, this model and that length, and a length no machine holds
      // offers no way in at all.
      const cell = raw[3] ?? '';
      if (want == null) {
        if (/<a /.test(cell)) problems.push(`${path} links a longest context on the ${hardwareLabel(perFamily[i].hw)}, which holds this model at no length`);
      } else {
        const href = esc(calcLink({ hw: perFamily[i].hw.id, model: m.id, ctx: want }, data));
        if (!cell.includes(`href="${href}"`))
          problems.push(`${path} prints ${should} on the ${hardwareLabel(perFamily[i].hw)} and does not open the calculator on it at that length`);
        else links++;
      }
    });
    const known = lengths.filter((c): c is number => c != null);
    const differ = known.length > 1 && new Set(known).size > 1;
    const claims = section.includes('but not to the same length');
    if (differ !== claims)
      problems.push(
        differ
          ? `${path} reaches ${new Set(known).size} different lengths across its machines and says they are the same`
          : `${path} says its machines reach different lengths, and they all stop at ${ctxLabel(known[0])}`,
      );
    if (differ) {
      spread++;
      for (const tokens of [Math.min(...known), Math.max(...known)])
        if (!section.includes(`>${ctxLabel(tokens)}<`) && !section.includes(` ${ctxLabel(tokens)};`) && !section.includes(` ${ctxLabel(tokens)},`) && !section.includes(` ${ctxLabel(tokens)}.`))
          problems.push(`${path} does not name ${ctxLabel(tokens)}, one end of what its machines reach`);
    } else level++;
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what model pages say about how far each machine takes the context`);
  }
  console.log(`  ${spread + level} model pages give each machine's longest context: ${spread} where the machines differ, ${level} where they do not`);
  console.log(`  ${links} of those lengths open the calculator on that machine and model at that length`);
}

/**
 * The mirror of checkModelContexts, from the machine's side. A machine page now
 * says how long a window it holds each model at, and which of those figures its
 * own memory is what stopped. Both are recomputed here from fit() rather than read
 * back off the page, because a stale figure would read as a measurement.
 *
 * The tag matters as much as the figure. A model that stops at 32k because the
 * machine is full says something about the machine; one that stops at 32k because
 * its own ceiling is 40k says nothing at all, and printing them alike would sell a
 * machine on a limit it did not set.
 */
function checkMachineContexts() {
  const problems: string[] = [];
  const longestOffered = Math.max(...data.defaults.context.options);
  let capped = 0;
  let free = 0;
  let links = 0;
  for (const hw of data.hardware) {
    const path = `/hardware/${hw.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const section = sectionUnder(html, runsHeading(hw)) ?? '';
    const view = computeView({ ...defaultState(data), hw: hw.id }, data);
    const shown = view.rows.filter((r) => r.fit.status === 'fits').slice(0, 12);
    if (!shown.length) {
      if (section) problems.push(`${path} has a table of what it runs and nothing on the list fits it`);
      continue;
    }
    if (!section) {
      problems.push(`${path} does not say what it runs`);
      continue;
    }
    const rows = section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
    if (rows.length !== shown.length) {
      problems.push(`${path} lists ${rows.length} models, not the ${shown.length} it shows`);
      continue;
    }
    const memory: string[] = [];
    rows.forEach((row, i) => {
      const m = shown[i].model;
      const want = longestContext(m, hw, data);
      const cell = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1])[4] ?? '';
      const printed = cell.replace(/<span class="c-quant">memory<\/span>/, '').replace(/<[^>]*>/g, '').trim();
      const should = want == null ? 'unknown' : ctxLabel(want);
      if (printed !== should)
        problems.push(`${path} prints ${printed || 'nothing'} as the longest context for ${m.display_name}, where this machine holds it to ${should}`);
      // a machine may never be shown taking a model past its own published limit
      if (want != null && m.max_context_tokens != null && want > m.max_context_tokens)
        problems.push(`${path} takes ${m.display_name} to ${ctxLabel(want)}, past that model's own ${ctxLabel(m.max_context_tokens)} limit`);
      const isMemory = want != null && contextCappedBy(m, want, data) === 'memory';
      const tagged = cell.includes('>memory<');
      if (isMemory !== tagged)
        problems.push(
          isMemory
            ? `${path} does not say that this machine's memory is what stops ${m.display_name} at ${should}`
            : `${path} blames this machine's memory for stopping ${m.display_name} at ${should}, which is that model's own limit or the end of the list`,
        );
      if (isMemory) memory.push(m.display_name);
      // The figure is the way in as well as the answer: it opens the calculator
      // on this machine, this model and that length. So a page may not print one
      // length and send the reader to another, and it may not offer a way in to a
      // length it has just said this machine does not hold.
      if (want == null) {
        if (/<a /.test(cell)) problems.push(`${path} links a longest context for ${m.display_name}, which it holds at no length`);
      } else {
        const href = esc(calcLink({ hw: hw.id, model: m.id, ctx: want }, data));
        if (!cell.includes(`href="${href}"`))
          problems.push(`${path} prints ${should} for ${m.display_name} and does not open the calculator on it at that length`);
        else links++;
      }
    });
    const claimsFree = section.includes('Memory never runs out first here');
    if (claimsFree === (memory.length > 0))
      problems.push(
        memory.length
          ? `${path} says memory never runs out first, and it stops ${memory.length} of the models it lists`
          : `${path} does not say that memory never runs out first, and on none of the models it lists does it`,
      );
    if (memory.length) {
      capped++;
      const shortest = shown
        .filter((r) => memory.includes(r.model.display_name))
        .sort((a, b) => longestContext(a.model, hw, data)! - longestContext(b.model, hw, data)!)[0];
      const at = ctxLabel(longestContext(shortest.model, hw, data)!);
      if (!section.includes(`On ${memoryCount(memory.length)} of the ${shown.length} below`))
        problems.push(`${path} does not say how many of the models it lists its own memory stops, which is ${memory.length} of ${shown.length}`);
      if (!section.includes(`${esc(shortest.model.display_name)} stops soonest, at ${at}`))
        problems.push(`${path} does not name ${shortest.model.display_name} at ${at}, the shortest window its memory leaves`);
    } else free++;
    // Only a page that actually takes a model to the end of the list may name it.
    const reaches = shown.some((r) => longestContext(r.model, hw, data) === longestOffered);
    if (reaches !== section.includes(`${ctxLabel(longestOffered)}, where the calculator's list ends`))
      problems.push(
        reaches
          ? `${path} does not name ${ctxLabel(longestOffered)}, which it takes at least one model to`
          : `${path} names ${ctxLabel(longestOffered)} as somewhere its models reach, and it takes none of them there`,
      );
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what machine pages say about how far they take the context`);
  }
  console.log(`  ${capped + free} machine pages say how far they take each model: ${capped} where their own memory stops one, ${free} where it never does`);
  console.log(`  ${links} of those lengths open the calculator on that machine and model at that length`);
}

/**
 * The mirror of `checkShorterFits`, on the model pages. The same 45 rows say
 * something different from this side: not "the machine runs one more model" but
 * "the model runs on a cheaper machine than this page names", which on 12 of the
 * 16 pages contradicts the headline figure in the answer box unless the page says
 * so. So every row is recomputed from fit() here rather than read back off the
 * page, and the check holds both sides: a page with machines to name must name
 * them all, in order, at the right window and the right footprint; a page with
 * none may claim none; no machine may appear in both tables; and the answer box
 * may only promise a cheaper machine where there is one.
 */
function checkShorterMachines() {
  const problems: string[] = [];
  const ctx = data.defaults.context.default_tokens;
  let pages = 0;
  let rows = 0;
  let links = 0;
  let cheaper = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const runners = runnersFor(m, data);
    const want = runners.length ? machinesShorter(m, data) : [];
    const found = html.match(/<h2\b[^>]*>(\w+) more machines?, at a shorter window<\/h2>([\s\S]*?)(?=<h2\b|<\/article>)/);
    // the answer box only promises a cheaper machine where the cheapest of these
    // undercuts the cheapest machine the page's own table names
    const undercuts =
      want[0] != null && want[0].hw.price_usd != null && runners[0]?.hw.price_usd != null && want[0].hw.price_usd < runners[0].hw.price_usd;
    const promised = html.includes('Cheaper at a shorter window');
    if (undercuts && !promised) problems.push(`${path} runs on a machine cheaper than the one it calls cheapest and does not say so in its answer box`);
    if (!undercuts && promised) problems.push(`${path} promises a cheaper machine at a shorter window, and there is none`);
    if (undercuts) {
      cheaper++;
      if (!html.includes(`<a href="/hardware/${esc(want[0].hw.id)}/">${esc(hardwareLabel(want[0].hw))}</a> at ${priceWithScope(want[0].hw)}, which holds it at ${ctxLabel(want[0].ctx)}`))
        problems.push(`${path} does not name the ${hardwareLabel(want[0].hw)} at ${ctxLabel(want[0].ctx)} as the cheaper machine in its answer box`);
    }
    if (!want.length) {
      if (found) problems.push(`${path} names machines that hold it at a shorter window, and there are none`);
      continue;
    }
    if (!found) {
      problems.push(`${path} is held by ${want.length} more machine${want.length === 1 ? '' : 's'} at a shorter window and does not say so`);
      continue;
    }
    pages++;
    if (found[1] !== sentenceCase(numberWord(want.length)))
      problems.push(`${path} heads that section "${found[1]} more", where ${want.length} machines hold it at a shorter window`);
    // the paragraph above the table carries two figures of its own: what the model
    // needs at the context everything above is priced at, which is what makes the
    // column beside it mean anything, and the price the page's own table starts at,
    // which is the whole point of the section where a shorter window undercuts it
    if (!found[2].includes(`needs ${fmtGb((m.weights_gb ?? 0) + (kvCacheGb(m, ctx) ?? 0))}.`))
      problems.push(`${path} does not say it needs ${fmtGb((m.weights_gb ?? 0) + (kvCacheGb(m, ctx) ?? 0))} at ${ctxLabel(ctx)} above that table`);
    if (!found[2].includes(`starts at ${priceWithScopeText(runners[0].hw)}.`))
      problems.push(`${path} does not say its own table starts at ${priceWithScopeText(runners[0].hw)} above that table`);
    const listed = found[2].match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
    if (listed.length !== want.length) {
      problems.push(`${path} lists ${listed.length} machines that hold it at a shorter window, not the ${want.length} there are`);
      continue;
    }
    const alreadyListed = new Set(runners.map((r) => r.hw.id));
    listed.forEach((row, i) => {
      const r = want[i];
      rows++;
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
      const text = (c: string) => (c ?? '').replace(/<span class="c-quant">[\s\S]*?<\/span>/g, '').replace(/<[^>]*>/g, '').trim();
      if (alreadyListed.has(r.hw.id))
        problems.push(`${path} lists ${hardwareLabel(r.hw)} as holding it only at a shorter window, where it holds it at ${ctxLabel(ctx)}`);
      if (!(cells[0] ?? '').includes(`href="/hardware/${esc(r.hw.id)}/"`))
        problems.push(`${path} does not name ${hardwareLabel(r.hw)} in the row that holds it at ${ctxLabel(r.ctx)}`);
      if ((cells[1] ?? '').trim() !== priceWithScope(r.hw))
        problems.push(`${path} prints ${text(cells[1]) || 'nothing'} as the price of ${hardwareLabel(r.hw)}, which is ${priceWithScopeText(r.hw)}`);
      if (text(cells[2]) !== ctxLabel(r.ctx))
        problems.push(`${path} prints ${text(cells[2]) || 'nothing'} as the longest window ${hardwareLabel(r.hw)} holds it at, where it holds it to ${ctxLabel(r.ctx)}`);
      if (text(cells[3]) !== fmtGb(r.needGb))
        problems.push(`${path} prints ${text(cells[3]) || 'nothing'} as what it needs on ${hardwareLabel(r.hw)} at ${ctxLabel(r.ctx)}, where it needs ${fmtGb(r.needGb)}`);
      // the window is the way in as well as the answer, and it may only open one
      // that machine actually holds
      const href = esc(calcLink({ hw: r.hw.id, model: m.id, ctx: r.ctx }, data));
      if (!(cells[2] ?? '').includes(`href="${href}"`))
        problems.push(`${path} prints ${ctxLabel(r.ctx)} for ${hardwareLabel(r.hw)} and does not open the calculator on it at that window`);
      else links++;
    });
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what model pages say about the machines that hold them at a shorter window`);
  }
  console.log(`  ${pages} model pages name ${rows} machines that hold them below ${ctxLabel(ctx)}, ${cheaper} of them cheaper than the page's own cheapest`);
  console.log(`  ${links} of those windows open the calculator on that machine and model at that window`);
}

/**
 * The site prices everything at one context, and for a long time that context
 * decided what a machine was said to run. It is a setting, not a property of the
 * hardware: 33 machine-and-model pairs miss at that length and fit at a shorter
 * one, and a page that leaves them out tells a reader the machine cannot run a
 * model it can. So every figure in the section that says so is recomputed from
 * fit() here rather than read back off the page, and both sides are held: a page
 * that has models to name must name them all, and a page that has none may not
 * claim any.
 */
/**
 * The section on the machines that miss a model makes three claims a reader
 * cannot check without the data: that each machine listed holds the model at no
 * window at all, that the weights alone are what stops them where the page says
 * so, and that the last column is the strongest model each one does hold. All
 * three are recomputed here, on the words the page actually shipped, because the
 * section exists on the pages with the least else on them: a wrong figure there
 * is the whole page.
 */
function checkMissedMachines() {
  const problems: string[] = [];
  const ctx = data.defaults.context.default_tokens;
  const shortest = Math.min(...data.defaults.context.options);
  let pages = 0;
  let rows = 0;
  let links = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const want = cheapestPerFamily(runnersFor(m, data)).length <= 1 ? missedMachines(m, data) : [];
    const found = sectionUnder(html, missedHeading(m));
    if (!want.length) {
      if (found != null) problems.push(`${path} lists the machines that miss it, and it is not a model one machine runs`);
      continue;
    }
    if (found == null) {
      problems.push(`${path} is a model one machine runs and says nothing about the ${want.length} families that miss it`);
      continue;
    }
    pages++;
    const section = found;
    // the claim that a shorter window cannot close the gap, which is only true
    // where the weights on their own are bigger than the memory
    const weightsAlone = m.weights_gb != null && want.every((r) => r.hw.usable_memory_gb != null && m.weights_gb! > r.hw.usable_memory_gb!);
    const said = section.includes('of weights are larger than the usable memory in every one of them');
    if (weightsAlone !== said)
      problems.push(
        weightsAlone
          ? `${path} does not say that its weights alone are larger than the memory in every machine that misses it, which they are`
          : `${path} says its weights alone are larger than the memory in every machine that misses it, and on at least one they are not`,
      );
    const listed = section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
    if (listed.length !== want.length) {
      problems.push(`${path} lists ${listed.length} machines that miss it, not the ${want.length} families there are`);
      continue;
    }
    listed.forEach((row, i) => {
      const r = want[i];
      rows++;
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
      const text = (c: string) => (c ?? '').replace(/<span class="c-quant">[\s\S]*?<\/span>/g, '').replace(/<[^>]*>/g, '').trim();
      // the row is only in this table because the machine holds it nowhere
      if (longestContext(m, r.hw, data) != null)
        problems.push(`${path} lists ${hardwareLabel(r.hw)} as holding it at no window, where it holds it at ${ctxLabel(longestContext(m, r.hw, data)!)}`);
      if (!(cells[0] ?? '').includes(`href="/hardware/${esc(r.hw.id)}/"`))
        problems.push(`${path} does not name ${hardwareLabel(r.hw)} in the row that misses it by ${fmtGb1(r.shortGb)}`);
      if ((cells[1] ?? '').trim() !== priceWithScope(r.hw))
        problems.push(`${path} prints ${text(cells[1]) || 'nothing'} as the price of ${hardwareLabel(r.hw)}, which is ${priceWithScopeText(r.hw)}`);
      if (text(cells[2]) !== fmtGb1(r.hw.usable_memory_gb))
        problems.push(`${path} prints ${text(cells[2]) || 'nothing'} as the usable memory of ${hardwareLabel(r.hw)}, which has ${fmtGb1(r.hw.usable_memory_gb)}`);
      if (text(cells[3]) !== fmtGb1(r.shortGb))
        problems.push(`${path} prints ${text(cells[3]) || 'nothing'} as what ${hardwareLabel(r.hw)} is short by at ${ctxLabel(shortest)}, where it is short ${fmtGb1(r.shortGb)}`);
      const alt = strongestThatFits(r.hw, ctx);
      if (alt && !(cells[4] ?? '').includes(`href="/models/${esc(alt.id)}/"`))
        problems.push(`${path} does not name ${alt.display_name} as the strongest model ${hardwareLabel(r.hw)} holds`);
      if (i > 0 && r.shortGb < want[i - 1].shortGb) problems.push(`${path} lists the machines that miss it out of order at ${hardwareLabel(r.hw)}`);
    });
    // the way out of the section: the nearest machine on the model it does run
    const alt = strongestThatFits(want[0].hw, ctx);
    if (alt) {
      const href = esc(calcLink({ hw: want[0].hw.id, model: alt.id }, data));
      if (!section.includes(`href="${href}"`))
        problems.push(`${path} does not open the calculator on the ${hardwareLabel(want[0].hw)} with ${alt.display_name}, the model it does hold`);
      else links++;
    }
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what model pages say about the machines that miss them`);
  }
  console.log(`  ${pages} model pages one machine runs name ${rows} machines that miss them, one per family, with how far short each falls and what it holds instead`);
  console.log(`  ${links} of those pages open the calculator on the nearest machine with the model it does hold`);
}

function checkShorterFits() {
  const problems: string[] = [];
  const ctx = data.defaults.context.default_tokens;
  let pages = 0;
  let links = 0;
  for (const hw of data.hardware) {
    const path = `/hardware/${hw.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const view = computeView({ ...defaultState(data), hw: hw.id }, data);
    const want = fitsShorter(hw, view.rows.map((r) => r.model), data);
    const found = html.match(/<h2\b[^>]*>(\w+) more, at a shorter window<\/h2>([\s\S]*?)(?=<h2\b|<\/article>)/);
    const claimed = html.includes(`more if you keep the window shorter than ${ctxLabel(ctx)}`);
    if (!want.length) {
      if (found) problems.push(`${path} names models it holds at a shorter window, and there are none`);
      if (claimed) problems.push(`${path} counts models it holds at a shorter window in its opening line, and there are none`);
      continue;
    }
    if (!claimed) problems.push(`${path} does not say in its opening line that ${want.length} more models fit at a shorter window`);
    else if (!html.includes(`, and ${numberWord(want.length)} more if you keep the window shorter than ${ctxLabel(ctx)}`))
      problems.push(`${path} does not count the ${want.length} models it holds at a shorter window correctly in its opening line`);
    if (!found) {
      problems.push(`${path} holds ${want.length} more models at a shorter window and does not say so`);
      continue;
    }
    pages++;
    if (found[1] !== sentenceCase(numberWord(want.length)))
      problems.push(`${path} heads that section "${found[1]} more", where ${want.length} models fit at a shorter window`);
    const rows = found[2].match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
    if (rows.length !== want.length) {
      problems.push(`${path} lists ${rows.length} models it holds at a shorter window, not the ${want.length} it does`);
      continue;
    }
    rows.forEach((row, i) => {
      const r = want[i];
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
      const text = (c: string) => (c ?? '').replace(/<span class="c-quant">[\s\S]*?<\/span>/g, '').replace(/<[^>]*>/g, '').trim();
      if (!(cells[0] ?? '').includes(`href="/models/${esc(r.model.id)}/"`))
        problems.push(`${path} does not name ${r.model.display_name} in the row it holds at ${ctxLabel(r.ctx)}`);
      if (text(cells[1]) !== ctxLabel(r.ctx))
        problems.push(`${path} prints ${text(cells[1]) || 'nothing'} as the longest window it holds ${r.model.display_name} at, where it holds it to ${ctxLabel(r.ctx)}`);
      if (text(cells[2]) !== fmtGb(r.needGb))
        problems.push(`${path} prints ${text(cells[2]) || 'nothing'} as what ${r.model.display_name} needs at ${ctxLabel(r.ctx)}, where it needs ${fmtGb(r.needGb)}`);
      if (text(cells[3]) !== fmtGb(r.needAtDefaultGb))
        problems.push(`${path} prints ${text(cells[3]) || 'nothing'} as what ${r.model.display_name} needs at ${ctxLabel(ctx)}, where it needs ${fmtGb(r.needAtDefaultGb)}`);
      // the window is the way in as well as the answer, and it may only open one
      // this machine actually holds
      const href = esc(calcLink({ hw: hw.id, model: r.model.id, ctx: r.ctx }, data));
      if (!(cells[1] ?? '').includes(`href="${href}"`))
        problems.push(`${path} prints ${ctxLabel(r.ctx)} for ${r.model.display_name} and does not open the calculator on it at that window`);
      else links++;
    });
  }

  // the model side: a model nothing holds at the default context, on the machine
  // that holds it once the window is shorter
  let models = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const runners = runnersFor(m, data);
    const heading = [...html.matchAll(/<h2\b[^>]*>[^<]* fits at (\d+k) of context<\/h2>([\s\S]*?)(?=<h2\b|<\/article>)/g)][0] ?? null;
    if (runners.length) {
      if (heading) problems.push(`${path} says the window is what stops it, and machines here run it at ${ctxLabel(ctx)}`);
      continue;
    }
    let want: { ctx: number; hw: Hardware } | null = null;
    for (const shorter of [...data.defaults.context.options].filter((c) => c < ctx).sort((a, b) => b - a)) {
      const found = cheapestPerFamily(runnersFor(m, data, { ctx: shorter }));
      if (found.length) { want = { ctx: shorter, hw: found[0].hw }; break; }
    }
    if (!want) {
      if (heading) problems.push(`${path} says a shorter window makes it fit, and no machine here holds it at any length`);
      continue;
    }
    if (!heading) {
      problems.push(`${path} says nothing runs it, and the ${hardwareLabel(want.hw)} holds it at ${ctxLabel(want.ctx)}`);
      continue;
    }
    models++;
    if (heading[1] !== ctxLabel(want.ctx))
      problems.push(`${path} says it fits at ${heading[1]}, where the longest window a machine here holds it at is ${ctxLabel(want.ctx)}`);
    if (!heading[2].includes(esc(hardwareLabel(want.hw))))
      problems.push(`${path} does not name the ${hardwareLabel(want.hw)}, the cheapest machine that holds it at ${ctxLabel(want.ctx)}`);
    const href = esc(calcLink({ hw: want.hw.id, model: m.id, ctx: want.ctx }, data));
    if (!heading[2].includes(`href="${href}"`))
      problems.push(`${path} does not open the calculator on the ${hardwareLabel(want.hw)} at ${ctxLabel(want.ctx)}`);
    else links++;
  }

  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what the pages say about a shorter window`);
  }
  console.log(`  ${pages} machine pages name the models they hold below ${ctxLabel(ctx)}, ${models} model page${models === 1 ? '' : 's'} the machine that holds them there`);
  console.log(`  ${links} of those windows open the calculator on that machine and model at that window`);
}

function checkArticles() {
  // English picks the article from the sound, so a page opening "Can a NVIDIA…"
  // reads as a typo on its own first line. indefiniteArticle() knows which
  // names are spelt out letter by letter; this is what holds the pages to it.
  // the index at /hardware/ is a list rather than a machine, so it is not one of these
  const machines = meta.filter((p) => p.path.startsWith('/hardware/') && p.path !== '/hardware/');
  const opened = machines.map((p) => ({
    path: p.path,
    h1: p.html.match(/<h1>Can (an?) ([^<]+?) run local LLMs\?<\/h1>/),
  }));
  const problems = opened.flatMap(({ path, h1 }) => {
    if (!h1) return [`  ${path} does not open by asking whether the machine runs local LLMs`];
    const want = indefiniteArticle(h1[2]);
    return h1[1] === want ? [] : [`  ${path} opens "Can ${h1[1]} ${h1[2]}", which wants "${want}"`];
  });
  if (problems.length) {
    console.error(problems.slice(0, 5).join('\n'));
    throw new Error(`${problems.length} machine pages open with the wrong article`);
  }
  const an = opened.filter(({ h1 }) => h1![1] === 'an').length;
  console.log(`  ${machines.length} machine pages open on their own name, ${an} of them with "an"`);
}

/**
 * A machine page lists the twelve strongest models that fit it, in index-class
 * order, and everything else it runs sat below the cut as a number. On the
 * largest machines that number was twenty-six, so a page answering "what does
 * this run?" named eighteen models and left the reader to open the calculator
 * and find out about the rest. The note under the table names every one of
 * them now. The rule this holds is the one the note was always written to:
 * if a model fits a machine, that machine's page links it, whether it made
 * the table or not.
 */
function checkHiddenModels() {
  const problems: string[] = [];
  let named = 0;
  let unnamed = 0;
  for (const hw of data.hardware) {
    const path = `/hardware/${hw.id}/`;
    const page = meta.find((p) => p.path === path);
    if (!page) throw new Error(`no page written for ${path}`);
    for (const r of fitsOn(hw)) {
      const href = `/models/${r.model.id}/`;
      if (page.links.includes(href)) {
        named++;
        if (r.model.frontier_equivalent?.score == null) unnamed++;
      } else problems.push(`${path} does not link ${href}, a model that fits it`);
    }
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model${problems.length === 1 ? ' fits a machine whose page does' : 's fit a machine whose page does'} not link it`);
  }
  console.log(`  ${named} machine-and-model pairs, every one of them a link on the machine's page, ${unnamed} of them unscored`);
}

/**
 * The model page's table is one machine per family, and the sentence under it
 * says which of the others hold the model too. That sentence is a claim about
 * every machine on the site — that inside a family memory alone decides, and
 * that the line falls at a named size — so it is read back out of the shipped
 * page here and turned into a set of machines, rather than being recomputed by
 * the function that wrote it. The set it describes has to be exactly the set
 * that holds the model: a family left out, a floor a size too low or a size too
 * high all come back as a difference, named.
 */
function checkFamilyReach() {
  const problems: string[] = [];
  const ctx = data.defaults.context.default_tokens;
  const families = new Map<string, Hardware[]>();
  for (const hw of data.hardware) families.set(hw.family, [...(families.get(hw.family) ?? []), hw]);
  // the reverse of familyNoun(), built from the data so a new family cannot slip past
  const byNoun = new Map([...families.keys()].map((f) => [familyNoun(f), f] as const));
  const nouns = [...byNoun.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const list = `(?:${nouns.join('|')})(?:(?:, | and )(?:${nouns.join('|')}))*`;
  let pages = 0;
  let covered = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const held = machinesThatHold(m, data, ctx);
    const rows = cheapestPerFamily(runnersFor(m, data)).length;
    // the paragraph ends with the link to where every machine is priced, which
    // checkMachineIndex() holds; this guard is about the counting in front of it
    const para = html.match(/<p>((?:The table is the cheapest machine in each family|All \d+ machines on this site run it)[\s\S]*?)<\/p>/);
    const found = para && [para[0], para[1].endsWith(machineIndexLine()) ? para[1].slice(0, -machineIndexLine().length).trimEnd() : para[1]];
    if (!rows) {
      if (found) problems.push(`${path} says which machines run it and has no table of machines at all`);
      continue;
    }
    if (!found) {
      problems.push(`${path} lists ${rows} machine${rows === 1 ? '' : 's'} and does not say which of the other ${data.hardware.length - rows} run it`);
      continue;
    }
    pages++;
    const said = found[1];
    if (held.length === data.hardware.length) {
      if (!said.startsWith(`All ${data.hardware.length} machines on this site run it at ${ctxLabel(ctx)}`))
        problems.push(`${path} is held by all ${data.hardware.length} machines at ${ctxLabel(ctx)} and does not say so`);
      else if (!said.includes(`not just the ${rows === 1 ? 'one' : numberWord(rows)} in the table`))
        problems.push(`${path} miscounts its own table, which has ${rows} row${rows === 1 ? '' : 's'}`);
      else covered += held.length;
      continue;
    }
    const counted = said.match(/: (\d+) of the (\d+) machines on this site hold it at (\d+k)\./);
    if (!counted) {
      problems.push(`${path} does not count the machines that hold it`);
      continue;
    }
    if (Number(counted[1]) !== held.length || Number(counted[2]) !== data.hardware.length || counted[3] !== ctxLabel(ctx))
      problems.push(`${path} says ${counted[1]} of ${counted[2]} machines hold it at ${counted[3]}, where ${held.length} of ${data.hardware.length} do at ${ctxLabel(ctx)}`);
    // every clause turned back into the machines it names
    const tail = said.split('so that is ')[1]?.replace(/\.$/, '') ?? '';
    const claimed = new Set<string>();
    let rest = tail;
    let ok = true;
    while (rest.length) {
      const whole = rest.match(new RegExp(`^every (${list}) at any size`));
      const floor = rest.match(new RegExp(`^every (${list}) with (\\d+)GB or more`));
      const one = rest.match(/^the (.+?)(?=, every | and every |, the | and the |$)/);
      if (whole) {
        for (const noun of whole[1].split(/, | and /)) for (const hw of families.get(byNoun.get(noun)!) ?? []) claimed.add(hw.id);
        rest = rest.slice(whole[0].length);
      } else if (floor) {
        const gb = Number(floor[2]);
        for (const noun of floor[1].split(/, | and /))
          for (const hw of families.get(byNoun.get(noun)!) ?? []) if (hw.unified_memory_gb >= gb) claimed.add(hw.id);
        rest = rest.slice(floor[0].length);
      } else if (one) {
        const hw = data.hardware.find((h) => shortHardwareLabel(h) === one[1]);
        if (!hw) {
          problems.push(`${path} names "${one[1]}", which is no machine on this site`);
          ok = false;
          break;
        }
        claimed.add(hw.id);
        rest = rest.slice(one[0].length);
      } else {
        problems.push(`${path} says "${rest}" of the machines that run it, which is not a claim this guard can read`);
        ok = false;
        break;
      }
      rest = rest.replace(/^(, | and )/, '');
    }
    if (!ok) continue;
    const want = new Set(held.map((hw) => hw.id));
    const missing = [...want].filter((id) => !claimed.has(id));
    const extra = [...claimed].filter((id) => !want.has(id));
    if (missing.length)
      problems.push(`${path} leaves out ${missing.length} machine${missing.length === 1 ? '' : 's'} that hold${missing.length === 1 ? 's' : ''} it, ${missing.slice(0, 3).join(', ')}`);
    if (extra.length)
      problems.push(`${path} claims ${extra.length} machine${extra.length === 1 ? '' : 's'} that do${extra.length === 1 ? 'es' : ''} not hold it, ${extra.slice(0, 3).join(', ')}`);
    if (!missing.length && !extra.length) covered += claimed.size;
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model page${problems.length === 1 ? '' : 's'} describe the machines that run them wrongly`);
  }
  console.log(`  ${pages} model pages say which machines run them, ${covered} machine-and-model pairs covered by a rule the data agrees with`);
}

/**
 * The head-to-heads between a model and the current one of its family nearest it in
 * size. Every other model comparison on this site is two models a reader is choosing
 * between; these are two a reader already owns one of, so the page carries a section
 * the others do not and this holds it to the data.
 *
 * Six claims, and the reason each is here is that the opposite claim is just as easy to
 * write. The pair is really one family, one shape and one generation apart, and no
 * current model of that family and shape is nearer in size than the one the page names,
 * because "nearest" is the whole of why these two are on a page together. The sizes and
 * the score are the data's. The memory sentence says less, more or the same in the
 * direction the figures actually fall — a newer model can be larger on disk and still
 * ask less of the machine, and it may be the other way round. The machine counts are
 * recomputed rather than read from the sentence that printed them. And both models'
 * pages name the match-up in the words that say which side of it they are.
 */
function checkModelGenerations() {
  const problems: string[] = [];
  const heading = anchoredHeading('What the newer model changes');
  const pairs = modelGenerationPairs(data);
  const considered = machinesConsidered(data).length;
  const isMoe = (m: Model) => m.active_params_b != null && m.active_params_b < m.params_b;
  const needAt = (m: Model) => rowFor(computeView({ ...defaultState(data), model: m.id }, data), m)?.fit.needGb ?? null;
  let lighter = 0;
  for (const [old, now] of pairs) {
    const path = modelComparePath(old, now);
    const html = meta.find((m) => m.path === path)?.html ?? '';
    if (!html) {
      problems.push(`${path} is a model generation pair with no page`);
      continue;
    }
    const section = html.split(heading)[1]?.split('<h2')[0] ?? '';
    if (!section) {
      problems.push(`${path} is a generation pair and does not say what the newer model changes`);
      continue;
    }
    const text = unesc(section);

    if (old.generation !== 'legacy' || (now.generation ?? 'current') !== 'current' || old.family !== now.family || isMoe(old) !== isMoe(now))
      problems.push(`${path} is not one family, one shape and one generation apart`);
    const gap = Math.abs(now.params_b - old.params_b);
    const nearer = data.models.filter(
      (c) =>
        c.family === old.family &&
        (c.generation ?? 'current') === 'current' &&
        isMoe(c) === isMoe(old) &&
        c.frontier_equivalent?.score != null &&
        Math.abs(c.params_b - old.params_b) < gap,
    );
    if (nearer.length)
      problems.push(`${path} calls ${now.display_name} the current ${old.family} nearest ${old.display_name} in size, where ${nearer[0].display_name} is nearer`);
    const ratio = Math.max(old.params_b, now.params_b) / Math.min(old.params_b, now.params_b);
    if (ratio > MODEL_GENERATION_SIZE_RATIO)
      problems.push(`${path} sets ${fmtNum(old.params_b, 1)}B against ${fmtNum(now.params_b, 1)}B, which is not a swap anybody makes`);
    const sizes =
      fmtNum(now.params_b, 1) === fmtNum(old.params_b, 1)
        ? `of the same size, ${fmtNum(now.params_b, 1)}B`
        : `nearest it in size, ${fmtNum(now.params_b, 1)}B against ${fmtNum(old.params_b, 1)}B`;
    if (!text.includes(sizes)) problems.push(`${path} does not say the sizes the data gives: ${sizes}`);

    const [so, sn] = [old.frontier_equivalent?.score ?? null, now.frontier_equivalent?.score ?? null];
    if (so != null && sn != null) {
      const claim =
        sn > so
          ? `scores ${sn} where ${old.display_name} scores ${so}`
          : sn === so
            ? `puts both at ${sn}`
            : `scores ${sn}, below ${old.display_name}'s ${so}`;
      if (!text.includes(claim)) problems.push(`${path} does not place the two on the index as the data does: ${claim}`);
      if (sn <= so && text.includes(`scores ${sn} where`))
        problems.push(`${path} reads as if ${now.display_name} scores higher, where the data does not say so`);
    }

    const [needOld, needNow] = [needAt(old), needAt(now)];
    if (needOld != null && needNow != null) {
      const same = fmtGb(needOld) === fmtGb(needNow);
      const asks = same ? 'Both ask the same of the machine' : needNow < needOld ? 'It asks less of the machine' : 'It asks more of the machine';
      if (!text.includes(asks)) problems.push(`${path} does not say what ${now.display_name} asks of the machine: ${asks}`);
      for (const wrong of ['It asks less of the machine', 'It asks more of the machine', 'Both ask the same of the machine'].filter((w) => w !== asks))
        if (text.includes(wrong)) problems.push(`${path} says "${wrong}" where the data has ${fmtGb(needNow)} against ${fmtGb(needOld)}`);
      if (!text.includes(fmtGb(needNow)) || !text.includes(fmtGb(needOld)))
        problems.push(`${path} does not print both memory figures, ${fmtGb(needNow)} and ${fmtGb(needOld)}`);
      if (!same && old.weights_gb != null && now.weights_gb != null) {
        const cache = (m: Model, n: number) => fmtGb(n - m.weights_gb!);
        if (!text.includes(`the cache at that window is ${cache(now, needNow)} against ${cache(old, needOld)}`))
          problems.push(`${path} does not split the difference into weights and cache the way the data does`);
      }
      if (needNow < needOld) lighter++;
    }

    const [ro, rn] = [runnersFor(old, data), runnersFor(now, data)];
    if (ro.length && rn.length) {
      const together =
        rn.length === 1
          ? `One of the ${considered} machines priced here runs either of them`
          : rn.length === considered
            ? `Every one of the ${considered} machines priced here runs both`
            : `The same ${rn.length} of the ${considered} machines priced here run both`;
      const counts =
        ro.length === rn.length && ro[0].hw.id === rn[0].hw.id
          ? together
          : `${rn.length} of the ${considered} machines priced here run it, against ${ro.length} for ${old.display_name}`;
      if (!text.includes(counts)) problems.push(`${path} does not count the machines that run each the way the data does: ${counts}`);
      if (!section.includes(`href="/hardware/${esc(rn[0].hw.id)}/"`))
        problems.push(`${path} names no machine to run ${now.display_name} on`);
    }

    if (old.max_context_tokens && now.max_context_tokens && old.max_context_tokens !== now.max_context_tokens) {
      if (!text.includes(ctxLabel(now.max_context_tokens)) || !text.includes(ctxLabel(old.max_context_tokens)))
        problems.push(`${path} does not say the two context ceilings, ${ctxLabel(now.max_context_tokens)} and ${ctxLabel(old.max_context_tokens)}`);
    }

    // each side's own page, which is where a reader arrives from, says which side it is
    for (const [self, other, word] of [[old, now, 'current'], [now, old, 'last-generation']] as const) {
      const page = meta.find((m) => m.path === `/models/${self.id}/`)?.html ?? '';
      const want = `<a href="${esc(path)}">vs ${esc(other.display_name)}</a>, the ${word} ${esc(self.family)} nearest it in size`;
      if (!page.includes(want)) problems.push(`/models/${self.id}/ does not name ${path} as the ${word} ${self.family} nearest it in size`);
    }
  }

  // and nothing else says it: the section answers a question only these pairs raise
  const wanted = new Set(pairs.map(([old, now]) => modelComparePath(old, now)));
  for (const page of meta)
    if (page.html.includes(heading) && !wanted.has(page.path))
      problems.push(`${page.path} says what a newer model changes and is not a generation pair`);

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model generation head-to-head${problems.length === 1 ? '' : 's'} do not hold to the data`);
  }
  console.log(`  ${pairs.length} head-to-heads between a model and the current one of its family nearest it in size; ${lighter} of them ask less memory at ${Math.round(data.defaults.context.default_tokens / 1024)}k than the model they follow`);
}

/**
 * The leaderboard's "Cheapest machine that runs it" column names a machine and its
 * price, and the price is the way into the calculator on that pair — the same rule the
 * machine and model pages use, where the figure a cell prints is the link. A price that
 * opened the wrong machine, the wrong model or a machine that does not hold the model
 * would send a reader to a configuration the row does not describe, so every link is
 * recomputed here from the data rather than read back off the page. The column is
 * measured at the context the calculator starts at, and one model fits nowhere there:
 * that row names the cheapest machine that holds it at a shorter window, marks the
 * window and opens the calculator at it, which is held to the data here the same way.
 */
/**
 * A score with no date on it, and a link to an index that no longer prints it.
 * Both were true of all 54 model pages: the figure said "v4.3" and the page it
 * cited had moved to v5.0.1, where ten of these models score something else and
 * the other 44 score nothing. Nothing on the build could tell, because the
 * version was a label in the data that no page read back. So every page that
 * prints a model's index score has to print the date that score was read, and
 * where the data records a newer index, name it. `validate-data.ts` holds the
 * other half: no row may carry a score from a version the basis does not name.
 */
function checkIndexBasis() {
  const problems: string[] = [];
  const basis = data.defaults.frontier_basis;
  const sup = basis?.superseded_by;
  const words = (html: string) => unesc(mainOf(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
  let dated = 0;
  for (const m of scoredModels(data)) {
    const page = meta.find((p) => p.path === `/models/${m.id}/`);
    if (!page) {
      problems.push(`${m.display_name} is scored and has no page of its own`);
      continue;
    }
    const text = words(page.html);
    const fe = m.frontier_equivalent!;
    if (!text.includes(`${fe.score}`)) problems.push(`${page.path} does not print the ${fe.score} it is ranked on`);
    if (!fe.checked) problems.push(`${m.id} is scored with no date, so its page cannot say when`);
    else if (!text.includes(fe.checked)) problems.push(`${page.path} prints a score of ${fe.score} and never says it was read on ${fe.checked}`);
    else dated++;
    if (sup && !text.includes(sup.name)) problems.push(`${page.path} cites an index that ${sup.name} has replaced and does not say so`);
  }
  // and the one page that is the whole ranking says it too, where every reader
  // comparing two scores arrives
  if (sup) {
    const board = meta.find((p) => p.path === '/leaderboard/');
    if (!board) problems.push('/leaderboard/ is not built');
    else {
      const text = words(board.html);
      if (!text.includes(sup.name)) problems.push(`/leaderboard/ ranks on ${basis?.version} and does not say ${sup.name} has replaced it`);
      // and the span it prints is the span of the rows it ranks, not one date
      // standing in for 54 read on five
      const said = scoresReadLine(data).replace(/<[^>]*>/g, '');
      if (said && !text.includes(said)) problems.push(`/leaderboard/ does not say the scores were ${said}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sup.checked)) problems.push(`the newer index was read on "${sup.checked}", which is not a date`);
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what the pages say about the index the scores are on`);
  }
  console.log(
    `  ${dated} scored models each print the date their score was read${sup ? `, and every one of them and the leaderboard name ${sup.name} as having replaced ${basis?.version}` : ''}`,
  );
}

/**
 * A row that has pinned down the file behind its weights figure prints it.
 *
 * `weights_gb` is one rounded number and every sum on this site starts from it. Where a
 * run has read the file it came from, the page names that file, links the repository
 * and gives the byte count, so the figure can be checked in one request rather than by
 * re-reading a ladder of a dozen rungs across three repositories. The check holds all
 * three on the page, and holds the pages of the rows with no such read to printing
 * nothing of the kind.
 */
function checkWeightsFiles() {
  const problems: string[] = [];
  const words = (html: string) => unesc(mainOf(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
  let pinned = 0;
  for (const m of data.models) {
    const page = meta.find((p) => p.path === `/models/${m.id}/`);
    if (!page) continue;
    const text = words(page.html);
    const w = m.weights_source;
    if (!w) {
      if (/,\s[\d,]{9,}\sbytes\./.test(text)) problems.push(`${page.path} prints a file's byte count and the row has read no file behind its weights`);
      continue;
    }
    if (!text.includes(w.file)) problems.push(`${page.path} prices ${fmtGb(m.weights_gb)} and does not name ${w.file}`);
    if (!text.includes(w.bytes.toLocaleString('en-US'))) problems.push(`${page.path} names ${w.file} and not the ${w.bytes} bytes the figure is a rounding of`);
    // Where the download is a shard set, the byte count belongs to the set and not to the
    // one file the page names, so the page has to say there are more files. A page that
    // named the first shard alone would read as a 111 GB figure against a 10 MB file.
    if (w.shards && !/shards? beside it, [\d,]+ bytes in all\./.test(text)) {
      problems.push(`${page.path} names one of ${w.shards} shards and does not say the byte count is the whole set's`);
    }
    const anchored = new RegExp(`<a href="${esc(w.url).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*><code>[^<]*${w.file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</code></a>`).test(page.html);
    if (!anchored) problems.push(`${page.path} names ${w.file} and does not link it to the repository that publishes it`);
    pinned++;
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what the pages say about the files behind their weights`);
  }
  console.log(`  ${pinned} of ${data.models.length} model pages name the file their weights figure was read off, with its byte count`);
}

function checkVisionNotes() {
  const problems: string[] = [];
  const words = (html: string) => unesc(mainOf(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
  const vision = data.models.filter((m) => m.vision);
  let sized = 0;
  for (const m of data.models) {
    const page = meta.find((p) => p.path === `/models/${m.id}/`);
    if (!page) continue;
    const text = words(page.html);
    const says = /reads images as well as text/.test(text);
    const v = m.vision;
    if (!v) {
      // the sentence belongs to the models that earn it, so a text-only page may not
      // carry it and a row that loses its vision entry may not keep the words
      if (says) problems.push(`${page.path} says it reads images and the row is text only`);
      continue;
    }
    if (!says) problems.push(`${page.path} is a model that reads images and never says so`);
    if (!/the weights above are the language model/.test(text)) {
      problems.push(`${page.path} prints ${fmtGb(m.weights_gb)} of weights on a model that reads images and does not say the figure is the language model`);
    }
    if (v.projector_gb == null) {
      // no figure, so no figure may be implied: the page says a projector is needed
      if (!/loads a vision projector too/.test(text)) problems.push(`${page.path} has no projector figure and does not say a projector is needed`);
      if (/vision projector, mmproj/.test(text)) problems.push(`${page.path} names a projector file and the row carries none`);
    } else {
      const gb = fmtGb(v.projector_gb);
      if (!text.includes(`separate ${gb} vision projector`)) problems.push(`${page.path} does not print its ${gb} vision projector`);
      if (!v.projector_file || !text.includes(v.projector_file)) problems.push(`${page.path} prints a projector size and not the file it was read off`);
      const anchored = v.projector_source_url
        ? new RegExp(`<a href="${esc(v.projector_source_url).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*><code>[^<]*${(v.projector_file ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</code></a>`).test(page.html)
        : false;
      if (!anchored) problems.push(`${page.path} names ${v.projector_file} and does not link it to the repository that publishes it`);
      sized++;
    }
  }
  // and the one page that asserts the weights column is the download says it too
  const said = visionFleetLine(data);
  const board = meta.find((p) => p.path === '/leaderboard/');
  if (said && board && !words(board.html).includes(said.replace(/<[^>]*>/g, ''))) {
    problems.push('/leaderboard/ calls the weights the download and does not say which of its rows read images');
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what the pages say about the models that read images`);
  }
  console.log(
    `  ${vision.length} models that read images each say the weights are the language model, ${sized} of them with the projector file and its size, and the other ${data.models.length - vision.length} pages say nothing of images`,
  );
}

/**
 * A row whose download is larger than what it holds in memory says both figures.
 *
 * `weights_gb` is a memory figure on this site: the pages add it to a cache and ask
 * whether a machine holds the sum. On Qwen4 that is 11.52 GB less than the file, because
 * llama.cpp leaves the n-gram table on disk, and a reader who downloads 32.90 GB and
 * reads 21.37 GB here is owed the reason. So the page prints the download, the memory
 * figure, the difference and the tensor it is, and the leaderboard — the one page that
 * calls the weights column the download — says which row that is not true of.
 */
function checkLazyWeights() {
  const problems: string[] = [];
  const words = (html: string) => unesc(mainOf(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
  const lazy = data.models.filter((m) => m.lazy_weights);
  for (const m of data.models) {
    const page = meta.find((p) => p.path === `/models/${m.id}/`);
    if (!page) continue;
    const text = words(page.html);
    const l = m.lazy_weights;
    const says = /stays in memory/.test(text);
    if (!l) {
      if (says) problems.push(`${page.path} says part of its download stays out of memory and the row states none`);
      continue;
    }
    if (!says) problems.push(`${page.path} holds ${fmtGb(m.weights_gb)} of a ${fmtGb(l.download_gb)} download and does not say so`);
    for (const [what, gb] of [['the download', l.download_gb], ['what it holds in memory', m.weights_gb], ['the difference', l.gb]] as [string, number | null][]) {
      if (!text.includes(fmtGb(gb))) problems.push(`${page.path} does not print ${what}, ${fmtGb(gb)}`);
    }
    if (!text.includes(l.tensor)) problems.push(`${page.path} says a tensor is read from disk and does not name it`);
    if (!new RegExp(`<a href="${l.source_url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(page.html)) {
      problems.push(`${page.path} states what llama.cpp leaves on disk and does not link the source that says so`);
    }
  }
  const said = lazyWeightsFleetLine(data);
  const board = meta.find((p) => p.path === '/leaderboard/');
  if (said && board && !words(board.html).includes(said.replace(/<[^>]*>/g, ''))) {
    problems.push('/leaderboard/ calls the weights the download and does not say which row holds less than it downloads');
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what the pages say about weights read from disk`);
  }
  console.log(
    lazy.length
      ? `  ${lazy.length} model${lazy.length === 1 ? '' : 's'} whose download is larger than its memory footprint print both figures, and the leaderboard says so too`
      : '  no model here leaves part of its download on disk',
  );
}

/**
 * A row whose file no installable llama.cpp opens says so on its own page.
 *
 * The honesty cost of getting this wrong is the largest on the site: a reader
 * follows a page that prices a 2.08 GB download, downloads it, and a stock build
 * stops before it reads a tensor. The same fact is why three candidates are out
 * of this data altogether, so the one row that stays says what opens it, names
 * the architecture its header declares, links llama.cpp's own table and links
 * the build that does load it — and the leaderboard, which sends readers to a
 * model by what it costs to hold, says which row that is.
 */
function checkPatchedRuntime() {
  const problems: string[] = [];
  const words = (html: string) => unesc(mainOf(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
  const rows = data.models.filter((m) => m.needs_patched_runtime);
  for (const m of data.models) {
    const page = meta.find((p) => p.path === `/models/${m.id}/`);
    if (!page) continue;
    const text = words(page.html);
    const r = m.needs_patched_runtime;
    const says = /a released build stops at/.test(text);
    if (!r) {
      if (says) problems.push(`${page.path} says a stock llama.cpp refuses this file and the row states no such fault`);
      continue;
    }
    if (!says) problems.push(`${page.path} prices a file no llama.cpp release opens and does not say so`);
    if (!text.includes(r.refuses_at)) {
      problems.push(`${page.path} says a released build refuses this file and does not quote the line it stops on`);
    }
    if (!text.includes(r.architecture)) {
      problems.push(`${page.path} says the architecture is not in llama.cpp's table and does not name it`);
    }
    if (!text.includes(r.loads_in)) problems.push(`${page.path} says a stock build refuses the file and does not name what opens it`);
    for (const url of [r.loads_in_url, r.master_url]) {
      if (!new RegExp(`<a href="${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(page.html)) {
        problems.push(`${page.path} states what opens the file and does not link ${url}`);
      }
    }
  }
  const said = patchedRuntimeFleetLine(data);
  const board = meta.find((p) => p.path === '/leaderboard/');
  if (said && board && !words(board.html).includes(said.replace(/<[^>]*>/g, ''))) {
    problems.push('/leaderboard/ ranks a model whose file no llama.cpp release opens and does not say which one');
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what the pages say about the builds that open these files`);
  }
  console.log(
    rows.length
      ? `  ${rows.length} model${rows.length === 1 ? '' : 's'} priced off a file no llama.cpp release opens name${rows.length === 1 ? 's' : ''} the architecture and the build that does, and the leaderboard says so too`
      : '  every file priced here opens in a llama.cpp you can install',
  );
}

function checkLeaderboardLinks() {
  const html = meta.find((p) => p.path === '/leaderboard/')?.html ?? '';
  const problems: string[] = [];
  // The same cut the page makes, from the same rule, so this guard never goes
  // looking for a row the table was never going to print. What the cut itself
  // is held to is `checkLeaderboardBuilds()`.
  const ranked = leaderboardRows(
    data.models
      .filter((m) => m.frontier_equivalent?.score != null)
      .sort((a, b) => b.frontier_equivalent!.score! - a.frontier_equivalent!.score!),
    data,
  ).map((r) => r.model);
  const notes = html.split('<p class="note">').slice(1).map((p) => p.split('</p>')[0]);
  let linked = 0;
  let shortened = 0;
  for (const m of ranked) {
    const row = html.split('<tr>').find((r) => r.includes(`href="/models/${esc(m.id)}/"`));
    if (!row) {
      problems.push(`/leaderboard/ has no row for ${m.display_name}`);
      continue;
    }
    const cheapest = cheapestPerFamily(runnersFor(m, data)).slice().sort((a, b) => a.hw.price_usd! - b.hw.price_usd!)[0];
    if (!cheapest) {
      // Nothing holds this model at the context the column is measured at. Where a
      // machine holds it at a shorter window the cell names that machine, its price and
      // that window, and opens the calculator there; where none does, the cell may say
      // so and promise nothing. The model's own page has to name the same machine, or
      // the two pages answer the same question differently.
      const shorter = machinesShorter(m, data)[0];
      if (!shorter) {
        if (row.includes('/?hw=')) problems.push(`/leaderboard/ opens the calculator for ${m.display_name}, which nothing still sold runs`);
        else if (!row.includes('nothing still sold')) problems.push(`/leaderboard/ does not say that nothing still sold runs ${m.display_name}`);
        // and where a machine outside that set does hold it, the note says which and why,
        // so the empty cell is not read as nothing on the site running it at all
        const held = offMarketHolders(m, CTX);
        if (held.length && !notes.some((p) => p.includes(esc(m.display_name)) && p.includes('fits nothing still sold')))
          problems.push(`/leaderboard/ leaves ${m.display_name} with no machine and no note, where ${andList(held.map((h) => shortHardwareLabel(h)))} ${held.length === 1 ? 'holds' : 'hold'} it`);
        continue;
      }
      const wantShort = `<a href="/hardware/${esc(shorter.hw.id)}/">${esc(hardwareLabel(shorter.hw))}</a> <a class="dim" href="${esc(calcLink({ hw: shorter.hw.id, model: m.id, ctx: shorter.ctx }, data))}">${fmtUsd(shorter.hw.price_usd)}</a>`;
      if (row.includes(wantShort) && row.includes(`at ${ctxLabel(shorter.ctx)}`)) shortened++;
      else problems.push(`/leaderboard/ does not open ${m.display_name} on the ${shortHardwareLabel(shorter.hw)} at ${fmtUsd(shorter.hw.price_usd)} and ${ctxLabel(shorter.ctx)}, which is the cheapest machine that holds it`);
      if (row.includes('nothing on the list'))
        problems.push(`/leaderboard/ says nothing on the list runs ${m.display_name}, which the ${shortHardwareLabel(shorter.hw)} holds at ${ctxLabel(shorter.ctx)}`);
      if (!notes.some((p) => p.includes(esc(m.display_name)) && p.includes(ctxLabel(shorter.ctx))))
        problems.push(`/leaderboard/ prices ${m.display_name} at ${ctxLabel(shorter.ctx)} and no note under the table says that row is measured at a shorter window`);
      if (!(meta.find((p) => p.path === `/models/${m.id}/`)?.links ?? []).includes(`/hardware/${shorter.hw.id}/`))
        problems.push(`/leaderboard/ says the ${shortHardwareLabel(shorter.hw)} holds ${m.display_name}, and /models/${m.id}/ does not name that machine`);
      continue;
    }
    const want = `<a class="dim" href="${esc(calcLink({ hw: cheapest.hw.id, model: m.id }, data))}">${fmtUsd(cheapest.hw.price_usd)}</a>`;
    if (row.includes(want)) linked++;
    else problems.push(`/leaderboard/ does not open ${m.display_name} on the ${shortHardwareLabel(cheapest.hw)} at ${fmtUsd(cheapest.hw.price_usd)}`);
  }
  // The hosted rows are the table's yardstick, and four claims hold them to the data.
  // The fourth is the one a phone turns into a fault: what marks the block as hosted is
  // said once above it, because a row is a block on a narrow screen and eight rows each
  // saying it is eight blocks of the same sentence before the first real answer.
  const hostedRows = html.split('<tr class="is-hosted">').slice(1).map((r) => r.split('</tr>')[0]);
  const hosted = [...(data.defaults.frontier_reference ?? [])];
  if (hostedRows.length !== hosted.length)
    problems.push(`/leaderboard/ prints ${hostedRows.length} hosted rows against the ${hosted.length} hosted models in the data`);
  for (const r of hostedRows) {
    const name = r.match(/<td class="[^"]*c-model">([^<]+)/)?.[1] ?? 'a hosted model';
    if (r.includes('/?hw=')) problems.push(`/leaderboard/ offers to run ${name} on hardware you can buy`);
    const ref = hosted.find((h) => esc(h.name) === name);
    if (!ref) {
      problems.push(`/leaderboard/ prints a hosted row for ${name}, which is not in the data`);
      continue;
    }
    if (ref.score_alt != null && !r.includes(`or ${ref.score_alt} with reasoning turned down`))
      problems.push(`/leaderboard/ does not give ${name} the ${ref.score_alt} the index scores it at with reasoning turned down`);
    if (/download/i.test(r))
      problems.push(`/leaderboard/ tells the reader inside ${name}'s own row that a hosted model is not a download, which a phone repeats once a row`);
  }
  const marker = 'You cannot download any of these';
  const said = html.split(marker).length - 1;
  if (said !== 1)
    problems.push(`/leaderboard/ says a hosted model is not a download ${said} times, and it belongs once, in the heading above the hosted rows`);
  else if (hostedRows.length && html.indexOf(marker) > html.indexOf('<tr class="is-hosted">'))
    problems.push('/leaderboard/ says what the hosted rows are after the first of them rather than above the block');
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      problems.length === 1
        ? '1 claim on /leaderboard/ does not match the data behind it'
        : `${problems.length} claims on /leaderboard/ do not match the data behind them`,
    );
  }
  console.log(`  /leaderboard/ opens the calculator on ${linked + shortened} model-and-machine pairs, one a row${shortened ? `, ${shortened} of them at the shorter window that machine holds the model at` : ''}`);
  const withAlt = hosted.filter((h) => h.score_alt != null).length;
  console.log(
    `  /leaderboard/ ranks ${hostedRows.length} hosted models alongside the open ones, ${withAlt} of them also at the score the index gives them with reasoning turned down, and says once above the block that none of them is a download`,
  );
}

/**
 * Every model this site prices is on the leaderboard somewhere, and the page's
 * first paragraph counts what it shows.
 *
 * Two things sat outside both before this guard existed. The table keeps one
 * row per model, so the second build of a model — the same weights at a heavier
 * quantisation, its own download, its own memory bill, its own page — was
 * dropped without a word: in no row, in no count, and not in the note below
 * that lists the models the index has not scored. The page that ranks Qwen3 32B
 * did not say the site also prices it at eight bits.
 *
 * So four claims, and three of them are read back out of the rendered page
 * rather than taken from the arrays that wrote it. Every model in the data is
 * named on the page exactly once, as a row or beside one or in the unscored
 * note. The build a row keeps is the lightest of the builds that row names,
 * checked against the gigabytes the page itself prints. The lede's count of
 * models is the count of rows really there. And the lede says how many models
 * carry a second build, or says nothing about builds at all where none does.
 */
function checkLeaderboardBuilds() {
  const html = meta.find((p) => p.path === '/leaderboard/')?.html ?? '';
  const problems: string[] = [];
  const lede = html.split('<p class="lede">')[1]?.split('</p>')[0] ?? '';
  // The jump line at the top of the page names this section too, so the note
  // itself is what follows the last mention rather than the first.
  const unscoredNote = html.split('Models the index has not scored yet').pop() ?? '';

  // The open rows, as the page prints them: the head of each is the model whose
  // link opens the model cell, the rest of that cell is what it also names, and
  // the weights column is the gigabytes the reader is shown for the head. The
  // stacking wrapper adds a class to every cell, so the cells are found by the
  // one class the page's own markup gives them rather than by the whole
  // attribute.
  const cellOf = (row: string, name: string) =>
    row.split(new RegExp(`<td class="[^"]*${name}"[^>]*>`))[1]?.split('</td>')[0] ?? '';
  const rows = html
    .split('<tr>')
    .slice(1)
    .map((r) => r.split('</tr>')[0])
    .map((r) => ({ model: cellOf(r, 'c-model'), weights: cellOf(r, 'c-gb') }))
    .filter((r) => r.model.includes('href="/models/'))
    .map(({ model, weights }) => {
      const ids = [...model.matchAll(/href="\/models\/([^"]+)\//g)].map((m) => m[1]);
      return {
        head: ids[0],
        also: ids.slice(1),
        headGb: Number(weights.replace(/<[^>]*>/g, '').match(/([\d.]+) GB/)?.[1] ?? NaN),
        alsoGb: [...model.matchAll(/([\d.]+) GB/g)].map((m) => Number(m[1])),
      };
    });

  const named = new Map<string, string>();
  const claim = (id: string, where: string) => {
    const already = named.get(id);
    if (already) problems.push(`/leaderboard/ names ${id} twice, ${already} and ${where}`);
    else named.set(id, where);
  };
  for (const r of rows) {
    if (r.head) claim(r.head, 'as a row of its own');
    for (const id of r.also) claim(id, `beside ${r.head}`);
  }
  for (const m of data.models) {
    if (named.has(m.id)) continue;
    if (unscoredNote.includes(`href="/models/${esc(m.id)}/"`)) {
      named.set(m.id, 'in the note about unscored models');
      continue;
    }
    problems.push(
      m.frontier_equivalent?.score == null
        ? `/leaderboard/ leaves ${m.display_name} at ${m.quantisation} out of the note about models the index has not scored`
        : `/leaderboard/ gives ${m.display_name} at ${m.quantisation} no row and names it beside none`,
    );
  }

  // The row keeps the lightest build, measured against the weights the cell
  // itself prints rather than against the data that wrote it.
  let doubled = 0;
  for (const r of rows) {
    if (!r.also.length) continue;
    doubled++;
    const head = data.models.find((m) => m.id === r.head);
    const heavier = r.also
      .map((id) => data.models.find((m) => m.id === id))
      .filter((m): m is Model => m != null)
      .filter((m) => (m.weights_gb ?? 0) < (head?.weights_gb ?? 0));
    if (heavier.length)
      problems.push(
        `/leaderboard/ gives the row to ${head?.display_name} at ${head?.quantisation}, ${fmtGb(head?.weights_gb)}, where ${andList(heavier.map((m) => `${m.quantisation} is ${fmtGb(m.weights_gb)}`))}`,
      );
    const lighter = r.alsoGb.filter((gb) => gb < r.headGb);
    if (lighter.length)
      problems.push(
        `/leaderboard/ prints ${fmtGb(r.headGb)} as the weights of ${head?.display_name} and names a build of it beside them at ${andList(lighter.map((gb) => fmtGb(gb)))}`,
      );
  }

  const openRows = rows.length;
  if (!lede.includes(`${openRows} open-weight models`))
    problems.push(`/leaderboard/ prints ${openRows} rows of open models and does not open by saying so`);
  if (doubled) {
    const said = doubled === 1 ? 'one of them is' : `${numberWord(doubled)} of them are`;
    if (!lede.includes(`${said} also priced at a heavier quantisation`))
      problems.push(`/leaderboard/ names a second build on ${doubled} of its rows and does not say so in its first paragraph`);
  } else if (/lightest build/.test(lede)) {
    problems.push('/leaderboard/ explains a cut between builds that its table does not make');
  }

  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      problems.length === 1
        ? '1 claim about what /leaderboard/ lists does not match the page'
        : `${problems.length} claims about what /leaderboard/ lists do not match the page`,
    );
  }
  console.log(
    `  /leaderboard/ names all ${named.size} models this site prices: ${openRows} ranked rows, ${doubled} of them naming a heavier build beside the one they rank, and ${named.size - openRows - doubled} in the note about models the index has not scored`,
  );
}

function checkFonts() {
  const css = readFileSync(new URL('page.css', outRoot), 'utf8');
  const declared = [...css.matchAll(/url\((\/fonts\/[^)]+\.woff2)\)/g)].map((m) => m[1]);
  const missing = declared.filter((f) => !existsSync(new URL(`.${f}`, outRoot)));
  const undeclared = Object.values(FONT_PRELOAD).filter((f) => !declared.includes(f));
  const problems = [
    ...missing.map((f) => `page.css names ${f}, which is not in public/`),
    ...undeclared.map((f) => `the pages preload ${f}, which no @font-face in page.css uses`),
  ];
  if (problems.length) {
    console.error(problems.map((p) => `  ${p}`).join('\n'));
    throw new Error(`${problems.length} font files are missing or unused`);
  }
  console.log(`  ${declared.length} font files, all present, ${Object.keys(FONT_PRELOAD).length} preloaded`);
}

const ratingWord: Record<string, string> = { green: 'good', amber: 'usable', red: 'don’t', unknown: 'not rated' };

/**
 * The five capability ratings are a judgement someone makes after using a
 * model, and 36 of the 55 priced here are newer than the last pass, so all
 * five of their dots read `unknown`. Printed, that is a block of blanks: on a
 * model page, five grey dots under "How good is it, really?"; on a
 * head-to-head, ten table cells reading "not rated". Worse than blank on the
 * 35 pairs where one side is rated and the other is not, because a column of
 * ratings beside a column of blanks reads as a verdict — Gemma 3 12B against
 * Gemma 4 12B rated the older model at five jobs and the newer one at none.
 *
 * So a rating block is printed where there are ratings and left out where
 * there are none. What stays answers the same question from the figures that
 * do exist: the index score, the band it puts the model in, and what the model
 * is for in the lede. Nothing explains the absence, because there is no longer
 * a blank on the page to explain, which is why the line about the ratings pass
 * goes with the dots it was parked under.
 */
function isRated(m: Model): boolean {
  return CAPABILITY_KEYS.every((k) => m.capabilities[k] !== 'unknown');
}

// Where the same model is listed at two quantisations, the quantisation is the
// thing that tells the two pages apart, so it goes in the title.
const sharedNames = new Set(
  data.models.map((m) => m.display_name).filter((n, i, xs) => xs.indexOf(n) !== i),
);

// One view per machine at the default settings, computed once: the machine pages
// and every table that names another machine all want the same two numbers out of
// it, how much fits and whether it pays back.
const hwViews = new Map(data.hardware.map((hw) => [hw.id, computeView({ ...defaultState(data), hw: hw.id }, data)]));
const fitsOn = (hw: Hardware) => hwViews.get(hw.id)!.rows.filter((r) => r.fit.status === 'fits');

/** Ten years, in the days `fmtDuration` counts them in, for the one sentence that says "a decade". */
const DAYS_PER_DECADE = DAYS_PER_MONTH * 120;

/**
 * The machine index prices every machine on the strongest model it holds, and used
 * to tell the reader that a smaller model on the same box pays back sooner. It does
 * not. On 39 of the 54 machines with a pay-back figure, nothing else the machine
 * holds beats that model: the extra memory goes on a model with a dearer API
 * equivalent more often than not, and the saving is what pays the box off.
 *
 * So the page counts the machines instead of assuming them. `beaten` is the machines
 * where some other model the machine holds pays back sooner than the one in the
 * table; `paying` is the machines with a figure at all. `swapSentence()` writes the
 * two into the sentence the page prints, and `checkBoardLedes()` holds them to it.
 */
function paybackBeaten(): { beaten: number; paying: number } {
  let beaten = 0;
  let paying = 0;
  for (const hw of data.hardware) {
    const view = hwViews.get(hw.id)!;
    const days = view.calc?.breakevenDays;
    if (!view.model || days == null) continue;
    paying++;
    const sooner = fitsOf(view).some((r) => {
      if (r.model.id === view.model!.id) return false;
      const d = computeView({ ...defaultState(data), hw: hw.id, model: r.model.id }, data).calc?.breakevenDays;
      return d != null && d < days;
    });
    if (sooner) beaten++;
  }
  return { beaten, paying };
}

/**
 * The machines where the strongest model the box holds is also the fastest thing on
 * it. The pay-back paragraph says there are none, which is why a dearer machine takes
 * longer to pay for itself: the memory it buys goes on a model that generates more
 * slowly than everything below it.
 */
function strongestAlsoFastest(): Hardware[] {
  return data.hardware.filter((hw) => {
    const view = hwViews.get(hw.id)!;
    const rows = fitsOf(view).filter((r) => r.throughput?.tokensPerSec != null);
    if (!view.model || rows.length < 2) return false;
    const fastest = rows.reduce((a, b) => (b.throughput!.tokensPerSec! > a.throughput!.tokensPerSec! ? b : a));
    return fastest.model.id === view.model.id;
  });
}

// Which machines get a head-to-head: the middle of each family's range by price, the
// one most people cross-shop; then every graphics card against every other, since a card
// is bought as a part and a part is what people put against another part; then every
// memory tier of one machine against the others, which is the question left once you
// have picked the box; and last, each box against the cheapest box built on the same
// GPU with the same memory, where the whole question is what the dearer one charges on
// top. The machine pages link to the ones they appear in. The pairing
// lives in src/versus-card.ts, so that the card build and the page build cut the same
// list and agree on names.
const flagships = flagshipMachines(data);

const headToHeads = new Map<string, { href: string; other: Hardware }[]>();
for (const [a, b] of hardwarePairs(data)) {
  const href = hardwareComparePath(a, b);
  for (const [self, other] of [[a, b], [b, a]] as const)
    headToHeads.set(self.id, [...(headToHeads.get(self.id) ?? []), { href, other }]);
}

// The line of links a machine page ends its comparisons on. Grouped by the question each
// pair answers, so the twelve the RTX PRO 6000 is in read as two short answers rather than
// one wall, and a memory pair names only the size instead of repeating the machine the
// reader is already on. The grouping and its wording live in src/versus-card.ts, beside the
// rules that cut the pairs, so the page cannot group a pair the build did not make.
const machineMatchUps = hardwarePairs(data).length;

function headToHeadNote(hw: Hardware): string {
  const groups = headToHeadGroups(hw, headToHeads.get(hw.id) ?? []);
  if (!groups.length) return '';
  const sentences = groups.map(
    (g, i) =>
      `${i === 0 ? 'Head to head with' : 'With'} ${g.lead}: ${g.links
        .map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`)
        .join(' \u00b7 ')}.`,
  );
  return `<p class="note">${sentences.join(' ')} There are <a href="${SECTIONS.machineMatchUps}">${machineMatchUps} machine match-ups on the site</a>.</p>`;
}

/**
 * The same list, on the head-to-head itself. A comparison page used to name the two
 * machines it is about and no third one, so the reader who has just decided between
 * two boxes — the likeliest person on the site to be weighing a third — was sent back
 * to the index of all 90 to find it. Each side's other match-ups are named here in the
 * words its own page uses, grouped by the question each one answers, and the pair the
 * reader is already on is left out of both lists.
 */
function machineSiblingNote(a: Hardware, b: Hardware): string {
  const self = hardwareComparePath(a, b);
  const line = (hw: Hardware) =>
    machineMatchUpsLine(
      shortHardwareLabel(hw),
      headToHeadGroups(hw, (headToHeads.get(hw.id) ?? []).filter((p) => p.href !== self)),
    );
  const lines = [line(a), line(b)].filter(Boolean);
  // a paragraph each: two graphics cards have been set against the same five cards,
  // so run together the two lists read as one that says everything twice
  return lines.map((l) => `<p class="note">${l}</p>`).join('\n');
}

/**
 * A memory-tier head-to-head is the one match-up on this site whose whole subject
 * is an amount of memory: the box and the silicon in it are held equal, which is
 * what separates these pairs from the two sizes a maker sells a box at when it
 * cuts the chip to reach the cheaper one. So the
 * two pages about those sizes are what the reader wants next, because the thing
 * a configurator cannot tell them is whether another machine here comes with the
 * larger size for less. Only a size with a page of its own is named, since a size
 * nothing current fits in has none.
 */
function tierSizeNote(a: Hardware, b: Hardware): string {
  const sizes = [a.unified_memory_gb, b.unified_memory_gb].filter((gb) => MEMORY_SIZES.includes(gb));
  if (!sizes.length) return '';
  const link = (gb: number) => `<a href="${esc(memorySizePath(gb))}">what ${gb} GB runs</a>`;
  const lead = sizes.length === 2 ? 'Both sizes have a page of their own' : `${sizes[0]} GB has a page of its own`;
  return `<p class="note">${lead}, with every machine here sold at that size, the models that fit it and what one step of memory buys: ${sizes.map(link).join(' · ')}.</p>`;
}

/**
 * A chip-step head-to-head's way into the two size pages.
 *
 * A memory tier holds the silicon equal, so its two sizes are the whole of its
 * subject and the note above offers both rungs. The four chip steps are the
 * pairs where the maker cut the chip as well as the memory to reach a headline
 * price, so the tier rule refuses them, and that refusal took the size pages
 * with it: /compare/mac-studio-m5-max-36gb-vs-mac-studio-m5-max-48gb/ is the
 * one page on this site whose whole subject is 36 GB against 48 and it offered
 * neither, which is most of why /how-much-memory/36gb/ was the least-linked
 * page here.
 *
 * The step's own section above says what the chip change costs. What it cannot
 * say is what else is sold at the size the step is buying, and that is the
 * question: the dearer column is one box at that size, and on three of these
 * four pairs another box here comes at it for less. The bandwidth goes in
 * beside the price, because cheaper at the same size is usually slower, and a
 * price on its own would read as a recommendation this site has not made.
 */
function stepSizeNote(a: Hardware, b: Hardware): string {
  const [lo, hi] = (a.price_usd ?? 0) <= (b.price_usd ?? 0) ? [a, b] : [b, a];
  const sizes = [lo.unified_memory_gb, hi.unified_memory_gb].filter((gb) => MEMORY_SIZES.includes(gb));
  if (!sizes.length) return '';
  const link = (gb: number) => `<a href="${esc(memorySizePath(gb))}">what ${gb} GB runs</a>`;
  const lead = sizes.length === 2 ? 'Each size has a page of its own' : `${sizes[0]} GB has a page of its own`;
  return `<p class="note">${lead}, listing every machine here sold at it and the models that fit: ${sizes.map(link).join(' · ')}.${stepSizeElsewhere(hi)}</p>`;
}

/** What else is sold at the size the step is buying, in that size page's own machines. */
function stepSizeElsewhere(hi: Hardware): string {
  const gb = hi.unified_memory_gb;
  if (!MEMORY_SIZES.includes(gb)) return '';
  const now = sizeView(gb).machines.filter((h) => (h.generation ?? 'current') === 'current' && h.price_usd != null);
  if (now.length < 2) return ` The ${esc(shortHardwareLabel(hi))} is the only machine here still sold at ${gb} GB with a published price.`;
  const cheapest = [...now].sort((x, y) => x.price_usd! - y.price_usd! || x.id.localeCompare(y.id))[0];
  if (cheapest.id === hi.id)
    return ` Of the ${now.length} machines here still sold at ${gb} GB, none comes at it for less than the ${priceWithScopeText(hi)} this one costs.`;
  const bw = cheapest.memory_bandwidth_gbs;
  const bwHi = hi.memory_bandwidth_gbs;
  const band =
    bw == null || bwHi == null
      ? ''
      : bw === bwHi
        ? ` Both read memory at ${bwHi} GB/s.`
        : ` It reads memory at ${bw} GB/s against that machine's ${bwHi}.`;
  return ` The ${now.length} machines here still sold at ${gb} GB start with the <a href="/hardware/${esc(cheapest.id)}/">${esc(shortHardwareLabel(cheapest))}</a> at ${priceWithScopeText(cheapest)}, ${fmtUsd(hi.price_usd! - cheapest.price_usd!, { cents: false })} below the ${esc(shortHardwareLabel(hi))}.${band}`;
}

// The same thing for models, and here the two rules have to be told apart. A ladder pair
// is always [higher, lower] on the index, so each model knows whether the one it is set
// against is the rung above it or the rung below. A generation pair is always [older,
// current], and neither word describes it: the two are a year apart in the same family,
// not two rungs of one list, and the page says so in its own words.
const modelGenerations = new Map<string, [Model, Model]>();
for (const [old, now] of modelGenerationPairs(data)) modelGenerations.set(modelComparePath(old, now), [old, now]);

// A pair more than one rule reaches keeps the address the first rule gave it, and the
// address is what decides which of the three things the page says about it. Both the
// ladder and the memory rule write the stronger model first, so four pairs are reached
// by both, and on those the leaderboard is what a reader is already looking at.
const ladderPaths = new Set<string>();
const rankedForLadder = rankedModels(data);
for (let i = 0; i + 1 < rankedForLadder.length; i++)
  ladderPaths.add(modelComparePath(rankedForLadder[i], rankedForLadder[i + 1]));
const modelMemoryPairs = new Map<string, [Model, Model]>();
for (const [a, b] of memoryNeighbourPairs(data)) {
  const href = modelComparePath(a, b);
  if (!ladderPaths.has(href)) modelMemoryPairs.set(href, [a, b]);
}

// and the fourth rule, two models of one family that need the same memory. None of the
// four pairs it cuts today is reached by another rule, and were one to be, the rule that
// got there first keeps the address and the words, the same way round as the three above.
const modelFamilyPairs = new Map<string, [Model, Model]>();
for (const [a, b] of familyMemoryPairs(data)) {
  const href = modelComparePath(a, b);
  if (!ladderPaths.has(href) && !modelGenerations.has(href) && !modelMemoryPairs.has(href)) modelFamilyPairs.set(href, [a, b]);
}

type ModelMatchUp = { href: string; other: Model } & (
  | { kind: 'ladder'; side: 'above' | 'below' }
  // 'above' and 'below' name where the other model sits; 'is-older' and 'is-current'
  // name which side of the pair this model is, since neither is above the other on
  // anything the reader can see. A memory neighbour is symmetrical: what puts the two
  // on a page together is a figure they share, so both sides say the same thing.
  | { kind: 'generation'; side: 'is-older' | 'is-current' }
  | { kind: 'memory'; side: 'same-memory' }
  // two models of one family that need the same memory, which is symmetrical too, and
  // says the family as well, because without it the clause reads as the rule above
  | { kind: 'family'; side: 'same-family' }
);
const modelHeadToHeads = new Map<string, ModelMatchUp[]>();
for (const [a, b] of modelPairs(data)) {
  const href = modelComparePath(a, b);
  const gen = modelGenerations.get(href);
  const mem = gen ? null : modelMemoryPairs.get(href);
  const fam = gen || mem ? null : modelFamilyPairs.get(href);
  const sides: ModelMatchUp[] = gen
    ? [
        { href, other: gen[1], kind: 'generation', side: 'is-older' },
        { href, other: gen[0], kind: 'generation', side: 'is-current' },
      ]
    : mem
      ? [
          { href, other: b, kind: 'memory', side: 'same-memory' },
          { href, other: a, kind: 'memory', side: 'same-memory' },
        ]
      : fam
        ? [
            { href, other: b, kind: 'family', side: 'same-family' },
            { href, other: a, kind: 'family', side: 'same-family' },
          ]
        : [
            { href, other: b, kind: 'ladder', side: 'below' },
            { href, other: a, kind: 'ladder', side: 'above' },
          ];
  const selves = gen ? [gen[0], gen[1]] : [a, b];
  selves.forEach((self, i) => modelHeadToHeads.set(self.id, [...(modelHeadToHeads.get(self.id) ?? []), sides[i]]));
}

/**
 * The model side of the same thing. A model is in at most three match-ups, so both
 * sides' others fit in one sentence each and nothing is left for an index to carry.
 * Each link arrives with the rule that made it, because two model names either side
 * of "vs" say nothing about why the two are on a page together.
 */
function modelSiblingNote(a: Model, b: Model): string {
  const self = modelComparePath(a, b);
  const line = (m: Model) =>
    modelMatchUpsLine(
      m.display_name,
      (modelHeadToHeads.get(m.id) ?? [])
        .filter((v) => v.href !== self)
        .map((v) => ({ href: v.href, name: v.other.display_name, side: v.side, family: m.family })),
    );
  const lines = [line(a), line(b)].filter(Boolean);
  return lines.length ? `<p class="note">${lines.join(' ')}</p>` : '';
}

/* ------------------------------ leaderboard ------------------------------ */

function leaderboard(): string {
  const refs = [...(data.defaults.frontier_reference ?? [])].sort((a, b) => b.score - a.score);
  const scored = data.models
    .filter((m) => m.frontier_equivalent?.score != null)
    .sort((a, b) => b.frontier_equivalent!.score! - a.frontier_equivalent!.score!);
  const max = data.defaults.frontier_scale_max ?? 70;
  // One row a model, at the lightest build, with the heavier one named in the
  // row rather than dropped. `leaderboardRows()` carries the rule and the lede
  // prints it; `checkLeaderboardBuilds()` holds the page to both.
  const built = leaderboardRows(scored, data);
  const unique = built.map((r) => r.model);
  const alsoAt = new Map(built.map((r) => [r.model.id, r.alsoAt]));

  // What runs each model, worked out once: the row's own cell wants the cheapest, and
  // the note under the table wants the models where the cheapest answer needed a
  // shorter window than the rest of the column is measured at. Tencent Hy3 is the one
  // today — nothing holds it at 32k and a Mac Studio holds it at 16k — and answering
  // "nothing on the list" there contradicted its own page, which prices it on that
  // machine.
  const leaderCtx = data.defaults.context.default_tokens;
  const placed = unique.map((m, idx) => {
    const cheapest = cheapestPerFamily(runnersFor(m, data)).slice().sort((a, b) => a.hw.price_usd! - b.hw.price_usd!)[0] ?? null;
    return { m, next: unique[idx + 1], score: m.frontier_equivalent!.score!, cheapest, shorter: cheapest ? null : machinesShorter(m, data)[0] ?? null };
  });

  // A machine, its price as the way into the calculator, and the window where that is
  // not the one the column is measured at. Both cases are drawn here, so the markup
  // and the link cannot drift apart between them.
  const hwCell = (hw: Hardware, m: Model, at: number | null) =>
    `<a href="/hardware/${esc(hw.id)}/">${esc(hardwareLabel(hw))}</a> <a class="dim" href="${esc(calcLink(at == null ? { hw: hw.id, model: m.id } : { hw: hw.id, model: m.id, ctx: at }, data))}">${fmtUsd(hw.price_usd)}</a>${hw.price_scope === 'card_only' ? '<span class="dim">, card only</span>' : ''}${at == null ? '' : ` <span class="dim">at ${ctxLabel(at)}</span>`}`;

  const rows = placed
    .map(({ m, next, score, cheapest, shorter }) => `<tr>
  <td class="c-model"><a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a><span class="c-quant">${holdHyphens(m.quantisation)}</span>${(alsoAt.get(m.id) ?? []).length ? `<br><span class="dim">also at ${andList((alsoAt.get(m.id) ?? []).map((o) => `<a href="/models/${esc(o.id)}/">${esc(o.quantisation)}</a>, ${fmtGb(o.weights_gb)}`))}</span>` : ''}</td>
  <td class="c-score"><span class="bar"><span style="width:${((score / max) * 100).toFixed(1)}%"></span></span><b>${score}</b>${m.frontier_equivalent?.estimated ? '<abbr title="Artificial Analysis estimated this score rather than running the full suite">*</abbr>' : ''}</td>
  <td class="c-tier">${tierScale(m, data)} ${tierLabel(m, data)}</td>
  <td class="c-gb">${fmtGb(m.weights_gb)}</td>
  <td class="c-hw">${cheapest ? hwCell(cheapest.hw, m, null) : shorter ? hwCell(shorter.hw, m, shorter.ctx) : '<span class="dim">nothing still sold</span>'}</td>
  <td class="c-vs">${next ? `<a href="/compare/${slug(m.id)}-vs-${slug(next.id)}/">vs ${esc(next.display_name)}</a>` : ''}</td>
</tr>`)
    .join('');

  const shortened = placed.filter((p) => p.shorter);
  // And the rows where no window on any machine still sold reaches the model. The cell
  // there can only say the column has no answer, which read as "nothing here runs it"
  // while two 512 GB Macs hold Beam 1.0: one discontinued, one unpriced. So the note
  // names what does hold it and why the column leaves those machines out.
  const offMarket = placed
    .filter((p) => !p.cheapest && !p.shorter)
    .map(({ m }) => ({ m, held: offMarketHolders(m, leaderCtx) }))
    .filter(({ held }) => held.length > 0);
  const offMarketNote = ({ m, held }: { m: Model; held: Hardware[] }) => {
    const why = OFF_MARKET_REASONS.map((r) => {
      const n = held.filter(r.has).length;
      return n ? `${numberWord(n)} ${r.short}` : '';
    }).filter(Boolean);
    const one = held.length === 1;
    return `${esc(m.display_name)} fits nothing still sold at any window: the ${one ? 'one machine' : `${numberWord(held.length)} machines`} here that ${one ? 'holds' : 'hold'} it ${one ? 'is' : 'are'} ${andList(why)}, and <a href="/models/${esc(m.id)}/">its own page</a> prices ${one ? 'it' : 'them'}`;
  };

  // The hosted models sit at the top of the table for scale, and each of them used to
  // carry the sentence that said so. On a wide screen that is one line inside a row;
  // on a phone, where a row is a block, it was the same sentence eight times before
  // the reader reached the first model they can actually download. It is said once
  // now, in a heading above the block, and the row keeps the one thing only it knows:
  // the figure the index gives that model with its reasoning turned down, which is in
  // the data and was printed nowhere on the site.
  const hostedHeading = `<tr class="is-frontier"><th colspan="6">Hosted models, here for scale. You cannot download any of these; they run in someone else’s data centre.</th></tr>`;

  const frontierRows = refs
    .map(
      (r) => `<tr class="is-hosted">
  <td class="c-model">${esc(r.name)}<span class="c-quant">hosted</span></td>
  <td class="c-score"><span class="bar"><span style="width:${((r.score / max) * 100).toFixed(1)}%"></span></span><b>${r.score}</b></td>
  <td class="c-tier" colspan="2">${r.score_alt == null ? '' : `<span class="dim">or ${r.score_alt} with reasoning turned down</span>`}</td>
  <td class="c-hw"><span class="dim">—</span></td>
  <td class="c-vs"></td>
</tr>`,
    )
    .join('');

  // models the index has not scored are not in the table; they still have pages,
  // and this is the only route to them
  const unplaced = data.models
    .filter((m) => m.frontier_equivalent?.score == null)
    .sort((a, b) => (a.weights_gb ?? 0) - (b.weights_gb ?? 0));

  const buildsLine = leaderboardBuildsLine(built);
  const best = unique[0];
  const gap = best && refs[0] ? refs[0].score - best.frontier_equivalent!.score! : null;
  const body = `<article class="prose">
<h1>Every open model, measured against the frontier</h1>
<p class="lede">${unique.length} open-weight models you can download and run at home, ranked on the ${esc(data.defaults.frontier_basis?.name ?? 'intelligence index')}, with the hosted models from Anthropic and OpenAI dropped into the same table for scale. ${buildsLine ? `${buildsLine} ` : ''}Each row links to what it takes to run it, and each price opens the calculator on that machine running that model. For which machine pays back soonest at each level, see <a href="/best/">best buys by usage</a>; for two of them side by side, <a href="/compare/">every head-to-head</a>; for all of them at once, <a href="/hardware/">every machine on the site in one table</a>.</p>
${gap != null ? `<h2>How far behind the frontier open models are</h2>
<p>The short version: the best open model here scores <b>${best.frontier_equivalent!.score}</b> — that is ${esc(best.display_name)}, and it wants ${fmtGb(best.weights_gb)} of memory. The best hosted model scores <b>${refs[0].score}</b>. That gap of ${gap} points is the thing no amount of hardware closes.</p>` : ''}
<h2>Every model here, ranked</h2>
${stack(`<table class="board">
<thead><tr><th>Model</th><th>Score</th><th>Class</th><th>Weights</th><th>Cheapest machine that runs it</th><th>Next down</th></tr></thead>
<tbody>${hostedHeading}${frontierRows}${rows}</tbody>
</table>`, { fig: 1, labels: { 4: 'Cheapest', 5: 'Then' } })}
${shortened.length || offMarket.length ? `<p class="note">Each machine named is the cheapest that holds that model at the ${ctxLabel(leaderCtx)} context the calculator starts at, of the ${machinesConsidered(data).length} machines here still sold at a published price. ${[...shortened.map(({ m, shorter }) => `${esc(m.display_name)} fits nowhere at that length: its row names the machine that holds it at ${ctxLabel(shorter!.ctx)}, which is marked beside the price`), ...offMarket.map(offMarketNote)].join('. ')}.</p>` : ''}
${unplaced.length ? `<h2>Models the index has not scored yet</h2>
<p class="note">${unplaced.length} more open models on this site are not in the table above: ${unplaced.map((m) => `<a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a>`).join(', ')}. Their pages show what each one needs and what runs it.</p>` : ''}
<h2>How to read the scores</h2>
<p class="note">${esc(data.defaults.frontier_basis?.estimated_note ?? '')} Scores are the ${data.defaults.frontier_basis?.url ? `<a href="${esc(data.defaults.frontier_basis.url)}" rel="noopener">${esc(data.defaults.frontier_basis?.name ?? '')}</a>` : esc(data.defaults.frontier_basis?.name ?? '')}, ${scoresReadLine(data)}. ${supersededIndexLine(data)} Hybrid models are shown at their reasoning or highest-effort score, with the alternative noted on each model's page and, on the hosted rows above, beside the score itself. Weights are the download; a running model also needs a cache the size of your context window, so see <a href="/how-much-memory/">how much memory each size really takes</a>. ${lazyWeightsFleetLine(data) ?? ''} ${patchedRuntimeFleetLine(data) ?? ''} ${visionFleetLine(data) ?? ''}</p>
</article>`;

  return pageShell(
    {
      title: titleOf(['Open LLM leaderboard: every model you can run at home', 'Open LLM leaderboard']),
      description: descOf([
        `${unique.length} open models you can download and run at home, ranked against Claude and GPT on one intelligence index, each with the cheapest machine that runs it.`,
        `${unique.length} open models you can run at home, ranked against Claude and GPT on one intelligence index, each with the cheapest machine that runs it.`,
      ]),
      canonical: '/leaderboard/',
      ogImage: LEADERBOARD_CARD,
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/leaderboard/', label: 'Leaderboard' }],
    },
    body,
    data,
  );
}

/* ------------------------------ best buys ------------------------------ */

/**
 * How many models a class on `/best/` lists. The rest of the class is counted rather
 * than listed, which is a fair cut on a page about the quickest pay-back — but the page
 * has to say so, and until now it did not: 23 of the 32 models that pay back somewhere
 * sat in no row and in no count, at every one of the five levels of use.
 *
 * The number lives here, the lede prints it and `checkBestCuts()` holds the page to it,
 * so changing the cut changes the sentence and the guard with it.
 */
const BEST_PER_CLASS = 3;

const bestAnchor = (usage: number) => `u-${fmtTokens(usage).toLowerCase().replace(/[^a-z0-9]/g, '')}`;

function bestBuys(): string {
  const d = data.defaults;
  const levels = bestUsageLevels(data).map((l) => ({ ...l, tiers: bestByTier(data, l.usage, Infinity) }));

  // the headline: at the default usage, the most capable class with anything that pays back
  const headLevel = levels.find((l) => l.usage >= d.usage.default_tokens_per_day) ?? levels[0];
  const headTier = headLevel.tiers.find((t) => t.picks.length);
  const head = headTier?.picks[0];

  const sections = levels
    .map((l) => {
      const rows = l.tiers
        .map((t) => {
          const header = `<tr class="is-frontier"><th colspan="5">${esc(t.label)}${t.hosted.length ? ` <span class="dim">· alongside ${esc(t.hosted.join(', '))}</span>` : ''}</th></tr>`;
          const { moreSaid, pairsSaid } = bestLeftOut(t, BEST_PER_CLASS);
          const counted = pairsSaid ? sentenceCase(pairsSaid) : '';
          if (!t.picks.length) {
            return `${header}<tr><td colspan="5" class="c-note dim">Nothing in this class pays back on any current machine at this usage.${counted ? ` ${counted}` : ''}</td></tr>`;
          }
          return header + t.picks
            .slice(0, BEST_PER_CLASS)
            .map((c) => {
              const v = c.view;
              const tp = v.throughput;
              const ce = c.model.cloud_equivalent;
              const state = { ...defaultState(data), hw: c.hw.id, model: c.model.id, usage: l.usage };
              return `<tr>
  <td class="c-model"><a href="/models/${esc(c.model.id)}/">${esc(c.model.display_name)}</a><span class="c-quant">score ${c.model.frontier_equivalent!.score}${c.model.frontier_equivalent?.estimated ? '*' : ''}</span>${ce.stand_in ? `<br><span class="dim">nobody rents it; priced as ${esc(ce.name)}</span>` : ''}</td>
  <td class="c-hw"><a href="/hardware/${esc(c.hw.id)}/">${esc(hardwareLabel(c.hw))}</a> <span class="dim">${fmtUsd(c.hw.price_usd)}${c.hw.price_scope === 'card_only' ? ', card only' : ''}</span></td>
  <td>${speedFrom(tp)}</td>
  <td><b>${esc(fmtDuration(c.days))}</b></td>
  <td><a href="${esc(calcLink(state, data))}">Open in the calculator</a></td>
</tr>`;
            })
            .join('') + (moreSaid || counted ? `<tr><td colspan="5" class="c-note dim">${[moreSaid, counted].filter(Boolean).join(' ')}</td></tr>` : '');
        })
        .join('');
      return `<section id="${bestAnchor(l.usage)}">
<h2>${esc(fmtTokens(l.usage))} tokens a day <span class="dim">· ${esc(l.label)}</span></h2>
${stack(`<table class="board">
<thead><tr><th>Model</th><th>Machine</th><th>Speed</th><th>Pays back in</th><th></th></tr></thead>
<tbody>${rows}</tbody>
</table>`, { fig: 3 })}
</section>`;
    })
    .join('\n');

  const body = `<article class="prose">
<h1>Best buys: the quickest pay-back at each level of capability</h1>
<p class="lede">For each amount of daily use, the machines and models that pay for themselves soonest, grouped by how capable the model is. Each class lists the ${numberWord(BEST_PER_CLASS)} that pay back soonest, one row per model, on the machine that pays it back quickest; under each table, a class counts what it leaves out and names the next model down. For every model on the site with its class beside it, see <a href="/leaderboard/">the leaderboard</a>.</p>
${head ? `<p>The short version: at ${esc(fmtTokens(headLevel.usage))} tokens a day (${esc(headLevel.label)}), the quickest ${esc(headTier!.label)} pay-back is ${esc(head.model.display_name)} on a ${esc(hardwareLabel(head.hw))}, in <b>${esc(fmtDuration(head.days))}</b>.</p>` : ''}
<p class="note">Jump to: ${levels.map((l) => `<a href="#${bestAnchor(l.usage)}">${esc(fmtTokens(l.usage))}/day</a>`).join(' · ')}</p>
${sections}
<p class="note">Current machines at list price and current models only. Graphics cards are priced as the card alone, so add the PC around it before comparing them with a complete computer; <a href="${SECTIONS.cardsSideBySide}">the cards are ranked against each other here</a>. Every row uses ${esc(String(d.usage.default_input_to_output_ratio))}:1 input to output, $${esc(String(d.electricity.default_price_per_kwh_usd))} per kWh, ${Math.round(d.context.default_tokens / 1024)}k of context, and today's API prices held flat; switch on falling API prices in the calculator and the years stretch. Speeds marked <i>estimated</i> are worked out from memory bandwidth rather than measured, and pay-back scales with them. Models nobody rents are priced as their closest hosted match and say so. Scores are the ${esc(d.frontier_basis?.name ?? 'intelligence index')}; * marks a score the index estimated. Open any row to change the assumptions, set two machines or two models against each other in <a href="/compare/">the head-to-heads</a>, or read <a href="${SECTIONS.millionTokens}">what a million tokens costs to rent against generating it</a>, which is the gap every figure here divides into.</p>
</article>`;

  return pageShell(
    {
      title: titleOf(['Best hardware for local LLMs, by how much you use it', 'Best hardware for local LLMs']),
      description: descOf([
        'For each amount of daily use, the machine and open model that pay back soonest at each level of capability, with the working one click away.',
      ]),
      canonical: '/best/',
      ogImage: BEST_CARD,
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/best/', label: 'Best buys' }],
    },
    body,
    data,
  );
}

/* --------------------- headings that name their subject -------------------- */

/**
 * `/best/` is a page about the quickest pay-back, so it lists the quickest few in each
 * class and counts the rest. That is a fair cut and it was an unstated one: three rows
 * a class, four, eleven and seventeen models paying back behind them, and no sentence
 * on the page saying any of the other 23 existed. A reader counting three rows under
 * *Haiku-class* had no way to tell whether that was the whole class or the top of it.
 *
 * The cut is `BEST_PER_CLASS` and the lede prints it from there. This holds the page to
 * it, class by class and level by level: the rows a class carries, the models it says
 * it leaves out, the pairs it counts, and the one model past the cut it names. Raising
 * the cut without changing the sentence, listing a fourth model, or claiming a model is
 * left out when none is, fails the build. So does naming a model that already has a row
 * in the same class, which is what a cut counted from the wrong end of the list would
 * print, and so does calling it the quickest of the ones left out when a row above it
 * pays back more slowly.
 */
function checkBestCuts() {
  const page = meta.find((p) => p.path === '/best/');
  if (!page) throw new Error('no best-buys page was written');
  const problems: string[] = [];

  const cut = `Each class lists the ${numberWord(BEST_PER_CLASS)} that pay back soonest`;
  if (!page.html.includes(cut)) problems.push(`/best/ does not say that a class lists ${BEST_PER_CLASS} models: "${cut}"`);

  let classes = 0;
  let left = 0;
  let named = 0;
  const levels = bestUsageLevels(data);
  for (const l of levels) {
    const at = `${fmtTokens(l.usage)} tokens a day`;
    const section = page.html.split(`<section id="${bestAnchor(l.usage)}">`)[1]?.split('</section>')[0];
    if (!section) {
      problems.push(`/best/ has no section for ${at}, which the calculator names as a level of use`);
      continue;
    }
    const blocks = section.split('<tr class="is-frontier">').slice(1);
    const tiers = bestByTier(data, l.usage, Infinity);
    if (blocks.length !== tiers.length) {
      problems.push(`/best/ heads ${blocks.length} classes at ${at}, where ${tiers.length} classes have a machine-and-model pair that fits`);
      continue;
    }
    for (const [i, t] of tiers.entries()) {
      classes++;
      const block = blocks[i];
      // `stack()` rewrites the class list on every cell, so a row is counted by its name cell rather than by the markup this file wrote
      const listed = (block.match(/class="[^"]*\bc-model\b/g) ?? []).length;
      const want = Math.min(t.picks.length, BEST_PER_CLASS);
      if (listed !== want) problems.push(`/best/ lists ${listed} models in ${t.label} at ${at}, where the cut takes ${want} of the ${t.picks.length} that pay back`);
      const { more, moreSaid, pairsSaid } = bestLeftOut(t, BEST_PER_CLASS);
      left += more;
      if (more && !block.includes(moreSaid)) problems.push(`/best/ lists ${listed} of the ${t.picks.length} models that pay back in ${t.label} at ${at} and does not say the other ${more} ${more === 1 ? 'is' : 'are'} left out`);
      if (!more && /more model/.test(block)) problems.push(`/best/ says ${t.label} at ${at} leaves a model out, and every model in it that pays back is listed`);
      if (pairsSaid && !block.includes(sentenceCase(pairsSaid))) problems.push(`/best/ does not count what ${t.label} at ${at} leaves out: ${pairsSaid}`);
      if (more) {
        named++;
        // the next model down is the first pick past the cut, so the claim is checked
        // against the picks rather than against the sentence that was written from them
        const next = t.picks[BEST_PER_CLASS];
        const rowIds = [...block.matchAll(/class="[^"]*\bc-model\b[^"]*"><a href="\/models\/([^/]+)\//g)].map((m) => m[1]);
        // the aside under the rows, not the rows themselves: a row links a machine too
        const note = block.match(/<td[^>]*\bc-note\b[^>]*>([\s\S]*?)<\/td>/)?.[1] ?? '';
        if (!note.includes(`/models/${next.model.id}/`))
          problems.push(`/best/ leaves ${more} model${more === 1 ? '' : 's'} out of ${t.label} at ${at} and does not name ${next.model.display_name}, the quickest of them`);
        else if (rowIds.includes(next.model.id))
          problems.push(`/best/ names ${next.model.id} as the next model down in ${t.label} at ${at}, and it already has a row there`);
        if (!note.includes(`/hardware/${next.hw.id}/`) || !note.includes(fmtDuration(next.days)))
          problems.push(`/best/ names ${next.model.display_name} as the next model down in ${t.label} at ${at} without the machine that pays it back and the ${fmtDuration(next.days)} it takes`);
        // the note calls it the quickest of the ones left out, so the picks have to be in that order
        if (next.days < t.picks[BEST_PER_CLASS - 1].days)
          problems.push(`/best/ calls ${next.model.display_name} the quickest model left out of ${t.label} at ${at}, and it pays back sooner than the last row listed`);
      }
    }
  }

  // the lede promises the note names one, so it says so only where one is named
  const names = 'names the next model down';
  if (named && !page.html.includes(names))
    problems.push(`/best/ names the next model down in ${named} of its classes and does not say so in its first paragraph: "${names}"`);
  if (!named && page.html.includes(names))
    problems.push('/best/ says it names the next model down, and every class lists every model in it that pays back');

  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      problems.length === 1
        ? '1 thing /best/ says about its own list does not hold'
        : `${problems.length} things /best/ says about its own lists do not hold`,
    );
  }
  console.log(`  /best/ lists the ${numberWord(BEST_PER_CLASS)} quickest models in each of its ${classes} classes across ${levels.length} levels of use, counts the ${left} more that pay back behind them, and names the next one down in the ${named} classes that leave one out`);
}

/**
 * A machine page and a model page are each about one thing, and until now their
 * headings called it "it": *What it runs*, *Machines that run it*, *How good is
 * it, really?*. The h1 above names the subject, so the sentence is grammatical
 * and a reader from the top is never lost. A reader from a search result does
 * not arrive at the top. They arrive at the heading that matched what they
 * typed, which is the name of a machine or a model and a question about it, and
 * a heading with a pronoun in it answers a question about nothing.
 *
 * So a heading that answers a question somebody asks in the subject's own name
 * names it. A heading about the page's own furniture — the spec list, the models
 * a shorter window brings into reach — keeps its wording, because it is not the
 * answer to anything anybody searches for. The rule is one line long and
 * checkSubjectHeadings() holds it: no heading on these 111 pages refers to the
 * page's subject as "it".
 *
 * A machine is named the way the tables and the other pages name it, which is
 * shortHardwareLabel(): the family prefix in hardwareLabel() belongs in the h1
 * and the breadcrumb, not three times down one page.
 */
const runsHeading = (hw: Hardware) => `What the ${esc(shortHardwareLabel(hw))} runs`;
const rivalsHeading = (hw: Hardware) => `Other machines to weigh against the ${esc(shortHardwareLabel(hw))}`;
const qualityHeading = (m: Model) => `How good is ${esc(m.display_name)}, really?`;
const costHeading = (m: Model) => `What ${esc(m.display_name)} costs either way`;
const runnersHeading = (m: Model) => `Machines that run ${esc(m.display_name)}`;
const missedHeading = (m: Model) => `The machines that miss ${esc(m.display_name)}, and what they run`;
const shorterRunHeading = (m: Model, runCtx: number) => `${esc(m.display_name)} fits at ${ctxLabel(runCtx)} of context`;

/** The section a heading opens, up to the next one. */
function sectionUnder(html: string, heading: string): string | null {
  const after = html.split(anchoredHeading(heading))[1];
  return after == null ? null : after.split('<h2')[0];
}

/* ------------------------------ model pages ------------------------------ */

/**
 * A model that fits nothing at the context this site prices everything at, on the
 * machine that does hold it once the window is shorter. The weights are the whole
 * of the footprint that cannot move; everything the shorter window saves comes out
 * of the cache, so the page shows both figures and lets a reader add them up.
 */
function shorterWindowRun(m: Model, run: { ctx: number; runner: Runner }, ctx: number): string {
  const hw = run.runner.hw;
  const view = run.runner.view;
  const tps = view.throughput?.tokensPerSec ?? null;
  const cacheAt = kvCacheGb(m, ctx);
  const cacheThere = kvCacheGb(m, run.ctx);
  const cost = view.calc?.breakevenDays == null
    ? `it never pays for itself against the API at ordinary usage`
    : `${lowerFirst(verdictLine(view))} at ${fmtTokens(defaultState(data).usage)} tokens a day`;
  return `<h2>${shorterRunHeading(m, run.ctx)}</h2>
<p>Every figure above is taken at ${ctxLabel(ctx)}, where ${esc(m.display_name)} needs ${fmtGb((m.weights_gb ?? 0) + (cacheAt ?? 0))}. The weights are ${fmtGb(m.weights_gb)} of that and they do not move; the rest is the key-value cache, which grows with every token you keep. Ask for ${ctxLabel(run.ctx)} instead and the cache falls from ${fmtGb(cacheAt)} to ${fmtGb(cacheThere)}, so the model needs ${fmtGb((m.weights_gb ?? 0) + (cacheThere ?? 0))}, which the ${esc(hardwareLabel(hw))} holds in its ${hw.usable_memory_gb} GB. At ${priceWithScopeText(hw)}${tps == null ? '' : ` it runs at ${fmtNum(tps, tps < 10 ? 1 : 0)} tok/s`} and ${cost}.</p>
<p><a class="cta" href="${esc(calcLink({ hw: hw.id, model: m.id, ctx: run.ctx }, data))}">Run ${esc(m.display_name)} at ${ctxLabel(run.ctx)} on the ${esc(hardwareLabel(hw))}</a></p>

`;
}

/**
 * A model page lists the machines that hold it at the context the site prices
 * everything at, and that list decided what the page said the model costs. It is
 * a setting, not a property of the model: on 16 of the 55 models a machine misses
 * at 32k and holds it at 16k, 8k or 4k, and on 12 of those the cheapest machine
 * that runs the model at all is cheaper than anything the page named. Llama 3.3
 * 70B reads "cheapest machine that runs it, $3,449" and runs on a $1,700 box if
 * you keep the window to 16k. These rows cannot go in the table above, where
 * every speed and pay-back is quoted at 32k, so they get their own.
 */
function shorterMachinesSection(m: Model, rows: ShorterMachine[], cheapest: Runner, ctx: number): string {
  if (!rows.length) return '';
  const body = rows
    .map(
      (r) => `<tr>
  <td class="c-hw"><a href="/hardware/${esc(r.hw.id)}/">${esc(hardwareLabel(r.hw))}</a></td>
  <td>${priceWithScope(r.hw)}</td>
  <td><a href="${esc(calcLink({ hw: r.hw.id, model: m.id, ctx: r.ctx }, data))}">${ctxLabel(r.ctx)}</a></td>
  <td>${fmtGb(r.needGb)}</td>
</tr>`,
    )
    .join('');
  const some = rows.length === 1 ? 'One more machine holds' : `${sentenceCase(numberWord(rows.length))} more machines hold`;
  // The money is the point of this section, and it only reads as money where the
  // shorter window actually buys a cheaper machine. Both prices carry their scope,
  // because a graphics card's price is not a whole computer's and the cheapest
  // row in either table is sometimes one and sometimes the other.
  const price =
    rows[0].hw.price_usd != null && cheapest.hw.price_usd != null && rows[0].hw.price_usd < cheapest.hw.price_usd
      ? ` ${rows.length === 1 ? 'It is' : 'The cheapest of those is'} the ${esc(shortHardwareLabel(rows[0].hw))} at ${priceWithScopeText(rows[0].hw)}. The table above starts at ${priceWithScopeText(cheapest.hw)}.`
      : ` ${rows.length === 1 ? 'It is not' : 'None of them is'} cheaper than the table above, which starts at ${priceWithScopeText(cheapest.hw)}.`;
  return `<h2>${sentenceCase(numberWord(rows.length))} more machine${rows.length === 1 ? '' : 's'}, at a shorter window</h2>
<p>The table above lists the machines that run it at ${ctxLabel(ctx)}, the context the calculator starts on, where ${esc(m.display_name)} needs ${fmtGb((m.weights_gb ?? 0) + (kvCacheGb(m, ctx) ?? 0))}. ${some} it at a shorter window, because the weights are the same size either way and the key-value cache is not.${price}</p>
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>Price</th><th>Longest window it fits</th><th>Needs there</th></tr></thead>
<tbody>${body}</tbody>
</table>`, { fig: 2, pair: [1, 3] })}
<p class="note">One machine per family, cheapest first, from the same list as the table above. Each window is the longest setting the calculator offers that the machine still holds this model at, and it opens the calculator on that machine at that length. What it needs there is the weights plus the key-value cache at that window, measured against the memory each machine's GPU can address, which that machine's own page gives.</p>

`;
}

/**
 * The machines here that hold a model and are not the answer to what to buy.
 *
 * Every "cheapest machine that runs it" on the site is chosen from the machines
 * with a published price that are still sold, and that is right: a discontinued
 * box is not a purchase and one with no price cannot be weighed against an API
 * bill. But seven model pages went on to say that every machine here but one
 * misses the model, and on all seven that was false. Between two and four of
 * the machines outside that set hold the model at the context the page prices
 * everything at, and on Tencent Hy3 — where nothing on the market holds it at
 * all — the page said nothing here offers the memory while two of its own
 * machine pages say otherwise.
 *
 * So they are named, with the reason each one is outside the set, and with the
 * size each is sold in, because somebody who already owns a last-generation
 * Ultra or is shopping for one used is asking exactly this.
 */
function offMarketHolders(m: Model, ctx: number): Hardware[] {
  const buyable = new Set(machinesConsidered(data).map((h) => h.id));
  return data.hardware
    .filter((h) => !buyable.has(h.id) && h.usable_memory_gb != null && holds(h, m, ctx))
    .sort((a, b) => a.usable_memory_gb! - b.usable_memory_gb! || a.unified_memory_gb - b.unified_memory_gb);
}

/**
 * Why each of them is outside that set. A machine is in it when it has a
 * published price and is still sold, so one outside it fails on one of those or
 * on both, and a reader deciding whether to go looking for a used one needs to
 * know which. The order is the order the clauses read in.
 */
const OFF_MARKET_REASONS = [
  { has: (h: Hardware) => (h.generation ?? 'current') === 'previous' && h.price_usd != null, said: 'no longer sold', short: 'no longer sold' },
  { has: (h: Hardware) => (h.generation ?? 'current') === 'previous' && h.price_usd == null, said: 'no longer sold, with no published price', short: 'no longer sold and never priced' },
  { has: (h: Hardware) => (h.generation ?? 'current') !== 'previous' && h.price_usd == null, said: 'on sale with no published price', short: 'with no published price' },
] as const;

/** Those machines in a sentence: why each is outside the set, the sizes they are sold in, the memory they hand a model. */
function offMarketHoldersLine(m: Model, ctx: number): string {
  const rows = offMarketHolders(m, ctx);
  if (!rows.length) return '';
  const one = rows.length === 1;
  const name = (h: Hardware) => `the <a href="/hardware/${esc(h.id)}/">${esc(hardwareLabel(h))}</a>`;
  const clauses = OFF_MARKET_REASONS.map((r) => {
    const kit = rows.filter(r.has);
    if (!kit.length) return '';
    // only the group that has one: the price a discontinued machine launched at
    const at = kit.every((h) => h.price_usd != null)
      ? `, at the ${andList(kit.map((h) => fmtUsd(h.price_usd!)))} ${kit.length === 1 ? 'it launched at' : 'they launched at'}`
      : '';
    return `${andList(kit.map(name))}, ${r.said}${at}`;
  }).filter(Boolean);
  const sizes = [...new Set(rows.map((h) => h.unified_memory_gb))].sort((a, b) => a - b);
  const hands = gbRange(rows.map((h) => h.usable_memory_gb!));
  const need = fmtGb((m.weights_gb ?? 0) + (kvCacheGb(m, ctx) ?? 0));
  const none = one ? 'it is not' : rows.length === 2 ? 'neither of them is' : 'none of them is';
  return `${sentenceCase(numberWord(rows.length))} machine${one ? '' : 's'} here ${one ? 'does hold' : 'do hold'} ${esc(m.display_name)} at ${ctxLabel(ctx)}, and ${none} an answer to what to buy, which is the question the rest of this page asks: ${clauses.join(', and ')}. ${one ? 'It is' : 'They are'} sold with ${andList(sizes.map((gb) => `<a href="${esc(memorySizePath(gb))}">${gb} GB</a>`))} of memory and hand a model ${hands} of it, against the ${need} ${esc(m.display_name)} needs at ${ctxLabel(ctx)}.`;
}

/** The same machines in the answer box, where the question is only which and why not. */
function offMarketAnswer(m: Model, rows: Hardware[], ctx: number): string {
  const sizes = [...new Set(rows.map((h) => h.unified_memory_gb))].sort((a, b) => a - b);
  const why = OFF_MARKET_REASONS.map((r) => {
    const n = rows.filter(r.has).length;
    return n ? `${numberWord(n)} ${r.short}` : '';
  }).filter(Boolean);
  const hands = gbRange(rows.map((h) => h.usable_memory_gb!));
  return `${rows.length === 1 ? 'The one machine' : `The ${numberWord(rows.length)} machines`} here sold with ${andList(
    sizes.map((gb) => `<a href="${esc(memorySizePath(gb))}">${gb} GB</a>`),
  )}, which hand a model ${hands}: ${andList(why)}.`;
}

/**
 * Seven model pages name one machine and stop. That is the whole answer for a
 * reader who owns that machine and no answer at all for everyone else, who has
 * three questions the page never takes: how close does mine come, would a
 * shorter window close it, and what do I run instead. All three are in the data
 * already. The gap is measured at the shortest window the calculator offers, so
 * no machine is being judged at a context its owner never asked for, and the
 * last column is the same "strongest model that fits" the machine index counts.
 */
function missedMachinesSection(m: Model, rows: MissedMachine[], only: Hardware | null, ctx: number): string {
  if (!rows.length) return '';
  const shortest = Math.min(...data.defaults.context.options);
  const alt = new Map(rows.map((r) => [r.hw.id, strongestThatFits(r.hw, ctx)] as const));
  const nearest = rows[0];
  // The claim the first paragraph makes has to be true of every row, so it is
  // read off the rows rather than assumed: weights larger than usable memory
  // means no window closes the gap, because the cache is the only part a
  // shorter context shrinks.
  const weightsAlone = m.weights_gb != null && rows.every((r) => r.hw.usable_memory_gb != null && m.weights_gb! > r.hw.usable_memory_gb!);
  const body = rows
    .map((r) => {
      const a = alt.get(r.hw.id) ?? null;
      return `<tr>
  <td class="c-hw"><a href="/hardware/${esc(r.hw.id)}/">${esc(hardwareLabel(r.hw))}</a></td>
  <td>${priceWithScope(r.hw)}</td>
  <td>${fmtGb1(r.hw.usable_memory_gb)}</td>
  <td>${fmtGb1(r.shortGb)}</td>
  <td>${a ? `<a href="/models/${esc(a.id)}/">${esc(a.display_name)}</a>` : '<span class="dim">nothing on this list</span>'}</td>
</tr>`;
    })
    .join('');

  // Where the one machine that holds it does not hold it at the context the page
  // prices everything at, the answer box above has already said nothing runs it,
  // so naming the machine without its window would read as a contradiction.
  const onlyAt = only ? longestContext(m, only, data) : null;
  // The set this paragraph is about is the one every "cheapest machine that runs
  // it" on the site is drawn from, and saying "every machine here" of it was a
  // claim about all 56 that the machines outside it disprove. See offMarketHolders().
  const sold = 'the machines here with a published price that are still sold';
  const opening = only
    ? `Of ${sold}, every one but the ${esc(hardwareLabel(only))}${onlyAt != null && onlyAt < ctx ? `, which holds it at ${ctxLabel(onlyAt)},` : ''} misses ${esc(m.display_name)}`
    : `None of ${sold} holds ${esc(m.display_name)} at any window`;
  const why = weightsAlone
    ? `, and none of them misses by a window: its ${fmtGb(m.weights_gb)} of weights are larger than the usable memory in every one of them, before a single token of key-value cache`
    : `, at every window the calculator offers`;
  const near = `The ${esc(hardwareLabel(nearest.hw))} comes nearest, ${fmtGb1(nearest.shortGb)} short at ${ctxLabel(shortest)}, the shortest window on the list.`;

  // What each one runs instead is the useful half, and on these models it is
  // usually the same model on every row, which is worth saying in words rather
  // than leaving to be noticed down a column.
  const scored = rows.map((r) => alt.get(r.hw.id)).filter((a): a is Model => a != null && a.frontier_equivalent?.score != null);
  const counts = new Map<string, number>();
  for (const a of scored) counts.set(a.id, (counts.get(a.id) ?? 0) + 1);
  const topId = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const top = scored.find((a) => a.id === topId) ?? null;
  const mine = m.frontier_equivalent?.score ?? null;
  const allHigher = scored.length === rows.length && mine != null && scored.every((a) => a.frontier_equivalent!.score! > mine);
  const instead = !top || mine == null
    ? ''
    : ` <a href="/models/${esc(top.id)}/">${esc(top.display_name)}</a> is the strongest model ${counts.get(top.id) === rows.length ? 'every one of them holds' : `${numberWord(counts.get(top.id) ?? 0)} of the ${numberWord(rows.length)} hold`}, and it scores ${top.frontier_equivalent!.score} on the intelligence index against this model's ${mine}.${allHigher ? ` So every machine that cannot hold ${esc(m.display_name)} runs one that scores higher than it.` : ''}`;

  // The button offers one machine, so the model on it is that machine's own
  // strongest rather than the one most rows share: the two are the same wherever
  // the nearest machine is no roomier than the rest, and where it is roomier it
  // holds something better than they do.
  const nearestAlt = alt.get(nearest.hw.id) ?? null;
  const cta = nearestAlt
    ? `\n<p><a class="cta" href="${esc(calcLink({ hw: nearest.hw.id, model: nearestAlt.id }, data))}">Price the ${esc(hardwareLabel(nearest.hw))} on ${esc(nearestAlt.display_name)} instead</a></p>`
    : '';

  const alsoHold = offMarketHoldersLine(m, ctx);
  return `<h2>${missedHeading(m)}</h2>
<p>${opening}${why}. ${near}${instead}</p>
${alsoHold ? `<p>${alsoHold}</p>\n` : ''}
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>Price</th><th>Usable memory</th><th>Short by</th><th>Strongest model it holds</th></tr></thead>
<tbody>${body}</tbody>
</table>`, { fig: 4, pair: [1, 2] })}
<p class="note">One machine per family, the largest configuration in each that still misses, nearest first. Short by is the weights plus the key-value cache at ${ctxLabel(shortest)} measured against the memory that machine's GPU can address, which that machine's own page gives. The last column is the highest-scoring current model the machine holds at ${ctxLabel(ctx)}.</p>${cta}

`;
}

/**
 * The question a model name is typed next to more often than any other, put
 * where a search result can see it. The first paragraph said what the model
 * weighs and stopped; the block under it named a machine and printed no speed
 * beside it. So a page headed "what hardware do you need to run this" left "how
 * fast does it run" to a table four screens down, and the one machine a reader
 * with no budget in mind wants the figure for — the cheapest that holds it — was
 * the one row of that table nothing on the page said out loud.
 *
 * This is that row in words: the cheapest machine, the speed at the context
 * every other figure on the page is quoted at, and how the figure was arrived
 * at. The price is left to the row directly under it, which already carries it
 * with its scope, so the sentence is about the speed rather than a second copy
 * of the block below. The basis is not optional. Nearly every speed on this site is
 * worked out from memory bandwidth rather than measured, and a bare number in a
 * sentence reads as a measurement in a way a number in a marked-up table does
 * not.
 */
function cheapestSpeedLine(cheapest: Runner, ctx: number): string {
  const where = `${indefiniteArticle(shortHardwareLabel(cheapest.hw))} ${esc(shortHardwareLabel(cheapest.hw))}`;
  const tp = cheapest.view.throughput;
  const tps = tp?.tokensPerSec ?? null;
  if (tps == null) return `The cheapest machine that runs it is ${where}.`;
  const basis = tp!.measurement === 'measured' ? 'measured' : 'worked out from memory bandwidth';
  return `On the cheapest machine that runs it, ${where}, it generates ${fmtNum(tps, tps < 10 ? 1 : 0)} tok/s at ${ctxLabel(ctx)} of context, ${basis}.`;
}

const precisionHeading = (m: Model, light: Model, heavy: Model) =>
  `${esc(m.display_name)} at ${esc(light.quantisation)} or ${esc(heavy.quantisation)}?`;

/**
 * The four pages whose subject is a choice between two downloads.
 *
 * Two models here are listed at two precisions, and those four pages are the only
 * ones on the site where the reader is choosing a build rather than a machine. The
 * two heavier ones were also the least-linked model pages here and the only model
 * pages in no head-to-head at all, because a match-up is built between two models
 * and these are one model twice. What a reader lands on them asking — whether the
 * extra precision is worth the memory — was one clause of the lede and a file size
 * in the definition list at the foot of the page.
 *
 * The cost is exact and every figure of it is in the data: the weights, the cache,
 * which is the same size either way because both builds share an architecture, how
 * many machines hold each at the context this page prices everything at, the cheapest
 * one still sold, and the speed. The gain is not, and the section says so rather than
 * filling the gap: the index carries one score for the model and both builds here
 * carry it, and the five ratings are the same five. Where somebody has run both
 * builds on one machine that measurement is used in place of the estimate, which on
 * Qwen3 32B is the only measured precision pair on the site.
 *
 * `checkModelPrecision()` recomputes every figure from the data and holds the section
 * to those four pages.
 */
function precisionSection(m: Model): string {
  const builds = [m, ...otherQuantisations(m, data)].filter((b) => b.weights_gb != null);
  if (builds.length !== 2) return '';
  const [light, heavy] = [...builds].sort((a, b) => a.weights_gb! - b.weights_gb!);
  const other = builds.find((b) => b.id !== m.id)!;
  const cache = kvCacheGb(m, CTX);
  if (cache == null || kvCacheGb(other, CTX) !== cache) return '';

  const link = (b: Model, text: string) => `<a href="/models/${esc(b.id)}/">${text}</a>`;
  const quant = (b: Model) => (b.id === m.id ? esc(b.quantisation) : link(b, esc(b.quantisation)));
  const pairs = twoPrecisionPairs().length;
  const named = pairs === 1 ? 'the one model' : `one of ${numberWord(pairs)} models`;

  // The count is over every machine on the site, the scope the table above this
  // section counts in; the price is from the machines still sold at a published
  // price, the scope the answer block at the top chooses its cheapest from. Two
  // scopes, so each says which it is.
  const fleet = data.hardware.filter((h) => h.usable_memory_gb != null);
  const holdCount = (b: Model) => fleet.filter((hw) => holds(hw, b, CTX)).length;
  const held = { light: holdCount(light), heavy: holdCount(heavy) };
  const cheapestOf = (b: Model) => runnersFor(b, data)[0] ?? null;
  const cheap = { light: cheapestOf(light), heavy: cheapestOf(heavy) };

  const heldLine =
    held.light === fleet.length
      ? `All ${fleet.length} machines on this site hold the lighter build at ${ctxLabel(CTX)}; ${held.heavy} hold the heavier.`
      : `${held.light} of the ${fleet.length} machines on this site hold the lighter build at ${ctxLabel(CTX)}, and ${held.heavy} hold the heavier.`;
  // "card only" is a clause of its own, so it closes before the next one starts
  const at = (hw: Hardware) =>
    `the <a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a>${hw.price_usd != null ? ` at ${priceWithScopeText(hw)}${hw.price_scope === 'card_only' ? ',' : ''}` : ''}`;
  const priceLine =
    cheap.light && cheap.heavy && cheap.light.hw.id !== cheap.heavy.hw.id
      ? ` The cheapest one still sold is ${at(cheap.light.hw)} for the lighter build and ${at(cheap.heavy.hw)} for the heavier.`
      : '';

  // Both builds on one machine, so the only thing that changes between the two
  // figures is the precision. A machine where somebody has measured both is
  // worth more here than the cheapest one, and there is exactly one.
  const both = fleet
    .map((hw) => {
      const st = defaultState(data);
      const views = [light, heavy].map((b) => computeView({ ...st, hw: hw.id, model: b.id, ctx: CTX }, data));
      if (views.some((v, i) => v.model?.id !== [light, heavy][i].id)) return null;
      const tps = views.map((v) => v.throughput?.tokensPerSec ?? null);
      if (tps.some((t) => t == null)) return null;
      return { hw, tps: tps as number[], measured: views.every((v) => v.throughput!.measurement === 'measured') };
    })
    .filter((x): x is { hw: Hardware; tps: number[]; measured: boolean } => x != null);
  const measuredPair = both.find((x) => x.measured) ?? null;
  const shown = measuredPair ?? both.filter((x) => x.hw.price_usd != null && (x.hw.generation ?? 'current') === 'current').sort((a, b) => a.hw.price_usd! - b.hw.price_usd!)[0] ?? null;

  const tok = (t: number) => `${fmtNum(t, t < 10 ? 1 : 0)} tok/s`;
  const speedPara = !shown
    ? ''
    : (() => {
        const name = `the <a href="/hardware/${esc(shown.hw.id)}/">${esc(shortHardwareLabel(shown.hw))}</a>`;
        const which = measuredPair
          ? `the one machine here where both builds have been measured, ${name}${(shown.hw.generation ?? 'current') === 'previous' ? ', no longer sold' : ''},`
          : `${name}, the cheapest machine still sold that holds both,`;
        const basis = shown.measured ? 'both measured' : 'both worked out from memory bandwidth';
        return `\n<p>The heavier build costs speed as well, because every token generated reads the weights and the whole cache. On ${which} this site quotes ${tok(shown.tps[0])} at ${quant(light)} and ${tok(shown.tps[1])} at ${quant(heavy)}, ${basis}.</p>`;
      })();

  const fe = m.frontier_equivalent;
  const sameScore = fe?.score != null && other.frontier_equivalent?.score === fe.score;
  const sameCaps = isRated(m) && isRated(other) && CAPABILITY_KEYS.every((k) => m.capabilities[k] === other.capabilities[k]);
  const gain = !sameScore && !sameCaps
    ? ''
    : `\n<p>What the extra precision buys is the half this site has no figure for. ${[
        sameScore ? `The intelligence index has one score for ${esc(m.display_name)}, ${fe!.score}, which both builds here carry` : '',
        sameCaps ? `the five ratings above are the same five on both` : '',
      ].filter(Boolean).join(', and ')}. The memory and the speed are the whole measured difference between them.</p>`;

  const side = m.id === light.id ? 'lighter' : 'heavier';
  return `<h2>${precisionHeading(m, light, heavy)}</h2>
<p>${esc(m.display_name)} is ${named} this site lists at two precisions, and the ${side} build is the subject of this page. The weights go from ${fmtGb1(light.weights_gb)} at ${quant(light)} to ${fmtGb1(heavy.weights_gb)} at ${quant(heavy)}. The key-value cache is the same size either way, ${fmtGb1(cache)} at ${ctxLabel(CTX)} of context, because both builds share an architecture, so what a machine has to hold goes from ${fmtGb1(footprintGb(light, CTX))} to ${fmtGb1(footprintGb(heavy, CTX))}. ${heldLine}${priceLine}</p>${speedPara}${gain}
`;
}

const supersededHeading = (m: Model) => `Is ${esc(m.display_name)} still worth running?`;

/**
 * The sixteen last-generation model pages, and the question they did not answer.
 *
 * A model page answers what runs it, how fast and whether it pays back. On a
 * current model that is the whole question. On a last-generation one it is not:
 * the only non-brand searches this site gets are exact model names, and a name
 * people still type is usually one they are already running. What they want to
 * know is whether to keep running it, and the page said nothing about it. Seven
 * of the sixteen offered a head-to-head with the current model of their own
 * family nearest them in size, which is a link to another page rather than an
 * answer on this one, and the other nine had no newer model of their family here
 * to be offered.
 *
 * The test is two figures and no judgement: a current model here that scores
 * higher on the index and needs no more memory at the window this page prices
 * everything at. Both halves matter, because a higher score in more memory is a
 * different machine and not this reader's choice. Every one of the sixteen has at
 * least seven such models, so the set is printed as a count and one name — the
 * strongest of them — rather than a list, which at seven to twenty-two names
 * would be stuffing.
 *
 * The third figure is the one this site exists for. A model beaten in less memory
 * can mean a cheaper machine, and on six of the sixteen it does: Llama 3.3 70B
 * Instruct wants $3,449 of computer and Qwen3.8 27B, four times its score, wants
 * $1,269. Speed is the half that does not follow, and the section says so where it
 * does not: on two of the sixteen the last-generation model is the faster of the
 * two, both times a mixture-of-experts model against a dense replacement.
 *
 * `checkSupersededModels()` rebuilds every figure from `data` and holds the section
 * to exactly these sixteen pages.
 */
function betterInLessMemory(m: Model): { set: Model[]; best: Model } | null {
  if ((m.generation ?? 'current') !== 'legacy') return null;
  const mine = m.frontier_equivalent?.score;
  const room = footprintGb(m, CTX);
  if (mine == null || room == null) return null;
  const set = data.models.filter((c) => {
    if ((c.generation ?? 'current') !== 'current') return false;
    const s = c.frontier_equivalent?.score;
    const r = footprintGb(c, CTX);
    return s != null && r != null && s > mine && r <= room;
  });
  if (!set.length) return null;
  // the strongest of them, and where two score the same the one that asks less
  const best = [...set].sort(
    (a, b) =>
      b.frontier_equivalent!.score! - a.frontier_equivalent!.score! ||
      footprintGb(a, CTX)! - footprintGb(b, CTX)! ||
      a.id.localeCompare(b.id),
  )[0];
  return { set, best };
}

/** A score with the effort it was run at, where the data names one. */
const scoreSaid = (m: Model) =>
  `${m.frontier_equivalent!.score}${m.frontier_equivalent!.score_note ? ` (${esc(m.frontier_equivalent!.score_note)})` : ''}`;

function supersededSection(m: Model): string {
  const found = betterInLessMemory(m);
  if (!found) return '';
  const { set, best } = found;
  const bestLink = `<a href="/models/${esc(best.id)}/">${esc(best.display_name)}</a>`;
  const count = numberWord(set.length);
  const one = set.length === 1;

  const standing = `Not on the two figures this site can compare. The <a href="/leaderboard/">intelligence index</a> puts ${count} of the current models here above ${esc(m.display_name)}, and ${one ? 'it asks' : 'not one of them asks'} more of a machine: at ${ctxLabel(CTX)} of context it needs ${fmtGb1(footprintGb(m, CTX))} and scores ${scoreSaid(m)}, where ${one ? 'that model' : `the strongest of the ${count}`}, ${bestLink}, needs ${fmtGb1(footprintGb(best, CTX))} and scores ${scoreSaid(best)}.`;

  // The machine and the speed, both read off the cheapest machine still sold that
  // holds this model — the one the answer block at the top of the page already
  // names and quotes a speed on. Anything that needs no more memory holds there
  // too, so the only thing that changes between the two speeds is the model.
  const mine = runnersFor(m, data)[0] ?? null;
  const theirs = runnersFor(best, data)[0] ?? null;
  const at = (hw: Hardware) =>
    `the <a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a> at ${priceWithScopeText(hw)}`;
  let money = '';
  if (mine) {
    const st = defaultState(data);
    const views = [m, best].map((x) => computeView({ ...st, hw: mine.hw.id, model: x.id, ctx: CTX }, data));
    // read off each view's own row, so the figures compared are the figures printed
    const rows = views.map((v, i) => v.rows.find((r) => r.model.id === [m, best][i].id) ?? null);
    const speeds =
      rows.every((r) => r != null && shownTps(r) != null)
        ? (() => {
            const [a, b] = rows as ModelRow[];
            const lead =
              shownTps(a)! > shownTps(b)!
                ? ` Speed is the one figure that goes the other way: ${esc(m.display_name)} is the quicker of the two there.`
                : '';
            return ` This site quotes ${esc(best.display_name)} at ${speedWithBasis(b)} there and ${esc(m.display_name)} at ${speedWithBasis(a)}.${lead}`;
          })()
        : '';
    // A price difference is only money where both figures buy the same kind of
    // thing, and a graphics card's does not buy the PC around it.
    const sameScope = theirs != null && (mine.hw.price_scope ?? null) === (theirs.hw.price_scope ?? null);
    const saving =
      theirs && sameScope && mine.hw.price_usd != null && theirs.hw.price_usd != null && theirs.hw.price_usd < mine.hw.price_usd
        ? `, ${fmtUsd(mine.hw.price_usd - theirs.hw.price_usd)} less`
        : '';
    const cheaper =
      theirs && theirs.hw.id !== mine.hw.id
        ? ` ${esc(best.display_name)} itself runs on ${at(theirs.hw)}${saving}.`
        : '';
    const scope = cardScopeNote(theirs && theirs.hw.id !== mine.hw.id ? [mine.hw, theirs.hw] : [mine.hw]);
    money = `The cheapest machine still sold that holds ${esc(m.display_name)} at ${ctxLabel(CTX)} is ${at(mine.hw)}, which holds ${esc(best.display_name)} as well.${speeds}${cheaper}${scope ? ` ${scope}` : ''}`;
  }

  // Half the scores on this site are Artificial Analysis's own estimate, and a
  // section whose whole claim is one score against another has to say which.
  const guessed = [m, best].filter((x) => x.frontier_equivalent?.estimated);
  const marked = guessed.length
    ? `<p class="note">${guessed.length === 2 ? 'Both scores above are' : `${esc(guessed[0].display_name)}'s score is`} Artificial Analysis's own estimate rather than a measured run of the full v4.3 suite.</p>\n`
    : '';

  return `<h2>${supersededHeading(m)}</h2>
<p>${standing}</p>
${money ? `<p>${money}</p>\n` : ''}${marked}`;
}

/**
 * What a longer window costs: in memory, in machine, and in speed.
 *
 * Every other figure on a model page is priced at the context the calculator
 * starts from, and the page says so. The window a reader wants is often the
 * model's own ceiling, and between the two the answer can change completely.
 * Ministral 3 8B is 9.8 GB at 32k and 41.7 GB at its 256k ceiling: the machines
 * here that hold it fall from 37 to 20, and the cheapest still sold goes from
 * $899 to $1,700. The weights are a fixed size and the cache is not, so this is
 * the figure that decides which box to buy, and it was readable only one machine
 * at a time, out of the "Longest context" column of the table above.
 *
 * Four models here stop at a 40k ceiling, one setting above the 32k everything
 * is priced at, so there is no longer window to price and no section. Nor is
 * there one on the page of a model nothing still sold holds at 32k, where the
 * answer block already prices the whole question.
 */
interface LongerWindow {
  top: number;
  now: Runner[];
  then: Runner[];
  fpNow: number;
  fpTop: number;
}

function longerWindow(m: Model): LongerWindow | null {
  const limit = m.max_context_tokens ?? Infinity;
  const longer = [...data.defaults.context.options].sort((a, b) => a - b).filter((o) => o > CTX && o <= limit);
  if (!longer.length) return null;
  const top = longer[longer.length - 1];
  const fpNow = footprintGb(m, CTX);
  const fpTop = footprintGb(m, top);
  if (fpNow == null || fpTop == null) return null;
  const now = runnersFor(m, data);
  if (!now.length) return null;
  return { top, now, then: runnersFor(m, data, { ctx: top }), fpNow, fpTop };
}

/** Why a machine that holds the model is outside the set the rest of the page buys from. */
function offMarketSaid(h: Hardware): string {
  const reason = OFF_MARKET_REASONS.find((r) => r.has(h));
  if (!reason) return '';
  return (h.generation ?? 'current') === 'previous' && h.price_usd != null
    ? `${reason.said}, at the ${fmtUsd(h.price_usd)} it launched at`
    : reason.said;
}

const contextCostHeading = (m: Model, top: number) => `How much memory does ${esc(m.display_name)} need at ${ctxLabel(top)}?`;

function contextCostSection(m: Model): string {
  const found = longerWindow(m);
  if (!found) return '';
  const { top, now, then, fpNow, fpTop } = found;
  const name = esc(m.display_name);
  // The same four readings of a context figure the table above uses, and the
  // fourth is the one that matters: a window that is the longest setting on offer
  // below the model's own limit is not the model's ceiling, and MiniMax M2.7 stops
  // at 200k rather than at the 128k this section can price.
  const longestOffered = Math.max(...data.defaults.context.options);
  const limit = m.max_context_tokens ?? Infinity;
  const said =
    top === limit
      ? top === longestOffered
        ? `, which is this model's own ceiling and the longest the calculator offers`
        : `, this model's own ceiling`
      : top === longestOffered
        ? `, the longest the calculator offers`
        : `, the longest setting the calculator offers below this model's own ${ctxLabel(limit)} limit`;
  // The weights are not printed again here. They do not change, and the three
  // figures rounded to a tenth of a gigabyte stop adding up on 22 of these pages.
  const answer = `Every figure above is priced at ${ctxLabel(CTX)} of context. At ${ctxLabel(top)}${said}, ${name} needs ${fmtGb1(fpTop)} rather than ${fmtGb1(fpNow)}. The weights are the same either way; the key-value cache goes from ${fmtGb1(kvCacheGb(m, CTX))} to ${fmtGb1(kvCacheGb(m, top))}.`;

  const link = (hw: Hardware) => `the <a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a>`;
  const at = (hw: Hardware) => `${link(hw)} at ${priceWithScopeText(hw)}`;
  const cheapNow = now[0];
  const cheapTop = then[0] ?? null;

  // What that does to the shopping list, counted over the machines this site
  // buys from rather than over every one it lists. The two sets are 37 and 56,
  // and the sentence under the table above counts the 56, so an unqualified
  // "machines here" put two different counts of the same thing on 44 of these
  // pages: "All 56 machines on this site run it at 32k" three paragraphs above
  // "37 machines here hold Gemma 3 12B it at 32k". Naming the set is the fix. A
  // machine that holds the model at the longer window holds it at the shorter
  // one too, so this set only ever shrinks.
  const priced = machinesConsidered(data).length;
  // "All 37" where every one of them holds it, because "37 of the 37" is a
  // fraction a reader has to cancel before it says anything. The set is spelled
  // out rather than called "priced here", the compare pages' shorthand for it,
  // because this is the page that prints the other count too.
  const ofPriced = (n: number) =>
    `${n === priced ? `all ${priced}` : `${numberWord(n)} of the ${priced}`} machines here still sold at a published price`;
  let machines: string;
  if (!cheapTop) {
    const off = offMarketHolders(m, top);
    const holds = off.length
      ? ` ${sentenceCase(numberWord(off.length))} machine${off.length === 1 ? '' : 's'} here ${off.length === 1 ? 'does' : 'do'} hold it there: ${off.map((h) => `${link(h)}, ${offMarketSaid(h)}`).join('; ')}.`
      : '';
    machines = `No machine here that is still sold at a published price holds ${name} at ${ctxLabel(top)}. ${
      now.length === 1
        ? `${sentenceCase(ofPriced(1))} holds it at ${ctxLabel(CTX)}, and it is ${at(cheapNow.hw)}`
        : `${sentenceCase(ofPriced(now.length))} hold it at ${ctxLabel(CTX)}, from ${at(cheapNow.hw)}`
    }.${holds}`;
  } else if (then.length === now.length) {
    machines =
      now.length === 1
        ? `The window costs nothing in hardware: the one machine here still sold at a published price that holds ${name} at ${ctxLabel(CTX)}, ${at(cheapNow.hw)}, holds it at ${ctxLabel(top)} as well.`
        : now.length === priced
          ? `The window costs nothing in hardware: ${ofPriced(now.length)} hold ${name} at both lengths, and the cheapest of them is ${at(cheapNow.hw)}.`
          : `The window costs nothing in hardware: the same ${ofPriced(now.length)} hold ${name} at both lengths, and the cheapest of them is ${at(cheapNow.hw)}.`;
  } else {
    const count = `${sentenceCase(ofPriced(now.length))} hold${now.length === 1 ? 's' : ''} ${name} at ${ctxLabel(CTX)} and ${numberWord(then.length)} hold${then.length === 1 ? 's' : ''} it at ${ctxLabel(top)}.`;
    const price =
      cheapTop.hw.id === cheapNow.hw.id
        ? ` The cheapest still sold is the same at both lengths: ${at(cheapNow.hw)}.`
        : ` The cheapest still sold goes from ${at(cheapNow.hw)} to ${at(cheapTop.hw)}.`;
    machines = `${count}${price}`;
  }
  const scope = cardScopeNote(cheapTop && cheapTop.hw.id !== cheapNow.hw.id ? [cheapNow.hw, cheapTop.hw] : [cheapNow.hw]);

  // The other half of what a window costs, held to one machine so that the
  // window is the only thing that changes between the two figures.
  const speeds = (() => {
    if (!cheapTop) return '';
    const st = defaultState(data);
    const rows = [CTX, top].map((ctx) => {
      const v = computeView({ ...st, hw: cheapTop.hw.id, model: m.id, ctx }, data);
      return v.rows.find((r) => r.model.id === m.id) ?? null;
    });
    if (rows.some((r) => shownTps(r) == null)) return '';
    const [a, b] = rows;
    return `On ${link(cheapTop.hw)} it runs ${speedWithBasis(a)} at ${ctxLabel(CTX)} and ${speedWithBasis(b)} at ${ctxLabel(top)}. Every token generated reads the whole cache back, so a longer window is slower as well as bigger.`;
  })();

  return `<h2>${contextCostHeading(m, top)}</h2>
<p>${answer}</p>
<p>${machines}${scope ? ` ${scope}` : ''}</p>
${speeds ? `<p>${speeds}</p>\n` : ''}`;
}

type MeasuredWith = { hw: Hardware; published: number; from: number; ctx: number; tps: number; sourceUrl: string };

/**
 * Every published speed this site holds for one model, machine by machine.
 *
 * The machine pages gained this table first, read down the other axis: what has
 * been measured on one box, across models. A model page never had it, and the
 * table it does have is one machine per family, the cheapest of each, chosen
 * from the machines still sold with a published price. Measurements do not fall
 * on those machines. They fall on the box somebody owned when they ran the
 * benchmark, which is usually last year's, so 78 of the 98 figures in
 * `data/throughput.json` sat on no model page at all: Llama 3.1 8B Instruct has
 * nine of them and its page printed eight speeds, every one worked out from
 * memory bandwidth, under a note saying speeds are measured where a public
 * benchmark exists.
 *
 * A model name plus "tokens per second" is the search this site is closest to
 * ranking for, so the figures somebody actually measured belong on the page
 * that search lands on.
 */
function measuredWith(m: Model): MeasuredWith[] {
  const state = defaultState(data);
  const kv = kvScaleFor(state.kv, data.defaults);
  const out: MeasuredWith[] = [];
  for (const t of data.throughput) {
    if (t.model_id !== m.id || t.measurement !== 'measured' || t.tokens_per_sec == null) continue;
    const hw = data.hardware.find((h) => h.id === t.hardware_id);
    if (!hw) continue;
    // the context the figure is quoted at: the page's own, where that machine
    // holds the model there, and otherwise the longest window it does hold
    const ctx = fit(m, hw, state.ctx, data.defaults.nearly_fits_ratio, kv).status === 'fits'
      ? state.ctx
      : longestContext(m, hw, data);
    if (ctx == null) continue;
    const tp = resolveThroughput(m, hw, data.throughput, data.defaults, ctx, kv);
    if (tp.tokensPerSec == null || tp.measurement !== 'measured') continue;
    out.push({ hw, published: t.tokens_per_sec, from: t.measured_at_context ?? 0, ctx, tps: tp.tokensPerSec, sourceUrl: t.source_url ?? '' });
  }
  return out.sort((a, b) => b.tps - a.tps || hardwareLabel(a.hw).localeCompare(hardwareLabel(b.hw)));
}

/** Two memory tiers of one machine: the same chip, so the same bandwidth. */
const sameBox = (a: Hardware, b: Hardware) =>
  a.id !== b.id && a.family === b.family && a.chip === b.chip && a.memory_bandwidth_gbs === b.memory_bandwidth_gbs;

const measuredWithHeading = (m: Model) => `What has been measured running ${esc(m.display_name)}`;

function measuredWithSection(m: Model, shown: Runner[]): string {
  const rows = measuredWith(m);
  const shownIds = new Set(shown.map((r) => r.hw.id));
  // Where every measurement is already in the table above, the section would be
  // that table again with a column swapped.
  const extra = rows.filter((r) => !shownIds.has(r.hw.id));
  if (!extra.length) return '';
  const ctx = defaultState(data).ctx;
  const k = ctxLabel(ctx);
  const name = esc(m.display_name);
  const inTable = shown.filter((r) => r.view.throughput?.measurement === 'measured').length;
  const lead = inTable
    ? `${sentenceCase(numberWord(inTable))} of the speeds in the table above ${inTable === 1 ? 'was' : 'were'} measured, and there are more measurements than that table shows.`
    : `Every speed in the table above is worked out from memory bandwidth, and that is not because nobody has run ${name}.`;
  // Why the rest are in no table on the page: it counts machines still on sale
  // with a published price, one per family and the cheapest of each.
  const gone = extra.filter((r) => (r.hw.generation ?? 'current') === 'previous');
  const unpriced = extra.filter((r) => r.hw.price_usd == null && (r.hw.generation ?? 'current') === 'current');
  const dearer = extra.length - gone.length - unpriced.length;
  // Each reason as a predicate, so a count can be put in front of it either way
  // round: "five are no longer sold", "the other five are no longer sold".
  const kinds = [
    { n: gone.length, one: 'is no longer sold', many: 'are no longer sold' },
    { n: unpriced.length, one: 'has no published price', many: 'have no published price' },
    { n: dearer, one: 'is still sold but not the cheapest of its family', many: 'are still sold but not the cheapest of their family' },
  ].filter((x) => x.n > 0);
  const counted = andList(kinds.map((x) => `${numberWord(x.n)} ${x.n === 1 ? x.one : x.many}`));
  const held = rows.length - extra.length;
  // The lede names the model where the first sentence has not.
  const subject = inTable ? name : 'it';
  const count = `${sentenceCase(numberWord(rows.length))} ${rows.length === 1 ? 'machine here has' : 'machines here have'} a published speed for ${subject}`;
  const breakdown = held
    ? `${count}. The table above has ${numberWord(held)} of them; ${
        kinds.length === 1
          ? `the other ${numberWord(extra.length)} ${extra.length === 1 ? kinds[0].one : kinds[0].many}`
          : `of the other ${numberWord(extra.length)}, ${counted}`
      }.`
    : rows.length === 1
      ? `${count}, and the table above leaves it out: it ${kinds[0].one}.`
      : `${count}, and the table above has none of them: ${kinds.length === 1 ? `every one ${kinds[0].one}` : counted}.`;
  const tiers = rows.some((a) => rows.some((b) => sameBox(a.hw, b.hw) && a.published === b.published));
  const body = rows
    .map((r) => `<tr>
  <td class="c-hw"><a href="/hardware/${esc(r.hw.id)}/">${esc(hardwareLabel(r.hw))}</a>${(r.hw.generation ?? 'current') === 'previous' ? '<span class="c-quant">discontinued</span>' : ''}</td>
  <td>${priceWithScope(r.hw)}</td>
  <td>${speedFrom({ tokensPerSec: r.tps, measurement: 'measured' })}${r.ctx !== ctx ? `<span class="c-quant">at ${ctxLabel(r.ctx)}</span>` : ''}</td>
  <td><a href="${esc(r.sourceUrl)}" rel="noopener">${fmtNum(r.published, r.published < 10 ? 1 : 0)} tok/s</a><span class="c-quant">${measuredAt(r.from)}</span></td>
</tr>`)
    .join('');
  return `<h2>${measuredWithHeading(m)}</h2>
<p>${lead} ${breakdown} ${rows.length === 1 ? 'It is' : 'They are'} below, as published and again at ${k} of context, which is what every other speed on this page is taken at.</p>
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>Price</th><th>At ${k}</th><th>As published</th></tr></thead>
<tbody>${body}</tbody>
</table>`, { fig: 2 })}
<p class="note">A published figure is what its source reports, at the window the model was run at. The ${k} figure is that measurement read at ${k} of context: every token generated reads the weights and the whole key-value cache, so the longer the window the slower it runs.${rows.some((r) => r.ctx !== ctx) ? ` Where a machine does not hold ${name} at ${k}, the row gives the longest window it does hold.` : ''}${gone.length ? ` A discontinued machine's price is the one it launched at.` : ''}${tiers ? ` Where two memory tiers of one machine carry the same figure, the speed is set by the bandwidth of the chip they share rather than by the amount of memory.` : ''} Each published figure links the source that took it.</p>

`;
}

function modelPage(m: Model): string {
  const runners = runnersFor(m, data);
  const perFamily = cheapestPerFamily(runners);
  const cheapest = runners[0];
  // best value: the shortest pay-back among machines that run it
  const withPayback = runners.filter((r) => r.view.calc?.breakevenDays != null);
  const bestValue = withPayback.sort((a, b) => a.view.calc!.breakevenDays! - b.view.calc!.breakevenDays!)[0];
  // It gets a row only where it answers something the block does not answer already.
  // On three pages the quickest pay-back here is a machine $30 dearer than the
  // cheapest, and the two are a few days apart out of 6,000, which is noise on a
  // speed worked out from bandwidth: both rows printed the same figure, so a dearer
  // box read as the better buy over one that ties it. The fastest row already drops
  // out where the cheapest machine is also the fastest, and this one drops out where
  // the row below it gives the same answer.
  const valueRow =
    cheapest && bestValue && bestValue.hw.id !== cheapest.hw.id && verdictLine(bestValue.view) !== verdictLine(cheapest.view)
      ? bestValue
      : null;
  // The quickest machine here that holds it, over every machine that runs it
  // rather than over the eight the table below shows. The table is one machine
  // per family and the cheapest of each, so on 25 of these pages the quickest
  // box is in no table on the page: the row has to name its price, because
  // nothing else on the page prints one for it.
  const fastest = runners
    .filter((r) => r.view.throughput?.tokensPerSec != null)
    .sort((a, b) => b.view.throughput!.tokensPerSec! - a.view.throughput!.tokensPerSec!)[0];

  // The same yardstick the machine pages put under their own speed column,
  // over the machines this table shows rather than every one that runs it.
  const hostedLine = hostedSpeedLine(perFamily.map((r) => r.view.throughput?.tokensPerSec), data);

  // The size the cheapest machine is sold in, which is the next search a reader
  // here makes and had no link from this page. See modelSizeLine().
  const sizeLine = cheapest ? modelSizeLine(m, cheapest.hw) : '';
  // and the other end of the same question: the least memory anything here has
  // held it in, which is what a reader who already owns a card is asking.
  // See modelSmallestSizeLine().
  const smallestLine = cheapest && sizeLine ? modelSmallestSizeLine(m, cheapest.hw.unified_memory_gb) : '';

  // Only where there are five ratings to print. See isRated().
  const caps = isRated(m)
    ? CAPABILITY_KEYS.map(
        (k) => `<li><span class="dot dot-${m.capabilities[k]}"></span><b>${esc(CAP_SHORT[k])}</b> — ${esc(ratingWord[m.capabilities[k]])}</li>`,
      ).join('')
    : '';
  // The description opens the page. See splitCapabilityNote().
  const note = splitCapabilityNote(m.capability_note);

  // Every machine in this table holds the model at the context the page assumes,
  // and that is where the page used to stop. The weights are the same on all of
  // them; the KV cache is not, because it grows with every token you keep, so the
  // memory a machine has left over is how far it takes the context. On 32 of the
  // 54 models these machines do not all reach the same length.
  const reach = new Map(perFamily.map((r) => [r.hw.id, longestContext(m, r.hw, data)] as const));
  const lengths = [...reach.values()].filter((c): c is number => c != null);
  const furthest = lengths.length ? Math.max(...lengths) : null;
  const shortest = lengths.length ? Math.min(...lengths) : null;
  const atLength = (tokens: number) => perFamily.find((r) => reach.get(r.hw.id) === tokens)!;
  // A figure only says something about the machine where memory is what stopped it.
  // A model's own limit rarely falls on a setting the calculator offers — Qwen3 32B
  // stops at 40k — so where it does not, the figure is the last setting below that
  // limit and saying "its ceiling" would be a gigabyte of wishful rounding.
  const capNote = (tokens: number) => {
    const limit = m.max_context_tokens;
    const own = limit === tokens ? `this model's own ceiling` : `the longest setting below this model's own ${limit ? ctxLabel(limit) : ''} limit`;
    switch (contextCappedBy(m, tokens, data)) {
      case 'model':
        return `, ${own}`;
      case 'both':
        return `, which is ${own} and the longest the calculator offers`;
      case 'list':
        return `, the longest the calculator offers`;
      default:
        return '';
    }
  };

  // The length is the link, the way it is on the machine pages. Every other figure
  // in this row is priced at the context the page assumes, and the row's own "Run
  // the numbers" link opens there, which is what makes the row reproducible. This
  // one is the other question, so it opens the calculator on that machine at the
  // length printed beside it rather than sending a reader who has just read off
  // 128k to the 32k everything else is quoted at.
  const hwRows = perFamily
    .map((r) => {
      const t = r.view.throughput;
      const holds = reach.get(r.hw.id);
      return `<tr>
  <td class="c-hw"><a href="/hardware/${esc(r.hw.id)}/">${esc(hardwareLabel(r.hw))}</a></td>
  <td>${priceWithScope(r.hw)}</td>
  <td>${t?.tokensPerSec == null ? '<span class="dim">unknown</span>' : `${fmtNum(t.tokensPerSec, t.tokensPerSec < 10 ? 1 : 0)} tok/s <span class="dim">${esc(t.measurement)}</span>`}</td>
  <td>${holds == null ? '<span class="dim">unknown</span>' : `<a href="${esc(calcLink({ hw: r.hw.id, model: m.id, ctx: holds }, data))}">${ctxLabel(holds)}</a>`}</td>
  <td>${esc(verdictLine(r.view))}</td>
  <td><a href="${esc(calcLink({ hw: r.hw.id, model: m.id }, data))}">Run the numbers</a></td>
</tr>`;
    })
    .join('');

  // what the new column adds up to, said before the table rather than left to be read out of it
  const lengthLine = (() => {
    if (furthest == null || shortest == null) return '';
    const cap = capNote(furthest);
    const limit = m.max_context_tokens;
    if (perFamily.length === 1) {
      const only = esc(hardwareLabel(perFamily[0].hw));
      // with nothing to compare it against, the useful part is which of the two ran out
      const stops = cap || (limit ? `, and it is the machine's memory that stops it there, not the model's ${ctxLabel(limit)} limit` : '');
      return `<p>The ${only} holds it to ${ctxLabel(furthest)}${stops}.</p>`;
    }
    if (furthest === shortest)
      return `<p>Every machine here holds it to ${ctxLabel(furthest)}${cap || ' and no further'}, so the choice between them is speed and price rather than how much you can keep in the window.</p>`;
    return `<p>Every machine here runs it, but not to the same length. The ${esc(hardwareLabel(atLength(shortest).hw))} stops at ${ctxLabel(shortest)}; the ${esc(hardwareLabel(atLength(furthest).hw))} takes it to ${ctxLabel(furthest)}${cap}. The weights are the same size on every machine; what differs is the memory left for the key-value cache, which grows with every token you keep.</p>`;
  })();

  // The table is one machine per family, so it answers "what should I buy" and
  // leaves "does mine run it" to a reader who owns the 64GB one of something.
  // Inside a family that is memory and nothing else, so the rule fits in a
  // sentence where fifty names would not. See familyReach().
  const reachLine = (() => {
    if (!perFamily.length) return '';
    const note = familyReachNote(familyReach(m, data, data.defaults.context.default_tokens), data.hardware.length, perFamily.length, data.defaults.context.default_tokens);
    return note ? `<p>${note}</p>` : '';
  })();

  const fe = m.frontier_equivalent;
  const ce = m.cloud_equivalent;
  const ctx = data.defaults.context.default_tokens;
  // A model no machine holds at the context this page prices everything at is not
  // the same thing as a model nothing here runs. The weights are a fixed size and
  // the cache is not, so a shorter window can be the whole difference — and saying
  // only "nothing runs it" answers the wrong question for a reader who would have
  // been happy with one.
  const shorterRun = (() => {
    if (runners.length) return null;
    for (const shorter of [...data.defaults.context.options].filter((c) => c < ctx).sort((a, b) => b - a)) {
      const found = cheapestPerFamily(runnersFor(m, data, { ctx: shorter }));
      if (found.length) return { ctx: shorter, runner: found[0] };
    }
    return null;
  })();
  // The mirror of what the machine pages gained: machines that miss this model at
  // the context the table above is priced at and hold it at a shorter window. A
  // page that has no machine at all is the case above, already answered in full,
  // so this is only for the pages that have both.
  const shorterMachines = runners.length ? machinesShorter(m, data) : [];
  // Where nothing on the market holds it, what does. See offMarketHolders().
  const offMarket = runners.length ? [] : offMarketHolders(m, ctx);
  // Where one family of machine runs a model, the table above is a single row
  // and the page has nothing for anyone who owns something else. That is the
  // seven thinnest pages on the site, and missedMachines() is the other half of
  // the answer. Above one family the same table is a list of machines a reader
  // already has better options than, so it stays off those pages.
  const missed = perFamily.length <= 1 ? missedMachines(m, data) : [];
  const holders = machinesConsidered(data).filter((hw) => longestContext(m, hw, data) != null);
  const alsoAt = otherQuantisations(m, data);

  // The two head-to-heads this model is in, named from its own point of view.
  // Machine pages have carried their match-ups from the start; these were
  // reachable only from the leaderboard's last column.
  const versus = modelHeadToHeads.get(m.id) ?? [];
  const above = versus.find((v) => v.kind === 'ladder' && v.side === 'above');
  const below = versus.find((v) => v.kind === 'ladder' && v.side === 'below');
  const versusLink = (v: { href: string; other: Model }) => `<a href="${esc(v.href)}">vs ${esc(v.other.display_name)}</a>`;
  const ladderLine =
    above && below
      ? `Head to head with its neighbours on the leaderboard: ${versusLink(above)} above it, ${versusLink(below)} below.`
      : below
        ? `Head to head: ${versusLink(below)}, the next model down the leaderboard.`
        : above
          ? `Head to head: ${versusLink(above)}, the next model up the leaderboard.`
          : '';
  // The other match-up a model can be in, and the leaderboard is the reason it needs its
  // own sentence: a model and the one that came after it in the same family are a year
  // apart on the index, so they are never neighbours on it and "above" or "below" would
  // say nothing about why the two are on a page together.
  const gen = versus.find((v) => v.kind === 'generation');
  const genLine = !gen
    ? ''
    : `${ladderLine ? 'Also head to head' : 'Head to head'}: ${versusLink(gen)}, the ${gen.side === 'is-older' ? 'current' : 'last-generation'} ${esc(m.family)} nearest it in size.`;
  // And the third: the models from other families that ask a machine for the same
  // memory. Neither of the lines above reaches them, because two models a year apart in
  // the same family and two rungs of one index are both about what a model is rather
  // than about what it takes to hold one.
  // The fourth rule's pairs are the same sentence: it says the two models need much the
  // same memory, which is what puts them on a page together whether or not the maker is
  // the same. Which of the two rules reached them is on the comparison page itself, in
  // the clause beside each link, where it changes what the reader is being told.
  const mem = versus.filter((v) => v.kind === 'memory' || v.kind === 'family');
  const memLinks = mem.map((v) => versusLink(v)).join(', ');
  const memLine = !mem.length
    ? ''
    : ladderLine || genLine
      // a third sentence opening "Also head to head" after the second would be the same
      // three words twice, so this one leads with the reason instead
      ? `${mem.length === 1 ? 'One more model needs' : `${sentenceCase(numberWord(mem.length))} more models need`} much the same memory at ${Math.round(ctx / 1024)}k of context: ${memLinks}.`
      : `Head to head with ${mem.length === 1 ? 'a model that needs' : 'the models that need'} much the same memory at ${Math.round(ctx / 1024)}k of context: ${memLinks}.`;
  const versusLine = ladderLine || genLine || memLine ? `<p class="note">${[ladderLine, genLine, memLine].filter(Boolean).join(' ')}</p>` : '';
  const body = `<article class="prose">
<h1>What hardware do you need to run ${esc(m.display_name)}?</h1>
<p class="lede">${esc(m.display_name)} at ${esc(m.quantisation)} is ${fmtGb(m.weights_gb)} of weights${m.max_context_tokens ? `, with a context ceiling of ${ctxLabel(m.max_context_tokens)} tokens` : ''}.${note.about ? ` ${esc(note.about)}` : ''}${cheapest ? ` ${cheapestSpeedLine(cheapest, ctx)}` : ''}</p>

${cheapest
      ? `<div class="answer">
  <div class="answer-row"><span class="answer-k">Cheapest machine that runs it</span><span class="answer-v"><a href="/hardware/${esc(cheapest.hw.id)}/">${esc(hardwareLabel(cheapest.hw))}</a> at ${priceWithScope(cheapest.hw)}</span></div>
  ${shorterMachines[0] && shorterMachines[0].hw.price_usd != null && cheapest.hw.price_usd != null && shorterMachines[0].hw.price_usd < cheapest.hw.price_usd ? `<div class="answer-row"><span class="answer-k">Cheaper at a shorter window</span><span class="answer-v"><a href="/hardware/${esc(shorterMachines[0].hw.id)}/">${esc(hardwareLabel(shorterMachines[0].hw))}</a> at ${priceWithScope(shorterMachines[0].hw)}, which holds it at ${ctxLabel(shorterMachines[0].ctx)}</span></div>
  ` : ''}${valueRow ? `<div class="answer-row"><span class="answer-k">Shortest pay-back</span><span class="answer-v"><a href="/hardware/${esc(valueRow.hw.id)}/">${esc(hardwareLabel(valueRow.hw))}</a> — ${esc(verdictLine(valueRow.view))}</span></div>` : ''}
  ${fastest && fastest.hw.id !== cheapest.hw.id ? `<div class="answer-row"><span class="answer-k">Fastest machine that runs it</span><span class="answer-v"><a href="/hardware/${esc(fastest.hw.id)}/">${esc(hardwareLabel(fastest.hw))}</a> at ${priceWithScope(fastest.hw)} — ${speedFrom(fastest.view.throughput)} at ${Math.round(ctx / 1024)}k context</span></div>` : ''}
  <div class="answer-row"><span class="answer-k">Honest answer on cost</span><span class="answer-v">${cheapest.view.calc?.breakevenDays == null ? 'Against the API, buying hardware for this model never pays for itself at ordinary usage.' : `${esc(verdictLine(cheapest.view))} at ${fmtTokens(defaultState(data).usage)} tokens a day.`}</span></div>
</div>`
      : `<div class="answer">
  <div class="answer-row"><span class="answer-k">Nothing on the market runs it at ${ctxLabel(ctx)}</span><span class="answer-v">At ${Math.round(ctx / 1024)}k context it needs ${fmtGb((m.weights_gb ?? 0) + (kvCacheGb(m, ctx) ?? 0))}, more than any machine here with a published price that is still sold hands a model.</span></div>
  ${offMarket.length ? `<div class="answer-row"><span class="answer-k">What does hold it</span><span class="answer-v">${offMarketAnswer(m, offMarket, ctx)}</span></div>
  ` : ''}${shorterRun
        ? `<div class="answer-row"><span class="answer-k">Shorten the window and it fits</span><span class="answer-v"><a href="/hardware/${esc(shorterRun.runner.hw.id)}/">${esc(hardwareLabel(shorterRun.runner.hw))}</a> holds it at ${ctxLabel(shorterRun.ctx)}, where it needs ${fmtGb((m.weights_gb ?? 0) + (kvCacheGb(m, shorterRun.ctx) ?? 0))}</span></div>
  <div class="answer-row"><span class="answer-k">Honest answer on cost</span><span class="answer-v">${shorterRun.runner.view.calc?.breakevenDays == null ? `Against the API, buying ${priceWithScopeText(shorterRun.runner.hw)} of hardware for this model never pays for itself at ordinary usage.` : `${esc(verdictLine(shorterRun.runner.view))} at ${fmtTokens(defaultState(data).usage)} tokens a day.`}</span></div>`
        : ''}
</div>`}

<h2>${qualityHeading(m)}</h2>
<p>${fe?.score != null
      ? `On the ${fe.url ? `<a href="${esc(fe.url)}" rel="noopener">${esc(data.defaults.frontier_basis?.name ?? 'intelligence index')}</a>` : esc(data.defaults.frontier_basis?.name ?? 'intelligence index')} it scores <b>${fe.score}</b>${fe.score_note ? ` (${esc(fe.score_note)})` : ''}, which puts it in the <b>${esc(tierName(m, data))}</b> band. ${esc(data.defaults.frontier_tiers[fe.tier ?? 0].plain)}`
      : esc(unplacedIndexNote(m))}
 <a href="/leaderboard/">See the whole table</a>.</p>${indexBasisNote(m, data) ? `\n<p class="note">${indexBasisNote(m, data)}</p>` : ''}
${caps ? `<ul class="caps">${caps}</ul>
` : ''}${versusLine}
${supersededSection(m)}<h2>${costHeading(m)}</h2>
<p>${ce.stand_in ? `Nobody rents ${esc(m.display_name)} by the token. The closest hosted match, ${esc(ce.name)},` : `Renting the same model${ce.is_exact_match ? '' : ' (or the nearest hosted equivalent, ' + esc(ce.name) + ')'}`} costs <b>$${ce.input_price_per_mtok}</b> per million input tokens and <b>$${ce.output_price_per_mtok}</b> per million output${ce.source_url ? ` (<a href="${esc(ce.source_url)}" rel="noopener">${esc(ce.source)}</a>, checked ${esc(ce.checked ?? '')})` : ''}. Buying a machine only beats that if you use it hard enough, for long enough, that the hardware price divides down below the rental bill. <a href="${SECTIONS.millionTokens}">What a million tokens costs each way</a> puts the two prices side by side.</p>

${shorterRun ? shorterWindowRun(m, shorterRun, ctx) : ''}${hwRows ? `<h2>${runnersHeading(m)}</h2>
${lengthLine}
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>Price</th><th>Speed at ${Math.round(ctx / 1024)}k</th><th>Longest context</th><th>Pay-back</th><th></th></tr></thead>
<tbody>${hwRows}</tbody>
</table>`, { fig: 4 })}
${reachLine}
<p class="note">One machine per family, cheapest first. Speeds are measured where a public benchmark exists and estimated from memory bandwidth otherwise; the calculator says which for any configuration. The longest context is the longest setting the calculator offers that the machine still holds this model at, cache included${m.max_context_tokens ? `, and no machine is shown taking it past its own ${ctxLabel(m.max_context_tokens)} limit` : ''}. Each one opens the calculator on that machine at that length.</p>${patchedRuntimeLede(m) ? `\n<p class="note">${esc(patchedRuntimeLede(m)!)}</p>` : ''}${hostedLine ? `\n<p class="note">${hostedLine}</p>` : ''}${sizeLine ? `\n<p class="note">${sizeLine}</p>` : ''}${smallestLine ? `\n<p class="note">${smallestLine}</p>` : ''}
${furthest != null && furthest > ctx ? `<p><a class="cta" href="${esc(calcLink({ hw: atLength(furthest).hw.id, model: m.id, ctx: furthest }, data))}">Run ${esc(m.display_name)} at ${ctxLabel(furthest)} on the ${esc(hardwareLabel(atLength(furthest).hw))}</a></p>` : ''}` : ''}

${contextCostSection(m)}${measuredWithSection(m, perFamily)}${cheapest ? shorterMachinesSection(m, shorterMachines, cheapest, ctx) : ''}${missedMachinesSection(m, missed, holders.length === 1 ? holders[0] : null, ctx)}${precisionSection(m)}<h2>The specifics</h2>
<dl class="specs">
  <dt>Parameters</dt><dd>${fmtNum(m.params_b, 1)}B${m.active_params_b && m.active_params_b < m.params_b ? `, of which ${fmtNum(m.active_params_b, 1)}B are active per token` : ''}</dd>
  <dt>Quantisation</dt><dd>${esc(m.quantisation)}${alsoAt.map((o) => ` — also listed here at <a href="/models/${esc(o.id)}/">${esc(o.quantisation)}</a>, which is ${fmtGb(o.weights_gb)}`).join('')}</dd>
  <dt>Weights on disk</dt><dd>${weightsOnDisk(m)}</dd>${patchedRuntimeSpec(m) ? `\n  <dt>What loads it</dt><dd>${patchedRuntimeSpec(m)}</dd>` : ''}${visionSpec(m) ? `\n  <dt>Images</dt><dd>${visionSpec(m)}</dd>` : ''}
  <dt>KV cache</dt><dd>${endStop(`${fmtGb(kvCacheGb(m, ctx))} at ${Math.round(ctx / 1024)}k context${m.architecture?.note ? ` — ${esc(m.architecture.note)}` : ''}`)} <a href="${SECTIONS.weightsAndCache}">How weights and cache add up</a>.</dd>
  <dt>Maximum context</dt><dd>${m.max_context_tokens ? `${ctxLabel(m.max_context_tokens)} tokens` : 'unknown'}${maxContextNote(m) ? ` (${esc(maxContextNote(m)!)})` : ''}</dd>
  <dt>Licence</dt><dd>${esc(m.license)}</dd>
  ${m.sources?.length ? `<dt>Sources</dt><dd>${sourceLinks(m.sources)}</dd>` : ''}
</dl>
</article>`;

  const usage = fmtTokens(defaultState(data).usage);
  // The pay-back clause is only written where there is a pay-back to state.
  const lead = cheapest
    ? `${m.display_name} needs ${fmtGb(m.weights_gb)} of weights. The cheapest machine that runs it is ${shortHardwareLabel(cheapest.hw)} at ${priceWithScopeText(cheapest.hw)}`
    : '';
  const verdict = cheapest?.view.calc ? lowerFirst(verdictLine(cheapest.view)) : null;
  // a terser way of saying the same thing, so a long model name or a price that
  // has to state its scope costs the pay-back clause rather than keeping the wording
  const shortLead = `${m.display_name} needs ${fmtGb(m.weights_gb)} of weights. Cheapest that runs it: ${cheapest ? `${shortHardwareLabel(cheapest.hw)} at ${priceWithScopeText(cheapest.hw)}` : ''}`;
  // The speed goes in front of the weights where both will not fit, because the
  // only non-brand queries this site has ever been shown for are model names,
  // and what people put after a model name is a machine or "tokens per second".
  // A description is 155 characters, so the choice is real: these variants trade
  // the weights, then the pay-back, then the price, and the list falls back to
  // the ones that say nothing about speed rather than to nothing at all.
  const descTps = cheapest?.view.throughput?.tokensPerSec ?? null;
  const speedTail =
    cheapest && descTps != null
      ? `runs at ${fmtNum(descTps, descTps < 10 ? 1 : 0)} tok/s on the cheapest machine that holds it, ${indefiniteArticle(shortHardwareLabel(cheapest.hw))} ${shortHardwareLabel(cheapest.hw)} at ${priceWithScopeText(cheapest.hw)}`
      : null;
  const speedLead = speedTail ? `${m.display_name} ${speedTail}.` : null;
  const fullSpeedLead = speedTail ? `${m.display_name} needs ${fmtGb(m.weights_gb)} of weights and ${speedTail}.` : null;
  const payback = cheapest?.view.calc ? verdictLine(cheapest.view) : null;
  const desc = cheapest
    ? descOf([
        ...(fullSpeedLead && payback ? [`${fullSpeedLead} ${payback} at ${usage} tokens a day.`, `${fullSpeedLead} ${payback}.`] : []),
        ...(speedLead && payback ? [`${speedLead} ${payback} at ${usage} tokens a day.`, `${speedLead} ${payback}.`] : []),
        ...(fullSpeedLead ? [fullSpeedLead] : []),
        ...(speedLead ? [speedLead] : []),
        ...(verdict
          ? [`${lead}, where it ${verdict} at ${usage} tokens a day.`, `${lead}, where it ${verdict}.`, `${shortLead}, where it ${verdict}.`]
          : []),
        `${lead}.`,
        `${m.display_name} needs ${fmtGb(m.weights_gb)} of weights. Cheapest machine that runs it: ${shortHardwareLabel(cheapest.hw)}.`,
      ])
    : (() => {
        const need = fmtGb((m.weights_gb ?? 0) + (kvCacheGb(m, ctx) ?? 0));
        // A snippet saying nothing here offers the memory, on a model two of this
        // site's own machine pages hold, is the one place the claim was read by
        // more people than read the page. See offMarketHolders().
        const sizes = andList(
          [...new Set(offMarket.map((h) => h.unified_memory_gb))].sort((a, b) => a - b).map((gb) => `${gb} GB`),
        );
        const held = offMarket.length
          ? `only the machines here sold with ${sizes} hold it`
          : `more than any machine here offers`;
        const where = shorterRun
          ? `${indefiniteArticle(shortHardwareLabel(shorterRun.runner.hw))} ${shortHardwareLabel(shorterRun.runner.hw)}`
          : '';
        return descOf([
          ...(shorterRun
            ? [
                `${m.display_name} needs ${need} at ${ctxLabel(ctx)} context, and ${held}. At ${ctxLabel(shorterRun.ctx)} it fits ${where}.`,
                `${m.display_name} needs ${need} at ${ctxLabel(ctx)}, and ${held}. At ${ctxLabel(shorterRun.ctx)} it fits ${where}.`,
              ]
            : []),
          `${m.display_name} needs ${need} at ${ctxLabel(ctx)} context, and ${held}. What it would take, and what renting it costs instead.`,
          `${m.display_name} needs ${need} at ${ctxLabel(ctx)} context, and ${held}.`,
        ]);
      })();
  return pageShell(
    {
      title: titleOf(
        sharedNames.has(m.display_name)
          ? [
              `${m.display_name} ${m.quantisation}: hardware to run it locally`,
              `${m.display_name} ${m.quantisation}: hardware and cost`,
              `${m.display_name} ${m.quantisation}`,
            ]
          : [
              `${m.display_name}: the hardware that runs it, and the cost`,
              `${m.display_name}: hardware to run it locally`,
              `${m.display_name}: hardware and cost`,
            ],
      ),
      description: desc,
      canonical: `/models/${m.id}/`,
      ogImage: cardFor(cheapest?.hw.id, m.id),
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/leaderboard/', label: 'Models' }, { href: `/models/${m.id}/`, label: m.display_name }],
      about: modelSoftware(m, `${site}/models/${m.id}/`),
    },
    body,
    data,
  );
}

/* ---------------------------- hardware pages ---------------------------- */

/** A machine named on another machine's page: price, memory, what it runs, what it costs you. */
function relatedRow(h: Hardware): string {
  const discontinued = (h.generation ?? 'current') === 'previous';
  return `<tr>
  <td><a href="/hardware/${esc(h.id)}/">${esc(hardwareLabel(h))}</a>${discontinued ? '<span class="c-quant">discontinued</span>' : ''}</td>
  <td>${h.price_usd == null ? '<span class="dim">not published</span>' : fmtUsd(h.price_usd)}${h.price_scope === 'card_only' ? '<span class="c-quant">card only</span>' : ''}</td>
  <td>${h.unified_memory_gb} GB</td>
  <td>${fitsOn(h).length}</td>
  <td>${esc(verdictLine(hwViews.get(h.id)!))}</td>
</tr>`;
}

/** How many of the models in a machine's table its own memory stops, as the page writes it. */
const memoryCount = (n: number) => (n === 1 ? 'one' : String(n));

const sentenceCase = (s: string) => s[0].toUpperCase() + s.slice(1);

/**
 * A machine's table counts what fits at the context the site prices everything
 * at, and that count was the whole of the page's answer. On 19 of the 56
 * machines it is not the whole answer: a model can miss at 32k and fit at 16k
 * or 8k, because the weights are the same size either way and the cache is not.
 * Leaving those models out reads as "it cannot run this" to someone who would
 * have been happy with a shorter window, which is the wrong answer to the
 * question they came with.
 */
function shorterWindowSection(hw: Hardware, rows: ShorterFit[], ctx: number): string {
  if (!rows.length) return '';
  const body = rows
    .map(
      (r) => `<tr>
  <td class="c-model"><a href="/models/${esc(r.model.id)}/">${esc(r.model.display_name)}</a><span class="c-quant">${holdHyphens(r.model.quantisation)}</span></td>
  <td><a href="${esc(calcLink({ hw: hw.id, model: r.model.id, ctx: r.ctx }, data))}">${ctxLabel(r.ctx)}</a></td>
  <td>${fmtGb(r.needGb)}</td>
  <td>${fmtGb(r.needAtDefaultGb)}</td>
</tr>`,
    )
    .join('');
  return `<h2>${sentenceCase(numberWord(rows.length))} more, at a shorter window</h2>
<p>The table above counts what fits at ${ctxLabel(ctx)}, the context the calculator starts on. ${sentenceCase(numberWord(rows.length))} more ${rows.length === 1 ? 'model fits' : 'models fit'} this machine at a shorter one. Same weights, smaller cache.</p>
${stack(`<table class="board">
<thead><tr><th>Model</th><th>Longest window it fits</th><th>Needs there</th><th>Needs at ${ctxLabel(ctx)}</th></tr></thead>
<tbody>${body}</tbody>
</table>`, { fig: 1, pair: [2, 3] })}
<p class="note">Each window is the longest setting the calculator offers that this machine still holds the model at, and it opens the calculator on that model at that length. The memory figures are the weights plus the key-value cache at that window, against the ${hw.usable_memory_gb} GB this machine's GPU can use.</p>

`;
}

/**
 * What anybody has actually measured on this machine.
 *
 * Of the 1,425 speeds on this site, 1,397 are worked out from memory bandwidth,
 * and a machine page said as much and stopped: "every one here is estimated from
 * this machine's 819 GB/s of memory bandwidth rather than taken from a published
 * benchmark". True of the table it sits under, and it reads as though nobody has
 * ever run a model on the box. Somebody has. data/throughput.json holds 98
 * published figures across 27 of the 56 machines, and 70 of them were taken on
 * superseded models, which the calculator hides until asked and the machine
 * table leaves out — so the page that answers how fast a machine is showed no
 * figure anyone had measured on it.
 *
 * Every measurement this site holds for the machine goes in the section: the
 * figure as its source published it, at the window it was run at, and the same
 * measurement read at the context the rest of the page is taken at. The three
 * pairs site-wide where the machine cannot hold the model at that context fall
 * back to the longest window it does hold, in the row.
 *
 * A machine whose measurements are all on models the table above already prints
 * gets no section: there the page is not hiding anything, and the only machine
 * in that case is the HP Z2 Mini G1a.
 */
type MeasuredOn = { model: Model; published: number; from: number; ctx: number; tps: number; sourceUrl: string };

function measuredOn(hw: Hardware): MeasuredOn[] {
  const state = defaultState(data);
  const kv = kvScaleFor(state.kv, data.defaults);
  const out: MeasuredOn[] = [];
  for (const t of data.throughput) {
    if (t.hardware_id !== hw.id || t.measurement !== 'measured' || t.tokens_per_sec == null) continue;
    const model = data.models.find((m) => m.id === t.model_id);
    if (!model) continue;
    // the context the figure is quoted at: the page's own, where the machine
    // holds the model there, and otherwise the longest window it does hold
    const ctx = fit(model, hw, state.ctx, data.defaults.nearly_fits_ratio, kv).status === 'fits'
      ? state.ctx
      : longestContext(model, hw, data);
    if (ctx == null) continue;
    const tp = resolveThroughput(model, hw, data.throughput, data.defaults, ctx, kv);
    if (tp.tokensPerSec == null || tp.measurement !== 'measured') continue;
    out.push({ model, published: t.tokens_per_sec, from: t.measured_at_context ?? 0, ctx, tps: tp.tokensPerSec, sourceUrl: t.source_url ?? '' });
  }
  return out.sort((a, b) => b.tps - a.tps || a.model.display_name.localeCompare(b.model.display_name));
}

/** The window a figure was measured at, in words, down to the 512 tokens one source used. */
const measuredAt = (tokens: number) =>
  tokens === 0 ? 'measured at an empty window' : tokens < 1024 ? `measured at ${tokens} tokens` : `measured at ${ctxLabel(tokens)}`;

const measuredHeading = (hw: Hardware) => `What has been measured on the ${esc(shortHardwareLabel(hw))}`;

function measuredSection(hw: Hardware, shown: ModelRow[]): string {
  const rows = measuredOn(hw);
  const older = rows.filter((r) => r.model.generation === 'legacy');
  if (!older.length) return '';
  const ctx = defaultState(data).ctx;
  const k = ctxLabel(ctx);
  // The note under the table above already says how its speeds were arrived at,
  // so this does not repeat the bandwidth figure: it says what that leaves out.
  const inTable = shown.filter((r) => r.throughput.measurement === 'measured').length;
  const lead = inTable
    ? `${sentenceCase(numberWord(inTable))} of the speeds above ${inTable === 1 ? 'is' : 'are'} measured on this machine, and there are more measurements than the table shows.`
    : `Not one of the speeds above was measured on this machine, and that is not because nobody has run a model on one.`;
  // How much of what follows the page above never showed, which is the whole
  // reason the section is here: on 25 of the 26 machines that get one, every
  // measurement but a handful is on a model the calculator hides until asked.
  const scope =
    rows.length === 1
      ? 'on a superseded model the table above leaves out'
      : older.length === rows.length
        ? rows.length === 2
          ? 'both on superseded models the table above leaves out'
          : 'every one on a superseded model the table above leaves out'
        : `${numberWord(older.length)} of them on ${older.length === 1 ? 'a superseded model' : 'superseded models'} the table above leaves out`;
  const body = rows
    .map(
      (r) => `<tr>
  <td class="c-model"><a href="/models/${esc(r.model.id)}/">${esc(r.model.display_name)}</a><span class="c-quant">${holdHyphens(r.model.quantisation)}</span>${r.model.generation === 'legacy' ? '<span class="c-quant">superseded</span>' : ''}</td>
  <td>${speedFrom({ tokensPerSec: r.tps, measurement: 'measured' })}${r.ctx !== ctx ? `<span class="c-quant">at ${ctxLabel(r.ctx)}</span>` : ''}</td>
  <td>${fmtNum(r.published, r.published < 10 ? 1 : 0)} tok/s<span class="c-quant">${measuredAt(r.from)}</span></td>
</tr>`,
    )
    .join('');
  return `<h2>${measuredHeading(hw)}</h2>
<p>${lead} This site holds ${numberWord(rows.length)} published ${rows.length === 1 ? 'speed' : 'speeds'} taken on this machine, ${scope}. ${rows.length === 1 ? 'It is' : 'They are'} below, as published and again at ${k} of context, which is what every other speed on this page is taken at.</p>
${stack(`<table class="board">
<thead><tr><th>Model</th><th>At ${k}</th><th>As published</th></tr></thead>
<tbody>${body}</tbody>
</table>`, { fig: 1 })}
<p class="note">A published figure is what its source reports, at the window the model was run at. The ${k} figure is that measurement read at ${k} of context: every token generated reads the weights and the whole key-value cache, so the longer the window the slower it runs.${rows.some((r) => r.ctx !== ctx) ? ` Where this machine does not hold a model at ${k}, the row gives the longest window it does hold.` : ''} ${rows.length === 1 ? 'The figure comes' : 'The figures come'} from ${sourceLinks([...new Set(rows.map((r) => r.sourceUrl))])}.</p>

`;
}

function hardwarePage(hw: Hardware): string {
  const state = { ...defaultState(data), hw: hw.id };
  const view = computeView(state, data);
  const fits = view.rows.filter((r) => r.fit.status === 'fits');
  const label = hardwareLabel(hw);
  const short = shortHardwareLabel(hw);
  const hwVerdict = view.calc ? lowerFirst(verdictLine(view)) : null;
  // an announced machine with no price: the sum runs backwards. See priceToBeat().
  const beat = priceToBeat(hw, state.usage);
  const range = familyRange(hw, data);
  const rivals = priceRivals(hw, data);

  // The table stops at twelve, ordered by index class, which puts every model
  // the index has not scored beneath it — below the cut on all but the smallest
  // machines. What sat below the cut used to be a count, so on the largest
  // machines the page named eighteen of the thirty-eight models it runs and
  // sent the rest to the calculator. runsOnNote() names all of them.
  const hidden = fits.slice(12).map((r) => r.model);
  const modelLink = (m: Model) => `<a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a>`;

  // Every figure in this table is taken at the context the page assumes, and that
  // is where it used to stop. The weights are a fixed size; the KV cache is not,
  // because it grows with every token you keep, so the memory left over after the
  // weights is how long a window the machine holds each model at. On 51 of the 56
  // machines at least one model is stopped by this machine's memory rather than by
  // its own limit, which is the half of the answer the table never gave.
  const shown = fits.slice(0, 12);
  const reach = new Map(shown.map((r) => [r.model.id, longestContext(r.model, hw, data)] as const));
  // Only memory running out says anything about the machine. A model's own limit
  // or the end of the calculator's list stops the figure just as dead, and neither
  // is the hardware's doing, so the page may not read them as the same thing.
  const stoppedByMemory = shown.filter((r) => {
    const tokens = reach.get(r.model.id);
    return tokens != null && contextCappedBy(r.model, tokens, data) === 'memory';
  });
  const longestOffered = Math.max(...data.defaults.context.options);

  // Every other figure in this table is read and left; this one is acted on. The
  // machine page's only way into the calculator was the machine on its own, at
  // the default model and the default 32k, so a reader who had just read off the
  // length this machine holds one model at had to set that model and that length
  // again by hand. The length itself is the link, which puts a way in on every
  // row without adding a second call to action under the table.
  const rows = shown
    .map((r) => {
      const holds = reach.get(r.model.id);
      const memory = holds != null && contextCappedBy(r.model, holds, data) === 'memory';
      return `<tr>
  <td class="c-model"><a href="/models/${esc(r.model.id)}/">${esc(r.model.display_name)}</a><span class="c-quant">${holdHyphens(r.model.quantisation)}</span></td>
  <td>${speedWithBasis(r)}</td>
  <td>${tierScale(r.model, data)} ${tierLabel(r.model, data)}</td>
  <td>${fmtGb(r.fit.needGb)}</td>
  <td>${holds == null ? '<span class="dim">unknown</span>' : `<a href="${esc(calcLink({ hw: hw.id, model: r.model.id, ctx: holds }, data))}">${ctxLabel(holds)}</a>${memory ? '<span class="c-quant">memory</span>' : ''}`}</td>
</tr>`;
    })
    .join('');

  // What the new column adds up to, said before the table rather than left to be
  // read out of it. The two cases are opposite claims, so each page makes its own.
  const contextLine = (() => {
    if (!shown.length) return '';
    const spare = hw.usable_memory_gb ?? hw.unified_memory_gb;
    // Where the models this machine does not stop end up, which is not the same
    // sentence on every machine: on a 16GB Mac nothing reaches the end of the
    // list, so naming it as somewhere "the rest" get to would sell a length this
    // machine never holds.
    const rest = shown.filter((r) => !stoppedByMemory.includes(r));
    const atEnd = rest.filter((r) => reach.get(r.model.id) === longestOffered).length;
    const end = `${ctxLabel(longestOffered)}, where the calculator's list ends`;
    if (!stoppedByMemory.length)
      return `<p>Memory never runs out first here. Every model below holds ${atEnd === rest.length ? end : atEnd ? `${end}, or the longest setting its own context limit allows` : `the longest setting its own context limit allows`}, so the window you get is the model's choice rather than this machine's.</p>`;
    const worst = [...stoppedByMemory].sort((a, b) => reach.get(a.model.id)! - reach.get(b.model.id)!)[0];
    const others = !rest.length
      ? ''
      : atEnd === rest.length
        ? ` The rest reach ${end}.`
        : atEnd
          ? ` The rest reach ${end}, or the longest setting their own context limit allows.`
          : ` The rest stop at the longest setting their own context limit allows, which is the model's doing and not this machine's.`;
    return `<p>They do not all hold the same window. The weights are a fixed size, but the key-value cache grows with every token you keep, so what is left of ${spare} GB after the weights is how far the context goes. On ${memoryCount(stoppedByMemory.length)} of the ${shown.length} below, this machine's memory is what runs out first: ${esc(worst.model.display_name)} stops soonest, at ${ctxLabel(reach.get(worst.model.id)!)}.${others}</p>`;
  })();

  // What the speed column's marks mean, on the page where a reader actually meets
  // them. Every speed here says measured or estimated, the way /hardware/ and the
  // head-to-heads have always said it, and on most machines every one of them is
  // an estimate — so the sentence names this machine's own split rather than
  // explaining a mark in the abstract.
  const speedBasisLine = (() => {
    const known = shown.filter((r) => r.throughput.tokensPerSec != null);
    if (!known.length) return '';
    const measured = known.filter((r) => r.throughput.measurement === 'measured').length;
    const band = hw.memory_bandwidth_gbs ? `${hw.memory_bandwidth_gbs} GB/s of memory bandwidth` : 'memory bandwidth';
    if (!measured)
      return ` Each speed says how it was arrived at, and every one here is estimated from this machine's ${band} rather than taken from a published benchmark.`;
    if (measured === known.length)
      return ` Each speed says how it was arrived at, and every one here is measured: a published benchmark run on this machine.`;
    return ` Each speed says how it was arrived at: ${memoryCount(measured)} of the ${known.length} here ${measured === 1 ? 'is' : 'are'} measured, from a published benchmark run on this machine, and the rest are estimated from its ${band}.`;
  })();

  // What the speeds in that column are worth, against the hosted API the reader
  // is choosing between. Taken over the rows this table shows rather than every
  // model that fits, so it counts what is in front of them.
  const hostedLine = hostedSpeedLine(shown.map((r) => r.throughput.tokensPerSec), data);

  const best = fits[0];
  // What the table leaves out: the models this machine misses at the context every
  // figure above is taken at, and holds at a shorter window.
  const shorter = fitsShorter(hw, view.rows.map((r) => r.model), data);
  // And the other thing it leaves out. Every count on this page is of the current
  // models, because that is the list the calculator counts, and this site prices 16
  // superseded ones besides: the reason being that people still run them, which is
  // also why a model-name search is the only non-brand query this site is shown
  // for. Each machine here holds between three and sixteen of them, and the page
  // said nothing about any of it — while the measured section below prints
  // published speeds for some of the same models. The rows come from the
  // calculator's own list with the older models asked for, so a model counted here
  // is one the same fit rules let this machine hold.
  const superseded = computeView({ ...state, showOlder: true }, data).rows.filter(
    (r) => r.model.generation === 'legacy' && r.fit.status === 'fits',
  );
  const supersededTotal = data.models.filter((m) => m.generation === 'legacy').length;
  const supersededNote = (() => {
    if (!superseded.length || !fits.length) return '';
    // strongest first, and the claim is only made where every one of them is scored
    const ranked = [...superseded].sort(
      (x, y) =>
        (y.model.frontier_equivalent?.score ?? -1) - (x.model.frontier_equivalent?.score ?? -1) ||
        (x.model.weights_gb ?? 0) - (y.model.weights_gb ?? 0),
    );
    const order = ranked.every((r) => r.model.frontier_equivalent?.score != null) ? ', strongest first' : '';
    const names = ranked
      .map((r) => `<a href="/models/${esc(r.model.id)}/">${esc(namePlusQuant(r.model))}</a>`)
      .join(', ');
    const one = ranked.length === 1;
    return `<p class="note">The ${view.rows.length} counted above are the current models. This site prices ${numberWord(supersededTotal)} superseded ones as well, because people still run them, and this machine holds ${one ? 'one' : numberWord(ranked.length)} of those at ${ctxLabel(state.ctx)}${order}: ${names}. ${one ? 'That page asks' : 'Each of those pages asks'} whether the model is still worth running.</p>`;
  })();
  // Each sentence of the machine's note under the figure it is about, rather than
  // all of them under the memory figure. See splitHardwareNote().
  const note = splitHardwareNote(hw.notes);
  // How fast this machine is, in the words a search result shows.
  //
  // The first paragraph named the strongest model this machine holds and went
  // straight to the money. The tok/s for that pair was on the page twice, in the
  // answer block and in the first row of the table, and in neither place a search
  // result reads. The only non-brand queries this site has ever been shown for
  // are model and machine names, and what people put after one is a machine or
  // "tokens per second". It is the same finding that put a speed in the model pages.
  // ledes, on the page type whose names got the impressions.
  //
  // The figure is the one that machine's own table prints for that model, at the
  // context every figure on the page is taken at, and it says how it was arrived
  // at. That is not decoration: 1,397 of the 1,425 speeds on this site are worked
  // out from memory bandwidth, and a bare number in a sentence reads as a
  // measurement in a way a number in a marked-up table does not.
  const bestTps = best?.throughput.tokensPerSec ?? null;
  const bestBasis = best?.throughput.measurement === 'measured' ? 'measured' : 'worked out from memory bandwidth';
  const ledeSpeed =
    best && bestTps != null
      ? ` The strongest it holds, ${esc(best.model.display_name)}, runs at ${fmtNum(bestTps, bestTps < 10 ? 1 : 0)} tok/s with a ${ctxLabel(state.ctx)} window, ${bestBasis}.`
      : '';
  const body = `<article class="prose">
<h1>Can ${indefiniteArticle(label)} ${esc(label)} run local LLMs?</h1>
<p class="lede">Yes — ${countOfSet(fits.length, view.rows.length)} current models on this site fit in its ${hw.usable_memory_gb ?? '?'} GB of usable memory${best && !ledeSpeed ? `, the strongest being ${esc(best.model.display_name)}` : ''}${shorter.length ? `, and ${numberWord(shorter.length)} more if you keep the window shorter than ${ctxLabel(state.ctx)}` : ''}.${ledeSpeed} Whether that saves you money is a different question${hwVerdict && hw.price_usd != null ? `: at ${hw.generation === 'previous' ? `its ${fmtUsd(hw.price_usd)} launch price` : fmtUsd(hw.price_usd)} and ${fmtTokens(state.usage)} tokens a day, it ${hwVerdict}` : beat ? `, and with no price announced all that can be said is the most it could cost and still come back: ${esc(fmtUsd(beat.middle.usd, { cents: false }))} inside ${esc(yearSpan(beat.middle.months))} at ${fmtTokens(state.usage)} tokens a day, on ${esc(beat.model.display_name)}, the model of the ${fits.length} it holds that saves the most` : ', and the answer is usually no'}.${hw.price_scope === 'card_only' ? ` Its price here is the card alone, so every figure below leaves out the PC you need to put it in. Every card on this site is <a href="${SECTIONS.cardsSideBySide}">set against the others here</a>.` : ''}</p>

<div class="answer">
  <div class="answer-row"><span class="answer-k">Price</span><span class="answer-v">${hw.price_usd == null ? 'not published yet' : fmtUsd(hw.price_usd)}${hw.generation === 'previous' ? ' at launch — discontinued' : ''}${hw.price_scope === 'card_only' ? '<span class="c-quant">card only</span>' : ''}</span></div>
  <div class="answer-row"><span class="answer-k">Memory</span><span class="answer-v">${hw.unified_memory_gb} GB${hw.usable_memory_gb != null ? `, about ${hw.usable_memory_gb} GB of it addressable by the GPU` : ''}${hw.memory_bandwidth_gbs ? ` at ${hw.memory_bandwidth_gbs} GB/s` : ''}</span></div>
  ${best ? `<div class="answer-row"><span class="answer-k">Best model it runs</span><span class="answer-v"><a href="/models/${esc(best.model.id)}/">${esc(best.model.display_name)}</a> — ${esc(tierName(best.model, data))}${best.throughput.tokensPerSec ? `, ${speedFrom(best.throughput)}` : ''}</span></div>` : ''}
  <div class="answer-row"><span class="answer-k">Pay-back against the API</span><span class="answer-v">${view.calc ? esc(verdictLine(view)) : beat ? `needs a price under ${esc(fmtUsd(beat.middle.usd, { cents: false }))} to come back inside ${esc(yearSpan(beat.middle.months))}` : 'cannot be computed yet'}${view.calc?.breakevenDays != null || beat ? ` at ${fmtTokens(state.usage)} tokens a day` : ''}</span></div>
</div>

<p><a class="cta" href="${esc(calcLink({ hw: hw.id }, data))}">Run the numbers on this machine</a></p>

${rows ? `<h2>${runsHeading(hw)}</h2>
${contextLine}
${stack(`<table class="board">
<thead><tr><th>Model</th><th>Speed</th><th>Class</th><th>Memory</th><th>Longest context</th></tr></thead>
<tbody>${rows}</tbody>
</table>`, { fig: 1, pair: [3, 4] })}
<p class="note">Speed and memory are at ${Math.round(state.ctx / 1024)}k context, the setting the calculator starts on; the memory column is the weights plus the cache for that much of it.${speedBasisLine} There is <a href="/how-much-memory/">a page on how that sum works, and what each size needs</a>${MEMORY_SIZES.includes(hw.unified_memory_gb) ? `, and <a href="${esc(memorySizePath(hw.unified_memory_gb))}">one on what ${hw.unified_memory_gb} GB runs, machine by machine</a>` : ''}. The longest context is the longest setting the calculator offers that this machine still holds the model at, cache included, and each one opens the calculator on that model at that length. A figure tagged <i>memory</i> is one this machine ran out of room for, and the rest are stopped by the model's own limit or by the end of the list.</p>${hostedLine ? `\n<p class="note">${hostedLine}</p>` : ''}${note.speed ? `\n<p class="note">${esc(note.speed)}</p>` : ''}
${hidden.length ? `\n<p class="note">${runsOnNote(hidden, modelLink)}</p>` : ''}${supersededNote ? `\n${supersededNote}` : ''}` : ''}

${measuredSection(hw, shown)}${shorterWindowSection(hw, shorter, state.ctx)}${range.length || rivals.length ? `<h2>${rivalsHeading(hw)}</h2>
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>Price</th><th>Memory</th><th>Models that fit</th><th>Pay-back</th></tr></thead>
<tbody>
${range.length ? `<tr class="is-frontier"><th colspan="5">${esc(familyHeading(hw))}</th></tr>${range.map(relatedRow).join('')}` : ''}
${rivals.length ? `<tr class="is-frontier"><th colspan="5">Nearest in price elsewhere on the list</th></tr>${rivals.map(relatedRow).join('')}` : ''}
</tbody>
</table>`, { fig: 4 })}
<p class="note">Every row uses the same defaults as the figures above: ${fmtTokens(state.usage)} tokens a day at ${state.ratio}:1 input to output, ${Math.round(state.ctx / 1024)}k context, and each machine's strongest model that fits, counted against the same ${view.rows.length} current models.${(() => { const n = cardScopeNote([...range, ...rivals], hw.price_scope === 'card_only' ? undefined : data); return n ? ` ${n}` : ''; })()}</p>` : ''}
${headToHeadNote(hw)}

<h2>The specifics</h2>
<dl class="specs">
  <dt>Chip</dt><dd>${esc(hw.chip)}${hw.chip_variant ? ` — ${esc(hw.chip_variant)}` : ''}</dd>
  <dt>Memory bandwidth</dt><dd>${hw.memory_bandwidth_gbs ? `${hw.memory_bandwidth_gbs} GB/s` : 'unknown'}${note.bandwidth ? ` — ${esc(note.bandwidth)}` : ''}</dd>
  <dt>Usable by the GPU</dt><dd>${hw.usable_memory_gb ?? 'unknown'} GB${note.memory ? ` — ${esc(note.memory)}` : ''}</dd>
  <dt>Power under load</dt><dd>${hw.load_watts ?? 'unknown'} W (${esc(powerSourceLabel(hw))})${hw.load_watts_note ? ` — ${esc(hw.load_watts_note)}` : ''}</dd>
  ${hw.status || note.availability ? `<dt>Availability</dt><dd>${[hw.status, note.availability].filter(Boolean).map((t) => esc(t!)).join(' ')}</dd>` : ''}
  ${hw.sources?.length ? `<dt>Sources</dt><dd>${sourceLinks(hw.sources)}</dd>` : ''}
</dl>
</article>`;

  const speedLead =
    best && bestTps != null ? `${short} runs ${best.model.display_name} at ${fmtNum(bestTps, bestTps < 10 ? 1 : 0)} tok/s` : null;

  return pageShell(
    {
      title: titleOf([
        `${short}: can it run local LLMs, and does it pay back?`,
        `${short}: can it run local LLMs?`,
        `${short} for local LLMs`,
      ]),
      description: descOf([
        // The speed goes first, for the reason the model pages' descriptions put
        // it first: a machine name is one of the two things this site has ever
        // been shown in a search result for, and what people type after one is
        // "tokens per second". A description is 155 characters, so these variants
        // trade the count of models, then the pay-back, then the usage it is
        // quoted at, and fall back to the ones that say nothing about speed
        // rather than to nothing at all.
        ...(speedLead
          ? [
              ...(hwVerdict
                ? [
                    `${speedLead}, the strongest of the ${fits.length} current models here that fit it. It ${hwVerdict} at ${fmtTokens(state.usage)} tokens a day.`,
                    `${speedLead}, the strongest of ${fits.length} current models that fit. It ${hwVerdict} at ${fmtTokens(state.usage)} tokens a day.`,
                    `${speedLead}, the strongest of ${fits.length} current models that fit. It ${hwVerdict}.`,
                  ]
                : []),
              `${speedLead}, the strongest of the ${fits.length} current models here that fit it.`,
              `${speedLead}. ${fits.length} of ${view.rows.length} current models fit.`,
              `${speedLead}.`,
            ]
          : []),
        ...(best && hwVerdict
          ? [
              `${fits.length} of the ${view.rows.length} current models here fit a ${short}. On ${best.model.display_name}, the strongest of them, it ${hwVerdict} at ${fmtTokens(state.usage)} tokens a day.`,
              `${fits.length} of the ${view.rows.length} current models here fit a ${short}. On the strongest of them it ${hwVerdict} at ${fmtTokens(state.usage)} tokens a day.`,
              `${fits.length} of the ${view.rows.length} current models here fit a ${short}, and on the strongest of them it ${hwVerdict}.`,
            ]
          : []),
        `${fits.length} of the ${view.rows.length} current models here fit a ${short}. What it runs, how fast, and whether buying it beats paying an API.`,
        `${fits.length} current models fit a ${short}. What it runs, how fast, and whether it pays back.`,
      ]),
      canonical: `/hardware/${hw.id}/`,
      ogImage: cardFor(hw.id, view.model?.id),
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/hardware/', label: 'Hardware' }, { href: `/hardware/${hw.id}/`, label: label }],
      about: hardwareProduct(hw, `${site}/hardware/${hw.id}/`),
    },
    body,
    data,
  );
}

/* ---------------------------- comparison pages ---------------------------- */

/**
 * What to say on the 7 head-to-heads where both machines hold exactly the same
 * models. "Memory is not what separates them" was true and stopped a question
 * short: the weights are fixed, but the KV cache grows with every token you
 * keep, so memory can still separate two machines further up the context. On 4
 * of the 7 it does, and those pages now name the models and how far each machine
 * takes them. On the other 3 it does not, at any length the calculator offers,
 * and saying so is a stronger answer than the one they gave.
 */
function sameListSection(a: Hardware, b: Hardware, va: View, la: string, lb: string, ctxK: number, rows: ReturnType<typeof contextHeadroom>): string {
  const counted = va.rows.length;
  const options = [...data.defaults.context.options].sort((x, y) => x - y);
  const span = `${ctxLabel(options[0])} to ${ctxLabel(options[options.length - 1])}`;
  const roomierIsA = (a.usable_memory_gb ?? 0) >= (b.usable_memory_gb ?? 0);
  const [roomier, tighter] = roomierIsA ? [a, b] : [b, a];
  const roomierLabel = roomierIsA ? la : lb;

  if (!rows.length) {
    const memory = a.usable_memory_gb === b.usable_memory_gb
      ? `Both leave ${a.usable_memory_gb} GB to the GPU.`
      : `The gap in what the GPU can use, ${roomier.usable_memory_gb} GB against ${tighter.usable_memory_gb} GB, is not big enough to change a single answer.`;
    return `<h2>Memory is not what separates them</h2>
<p>Every model on this list that fits one machine fits the other, and not only at ${ctxK}k of context: across all ${counted} models the calculator counts, at every context from ${span}, there is no model one holds and the other does not. ${memory} So the choice between them is speed, price and power, not what they can hold.</p>`;
  }

  const reach = (tokens: number | null) => (tokens === null ? '<span class="dim">no length it holds</span>' : ctxLabel(tokens));
  const top = rows[0];
  const same = counted - rows.length;
  return `<h2>The same models, not to the same length</h2>
<p>Every model on this list that fits one machine fits the other at ${ctxK}k of context, so memory does not change what they run. What it changes is how far you can take the context on ${rows.length === 1 ? 'one of them' : `${rows.length} of them`}. The ${esc(roomierLabel)} has ${roomier.usable_memory_gb} GB usable against ${tighter.usable_memory_gb} GB, and spare memory is what the KV cache grows into as you keep more tokens.</p>
<table class="board compare">
<thead><tr><th>Model</th><th>${esc(la)}</th><th>${esc(lb)}</th></tr></thead>
<tbody>
${rows
  .map(
    (r) => `<tr><th><a href="/models/${esc(r.model.id)}/">${esc(r.model.display_name)}</a><span class="c-quant">${fmtGb(r.model.weights_gb)} of weights</span></th><td>${reach(r.a)}</td><td>${reach(r.b)}</td></tr>`,
  )
  .join('\n')}
</tbody>
</table>
<p class="note">Each figure is the longest context the calculator offers that the machine still holds that model at, and no model is taken past its own context limit. The other ${same} models the calculator counts reach the same length on both machines, at every setting from ${span}.</p>
${top.a !== null && top.b !== null ? `<p><a class="cta" href="${esc(calcLink({ hw: a.id, model: top.model.id, ctx: top.a }, data))}">Run ${esc(top.model.display_name)} on the ${esc(la)} at ${ctxLabel(top.a)}</a> · <a href="${esc(calcLink({ hw: b.id, model: top.model.id, ctx: top.b }, data))}">or on the ${esc(lb)} at ${ctxLabel(top.b)}</a></p>` : ''}`;
}

/**
 * The 53 head-to-heads where one machine holds models the other cannot answer the memory
 * gap with that list and stop. It is half an answer: the models the two machines *share*
 * are not held to the same length either, because fit turns on usable memory and the
 * cache grows into whatever the weights leave spare. This is the other half, in one
 * paragraph under the heading that promised it rather than a second table beside it:
 * these pages already run 611 to 795 words and already carry a table about memory. The
 * longest window the roomier machine reaches is the link into the calculator.
 */
function sharedLengthLine(roomier: Hardware, tighter: Hardware, tighterView: View, la: string, lb: string, ctxK: number): string {
  const rows = sharedHeadroom(roomier, tighter, tighterView, data);
  const widest = widestHeadroom(rows);
  if (!rows.length || !widest) return '';
  const shared = fitsOf(tighterView).length;
  const count = shared === 1
    ? `The one model both machines hold at ${ctxK}k runs to a longer window on the ${esc(la)}`
    : `Of the ${shared} current models both machines hold at ${ctxK}k, ${rows.length === 1 ? 'one runs' : `${rows.length} run`} to a longer window on the ${esc(la)}`;
  const link = calcLink({ hw: roomier.id, model: widest.model.id, ctx: widest.a! }, data);
  return `<p>The extra memory buys context as well. ${count}: the weights are a fixed size and the KV cache is not, so what the weights leave spare is what a longer context grows into. <a href="${esc(link)}">${esc(widest.model.display_name)} reaches ${ctxLabel(widest.a!)}</a> there against ${ctxLabel(widest.b!)} on the ${esc(lb)}, each the longest window the calculator offers that the machine still holds it at.</p>`;
}

/**
 * Two boxes built on the same hardware. Everything the rest of the page compares is equal
 * by construction, so this says what is the same and why, and hands the reader the one
 * thing that is not: the price. It replaces the memory section rather than joining it,
 * since the same usable memory means there is nothing for that section to find.
 */
function sameSiliconSection(a: Hardware, b: Hardware, va: View, ctxK: number, fa: ModelRow[], fb: ModelRow[]): string {
  const options = [...data.defaults.context.options].sort((x, y) => x - y);
  const span = `${ctxLabel(options[0])} to ${ctxLabel(options[options.length - 1])}`;
  const [cheap, dear] = (a.price_usd ?? 0) <= (b.price_usd ?? 0) ? [a, b] : [b, a];
  const gap = fmtUsd(Math.abs((a.price_usd ?? 0) - (b.price_usd ?? 0)), { cents: false });

  const ta = shownTps(fa[0]);
  const tb = shownTps(fb[0]);
  const speedLine = ta != null && tb != null && ta === tb
    ? ` They run those models at the same speed too: decoding reads the weights out of memory, and both read them at ${a.memory_bandwidth_gbs} GB/s.`
    : ta != null && tb != null
      ? ` The two speeds in the table above are not equal, and the reason is where each figure came from rather than what either machine is: ${esc(fa[0].throughput.source)} for the ${esc(shortHardwareLabel(a))}, ${esc(fb[0].throughput.source)} for the ${esc(shortHardwareLabel(b))}. A runtime, a build or a thermal limit moves a figure on identical hardware.`
      : '';

  // one of these pairs is the PRO variant of the other's chip, which the data records
  // and the page should say rather than quietly smooth over, even though the graphics
  // half of the two names is identical and the graphics half is what runs the model
  const variantLine = (a.chip_variant ?? '') !== (b.chip_variant ?? '')
    ? ` Their chips are not listed identically, ${esc(a.chip_variant ?? '')} against ${esc(b.chip_variant ?? '')}, but the graphics part is the same on both and the graphics part is what runs the model.`
    : '';

  // where the two draw different power the pay-back gap is not the price alone, and
  // a page that says it is would be overstating what its own table shows
  const wattsDiffer = a.load_watts != null && b.load_watts != null && a.load_watts !== b.load_watts;
  const forSame = ta != null && tb != null && ta === tb ? 'for the same models at the same speed' : 'for the same models';
  // and where one of the two figures is a stand-in the page cannot say either machine
  // draws it. On four of these pairs the boxes carry the same watts because the data
  // has a figure for one of them and borrows it for the other, so the equality is the
  // data agreeing with itself rather than two machines measuring the same.
  const standIn = [a, b].filter((h) => h.load_watts_status === 'stand_in');
  const onlyGap = wattsDiffer
    ? standIn.length
      ? `the only other thing between them is the ${Math.abs((a.load_watts ?? 0) - (b.load_watts ?? 0))} W in the power row`
      : `every difference in pay-back on this page comes from that and from the ${Math.abs((a.load_watts ?? 0) - (b.load_watts ?? 0))} W between them`
    : 'every difference in pay-back on this page comes from that and nothing else';
  const watts = a.load_watts == null || b.load_watts == null
    ? ''
    : standIn.length
      ? ` The power row is not two measurements: ${standIn.length === 2 ? 'both figures are stand-ins borrowed from the nearest hardware the data has' : `the ${esc(shortHardwareLabel(standIn[0]))}'s ${standIn[0].load_watts} W is a stand-in borrowed from the nearest hardware the data has a figure for`}, so ${wattsDiffer ? 'the gap between them' : 'the two matching'} is a fact about the data rather than about the machines. This page still prices the electricity into both from those numbers.`
      : wattsDiffer
        ? ` The ${esc(shortHardwareLabel(a.load_watts! > b.load_watts! ? a : b))} draws ${Math.max(a.load_watts, b.load_watts)} W under load against ${Math.min(a.load_watts, b.load_watts)} W, and this page prices the electricity into both.`
        : ` Both draw ${a.load_watts} W under load, and this page prices the electricity into both.`;

  return `<h2>The same machine inside</h2>
<p>Both have the same ${esc(gpuPart(a))}, the same ${a.unified_memory_gb} GB of memory and the same ${a.memory_bandwidth_gbs} GB/s to read it at, and both leave ${a.usable_memory_gb} GB of that memory to the GPU. What a machine holds is decided by that last figure, so they hold the same ${fa.length} current models, and not only at ${ctxK}k of context: across all ${va.rows.length} models the calculator counts, at every context from ${span}, there is no model one holds and the other does not.${speedLine}${variantLine}</p>
<p>So the whole question on this page is the ${gap} between them. The ${esc(shortHardwareLabel(dear))} costs that much more than the ${esc(shortHardwareLabel(cheap))} ${forSame}, and ${onlyGap}.${watts} What else separates them is not something this site measures: it prices what a machine holds, how fast it runs it and what it draws, and everything from the case to the ports to the warranty is yours to weigh against the ${gap}.</p>`;
}

/**
 * The same machine a generation apart. The rule that paired them holds the memory equal,
 * so the newer chip sells no extra room and the reader's question is what it does sell;
 * and the older machine's price in this data is the one it launched at, on a machine its
 * maker has stopped selling. Neither is something the rest of the page can say. The table
 * prints two bandwidth figures without saying which of them the money buys, and it prints
 * a price without saying that the price is history.
 */
function generationSection(old: Hardware, now: Hardware): string {
  const lo = shortHardwareLabel(old);
  const ln = shortHardwareLabel(now);
  const bwOld = old.memory_bandwidth_gbs;
  const bwNow = now.memory_bandwidth_gbs;
  // every one of these pairs today reads its memory faster on the newer chip, which is
  // the whole of what the money buys. The other two branches exist because the claim has
  // to follow the data rather than the other way round.
  const bandwidth = bwOld == null || bwNow == null
    ? `The data does not have a bandwidth figure for both of them.`
    : bwNow > bwOld
      ? `What separates them is bandwidth: the ${esc(now.chip)} reads its memory at ${bwNow} GB/s where the ${esc(old.chip)} reads it at ${bwOld}. Decoding reads the whole model out of memory for every token it writes, so that is the figure the speeds in the table follow.`
      : bwNow === bwOld
        ? `It does not buy bandwidth either: both read their memory at ${bwNow} GB/s, and decoding reads the whole model out of memory for every token it writes, so that is the figure the speeds in the table follow.`
        : `The older chip has the wider path to memory, ${bwOld} GB/s against ${bwNow}. Decoding reads the whole model out of memory for every token it writes, so that is the figure the speeds in the table follow.`;

  // the core counts are the other thing a generation changed, and the data lists them
  const variant = (old.chip_variant ?? '') !== (now.chip_variant ?? '') && old.chip_variant && now.chip_variant
    ? ` The ${esc(now.chip)} here is listed as ${esc(now.chip_variant)}, against the ${esc(old.chip)}'s ${esc(old.chip_variant)}.`
    : '';

  // the find that made this section worth writing: on every one of these pairs the newer
  // machine's wattage is a stand-in, and the figure standing in for it is the older
  // machine's own published one. Two equal numbers in the power row therefore read as
  // "the new chip is no more efficient" when what they mean is "nobody has measured it",
  // and the electricity priced into both pay-back figures comes from the older machine.
  const standIn = now.load_watts_status === 'stand_in';
  const borrowed = standIn && now.load_watts != null && now.load_watts === old.load_watts && old.load_watts_status === 'published';
  const power = borrowed
    ? `<p class="note">The two power figures are equal for a reason that is not about either machine: ${esc(brandOf(now))} has not published one for the ${esc(now.chip)}, so the data stands the ${esc(old.chip)}'s published ${old.load_watts} W in for it and this page prices the electricity into both columns from that. Read it as a placeholder, not as a finding that the newer chip draws the same.</p>`
    : standIn
      ? `<p class="note">The ${old.load_watts === now.load_watts ? 'two power figures are equal because the' : 'power figure for the'} ${esc(now.chip)} is a stand-in rather than a published one, and this page prices the electricity in its column from it.</p>`
      : '';

  const when = discontinuedOn(old);
  const stopped = when
    ? `${esc(brandOf(old))} stopped selling the ${esc(lo)} on ${when}`
    : `The ${esc(lo)} is the previous generation`;

  return `<h2>What the newer chip buys</h2>
<p>These are the same machine a generation apart, in the same case and at the same memory size, so this is the upgrade question rather than a choice between two things on sale. ${bandwidth}${variant}</p>
${power}
<p>${stopped}, so the ${fmtUsd(old.price_usd!, { cents: false })} above is the price it launched at, and every figure on this page for it is priced at that. A used or refurbished one costs whatever it costs, and pay-back follows the price rather than the machine. <a href="${esc(calcLink({ hw: old.id }, data))}">Open the calculator on the ${esc(lo)}</a> and put in what you would actually pay; the years move with it. Its <a href="/hardware/${esc(old.id)}/">own page</a> has what the data records about buying one now.</p>`;
}

/**
 * The entry-level configuration of a box against the one above it. Every other section on
 * this page reads the step as memory, because memory is what the table's own rows measure
 * and what decides which models fit. On these four pairs it is not only memory: the maker
 * reaches the headline price by putting a smaller chip in the same case, so the reader is
 * choosing between two machines, not two sizes of one. Nothing else on the page says that.
 *
 * What the smaller chip costs is the harder half, and the honest answer is mostly "not
 * speed": a token is written by reading the whole model out of memory, so the speeds here
 * follow bandwidth, and on three of the four pairs both chips read memory at the same rate.
 * Where the data does give the dearer chip a wider path, that is what the money buys and
 * the section says so.
 */
function chipStepSection(a: Hardware, b: Hardware, step: { machine: string; a: string; b: string }, va: View, fa: ModelRow[], fb: ModelRow[], ctxK: number): string {
  const la = shortHardwareLabel(a);
  const gap = fmtUsd((b.price_usd ?? 0) - (a.price_usd ?? 0), { cents: false });
  const ca = gpuCores(a);
  const cb = gpuCores(b);
  // Apple counts GPU cores and AMD counts compute units; each page says it the way its
  // own data says it rather than translating one maker's word into the other's
  const unit = /\bCU\b/.test(`${a.chip_variant ?? ''}${b.chip_variant ?? ''}`) ? 'compute units' : 'GPU cores';
  const cores = ca != null && cb != null && cb > ca
    ? ` The step adds ${cb - ca} ${unit} to the graphics part, ${cb} against ${ca}.`
    : '';

  const bwa = a.memory_bandwidth_gbs;
  const bwb = b.memory_bandwidth_gbs;
  const ta = shownTps(fa[0]);
  const tb = shownTps(fb[0]);
  // where the two speeds on the page came from different places, the reason they differ
  // can be the measurement rather than the machine, and a section saying the chip does
  // not set the speed has to answer the table above it
  const mixed = !!fa[0] && !!fb[0] && fa[0].throughput.measurement !== fb[0].throughput.measurement;
  const sameBw = bwa != null && bwb != null && bwa === bwb;
  const speed = bwa == null || bwb == null
    ? 'The data does not have a bandwidth figure for both of them.'
    : sameBw
      ? `The bigger graphics part is not what sets the speeds on this page. Writing a token means reading the whole model out of memory, and both chips read it at ${bwa} GB/s, so the figures follow the memory rather than the chip.${
          mixed
            ? ` The two speeds in the table are not identical all the same, and the reason is where each figure came from: ${esc(fa[0].throughput.source)} for the ${esc(la)}, ${esc(fb[0].throughput.source)} for the ${esc(shortHardwareLabel(b))}.`
            : ta != null && tb != null && ta === tb
              ? ' That is why the table gives them the same speed.'
              : ''
        } What the extra ${unit} do is read a long prompt before the first token comes back, and that is not something this site measures or prices.`
      : bwb > bwa
        ? `The dearer chip has the wider path to memory as well, ${bwb} GB/s against ${bwa}. Writing a token means reading the whole model out of memory, so that is the figure the speeds in the table follow, and it is the part of this step you can see in them.`
        : `The cheaper chip has the wider path to memory, ${bwa} GB/s against ${bwb}. Writing a token means reading the whole model out of memory, so that is the figure the speeds in the table follow.`;

  const holds = fb.length > fa.length
    ? `The ${esc(step.b)} box holds ${fb.length} of the ${va.rows.length} models the calculator counts against ${fa.length} on the ${esc(step.a)}.`
    : `Both hold the same ${fa.length} current models at ${ctxK}k of context.`;
  const close = sameBw
    ? `if the models you want fit the cheaper box, the chip above it is not buying you tokens.`
    : `here the step buys room and speed together, and the years move with both.`;

  return `<h2>The step up is a different chip, not just more memory</h2>
<p>${esc(step.machine)} is one name for two machines. The data lists the ${esc(step.a)} as ${esc(a.chip_variant ?? '')} and the ${esc(step.b)} as ${esc(b.chip_variant ?? '')}.${cores} That is why this pair is not one of the site's memory-size comparisons: those hold the silicon equal so the memory is the whole of the difference, and ${esc(brandOf(a))} cut both to reach the ${fmtUsd(a.price_usd!, { cents: false })}.</p>
<p>${speed} ${holds} <a href="${esc(calcLink({ hw: a.id }, data))}">Price the ${esc(la)} on its own</a> before paying for the step: ${close}</p>`;
}

/**
 * A machine's power draw is the running cost in every pay-back figure it has, and for
 * 30 of the 56 machines here the data has no figure for that machine at all: it borrows
 * one from the nearest hardware it does have. A generation head-to-head already says so
 * at length, because there the borrowed figure is the other column's own, so this covers
 * the comparisons that had nothing. The marker on the row says which number it is; this
 * says what a borrowed number does and does not tell you, and what it is paying for.
 */
function standInPowerNote(a: Hardware, b: Hardware, explainedBelow: boolean): string {
  const sides = [a, b].filter((h) => h.load_watts_status === 'stand_in' && h.load_watts != null);
  if (!sides.length || explainedBelow) return '';
  if (sides.length === 2) {
    // two memory tiers of one machine share a chip, so equal watts is what a reader
    // expects there and calling it a non-finding would be answering nobody's question
    const match = a.load_watts !== b.load_watts
      ? 'the gap between them is not a difference between these two machines'
      : a.family === b.family && a.chip === b.chip
        ? 'what the row shows is one borrowed figure printed twice'
        : 'the two matching says nothing about either machine';
    return `<p class="note">Neither power figure above is measured on the machine beside it. Both are stand-ins borrowed from the nearest hardware the data does have, so ${match}. Each machine's page names the figure it borrows and why. Every pay-back figure on this page prices its electricity from these numbers.</p>`;
  }
  const s = sides[0];
  const other = s.id === a.id ? b : a;
  return `<p class="note">The ${s.load_watts} W beside the ${esc(shortHardwareLabel(s))} is a stand-in, not a figure for that machine: the data borrows it from the nearest hardware it does have, and the machine's own page names which and why. So the two figures above are not like for like${other.load_watts === s.load_watts ? ', and their matching says nothing about either machine' : ''}, and the electricity in its pay-back here is priced from a borrowed number.</p>`;
}

/**
 * Two machines from different families that cost about the same. Every other rule that
 * cuts these pages holds a piece of the hardware equal — the same chip at two memory
 * sizes, the same silicon in two boxes, the same box a generation apart — and spends the
 * page on what the price gap buys. This one holds the price, so the page has the opposite
 * shape and nothing else on it says so: the price row is the thing the two machines have
 * in common rather than the thing that separates them.
 *
 * The rest of the page already prices what each one holds, how fast it runs it and how
 * long it takes to pay back, so this section does not repeat a figure. It names the
 * question, and where one side is a graphics card it says the one thing that stops the
 * two prices being the same money at all.
 */
function sameMoneySection(x: Hardware, y: Hardware): string {
  const [cheap, dear] = (x.price_usd ?? 0) <= (y.price_usd ?? 0) ? [x, y] : [y, x];
  const lc = shortHardwareLabel(cheap);
  const ld = shortHardwareLabel(dear);
  const gap = (dear.price_usd ?? 0) - (cheap.price_usd ?? 0);
  // the scope travels with the figure: on four of these pages one side is a graphics
  // card, and $1,999 beside a machine name reads as a whole computer unless it says so
  const priced = (h: Hardware) => `${fmtUsd(h.price_usd!, { cents: false })} for the ${esc(shortHardwareLabel(h))}${h.price_scope === 'card_only' ? ', card only' : ''}`;
  const prices = gap === 0
    ? `These two cost the same: ${priced(cheap)} and ${priced(dear)}.`
    : `These two cost within ${fmtUsd(gap, { cents: false })} of each other: ${priced(cheap)} and ${priced(dear)}.`;

  // the families differ by the rule that made the pair; the makers need not, and a
  // sentence that says "different makers" of two Apple machines is wrong on eleven of
  // these pages
  const sameBrand = brandOf(cheap) === brandOf(dear);
  const kinds = sameBrand
    ? `Both are ${esc(brandOf(cheap))} machines, but a ${esc(cheap.family)} and a ${esc(dear.family)} are two different machines rather than two sizes of one.`
    : `${esc(brandOf(cheap))} makes one and ${esc(brandOf(dear))} the other.`;

  // the lede and the assumptions note both raise the card caveat already, so this says
  // only the part neither of them does: what the reader should do with that column
  const cards = [cheap, dear].filter((h) => h.price_scope === 'card_only');
  const scope = cards.length === 2
    ? ` Both figures are the card alone, so what they have in common is the money for the part that does the work and nothing to put it in.`
    : cards.length === 1
      ? ` The two are less equal than they look: the ${esc(shortHardwareLabel(cards[0]))}'s price buys the card alone, so read its column as the cost of the part that does the work on top of a machine you already own.`
      : '';

  return `<h2>The same money, two different machines</h2>
<p>${prices} ${kinds} Every other head-to-head on this site holds a piece of the hardware equal and asks what the price gap buys. This one holds the price, so the row that usually carries the answer is the row the two machines agree on, and everything under it is what the same money buys twice.${scope}</p>`;
}

function comparePage(a: Hardware, b: Hardware): string {
  const st = defaultState(data);
  const va = computeView({ ...st, hw: a.id }, data);
  const vb = computeView({ ...st, hw: b.id }, data);
  const fa = fitsOf(va);
  const fb = fitsOf(vb);
  const la = hardwareLabel(a);
  const lb = hardwareLabel(b);
  // two memory tiers of one machine: the name is said once and the sizes carry the page
  const tiers = memoryTierNames(a, b);
  // the same hardware in two boxes: the rest of the page compares rows that are equal on
  // both sides, so the price gap has to be said outright rather than left to be inferred
  const twins = sameSilicon(a, b);
  // the same machine a generation apart: the family and the memory size are equal, so the
  // name is said once at each end and the two chips carry the middle, which is the pair of
  // words the reader typed
  const gens = generationNames(a, b);
  // the entry-level box against the one above it: the same name on both sides, so the
  // heading says it once and spends the rest on the two sizes the configurator offers
  const step = chipStepNames(a, b) ?? chipStepNames(b, a);
  // two machines from different families at about the same price: the price row is the
  // one the two agree on, which is the opposite of every other pair on this site
  const money = priceNeighbours(a, b, data);
  // both sides of a same-silicon pair carry the same memory, so a title that prints the
  // size twice spends a search result's 60 characters saying it again instead of naming
  // the second machine, which is the half of the pair the reader has not typed yet
  const withoutSize = (h: Hardware, label: string) => label.replace(new RegExp(`, ${h.unified_memory_gb}GB$`), '');
  const headingFrom = (label: (h: Hardware) => string) =>
    tiers
      ? `${tiers.machine}: ${tiers.a} vs ${tiers.b}`
      : step
      ? `${step.machine}, ${step.a} vs ${step.b}`
      : gens
      ? `${gens.machine} ${gens.a} vs ${gens.b}, ${gens.size}`
      : twins
        ? `${withoutSize(a, label(a))} vs ${label(b)}`
        : `${label(a)} vs ${label(b)}`;
  const heading = headingFrom(shortHardwareLabel);
  // the heading above is what the page says of itself and it keeps every machine's full
  // name. A search result is 60 characters wide, and on the longest of these pairs the
  // full names fill them before the second machine's memory size arrives, so the title
  // falls back to names with a screen size that separates nothing dropped out of them
  const shortHeading = headingFrom((h) => titleHardwareLabel(h, data.hardware));
  const ctxK = Math.round(st.ctx / 1024);
  const row = (k: string, x: string, y: string) => `<tr><th>${esc(k)}</th><td>${x}</td><td>${y}</td></tr>`;

  // each column takes the strongest model its own machine holds, and on 12 of these
  // pairs that is not the same model, so the speed cell names the model it belongs to
  const differ = !!fa[0] && !!fb[0] && fa[0].model.id !== fb[0].model.id;
  const speedCell = (r: ModelRow | undefined) =>
    !r ? '—' : `${speedWithBasis(r)}${differ ? `<span class="c-quant">${holdHyphens(r.model.display_name)}</span>` : ''}`;

  const shared = strongestShared(va, vb);
  // the like-for-like race the table above cannot give when the two columns
  // are running different models
  const likeForLike = shared && differ
    ? (() => {
        const sa = computeView({ ...st, hw: a.id, model: shared.model.id }, data);
        const sb = computeView({ ...st, hw: b.id, model: shared.model.id }, data);
        return `<h2>Side by side on ${esc(shared.model.display_name)}</h2>
<p>The table above gives each machine the strongest model it can hold, and those are not the same model, so the two speeds in it are not a race. <a href="/models/${esc(shared.model.id)}/">${esc(shared.model.display_name)}</a> is the strongest model both machines hold, so this is the pair running the same work.</p>
<table class="board compare">
<thead><tr><th></th><th>${esc(la)}</th><th>${esc(lb)}</th></tr></thead>
<tbody>
${row('Speed', speedWithBasis(shared.a), speedWithBasis(shared.b))}
${row('Pay-back', esc(verdictLine(sa)), esc(verdictLine(sb)))}
</tbody>
</table>
<p><a class="cta" href="${esc(calcLink({ hw: a.id, model: shared.model.id }, data))}">Run ${esc(shared.model.display_name)} on the ${esc(la)}</a> · <a href="${esc(calcLink({ hw: b.id, model: shared.model.id }, data))}">or on the ${esc(lb)}</a></p>`;
      })()
    : '';

  // fit turns only on usable memory, so one machine's list is a superset of the
  // other's; whichever way round that falls, this is what the difference buys
  const extraA = runsOnlyOn(va, vb);
  const extraB = runsOnlyOn(vb, va);
  // where both hold the same models, what the spare memory buys is context, and that is
  // the answer the section below prints and the description above has to promise
  const headroom = contextHeadroom(va.rows.map((r) => r.model), a, b, data);
  const [roomier, tighter, extra, roomierView] = extraA.length >= extraB.length
    ? [la, lb, extraA, va]
    : [lb, la, extraB, vb];
  const shown = extra.slice(0, 6);
  const [roomierHw, tighterHw, tighterView] = extraA.length >= extraB.length ? [a, b, vb] : [b, a, va];
  const extraSection = extra.length
    ? `<h2>What the extra memory buys</h2>
<p>The ${esc(roomier)} holds ${extra.length} model${extra.length === 1 ? '' : 's'} the ${esc(tighter)} cannot at ${ctxK}k of context. ${extra.length === 1 ? 'That is' : 'The strongest of them are'} what the difference in memory actually buys.</p>
${stack(`<table class="board">
<thead><tr><th>Model</th><th>Weights</th><th>Needs at ${ctxK}k</th><th>On the ${esc(roomier)}</th></tr></thead>
<tbody>
${shown
  .map((m) => {
    const r = roomierView.rows.find((x) => x.model.id === m.id)!;
    return `<tr><td class="c-model"><a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a><span class="c-quant">${tierLabel(m, data)}</span></td><td>${fmtGb(m.weights_gb)}</td><td>${r.fit.needGb != null ? fmtGb(r.fit.needGb) : '<span class="dim">unknown</span>'}</td><td>${speedWithBasis(r)}</td></tr>`;
  })
  .join('\n')}
</tbody>
</table>`, { fig: 3, labels: { 2: 'Needs' }, pair: [1, 2] })}
${extra.length > shown.length ? `<p class="note">${extra.length - shown.length} more, on the <a href="/hardware/${esc(extraA.length >= extraB.length ? a.id : b.id)}/">${esc(roomier)} page</a>.</p>` : ''}
${sharedLengthLine(roomierHw, tighterHw, tighterView, roomier, tighter, ctxK)}`
    : twins
      ? ''
      : sameListSection(a, b, va, la, lb, ctxK, headroom);

  // the whole page above is one usage level, and pay-back is the figure that moves
  // most with it: a machine too slow to generate the tokens asked for stops gaining
  // at its own ceiling, which is why the order of the two columns can change
  const usageSection = shared
    ? (() => {
        const levels = bestUsageLevels(data);
        const cells = levels.map((l) => ({
          level: l,
          a: computeView({ ...st, hw: a.id, model: shared.model.id, usage: l.usage }, data),
          b: computeView({ ...st, hw: b.id, model: shared.model.id, usage: l.usage }, data),
        }));
        const days = (v: View) => v.calc?.breakevenDays ?? null;
        const payCell = (v: View) => {
          const d = days(v);
          const text = d === null ? 'Never pays back' : fmtDuration(d);
          return `${text}${v.capacity.capped ? '<span class="c-quant">its ceiling</span>' : ''}`;
        };

        // who gets there first at each level, and whether that answer holds all the way up
        const sooner = cells.map((c) => {
          const [da, db] = [days(c.a), days(c.b)];
          if (da === null && db === null) return '';
          if (da === null) return lb;
          if (db === null) return la;
          return da === db ? '' : da < db ? la : lb;
        });
        const runs: { who: string; last: number }[] = [];
        sooner.forEach((who, i) => {
          if (who && runs.length && runs[runs.length - 1].who === who) runs[runs.length - 1].last = i;
          else if (who) runs.push({ who, last: i });
        });
        // the plain sentences only hold where one of them is ahead at every level; a
        // level the two draw on breaks the run and is described the general way
        const clean = sooner.every(Boolean);
        const turns = clean && runs.length === 1
          ? `The ${esc(runs[0].who)} pays back sooner at every level of use, so this is not a choice that turns on how hard you work it.`
          : clean && runs.length === 2
            ? `The ${esc(runs[0].who)} pays back sooner at every level up to ${fmtTokens(levels[runs[0].last].usage)} tokens a day. Above that the ${esc(runs[1].who)} does.`
            : 'Which of them pays back sooner changes with the level of use.';

        // where a machine cannot generate what the row asks for, its figure is for the
        // most it can do, and the page has to say so rather than let it read as a race
        const ceilings = [a, b]
          .map((hw, i) => {
            const over = cells.filter((c) => (i === 0 ? c.a : c.b).capacity.capped);
            const v = over[0] && (i === 0 ? over[0].a : over[0].b);
            return over.length && v ? { label: i === 0 ? la : lb, from: over[0].level.usage, rows: over.length, max: v.capacity.maxTokensPerDay } : null;
          })
          .filter((x): x is { label: string; from: number; rows: number; max: number } => !!x && x.max != null);
        // 3 of these pages cap both machines at the same level, where a sentence each
        // would say the same thing twice
        const together = ceilings.length === 2 && ceilings[0].from === ceilings[1].from && ceilings[0].rows === ceilings[1].rows;
        const ceilingLine = ceilings.length
          ? `<p class="note">${
              together
                ? `On ${esc(shared.model.display_name)} neither machine can generate ${fmtTokens(ceilings[0].from)} tokens a day: the ${esc(ceilings[0].label)} manages at most ${fmtTokens(ceilings[0].max)} and the ${esc(ceilings[1].label)} at most ${fmtTokens(ceilings[1].max)}. ${ceilings[0].rows === 1 ? 'Both figures on that row are' : `Their figures from ${fmtTokens(ceilings[0].from)} tokens a day up are`} for the most each can do.`
                : ceilings
                    .map((c) => `On ${esc(shared.model.display_name)} the ${esc(c.label)} generates at most ${fmtTokens(c.max)} tokens a day, so ${c.rows === 1 ? `its figure at ${fmtTokens(c.from)} tokens a day is` : `its figures from ${fmtTokens(c.from)} tokens a day up are`} for the most it can do, not for the whole of what was asked.`)
                    .join(' ')
            }</p>`
          : '';
        const top = levels[levels.length - 1];

        return `<h2>How much use it takes to pay back</h2>
<p>Everything above is at ${fmtTokens(st.usage)} tokens a day. Pay-back moves with how much you actually run, so here are both machines on ${likeForLike ? `the same model` : `<a href="/models/${esc(shared.model.id)}/">${esc(shared.model.display_name)}</a>, the strongest model both hold`}, at the five levels of use the calculator names. ${turns}</p>
<table class="board compare">
<thead><tr><th>A day's use</th><th>${esc(la)}</th><th>${esc(lb)}</th></tr></thead>
<tbody>
${cells
  .map((c) => `<tr><th>${fmtTokens(c.level.usage)}<span class="c-quant">${holdHyphens(c.level.label)}</span></th><td>${payCell(c.a)}</td><td>${payCell(c.b)}</td></tr>`)
  .join('\n')}
</tbody>
</table>
${ceilingLine}
<p><a class="cta" href="${esc(calcLink({ hw: a.id, model: shared.model.id, usage: top.usage }, data))}">Run the ${esc(la)} at ${fmtTokens(top.usage)} tokens a day</a> · <a href="${esc(calcLink({ hw: b.id, model: shared.model.id, usage: top.usage }, data))}">or the ${esc(lb)}</a></p>`;
      })()
    : '';

  const body = `<article class="prose">
<h1>${esc(tiers || twins || gens || step ? heading : `${la} vs ${lb}`)} for local AI</h1>
<p class="lede">${machineVerdict(a, b, va, vb, data)}</p>
<table class="board compare">
<thead><tr><th></th><th><a href="/hardware/${esc(a.id)}/">${esc(la)}</a></th><th><a href="/hardware/${esc(b.id)}/">${esc(lb)}</a></th></tr></thead>
<tbody>
${row('Price', priceWithScope(a), priceWithScope(b))}
${row('Memory', `${a.unified_memory_gb} GB`, `${b.unified_memory_gb} GB`)}
${row('Usable by the GPU', `${a.usable_memory_gb ?? '?'} GB`, `${b.usable_memory_gb ?? '?'} GB`)}
${row('Memory bandwidth', a.memory_bandwidth_gbs ? `${a.memory_bandwidth_gbs} GB/s` : 'unknown', b.memory_bandwidth_gbs ? `${b.memory_bandwidth_gbs} GB/s` : 'unknown')}
${row('Power under load', powerWithSource(a), powerWithSource(b))}
${row('Models that fit', String(fa.length), String(fb.length))}
${row('Best model it runs', fa[0] ? `<a href="/models/${esc(fa[0].model.id)}/">${esc(fa[0].model.display_name)}</a>` : '—', fb[0] ? `<a href="/models/${esc(fb[0].model.id)}/">${esc(fb[0].model.display_name)}</a>` : '—')}
${row('Speed on that model', speedCell(fa[0]), speedCell(fb[0]))}
${row('Pay-back on that model', esc(verdictLine(va)), esc(verdictLine(vb)))}
</tbody>
</table>
${standInPowerNote(a, b, (!!gens && b.load_watts_status === 'stand_in') || (!!twins && a.load_watts != null && b.load_watts != null))}
<p><a class="cta" href="${esc(calcLink({ hw: a.id }, data))}">Run the numbers on the ${esc(la)}</a> · <a href="${esc(calcLink({ hw: b.id }, data))}">or the ${esc(lb)}</a></p>
${twins ? sameSiliconSection(a, b, va, ctxK, fa, fb) : ''}
${gens ? generationSection(a, b) : ''}
${step ? chipStepSection(...(chipStepNames(a, b) ? [a, b, step, va, fa, fb, ctxK] as const : [b, a, step, vb, fb, fa, ctxK] as const)) : ''}
${money ? sameMoneySection(a, b) : ''}
${likeForLike}
${usageSection}
${extraSection}
${machineSiblingNote(a, b)}${tiers ? `\n${tierSizeNote(a, b)}` : ''}${step && !tiers ? `\n${stepSizeNote(a, b)}` : ''}
<h2>The assumptions behind both columns</h2>
<p class="note">Both columns use the same usage: ${fmtTokens(st.usage)} tokens a day at ${st.ratio}:1 input to output, ${ctxK}k of context, $${st.kwh} per kWh, and today's API prices held flat. Speeds marked <i>estimated</i> are worked out from memory bandwidth rather than measured, and pay-back scales with them.${(() => { const n = cardScopeNote([a, b], data); return n ? ` ${n}` : ''; })()} Change any of it in the calculator.</p>
<p class="note">More head to head: <a href="/hardware/${esc(a.id)}/">everything the ${esc(la)} runs</a> · <a href="/hardware/${esc(b.id)}/">everything the ${esc(lb)} runs</a> · <a href="${SECTIONS.machineMatchUps}">every other match-up</a> · <a href="/best/">the quickest pay-back at each level of use</a> · <a href="/leaderboard/">every model against the frontier</a></p>
</article>`;
  return pageShell(
    {
      title: titleOf([
        ...(step ? [`${heading}: the chip changes too`] : []),
        `${heading} for local LLMs`,
        heading,
        ...(shortHeading === heading ? [] : [`${shortHeading} for local LLMs`, shortHeading]),
      ]),
      description: descOf(
        twins
          ? (() => {
              const [cheap, dear] = (a.price_usd ?? 0) <= (b.price_usd ?? 0) ? [a, b] : [b, a];
              const gap = fmtUsd(Math.abs((a.price_usd ?? 0) - (b.price_usd ?? 0)), { cents: false });
              const c = shortHardwareLabel(cheap);
              const d = shortHardwareLabel(dear);
              return [
                `The ${d} costs ${gap} more than the ${c} for the same GPU, the same ${a.unified_memory_gb} GB and the same ${fa.length} current models. What the money buys, and whether either pays back.`,
                `${d} against ${c}: ${gap} apart for the same GPU, the same ${a.unified_memory_gb} GB and the same ${fa.length} current models. What the money buys.`,
                `${d} or ${c}: the same machine inside, ${gap} apart. What the money buys, and whether it pays back.`,
                `${d} or ${c}: the same machine inside, ${gap} apart.`,
              ];
            })()
          : gens
          ? (() => {
              // the answer a search result should carry on an upgrade question is what the
              // newer chip actually changes, which is the bandwidth, not the memory
              const bw = a.memory_bandwidth_gbs != null && b.memory_bandwidth_gbs != null
                ? [
                    `The ${gens.b} reads its memory at ${b.memory_bandwidth_gbs} GB/s against the ${gens.a}'s ${a.memory_bandwidth_gbs}, on the same ${a.unified_memory_gb} GB and the same ${fa.length} current models. What a generation buys.`,
                    `${gens.b} against ${gens.a} at ${gens.size}: the same ${fa.length} current models, ${b.memory_bandwidth_gbs} GB/s against ${a.memory_bandwidth_gbs}. What a generation buys, and whether it pays back.`,
                    `${gens.machine} ${gens.a} or ${gens.b}, ${gens.size}: the same ${fa.length} current models, and what the newer chip's bandwidth buys.`,
                  ]
                : [];
              return [
                ...bw,
                `${gens.machine} ${gens.a} or ${gens.b}, ${gens.size}: the same ${fa.length} current models either way. What a generation buys, and whether it pays back.`,
                `${gens.machine} ${gens.a} or ${gens.b}, ${gens.size}: what a generation buys, and whether it pays back.`,
              ];
            })()
          : step
          ? (() => {
              const [lo, hi, loFits, hiFits] = chipStepNames(a, b) ? [a, b, fa, fb] : [b, a, fb, fa];
              const gap = fmtUsd((hi.price_usd ?? 0) - (lo.price_usd ?? 0), { cents: false });
              const cl = gpuCores(lo);
              const ch = gpuCores(hi);
              const unit = /\bCU\b/.test(`${lo.chip_variant ?? ''}${hi.chip_variant ?? ''}`) ? 'compute units' : 'GPU cores';
              const chip = cl != null && ch != null ? `, with ${ch} ${unit} to ${cl}` : '';
              // what the step buys leads the description, and which of the two it is
              // depends on the pair: on one of them the dearer chip reads memory faster,
              // on the rest it does not and the memory is the whole of it
              const wider = lo.memory_bandwidth_gbs != null && hi.memory_bandwidth_gbs != null
                && hi.memory_bandwidth_gbs > lo.memory_bandwidth_gbs
                ? [
                    `The ${step.b} ${step.machine} reads its memory at ${hi.memory_bandwidth_gbs} GB/s against the ${step.a}'s ${lo.memory_bandwidth_gbs}${chip}. What ${gap} more buys, and whether it pays back.`,
                    `${step.machine}, ${step.a} or ${step.b}: ${hi.memory_bandwidth_gbs} GB/s against ${lo.memory_bandwidth_gbs}${chip}, ${gap} apart.`,
                  ]
                : [];
              const more = hiFits.length > loFits.length
                ? [
                    `The ${step.b} ${step.machine} holds ${hiFits.length} of the ${va.rows.length} current models here against ${loFits.length}${chip}. What ${gap} more buys, and whether it pays back.`,
                    `The ${step.b} ${step.machine} holds ${hiFits.length} of the ${va.rows.length} current models here against ${loFits.length}${chip}. What ${gap} more buys.`,
                    `${step.machine}, ${step.a} or ${step.b}: ${hiFits.length} current models against ${loFits.length}${chip}, ${gap} apart.`,
                  ]
                : [];
              return [
                ...wider,
                ...more,
                `${step.machine}, ${step.a} or ${step.b}: ${gap} apart, and the chip changes with the memory. What it buys, and whether it pays back.`,
                `${step.machine}, ${step.a} or ${step.b}: a bigger chip as well as more memory, ${gap} apart.`,
              ];
            })()
          : tiers
          ? fa.length !== fb.length
            ? [
                `The ${tiers.machine} with ${tiers.b} holds ${fb.length} of the ${va.rows.length} current models here, with ${tiers.a} ${fa.length}. What the extra memory buys, and whether it pays back.`,
                `${tiers.machine}, ${tiers.b} against ${tiers.a}: ${fb.length} current models fit against ${fa.length}. What the extra memory buys, and whether it pays back.`,
                `${tiers.machine}, ${tiers.a} or ${tiers.b}: what the extra memory buys, and whether it pays back.`,
              ]
            : headroom.length
              ? [
                  `The ${tiers.machine} holds the same ${fa.length} current models with ${tiers.a} or ${tiers.b}. What the extra memory buys is context: ${headroom.length} of them run to a longer window.`,
                  `${tiers.machine}, ${tiers.a} or ${tiers.b}: the same ${fa.length} current models either way, and ${headroom.length} of them run to a longer window with ${tiers.b}.`,
                  `${tiers.machine}, ${tiers.a} or ${tiers.b}: the same models either way, ${headroom.length} of them to a longer window.`,
                ]
              : [
                  `The ${tiers.machine} holds the same ${fa.length} current models with ${tiers.a} or ${tiers.b}, to the same length at every context, so the extra memory buys nothing here.`,
                  `${tiers.machine}, ${tiers.a} or ${tiers.b}: the same ${fa.length} current models to the same length either way, so the memory buys nothing here.`,
                  `${tiers.machine}, ${tiers.a} or ${tiers.b}: the extra memory buys nothing local AI can use.`,
                ]
          : money
          ? (() => {
              const [cheap, dear, cf, df] = (a.price_usd ?? 0) <= (b.price_usd ?? 0) ? [a, b, fa, fb] : [b, a, fb, fa];
              const lc = shortHardwareLabel(cheap);
              const ld = shortHardwareLabel(dear);
              const at = (cheap.price_usd === dear.price_usd
                ? `At ${fmtUsd(cheap.price_usd!, { cents: false })} each`
                : `At ${fmtUsd(cheap.price_usd!, { cents: false })} against ${fmtUsd(dear.price_usd!, { cents: false })}`);
              const holds = cf.length === df.length
                ? `both hold ${cf.length} of the ${va.rows.length} current models here`
                : `the ${lc} holds ${cf.length} of the ${va.rows.length} current models here and the ${ld} ${df.length}`;
              // A card is priced without the PC around it, so $1,999 beside the card's
              // own name reads as a whole computer; see checkCardPrices(). Three of
              // these pairs have a card on one side, and the shape that fits them names
              // both machines, which is the shape that sets the card's name next to the
              // price. Saying the scope costs 32 of the 155 characters and leaves none
              // of these three a shape that fits. So where one side is a card, the
              // counts get a shape that names no price and owes nothing: the two prices
              // are the first row of the page's own table either way, and the counts
              // are what a search result can use.
              const cardHere = [cheap, dear].some((h) => h.price_scope === 'card_only');
              return [
                ...(cardHere ? [`${sentenceCase(holds)}. What the same money buys.`] : []),
                `${at}, ${holds}. What the same money buys, and which pays back sooner.`,
                `${at}, ${holds}. What the same money buys.`,
                `${lc} or ${ld} for the same money: what each holds, how fast it runs it and which pays back sooner.`,
                `${lc} or ${ld} for the same money: what each holds and which pays back sooner.`,
              ];
            })()
          : [
              `${fa.length} of the ${va.rows.length} current models here fit the ${shortHardwareLabel(a)}, ${fb.length} the ${shortHardwareLabel(b)}. Memory, speed, price and which pays back sooner.`,
              `${fa.length} current models fit the ${shortHardwareLabel(a)}, ${fb.length} the ${shortHardwareLabel(b)}. Memory, speed, price and which pays back sooner.`,
              `${shortHardwareLabel(a)} against ${shortHardwareLabel(b)}: memory, speed, what each runs and which pays back sooner.`,
            ],
      ),
      canonical: hardwareComparePath(a, b),
      ogImage: versusCardPath(hardwareComparePath(a, b)),
      // the index is the step above a match-up, so the trail a search result
      // prints reads Sunk Cost / Head to head / this pair
      crumbs: [
        { href: '/', label: 'Sunk Cost' },
        { href: '/compare/', label: 'Head to head' },
        { href: '#', label: heading },
      ],
      // a head-to-head is about both machines, and each is the same entity its
      // own page describes, under the same `@id`, rather than a second one
      about: [hardwareProduct(a, `${site}/hardware/${a.id}/`), hardwareProduct(b, `${site}/hardware/${b.id}/`)],
    },
    body,
    data,
  );
}

/* --------------------------- the memory question --------------------------- */

const CTX = defaultState(data).ctx;
const NEARLY = data.defaults.nearly_fits_ratio;
/** the context lengths the calculator offers, up to the longest most models will do */
const CTX_STEPS = data.defaults.context.options.filter((c) => c <= 131072);
/** every machine a memory table should consider: on sale, priced, memory published */
const buyable = data.hardware.filter(
  (h) => h.price_usd != null && (h.generation ?? 'current') === 'current' && h.usable_memory_gb != null,
);
const holds = (hw: Hardware, m: Model, ctx: number) => fit(m, hw, ctx, NEARLY).status === 'fits';

/**
 * What a machine holds is a claim about what to buy it for, so it counts the models
 * you would choose today: the same set the calculator shows before you ask for the
 * older ones, and the same set every machine page counts. What a model *needs* is a
 * different question, and a superseded model needs it just the same, so the tables by
 * size below count everything listed here and mark the superseded ones.
 */
const currentModels = data.models.filter((m) => m.generation !== 'legacy');
const fitCount = (hw: Hardware, ctx: number) => currentModels.filter((m) => holds(hw, m, ctx)).length;
const strongestThatFits = (hw: Hardware, ctx: number) =>
  currentModels
    .filter((m) => holds(hw, m, ctx) && m.frontier_equivalent?.score != null)
    .sort((a, b) => b.frontier_equivalent!.score! - a.frontier_equivalent!.score!)[0] ?? null;

const machineLink = (hw: Hardware) =>
  `<a href="/hardware/${esc(hw.id)}/">${esc(hardwareLabel(hw))}</a> <span class="dim">${fmtUsd(hw.price_usd)}${hw.price_scope === 'card_only' ? ', card only' : ''}</span>`;

/**
 * Two models of the same size whose caches are furthest apart: the plainest
 * evidence that the cache is an architecture choice rather than a function of
 * parameter count. Grouped on the rounded parameter count so the sentence that
 * says "the same N billion parameters" is true of both.
 */
function widestCacheSpread(ctx: number): [Model, Model] | null {
  const groups = new Map<number, { m: Model; kv: number }[]>();
  for (const m of data.models) {
    const kv = kvCacheGb(m, ctx);
    if (kv == null) continue;
    const key = Math.round(m.params_b);
    groups.set(key, [...(groups.get(key) ?? []), { m, kv }]);
  }
  let widest: [Model, Model] | null = null;
  let gap = 0;
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const sorted = [...group].sort((a, b) => b.kv - a.kv);
    const [most, least] = [sorted[0], sorted[sorted.length - 1]];
    if (most.kv - least.kv > gap) {
      gap = most.kv - least.kv;
      widest = [most.m, least.m];
    }
  }
  return widest;
}

/**
 * The model someone means when they type a size. Close enough to the number they
 * typed that calling it a 70B is honest, then the strongest of those, and where
 * that ties the plainer name, which is the base model rather than a distill of it.
 */
function nearestSize(paramsB: number): Model | null {
  const near = data.models
    .filter((m) => m.weights_gb != null && Math.abs(m.params_b - paramsB) <= paramsB * 0.1)
    .sort(
      (a, b) =>
        (b.frontier_equivalent?.score ?? 0) - (a.frontier_equivalent?.score ?? 0) ||
        Math.abs(a.params_b - paramsB) - Math.abs(b.params_b - paramsB) ||
        a.display_name.length - b.display_name.length,
    );
  return near[0] ?? null;
}

/** A model's name, with the quantisation where the site lists the same model twice. */
function namePlusQuant(m: Model): string {
  return sharedNames.has(m.display_name) ? `${m.display_name} at ${m.quantisation}` : m.display_name;
}

/**
 * The stretch of the memory ladder over which the strongest model you can run
 * does not change. Buying more memory buys more models and a longer window; it
 * does not always buy a better one, and the ladder says where that stops being
 * true.
 */
function strongestPlateau(ladder: Hardware[], ctx: number): { model: Model; from: Hardware; to: Hardware; next: Model | null; nextHw: Hardware | null } | null {
  const top = ladder.map((hw) => ({ hw, m: strongestThatFits(hw, ctx) }));
  let best: { model: Model; from: Hardware; to: Hardware } | null = null;
  let i = 0;
  while (i < top.length) {
    const m = top[i].m;
    let j = i;
    while (j + 1 < top.length && top[j + 1].m?.id === m?.id) j++;
    if (m && (!best || j - i > ladder.indexOf(best.to) - ladder.indexOf(best.from)))
      best = { model: m, from: top[i].hw, to: top[j].hw };
    i = j + 1;
  }
  if (!best || best.from.id === best.to.id) return null;
  const after = top.slice(ladder.indexOf(best.to) + 1).find((x) => x.m && x.m.id !== best!.model.id);
  // The rung where the answer first changes is not always the cheapest machine that holds
  // the model it changes to. This ladder is one machine a memory size, so a dearer box that
  // hands a model more of its memory comes first: on 2026-12-31 the rung above the plateau
  // was the RTX PRO 6000 Blackwell at $18,000 for a model the $3,449 Framework Desktop,
  // 128GB holds. The sentence says "cheapest", so it reads the whole list, not the rung.
  const nextHw = after?.m ? cheapestThatHolds(footprintGb(after.m, ctx), data) ?? after.hw : null;
  return { ...best, next: after?.m ?? null, nextHw };
}

function memoryRow(m: Model): string {
  const kv = kvCacheGb(m, CTX);
  const need = footprintGb(m, CTX);
  const hw = cheapestThatHolds(need, data);
  return `<tr>
  <td class="c-model"><a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a><span class="c-quant">${holdHyphens(m.quantisation)}</span>${m.generation === 'legacy' ? '<span class="c-quant">older</span>' : ''}</td>
  <td>${fmtNum(m.params_b, 1)}B</td>
  <td>${fmtGb1(m.weights_gb)}</td>
  <td>${fmtGb1(kv)}</td>
  <td><b>${fmtGb1(need)}</b></td>
  <td class="c-hw">${hw ? machineLink(hw) : '<span class="dim">nothing on this list</span>'}</td>
  <td>${hw ? `<a href="${esc(calcLink({ hw: hw.id, model: m.id, ctx: CTX }, data))}">Run the numbers</a>` : ''}</td>
</tr>`;
}

function memoryPage(): string {
  const kctx = `${Math.round(CTX / 1024)}k`;
  const anchor = nearestSize(70);
  const anchorNeed = anchor ? footprintGb(anchor, CTX) : null;
  const anchorHolder = cheapestThatHolds(anchorNeed, data);

  // weights per billion parameters, over the four-bit models, which is nearly all of them
  const fourBit = data.models.filter((m) => /q4|mxfp4/i.test(m.quantisation) && m.weights_gb != null);
  const perB = fourBit.map((m) => m.weights_gb! / m.params_b);
  const midPerB = median(perB);
  const caches = data.models.map((m) => kvCacheGb(m, CTX)).filter((v): v is number => v != null);

  // the three columns of the context table: the cheapest machine at each of the
  // memory sizes these boxes are actually sold in
  const columns = [32, 64, 128]
    .map((installed) =>
      buyable.filter((h) => h.unified_memory_gb === installed).sort((a, b) => a.price_usd! - b.price_usd!)[0],
    )
    .filter(Boolean) as Hardware[];

  const ctxRows = CTX_STEPS.map(
    (c) => `<tr>
  <th>${Math.round(c / 1024)}k${c === CTX ? ' <span class="dim">default</span>' : ''}</th>
  ${columns.map((hw) => `<td>${fitCount(hw, c)}</td>`).join('')}
</tr>`,
  ).join('');

  // one machine per level of usable memory, cheapest at that level
  const ladder = [...new Set(buyable.map((h) => h.usable_memory_gb!))]
    .sort((a, b) => a - b)
    .map((gb) => buyable.filter((h) => h.usable_memory_gb === gb).sort((a, b) => a.price_usd! - b.price_usd!)[0]);

  const plateau = strongestPlateau(ladder, CTX);

  // The plateau reads the ladder in order of what a model actually gets, which is
  // the figure that decides. The table reads it in order of the number on the box,
  // which is the only figure the reader knows before they look anything up, so the
  // sizes a machine is sold in stay together instead of being split apart by the
  // usable share.
  const byInstalled = [...ladder].sort(
    (a, b) => a.unified_memory_gb - b.unified_memory_gb || a.usable_memory_gb! - b.usable_memory_gb!,
  );

  // The size where reading the wrong row costs most: the one sold in the most
  // shapes here, and among those the one whose two ends are furthest apart.
  const splitSize = [...new Set(byInstalled.map((h) => h.unified_memory_gb))]
    .map((installed) => byInstalled.filter((h) => h.unified_memory_gb === installed))
    .filter((rows) => rows.length > 1)
    .sort(
      (a, b) =>
        b.length - a.length ||
        b[b.length - 1].usable_memory_gb! - b[0].usable_memory_gb! - (a[a.length - 1].usable_memory_gb! - a[0].usable_memory_gb!),
    )[0];

  const ladderRows = byInstalled
    .map((hw) => {
      const top = strongestThatFits(hw, CTX);
      return `<tr>
  <td><b>${MEMORY_SIZES.includes(hw.unified_memory_gb) ? `<a href="${esc(memorySizePath(hw.unified_memory_gb))}">${hw.unified_memory_gb} GB</a>` : `${hw.unified_memory_gb} GB`}</b></td>
  <td>${fmtGb1(hw.usable_memory_gb)}</td>
  <td class="c-hw">${machineLink(hw)}</td>
  <td>${fitCount(hw, CTX)}</td>
  <td class="c-model">${top ? `<a href="/models/${esc(top.id)}/">${esc(top.display_name)}</a> <span class="dim">${esc(tierName(top, data))}</span>` : '<span class="dim">none</span>'}</td>
  <td>${top ? `<a href="${esc(calcLink({ hw: hw.id, model: top.id, ctx: CTX }, data))}">Run the numbers</a>` : ''}</td>
</tr>`;
    })
    .join('');

  const bands = SIZE_BANDS.map((band) => {
    // ordered by what they ask of a machine, which is what the page is about.
    // The same reading the share card draws, so the two cannot disagree.
    const b = bandFit(band, data, CTX);
    if (!b) return '';
    const { sized, biggest, holder, held, heldBy } = b;
    const ms = sized.map((x) => x.m);
    const needs = sized.map((x) => x.need);
    const size =
      band.max === Infinity
        ? `over ${band.min} billion parameters`
        : band.min === 0
          ? `under ${band.max} billion parameters`
          : `between ${band.min} and ${band.max} billion parameters`;
    return `<section>
<h2>${esc(band.question)}</h2>
<p>${ms.length} model${ms.length === 1 ? '' : 's'} on this site ${ms.length === 1 ? 'is' : 'are'} ${esc(size)}. The weights come to ${gbRange(ms.map((m) => m.weights_gb ?? NaN))}, and at ${kctx} context the cache adds ${gbRange(ms.map((m) => kvCacheGb(m, CTX) ?? NaN))} on top. That puts the whole job at ${gbRange(needs)} of memory at once. ${
      holder
        ? `The cheapest machine here that runs the hungriest of them, ${esc(namePlusQuant(biggest.m))}, is the ${esc(hardwareLabel(holder))} at ${fmtUsd(holder.price_usd)}.`
        : `No machine on this list holds the hungriest of them, ${esc(namePlusQuant(biggest.m))}, which wants ${fmtGb1(biggest.need)} at ${kctx} context.${
            held && heldBy
              ? ` The largest that does fit is ${esc(namePlusQuant(held.m))}, on the ${esc(hardwareLabel(heldBy))} at ${fmtUsd(heldBy.price_usd)}.`
              : ''
          }`
    }</p>
${stack(`<table class="board">
<thead><tr><th>Model</th><th>Parameters</th><th>Weights</th><th>Cache at ${kctx}</th><th>Needs</th><th>Cheapest machine that runs it</th><th></th></tr></thead>
<tbody>${ms.map(memoryRow).join('')}</tbody>
</table>`, { fig: 4, labels: { 3: 'Cache', 5: 'Cheapest' }, pair: [2, 3] })}
</section>`;
  }).join('\n');

  const working = anchor ? kvWorking(anchor, CTX) : null;
  const spread = widestCacheSpread(131072);
  const short8k = anchor ? footprintGb(anchor, 8192) : null;
  const holder8k = cheapestThatHolds(short8k, data);
  const kv = data.defaults.kv_cache;

  const body = `<article class="prose">
<h1>How much memory do you need to run a local LLM?</h1>
<p class="lede">Two numbers, added together, held at the same time. The weights are a fixed download. The key-value cache grows with the context window you ask for, and on some models it ends up larger than the weights.${
    anchor && anchorNeed
      ? ` ${esc(anchor.display_name)} at ${esc(anchor.quantisation)} is ${fmtGb1(anchor.weights_gb)} of weights plus ${fmtGb1(kvCacheGb(anchor, CTX))} of cache at ${kctx} context: ${fmtGb1(anchorNeed)} in one machine.`
      : ''
  }</p>

<div class="answer">
  <div class="answer-row"><span class="answer-k">What has to fit</span><span class="answer-v">The weights, plus a cache the size of your context window. Both at once, in memory the GPU can reach.</span></div>
  ${midPerB != null ? `<div class="answer-row"><span class="answer-k">Weights at four bits</span><span class="answer-v">About ${midPerB.toFixed(2)} GB per billion parameters. Across the ${fourBit.length} four-bit models here it runs ${Math.min(...perB).toFixed(2)} GB to ${Math.max(...perB).toFixed(2)} GB.</span></div>` : ''}
  ${caches.length ? `<div class="answer-row"><span class="answer-k">Cache at ${kctx} context</span><span class="answer-v">${gbRange(caches)}, depending on the model. Architecture decides this, not parameter count.</span></div>` : ''}
  ${anchor && anchorHolder ? `<div class="answer-row"><span class="answer-k">${esc(anchor.display_name)} at ${kctx}</span><span class="answer-v">${fmtGb1(anchorNeed)}. The cheapest machine here that holds it is the <a href="/hardware/${esc(anchorHolder.id)}/">${esc(hardwareLabel(anchorHolder))}</a> at ${fmtUsd(anchorHolder.price_usd)}.</span></div>` : ''}
</div>

${anchor && anchorHolder ? `<p><a class="cta" href="${esc(calcLink({ hw: anchorHolder.id, model: anchor.id, ctx: CTX }, data))}">Run the numbers on that pairing</a></p>` : ''}

<h2>Where the cache figure comes from</h2>
<p>The weights are whatever the file weighs on disk. The cache is arithmetic. Every token in the context window leaves a key and a value behind in every layer, and all of it stays resident while the model is loaded.</p>
${working && anchor ? `<p>For ${esc(anchor.display_name)}: ${working}</p>` : ''}
<p>Two things follow. The window you ask for is a hardware decision, not a setting: on most models the cache grows in step with it, and only the ones with sliding-window layers stop growing partway. And two models of the same size can want very different amounts, because the number of key-value heads and the width of each one are architecture choices.</p>

${bands}

<h2>Context is the part people miss</h2>
<p>A longer window costs memory before it costs anything else. Here is how many of the ${currentModels.length} current models fit three machines as the window grows, counting a model only where its own context ceiling allows it.</p>
<table class="board compare">
<thead><tr><th>Context</th>${columns.map((hw) => `<th><a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a><span class="c-quant">${fmtGb1(hw.usable_memory_gb)} usable</span></th>`).join('')}</tr></thead>
<tbody>${ctxRows}</tbody>
</table>
${
    anchor && short8k != null && anchorNeed != null && holder8k && anchorHolder && holder8k.id !== anchorHolder.id
      ? `<p>That is a shopping list, not a setting. ${esc(anchor.display_name)} needs ${fmtGb1(short8k)} at 8k context, which the ${esc(hardwareLabel(holder8k))} at ${fmtUsd(holder8k.price_usd)} holds. At ${kctx} it needs ${fmtGb1(anchorNeed)}, and the cheapest machine that holds it becomes the ${esc(hardwareLabel(anchorHolder))} at ${fmtUsd(anchorHolder.price_usd)}.</p>`
      : ''
  }
${
    spread
      ? `<p>Size is a poor guide to the cache. Two models here have the same ${Math.round(spread[0].params_b)} billion parameters: at 128k context <a href="/models/${esc(spread[0].id)}/">${esc(spread[0].display_name)}</a> wants ${fmtGb1(kvCacheGb(spread[0], 131072))} of cache and <a href="/models/${esc(spread[1].id)}/">${esc(spread[1].display_name)}</a> wants ${fmtGb1(kvCacheGb(spread[1], 131072))}. Each model's page carries its own figure.</p>`
      : ''
  }
<p>You can also make the cache smaller. ${esc(kv?.note ?? '')}${kv?.source_url ? ` (<a href="${esc(kv.source_url)}" rel="noopener">${esc(sourceName(kv.source_url))}</a>)` : ''} The calculator has that switch, and every figure on this page is at the 16-bit default.</p>

<h2>What can you run with the memory you already have?</h2>
<p>Every size a machine on sale here comes in is below, with how much of it a model actually gets, how many of the ${currentModels.length} current models fit in that at ${kctx} context, and the strongest of them.${
    splitSize
      ? ` The number on the box is not the number a model gets: the system takes a share, and on a machine with unified memory the GPU is only allowed to address part of the rest. ${splitSize[0].unified_memory_gb} GB appears ${splitSize.length} times below, handing a model anything from ${fmtGb1(splitSize[0].usable_memory_gb)} on the ${esc(hardwareLabel(splitSize[0]))} to ${fmtGb1(splitSize[splitSize.length - 1].usable_memory_gb)} on the ${esc(hardwareLabel(splitSize[splitSize.length - 1]))}. So find your size in the first column, then read down to the machine nearest yours.`
      : ''
  } The cheapest machine is shown at each level, and each row opens the calculator on that machine and that model.</p>
${stack(`<table class="board">
<thead><tr><th>Memory</th><th>Usable</th><th>Cheapest machine at this size</th><th>Models that fit at ${kctx}</th><th>Strongest of them</th><th></th></tr></thead>
<tbody>${ladderRows}</tbody>
</table>`, { fig: 3, labels: { 2: 'Cheapest', 4: 'Strongest' } })}
${
    plateau
      ? `<p>Read the strongest-model column before you spend anything. From ${fmtGb1(plateau.from.usable_memory_gb)} of usable memory up to ${fmtGb1(plateau.to.usable_memory_gb)}, the strongest model on this list does not change: it is <a href="/models/${esc(plateau.model.id)}/">${esc(plateau.model.display_name)}</a> the whole way. More memory across that stretch buys more models, more context and more room to work, not a cleverer one.${
          plateau.next && plateau.nextHw
            ? ` The next step up is <a href="/models/${esc(plateau.next.id)}/">${esc(plateau.next.display_name)}</a>, and the cheapest machine that holds it is the <a href="/hardware/${esc(plateau.nextHw.id)}/">${esc(hardwareLabel(plateau.nextHw))}</a> at ${priceWithScopeText(plateau.nextHw)}.`
            : ''
        }</p>`
      : ''
  }

<p>Every size in that first column has a page of its own, and so does every other size a machine here is sold in: the machines you can buy at it, what each of them hands a model, every model that fits, and what the next size up buys. ${MEMORY_SIZES.map((gb) => `<a href="${esc(memorySizePath(gb))}">${gb} GB</a>`).join(' · ')}.</p>

<p class="note">Every figure is at ${kctx} context unless the row says otherwise, with the cache at 16 bits, at the quantisation named against each model. Weights are the published file sizes on each model's page; the cache is worked out from the architecture recorded there. Machines are the current ones at list price, with the memory their maker publishes and the usable share on each machine's page; graphics cards are priced as the card alone, so add the PC around one before comparing one with a complete computer. ${cardRankingLine(data)} The tables by size cover all ${data.models.length} models listed here, superseded ones included and marked, because people still run them. The two tables of what a machine holds count the ${currentModels.length} current ones instead, which is what every machine page and the calculator count. To change the context, the quantisation or the cache type, <a href="${esc(calcLink({}, data))}">open the calculator</a>.</p>
</article>`;

  return pageShell(
    {
      title: titleOf(['How much memory do you need to run a local LLM?', 'How much memory to run a local LLM']),
      description: descOf([
        `Weights plus a key-value cache that grows with context. What 8B, 32B, 70B and 100B models need at ${kctx}, and the cheapest machine that holds each.`,
        `Weights plus a cache that grows with context. What 8B, 32B, 70B and 100B models need at ${kctx}, and the cheapest machine that holds each.`,
      ]),
      canonical: '/how-much-memory/',
      ogImage: MEMORY_CARD,
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/how-much-memory/', label: 'How much memory' }],
    },
    body,
    data,
  );
}

/* ------------------------ what one memory size runs ------------------------ */

/** One amount of memory a model actually gets at a size, and what it holds. */
interface SizeLevel {
  usable: number;
  machines: Hardware[];
  /** the machine a sentence names for this level: one still sold, where there is one */
  example: Hardware;
  fits: Model[];
  strongest: Model | null;
}

interface SizeView {
  gb: number;
  machines: Hardware[];
  /** tightest first: two machines at one level hold exactly the same models */
  levels: SizeLevel[];
  most: SizeLevel;
  least: SizeLevel;
  /** the machine the speed column is for: the one the model table is cut from */
  reference: Hardware;
  /** the cheapest machine at this size with a published price */
  priced: Hardware | null;
}

function sizeView(gb: number): SizeView {
  const machines = machinesAtSize(gb, data);
  const levels: SizeLevel[] = memoryLevels(gb, data).map((l) => ({
    ...l,
    example: l.machines.find((h) => (h.generation ?? 'current') === 'current') ?? l.machines[0],
    // strongest first, which is the order the page says its table is in; the
    // unscored ones follow, heaviest first, because what they ask is all the
    // site can rank them by
    fits: currentModels
      .filter((m) => holds(l.machines[0], m, CTX))
      .sort(
        (a, b) =>
          (b.frontier_equivalent?.score ?? -1) - (a.frontier_equivalent?.score ?? -1) ||
          (footprintGb(b, CTX) ?? 0) - (footprintGb(a, CTX) ?? 0),
      ),
    strongest: strongestThatFits(l.machines[0], CTX),
  }));
  const cheapest = (list: Hardware[]) =>
    list.filter((h) => h.price_usd != null).sort((a, b) => a.price_usd! - b.price_usd!)[0] ?? null;
  const now = machines.filter((h) => (h.generation ?? 'current') === 'current');
  return {
    gb,
    machines,
    levels,
    most: levels[levels.length - 1],
    least: levels[0],
    reference: levels[levels.length - 1].example,
    priced: cheapest(now) ?? cheapest(machines),
  };
}

/**
 * The sizes with a page of their own: every size a machine here is sold in that
 * holds at least one current model at the default context. A size nothing fits
 * in would be a page whose answer is an empty table.
 */
const MEMORY_SIZES = [...new Set(data.hardware.filter((h) => h.usable_memory_gb != null).map((h) => h.unified_memory_gb))]
  .sort((a, b) => a - b)
  .filter((gb) => sizeView(gb).most.fits.length > 0);

/**
 * A model page's way into the page about one size of memory.
 *
 * The answer box at the top of a model page names the cheapest machine that
 * runs it, and the size that machine is sold in is the thing a reader there is
 * one step from typing: *what else does 24 GB run*. The figures are the size
 * page's own — the machines sold at that size, and what the roomiest of them
 * holds — so a machine added at that size moves both pages at once.
 *
 * Two cases get no membership clause. A legacy model is not on a size page's
 * table, which counts the current models only, so the sentence stops at the
 * count. And a machine sold at a size nothing current fits in has no page to
 * point at, so there is no sentence at all.
 */
function modelSizeLine(m: Model, hw: Hardware): string {
  const gb = hw.unified_memory_gb;
  if (!MEMORY_SIZES.includes(gb)) return '';
  const v = sizeView(gb);
  const machines =
    v.machines.length === 1 ? 'the one machine here sold at that size' : `the ${v.machines.length} machines here sold at that size`;
  const fits = v.most.fits.length;
  const listed = v.most.fits.some((x) => x.id === m.id);
  return `The cheapest machine that runs it is sold with ${gb} GB. There is <a href="${esc(memorySizePath(gb))}">a page on what ${gb} GB runs, machine by machine</a>: it names ${machines}, and the ${fits} current model${fits === 1 ? '' : 's'} the roomiest of them holds at ${ctxLabel(CTX)}${listed ? ', this one among them' : ''}.`;
}

/**
 * The least memory this site has ever held the model in.
 *
 * The sentence above it names the cheapest machine that runs the model, and
 * that machine is one still sold, because the question it answers is what to
 * buy. It is not the question a reader who already owns a card asks, which is
 * whether the memory in front of them is enough. The two have different
 * answers: the roomiest machine at a size is often a discontinued card with
 * more to give than a cheap new computer has, so on 46 of the 55 models the
 * smallest size here that holds the model is below the size its cheapest
 * machine is sold in.
 *
 * Said only on those 46. Where the cheapest machine is already at the smallest
 * size that holds the model, this would repeat the sentence above it, and the
 * machine is named rather than only the size because a size on its own would
 * let a reader take a current 24 GB Mac for the 24 GB card that holds it.
 */
function modelSmallestSizeLine(m: Model, cheapestGb: number): string {
  const gb = smallestSizeHolding(m);
  if (gb == null || gb >= cheapestGb) return '';
  const hw = sizeView(gb).most.example;
  const price = hw.price_usd != null ? ` at ${priceWithScopeText(hw)}` : '';
  const older = (hw.generation ?? 'current') === 'previous' ? ' and is no longer sold' : '';
  return `It fits in less memory than that: the smallest size here that runs it at ${ctxLabel(CTX)} is <a href="${esc(memorySizePath(gb))}">${gb} GB</a>, on the <a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a>${price}, which hands a model ${fmtGb1(hw.usable_memory_gb)}${older}.`;
}

/**
 * The pages for the sizes either side of this one.
 *
 * The step section above already answers what one step of memory buys; the
 * reader who wants that answer from the other end had only the index to get it
 * from, and half the sizes here were reached from nothing but the machines sold
 * at them and the guide. Naming both neighbours makes the ladder a chain you
 * can walk in either direction from any rung, which is how a buyer works
 * through a configurator's memory options in the first place.
 */
function sizeNeighbourLine(gb: number): string {
  const link = (n: number) => `<a href="${esc(memorySizePath(n))}">${n} GB</a>`;
  const above = MEMORY_SIZES[MEMORY_SIZES.indexOf(gb) + 1];
  const below = MEMORY_SIZES[MEMORY_SIZES.indexOf(gb) - 1];
  if (above != null && below != null) return `The sizes either side of this one are ${link(below)} and ${link(above)}.`;
  if (above != null) return `This is the smallest size any machine here is sold in; the next one up is ${link(above)}.`;
  return `This is the largest size any machine here is sold in; the one below it is ${link(below!)}.`;
}

/** the memory a model gets at one size, as one figure or as the spread across the machines */
const usableSaid = (v: SizeView) =>
  v.levels.length === 1 ? fmtGb1(v.least.usable) : `${fmtGb1(v.least.usable)} to ${fmtGb1(v.most.usable)}`;

/** how many models fit at one size, likewise */
const fitsSaid = (v: SizeView) =>
  v.least.fits.length === v.most.fits.length
    ? `${v.most.fits.length}`
    : `${v.least.fits.length} to ${v.most.fits.length}`;

/**
 * The same count where it opens the description, so it carries the capital. A
 * size whose machines hand over different amounts gives a range, and a range is
 * never the whole set, so only the single figure can be a sweep.
 */
const fitsSaidOpening = (v: SizeView) =>
  v.least.fits.length === v.most.fits.length && v.most.fits.length === currentModels.length
    ? `All ${currentModels.length}`
    : `${fitsSaid(v)} of the ${currentModels.length}`;

const sizeMachineRow = (hw: Hardware) => {
  const top = strongestThatFits(hw, CTX);
  return `<tr>
  <td class="c-hw"><a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a>${(hw.generation ?? 'current') === 'previous' ? '<span class="c-quant">previous</span>' : ''}</td>
  <td><b>${fmtGb1(hw.usable_memory_gb)}</b></td>
  <td>${priceWithScope(hw)}</td>
  <td>${fitCount(hw, CTX)}</td>
  <td class="c-model">${top ? `<a href="/models/${esc(top.id)}/">${esc(top.display_name)}</a>` : '<span class="dim">none</span>'}</td>
  <td>${top ? `<a href="${esc(calcLink({ hw: hw.id, model: top.id, ctx: CTX }, data))}">Run the numbers</a>` : ''}</td>
</tr>`;
};

/**
 * The machine a row hands the reader: the cheapest one at this size with room
 * for that model, and one still sold where there is one. A link that opens the
 * calculator on a machine nobody can buy is a worse answer than one that opens
 * it on the machine they would.
 */
const opensOn = (m: Model, v: SizeView): Hardware => {
  const able = [...v.machines].filter((h) => holds(h, m, CTX)).sort((a, b) => (a.price_usd ?? Infinity) - (b.price_usd ?? Infinity));
  return able.find((h) => (h.generation ?? 'current') === 'current' && h.price_usd != null) ?? able.find((h) => (h.generation ?? 'current') === 'current') ?? able[0] ?? v.reference;
};

const sizeModelRow = (m: Model, v: SizeView, refView: View) => {
  const row = rowFor(refView, m);
  const opens = opensOn(m, v);
  return `<tr>
  <td class="c-model"><a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a><span class="c-quant">${holdHyphens(m.quantisation)}</span></td>
  <td>${fmtNum(m.params_b, 1)}B</td>
  <td><b>${fmtGb1(footprintGb(m, CTX))}</b></td>
  <td>${v.machines.filter((h) => holds(h, m, CTX)).length} of ${v.machines.length}</td>
  <td>${speedWithBasis(row)}</td>
  <td><a href="${esc(calcLink({ hw: opens.id, model: m.id, ctx: CTX }, data))}">Run the numbers</a></td>
</tr>`;
};

/**
 * The models this site lists twice: the same weights at two precisions, lightest
 * build first. There is nothing else on the site that shows what precision costs
 * in memory, because every other model is priced at one build only.
 */
function twoPrecisionPairs(): { light: Model; heavy: Model }[] {
  const seen = new Set<string>();
  const out: { light: Model; heavy: Model }[] = [];
  for (const m of data.models) {
    if (seen.has(m.display_name)) continue;
    seen.add(m.display_name);
    const builds = [m, ...otherQuantisations(m, data)]
      .filter((b) => b.weights_gb != null)
      .sort((a, b) => a.weights_gb! - b.weights_gb!);
    if (builds.length < 2) continue;
    out.push({ light: builds[0], heavy: builds[builds.length - 1] });
  }
  return out;
}

/** the smallest size on the ladder whose roomiest machine holds this build at the default context */
const smallestSizeHolding = (m: Model): number | null =>
  MEMORY_SIZES.find((gb) => holds(sizeView(gb).most.machines[0], m, CTX)) ?? null;

/**
 * What precision costs, said only where it decides the answer.
 *
 * A size page's table counts one build per model, so the two models this site
 * lists at two precisions are the one case where the table cannot show what the
 * reader is really choosing: the same model, the same machine, twice the weights.
 * Saying so on all twelve sizes would be filler on ten of them, because at most
 * sizes both builds fit or neither does. It is said on the two kinds of size where
 * it changes what you can run — the size that holds the lighter build and not the
 * heavier, and the smallest size that holds the heavier one — and nowhere else.
 * `checkPrecisionBuilds()` holds every figure here to the pair and the machine it
 * is about, and the set of pages that carry a line to the rule above.
 */
function precisionLines(gb: number, v: SizeView): string {
  const machine = v.most.machines[0];
  const split = v.levels.length > 1;
  const hands = split
    ? 'the roomiest machine at this size'
    : v.machines.length === 1
      ? `the one machine here with ${gb} GB`
      : `every machine here with ${gb} GB`;
  const pairs = twoPrecisionPairs();
  const named = pairs.length === 1 ? 'the one model' : `one of ${numberWord(pairs.length)} models`;
  const kctx = ctxLabel(CTX);
  const link = (m: Model, text: string) => `<a href="/models/${esc(m.id)}/">${text}</a>`;
  const out: string[] = [];
  for (const { light, heavy } of pairs) {
    // a build the default context is already past has no reading here: what stops
    // it is its own ceiling rather than the memory this page is about
    if ([light, heavy].some((m) => m.max_context_tokens != null && m.max_context_tokens < CTX)) continue;
    const lightFits = holds(machine, light, CTX);
    const heavyFits = holds(machine, heavy, CTX);
    const lightGb = fmtGb1(footprintGb(light, CTX));
    const heavyGb = fmtGb1(footprintGb(heavy, CTX));
    const usable = fmtGb1(v.most.usable);
    const opening = `${link(light, esc(light.display_name))} is ${named} this site lists at two precisions`;
    if (lightFits && !heavyFits) {
      const smallest = smallestSizeHolding(heavy);
      out.push(
        `<p>${opening}, and ${gb} GB holds only the lighter build. At ${esc(light.quantisation)} the weights plus the cache for ${kctx} come to ${lightGb}, inside the ${usable} ${hands} hands a model. ${link(heavy, `At ${esc(heavy.quantisation)}`)} the same model needs ${heavyGb}, so nothing here with ${gb} GB runs it.${smallest != null ? ` The smallest size here that does is ${smallest} GB.` : ''}</p>`,
      );
    } else if (heavyFits && smallestSizeHolding(heavy) === gb) {
      out.push(
        `<p>${opening}, and ${gb} GB is the smallest size here that holds both builds. At ${esc(light.quantisation)} the weights plus the cache for ${kctx} come to ${lightGb}; ${link(heavy, `at ${esc(heavy.quantisation)}`)} they come to ${heavyGb}, against the ${usable} ${hands} hands a model.</p>`,
      );
    }
  }
  // nothing at all where the size decides nothing, and not an empty line: the
  // page's fingerprint is its words, and a blank one would move its lastmod
  return out.length ? `\n${out.join('\n')}` : '';
}

/** what changes between two sizes, read off the roomiest machine at each */
function sizeStep(from: SizeView, to: SizeView) {
  const had = new Set(from.most.fits.map((m) => m.id));
  const has = new Set(to.most.fits.map((m) => m.id));
  return {
    gained: to.most.fits.filter((m) => !had.has(m.id)),
    lost: from.most.fits.filter((m) => !has.has(m.id)),
  };
}

/**
 * What a step up the ladder does to speed, which is the one figure the rest of
 * this section leaves out.
 *
 * Both sides of the step are read off the machine at each size that hands a
 * model the most, and the roomiest machine at the larger size is a different
 * machine with its own memory bandwidth. On five of the eleven steps here it
 * reads memory more slowly than the one a rung below, and on 96 to 128 GB the
 * figure falls from 1,792 GB/s to 273. So "nothing new fits, what the step buys
 * is a longer window" was a verdict on a step that can also cost a third of the
 * speed, and a reader taking it was being told the half of the trade that
 * favours spending more.
 *
 * Every figure is one the pages themselves print: the bandwidth each machine's
 * own page gives it, and the speed quoted for the strongest model both machines
 * hold, rounded the way the model table on each size page rounds it. The basis
 * comes with each speed, because nearly every speed here is worked out from
 * bandwidth rather than measured.
 */
function sizeStepSpeed(from: SizeView, to: SizeView): string {
  const a = from.most.example;
  const b = to.most.example;
  if (a.memory_bandwidth_gbs == null || b.memory_bandwidth_gbs == null) return '';
  const st = defaultState(data);
  const shared = strongestShared(
    computeView({ ...st, hw: a.id, ctx: CTX }, data),
    computeView({ ...st, hw: b.id, ctx: CTX }, data),
  );
  if (!shared) return '';
  const sFrom = shownTps(shared.a);
  const sTo = shownTps(shared.b);
  if (sFrom == null || sTo == null) return '';

  const lead = sTo < sFrom
    ? 'More memory is not more speed.'
    : sTo > sFrom
      ? 'The step buys speed as well as room.'
      : 'Speed does not move with the step.';
  const reads = a.memory_bandwidth_gbs === b.memory_bandwidth_gbs
    ? `Both machines read memory at ${b.memory_bandwidth_gbs} GB/s`
    : `The ${esc(shortHardwareLabel(b))} reads memory at ${b.memory_bandwidth_gbs} GB/s and the ${esc(shortHardwareLabel(a))} at ${a.memory_bandwidth_gbs} GB/s`;

  const name = `<a href="/models/${esc(shared.model.id)}/">${esc(shared.model.display_name)}</a>`;
  // the paragraph above has just called it the strongest either way, so the
  // apposition goes only where this is a third model the reader has not met
  const subject = shared.model.id === from.most.strongest?.id && shared.model.id === to.most.strongest?.id
    ? name
    : `${name}, the strongest model both of them hold,`;

  const basis = (row: ModelRow) => (row.throughput.measurement === 'measured' ? 'measured' : 'worked out from memory bandwidth');
  const num = (tps: number) => `${fmtNum(tps, tps < 10 ? 1 : 0)} tok/s`;
  const clause = basis(shared.a) !== basis(shared.b)
    ? `runs at ${num(sTo)} on the ${to.gb} GB machine, ${basis(shared.b)}, and ${num(sFrom)} on the ${from.gb} GB one, ${basis(shared.a)}`
    : sTo === sFrom
      ? `runs at ${num(sTo)} on either, ${basis(shared.b)}`
      : `runs at ${num(sTo)} on the ${to.gb} GB machine and ${num(sFrom)} on the ${from.gb} GB one, both ${basis(shared.b)}`;

  return `<p>${lead} ${reads}, so ${subject} ${clause}.</p>`;
}

const modelLinks = (ms: Model[], most = 4) =>
  `${andList(ms.slice(0, most).map((m) => `<a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a>`))}${
    ms.length > most ? `, and ${numberWord(ms.length - most)} more` : ''
  }`;

/**
 * A page for one size of memory, which is the question this site is asked in
 * more forms than any other: what can I run with 16 GB, is 32 GB enough, what
 * fits in 24 GB of VRAM.
 *
 * The memory ladder on /how-much-memory/ has answered all of them in one row
 * each since it was built, and a row is not an answer to a question somebody
 * types on its own. What a size needs saying about it is what the ladder has no
 * room for: that the number on the box is not the number a model gets, which
 * machines are sold at that size and what each of them hands over, every model
 * that fits and what it leaves for context, what the next size up buys, and
 * whether a machine at this size ever pays for itself.
 *
 * Every figure is computed the way every other page here computes it, so a page
 * about a size cannot drift from the machine pages it is drawn from.
 */
function memorySizePage(gb: number): string {
  const v = sizeView(gb);
  const kctx = ctxLabel(CTX);
  const st = defaultState(data);
  const refView = computeView({ ...st, hw: v.reference.id, ctx: CTX }, data);
  const refLabel = shortHardwareLabel(v.reference);
  const split = v.levels.length > 1;
  // why the figure on the box is not the figure a model gets, said about the two
  // machines the lede actually names: a card keeps a margin free, a machine with
  // unified memory keeps a share of it for everything else
  const card = (h: Hardware) => h.price_scope === 'card_only';
  const why = split
    ? card(v.least.example) && card(v.most.example)
      ? 'because a card keeps a margin free and these two do not start from the same memory'
      : card(v.most.example) || card(v.least.example)
        ? 'because the system keeps a share of one and the card keeps a margin free on the other'
        : 'because the system keeps a share of it, and how much differs by machine'
    : card(v.most.example)
      ? 'because the card keeps a margin free'
      : 'because the system keeps the rest';
  const strongest = v.most.strongest;
  const cta = strongest ? calcLink({ hw: opensOn(strongest, v).id, model: strongest.id, ctx: CTX }, data) : calcLink({ hw: v.reference.id, ctx: CTX }, data);

  // the step up from this size, and on the largest size here the step up to it,
  // because the reader on that page is asking the same question from the other end
  const above = MEMORY_SIZES[MEMORY_SIZES.indexOf(gb) + 1];
  const below = MEMORY_SIZES[MEMORY_SIZES.indexOf(gb) - 1];
  const pair = above != null ? { from: v, to: sizeView(above) } : below != null ? { from: sizeView(below), to: v } : null;
  const step = pair ? sizeStep(pair.from, pair.to) : null;
  const stepSpeed = pair ? sizeStepSpeed(pair.from, pair.to) : '';

  const sold = v.machines.filter((h) => (h.generation ?? 'current') === 'current');
  const machineRows = v.machines.map(sizeMachineRow).join('\n');
  const modelRows = v.most.fits.map((m) => sizeModelRow(m, v, refView)).join('\n');
  const speeds = v.most.fits.map((m) => shownTps(rowFor(refView, m)));

  const ctxRows = CTX_STEPS.map(
    (c) => `<tr>
  <th>${ctxLabel(c)}${c === CTX ? ' <span class="dim">default</span>' : ''}</th>
  ${v.levels.map((l) => `<td>${fitCount(l.machines[0], c)}</td>`).join('')}
</tr>`,
  ).join('\n');

  // the pay-back, on the cheapest machine at this size that has a price
  const levels = bestUsageLevels(data);
  const heavy = levels[levels.length - 1];
  const payView = v.priced ? computeView({ ...st, hw: v.priced.id, ctx: CTX }, data) : null;
  const payFits = payView ? fitsOf(payView) : [];
  const soonest = v.priced && payView ? quickestPayback(v.priced, payFits, st.usage) : null;
  const soonestHeavy = v.priced && payView ? quickestPayback(v.priced, payFits, heavy.usage) : null;
  const launchPrice = v.priced && (v.priced.generation ?? 'current') === 'previous';

  // A pay-back the machine cannot actually reach is the one figure here that
  // reads well and misleads: where a level of use asks for more than the machine
  // can generate in a day, the figure is for the most it can do, and the page has
  // to say so in the same breath.
  const ceilingNote = (best: { capped: boolean; max: number | null }, usage: number) =>
    best.capped
      ? ` The ${esc(shortHardwareLabel(v.priced!))} cannot generate ${esc(fmtTokens(usage))} tokens in a day${best.max != null ? `; it manages ${esc(fmtTokens(best.max))}` : ''}, so that figure is for the most it can do.`
      : '';
  // Where no machine at this size carries a price, the sum runs backwards: what
  // one would have to cost. See priceToBeat().
  const beat = v.priced ? null : priceToBeat(v.most.example, st.usage);
  const beatHeavy = v.priced ? null : priceToBeat(v.most.example, heavy.usage);
  const unpriced = v.most.example;
  // whole dollars: a price to beat in cents is a precision the sum has not got
  const beatUsd = (usd: number) => esc(fmtUsd(usd, { cents: false }));
  const spans = (b: PriceToBeat) => andList(b.ceilings.map((c) => `${beatUsd(c.usd)} inside ${esc(yearSpan(c.months))}`));
  const beatCap = (b: PriceToBeat, usage: number) =>
    b.capped
      ? ` The ${esc(shortHardwareLabel(unpriced))} cannot generate ${esc(fmtTokens(usage))} tokens in a day${b.max != null ? `; it manages ${esc(fmtTokens(b.max))}` : ''}, so those are the figures for the most it can do.`
      : '';

  const payback = !v.priced
    ? beat
      ? `<p>No machine here with ${gb} GB has a published price, so this page cannot say what one pays back. It can say what one would have to cost. At ${esc(fmtTokens(st.usage))} tokens a day the model that saves the most of the ${v.most.fits.length} the <a href="/hardware/${esc(unpriced.id)}/">${esc(shortHardwareLabel(unpriced))}</a> holds is <a href="/models/${esc(beat.model.id)}/">${esc(beat.model.display_name)}</a>, at ${esc(fmtUsd(beat.saving, { cents: true }))} a day against renting the same work, so for the money to come back it would have to cost no more than ${spans(beat)}.${beatCap(beat, st.usage)}${
          beatHeavy && heavy.usage !== st.usage
            ? ` At ${esc(fmtTokens(heavy.usage))} tokens a day, ${esc(lowerFirst(heavy.label))}, it is <a href="/models/${esc(beatHeavy.model.id)}/">${esc(beatHeavy.model.display_name)}</a> at ${esc(fmtUsd(beatHeavy.saving, { cents: true }))} a day, and those figures become ${andList(beatHeavy.ceilings.map((c) => beatUsd(c.usd)))}.${beatCap(beatHeavy, heavy.usage)}`
            : ''
        } Those are prices to beat, not prices anyone has announced.${beatPowerNote(unpriced)} The calculator takes yours: put what you would pay beside the machine and it prices the rest.</p>`
      : `<p>No machine here with ${gb} GB has a published price, so this page cannot say what one pays back, and no price would make it pay back at ${esc(fmtTokens(st.usage))} tokens a day: nothing the ${esc(shortHardwareLabel(unpriced))} holds costs more to rent than the electricity costs to generate. That is an answer rather than a gap, and the calculator says at what level of use it changes.</p>`
    : soonest
      ? `<p>On the <a href="/hardware/${esc(v.priced.id)}/">${esc(hardwareLabel(v.priced))}</a> at ${esc(priceWithScopeText(v.priced))}, the cheapest machine at ${gb} GB with a published price, the model that pays it back soonest at ${esc(fmtTokens(st.usage))} tokens a day is <a href="/models/${esc(soonest.model.id)}/">${esc(soonest.model.display_name)}</a>, in ${esc(fmtDuration(soonest.days))}.${ceilingNote(soonest, st.usage)}${
          soonestHeavy && heavy.usage !== st.usage
            ? ` At ${esc(fmtTokens(heavy.usage))} tokens a day, ${esc(lowerFirst(heavy.label))}, it is <a href="/models/${esc(soonestHeavy.model.id)}/">${esc(soonestHeavy.model.display_name)}</a> in ${esc(fmtDuration(soonestHeavy.days))}.${ceilingNote(soonestHeavy, heavy.usage)}`
            : ''
        }${launchPrice ? ` The ${esc(shortHardwareLabel(v.priced))} is the previous generation, so that price is what it launched at.` : ''}</p>`
      : `<p>On the <a href="/hardware/${esc(v.priced.id)}/">${esc(hardwareLabel(v.priced))}</a> at ${esc(priceWithScopeText(v.priced))}, the cheapest machine at ${gb} GB with a published price, nothing pays the machine back at ${esc(fmtTokens(st.usage))} tokens a day: renting the same work costs less than the machine does. That is an answer rather than a gap, and the calculator says at what level of use it changes.</p>`;

  const body = `<article class="prose">
<h1>What can you run with ${gb} GB of memory?</h1>
<p class="lede">A model does not get the ${gb} GB. ${
    split
      ? `On the ${esc(shortHardwareLabel(v.least.example))} it gets ${fmtGb1(v.least.usable)} and on the ${esc(shortHardwareLabel(v.most.example))} it gets ${fmtGb1(v.most.usable)}, ${why}. That is ${v.least.fits.length === v.most.fits.length ? `${countOfSet(v.least.fits.length, currentModels.length)} current models at ${kctx} of context either way` : `${v.least.fits.length} of the ${currentModels.length} current models at ${kctx} of context on the first and ${v.most.fits.length === currentModels.length ? 'every one of them' : v.most.fits.length} on the second`}`
      : `It gets ${fmtGb1(v.most.usable)} on ${v.machines.length === 1 ? `the one machine here sold with ${gb} GB` : v.machines.length === 2 ? `both machines here sold with ${gb} GB` : `all ${numberWord(v.machines.length)} machines here sold with ${gb} GB`}, ${why}. That holds ${v.most.fits.length === currentModels.length ? `every one of the ${currentModels.length} current models` : `${v.most.fits.length} of the ${currentModels.length} current models`} at ${kctx} of context`
  }${strongest ? `, and the strongest of them is <a href="/models/${esc(strongest.id)}/">${esc(strongest.display_name)}</a>` : ''}.</p>

<div class="answer">
  <div class="answer-row"><span class="answer-k">What a model gets</span><span class="answer-v">${usableSaid(v)} of the ${gb} GB${split ? ', depending on the machine' : ''}. Each machine's page says where the rest goes.</span></div>
  <div class="answer-row"><span class="answer-k">Models that fit at ${kctx}</span><span class="answer-v">${v.least.fits.length === currentModels.length ? `every one of the ${currentModels.length} current ones` : `${fitsSaid(v)} of the ${currentModels.length} current ones`}, at the quantisation this site lists each at.</span></div>
  ${strongest ? `<div class="answer-row"><span class="answer-k">The strongest of them</span><span class="answer-v"><a href="/models/${esc(strongest.id)}/">${esc(strongest.display_name)}</a>, ${esc(lowerFirst(tierName(strongest, data)))}${v.least.strongest && v.least.strongest.id !== strongest.id ? `, and <a href="/models/${esc(v.least.strongest.id)}/">${esc(v.least.strongest.display_name)}</a> on the machines that hand over less` : ''}.</span></div>` : ''}
  ${v.priced ? `<div class="answer-row"><span class="answer-k">Cheapest machine at this size</span><span class="answer-v"><a href="/hardware/${esc(v.priced.id)}/">${esc(hardwareLabel(v.priced))}</a> at ${esc(priceWithScopeText(v.priced))}${launchPrice ? ', which is what it launched at' : ''}.</span></div>` : `<div class="answer-row"><span class="answer-k">Cheapest machine at this size</span><span class="answer-v">No machine here with ${gb} GB has a published price yet.</span></div>`}
</div>

<p><a class="cta" href="${esc(cta)}">Run the numbers on ${strongest ? `${esc(strongest.display_name)} at ${gb} GB` : `${gb} GB`}</a></p>

<h2>The machines sold with ${gb} GB</h2>
<p>${v.machines.length === 1 ? `One machine here comes with ${gb} GB, and the fourth column is what it holds at ${kctx} of context: the number its own page prints.` : `There are ${numberWord(v.machines.length)} machines here with ${gb} GB${split ? ', and what they hand a model is not the same figure' : ', and each hands a model the same amount'}. The fourth column is what each one holds at ${kctx} of context, and it is the number that machine's own page prints.`}${sold.length ? '' : ` No machine on sale here comes with ${gb} GB any more.`}</p>
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>What a model gets</th><th>Price</th><th>Models it holds at ${kctx}</th><th>Strongest of them</th><th></th></tr></thead>
<tbody>${machineRows}</tbody>
</table>`, { fig: 1, labels: { 2: 'Price', 3: 'Models', 4: 'Strongest' } })}
<p class="note">List prices, and the memory each maker publishes. A machine marked <i>previous</i> is one that is no longer sold, priced at what it launched at. ${cardScopeNote(v.machines, v.machines.some((h) => h.price_scope === 'card_only') ? data : undefined)}</p>

<h2>Models that fit in ${gb} GB</h2>
<p>Every current model ${v.machines.length === 1 ? `the one ${gb} GB machine here holds` : split ? `the roomiest ${gb} GB machine here holds` : `a ${gb} GB machine here holds`} at ${kctx} of context, strongest first. The third column is the whole job at once: the weights plus the cache for ${kctx} of context. The fourth says how many of the machines at this size have room for it, which is the part a size on its own cannot tell you. Speeds are on the ${esc(refLabel)}, the machine this list is cut from${(v.reference.generation ?? 'current') === 'previous' ? ', which is no longer sold' : ''}; speed follows memory bandwidth rather than memory size, so another machine at ${gb} GB runs the same model at its own rate, and <a href="/hardware/${esc(v.reference.id)}/">its page</a> gives every one of them.</p>
${stack(`<table class="board">
<thead><tr><th>Model</th><th>Parameters</th><th>Needs at ${kctx}</th><th>Machines at ${gb} GB</th><th>Speed on the ${esc(refLabel)}</th><th></th></tr></thead>
<tbody>${modelRows}</tbody>
</table>`, { fig: 2, labels: { 1: 'Parameters', 3: 'Machines', 4: 'Speed' } })}
${hostedSpeedLine(speeds, data) ? `<p class="note">${hostedSpeedLine(speeds, data)}</p>` : ''}
<p class="note">Superseded models are left out of the count, because what a machine is worth buying for is what you would run on it today; <a href="/leaderboard/">the leaderboard</a> ranks every model this site lists, older ones included. <a href="${esc(SECTIONS.weightsAndCache)}">Where the cache figure comes from</a> is one section of the memory guide.</p>${precisionLines(gb, v)}

${step && pair ? `<h2>What ${pair.to.gb} GB adds over ${pair.from.gb} GB</h2>
<p>The machine here with ${pair.to.gb} GB that hands a model the most of it is the <a href="/hardware/${esc(pair.to.most.example.id)}/">${esc(shortHardwareLabel(pair.to.most.example))}</a>, at ${fmtGb1(pair.to.most.usable)}, and it holds ${countOfSet(pair.to.most.fits.length, currentModels.length)}. At ${pair.from.gb} GB the most is ${fmtGb1(pair.from.most.usable)}, on the <a href="/hardware/${esc(pair.from.most.example.id)}/">${esc(shortHardwareLabel(pair.from.most.example))}</a>, holding ${pair.from.most.fits.length}. ${
    step.gained.length
      ? `The step adds ${modelLinks(step.gained)}.`
      : 'Nothing new fits. What the step buys is a longer window and room to work, not a model that was out of reach.'
  }${
    step.lost.length
      ? ` It also gives up ${modelLinks(step.lost)}: the larger number on the box hands a model less here, which is why the column to read is what a model gets rather than what the box says.`
      : ''
  }${
    pair.to.most.strongest && pair.from.most.strongest
      ? pair.to.most.strongest.id === pair.from.most.strongest.id
        ? ` The strongest either way is <a href="/models/${esc(pair.from.most.strongest.id)}/">${esc(pair.from.most.strongest.display_name)}</a>.`
        : ` The strongest goes from <a href="/models/${esc(pair.from.most.strongest.id)}/">${esc(pair.from.most.strongest.display_name)}</a> to <a href="/models/${esc(pair.to.most.strongest.id)}/">${esc(pair.to.most.strongest.display_name)}</a>.`
      : ''
  }</p>
${pair.to.priced && pair.from.priced ? `<p>The cheapest machine at ${pair.to.gb} GB is the <a href="/hardware/${esc(pair.to.priced.id)}/">${esc(hardwareLabel(pair.to.priced))}</a> at ${esc(priceWithScopeText(pair.to.priced))}. The cheapest at ${pair.from.gb} GB is the <a href="/hardware/${esc(pair.from.priced.id)}/">${esc(hardwareLabel(pair.from.priced))}</a> at ${esc(priceWithScopeText(pair.from.priced))}${(pair.to.priced.price_scope === 'card_only') === (pair.from.priced.price_scope === 'card_only') && pair.to.priced.price_usd! > pair.from.priced.price_usd! ? `, so the step costs ${fmtUsd(pair.to.priced.price_usd! - pair.from.priced.price_usd!)}` : pair.to.priced.price_usd! < pair.from.priced.price_usd! ? ', so the larger size is the cheaper of the two here' : ''}.${(pair.to.priced.price_scope === 'card_only') !== (pair.from.priced.price_scope === 'card_only') ? ' One of those two is a card and the other is a whole computer, so the gap between them is not the price of the step.' : ''}</p>` : ''}${stepSpeed ? `\n${stepSpeed}` : ''}
<p class="note">Both sides are read off the machine at each size that hands a model the most, so the comparison is the best case against the best case${stepSpeed ? ' for room, which is not the same as the best case for speed' : ''}. The table above has every machine at ${gb} GB and what each of them holds.</p>` : ''}

<h2>How much context ${gb} GB leaves room for</h2>
<p>The cache grows with the window you ask for, so the same machine holds fewer models the longer the context. ${split ? `One column here for each amount a ${gb} GB machine hands over.` : `Every machine at this size hands a model ${fmtGb1(v.most.usable)}, so one column covers all of them.`} A model is counted only where its own context ceiling reaches that far.</p>
<table class="board compare">
<thead><tr><th>Context</th>${v.levels.map((l) => `<th>${fmtGb1(l.usable)} to a model<span class="c-quant">${esc(shortHardwareLabel(l.example))}</span></th>`).join('')}</tr></thead>
<tbody>${ctxRows}</tbody>
</table>
<p class="note">Counted over the ${currentModels.length} current models, at the quantisation each is listed at and with the cache at 16 bits. The calculator has a switch for a smaller cache, which changes both what fits and how fast a long window runs.</p>

<h2>Does a ${gb} GB machine pay for itself?</h2>
${payback}
<p>The sum is the same everywhere on this site: what the same work costs to rent, less what the electricity costs to generate it, against the price of the machine. <a href="/best/">The best buys</a> rank the quickest pay-back at every level of use, and <a href="/cost-per-month/">what it costs a month</a> puts the machine and the API bill in the same shape.</p>
<p><a class="cta" href="${esc(cta)}">Put your own usage in</a></p>

<p class="note">Every figure is at ${kctx} of context unless the row says otherwise, with the cache at 16 bits and each model at the quantisation this site lists it at. Weights are the published file sizes on each model's page, and the cache is worked out from the architecture recorded there. What a model gets is the memory the GPU can address, which each machine's page explains. Speeds say whether anybody measured them; where they were not, they are worked out from memory bandwidth. To change the context, the quantisation or the price you would pay, <a href="${esc(calcLink({}, data))}">open the calculator</a>. ${sizeNeighbourLine(gb)} <a href="/how-much-memory/">The memory guide</a> has the ladder in full.</p>
</article>`;

  return pageShell(
    {
      title: titleOf([
        `What LLM can you run with ${gb} GB of memory?`,
        `What can you run with ${gb} GB?`,
      ]),
      description: descOf([
        `${fitsSaidOpening(v)} current models fit at ${kctx} of context. What a model really gets from ${gb} GB, the machines that come with it, and what each one holds.`,
        `${fitsSaidOpening(v)} current models fit at ${kctx} of context. What a model really gets from ${gb} GB, and the machines that come with it.`,
        `What fits in ${gb} GB at ${kctx} of context, machine by machine.`,
      ]),
      canonical: memorySizePath(gb),
      ogImage: MEMORY_CARD,
      crumbs: [
        { href: '/', label: 'Sunk Cost' },
        { href: '/how-much-memory/', label: 'How much memory' },
        { href: '#', label: `${gb} GB` },
      ],
    },
    body,
    data,
  );
}

/* ---------------------------- graphics cards ---------------------------- */

/**
 * One card, with everything the page says about it: what it holds, its strongest
 * model, and the complete computer nearest it in price.
 */
function gpuRow(hw: Hardware) {
  const view = computeView({ ...defaultState(data), hw: hw.id }, data);
  const fits = fitsOf(view);
  const strongest = fits.filter((r) => r.model.frontier_equivalent?.score != null)[0] ?? fits[0] ?? null;
  const rival = nearestCompleteComputer(hw, data);
  return { hw, fits, strongest, rival, rivalFits: rival ? fitCount(rival, CTX) : 0 };
}

/**
 * The model on a card that pays for the card soonest at one level of use, which
 * is not always its strongest: a big model saves more per token, a small one is
 * quick enough to get through the day's work at all. Where the card cannot
 * generate what the level asks for, the figure is for the most it can do, and it
 * carries the same marker the head-to-heads use.
 */
function quickestPayback(hw: Hardware, fits: ModelRow[], usage: number) {
  let best: { model: Model; days: number; capped: boolean; max: number | null } | null = null;
  for (const r of fits) {
    const v = computeView({ ...defaultState(data), hw: hw.id, model: r.model.id, usage }, data);
    if (!v.calc || v.calc.breakevenDays == null) continue;
    if (!best || v.calc.breakevenDays < best.days)
      best = { model: r.model, days: v.calc.breakevenDays, capped: v.capacity.capped, max: v.capacity.maxTokensPerDay ?? null };
  }
  return best;
}

/**
 * The electricity in a price to beat is the one figure in it that is borrowed:
 * neither unpriced machine has been metered, so the draw is a stand-in, and the
 * figures lean on it as every pay-back on this site does.
 */
const beatPowerNote = (hw: Hardware) =>
  hw.load_watts_status === 'stand_in' && hw.load_watts != null
    ? ` The ${hw.load_watts} W the electricity is priced at is a stand-in: nobody has put a meter on the ${esc(shortHardwareLabel(hw))}, and <a href="/hardware/${esc(hw.id)}/">its own page</a> says what the figure borrows.`
    : '';

/** A span of ownership in words: the site offers one, two and three years of it. */
const yearSpan = (months: number) => (months === 12 ? 'one year' : `${numberWord(months / 12)} years`);

/**
 * What a machine with no published price would have to cost.
 *
 * Every pay-back figure on this site divides a price by a daily saving, so the
 * two machines here that are announced and not priced have always been given
 * the same non-answer: the sum cannot be done. It can be done the other way
 * round. The saving needs the model, the machine's speed and its power draw and
 * nothing else, so a span of ownership gives the most the machine could cost
 * and still come back inside it — the one figure a reader waiting on the price
 * can use, and the site's own formula with the unknown left where it is.
 *
 * The model is the one that saves the most in a day, which is what the sentence
 * naming it says and, at prices held flat, the model that would pay the machine
 * back soonest at any price: the same rule quickestPayback() applies where there
 * is a price to divide.
 */
interface PriceToBeat {
  model: Model;
  /** what running it saves in a day against renting the same work */
  saving: number;
  /** the most the machine could cost and still come back inside each span */
  ceilings: { months: number; usd: number }[];
  /** the middle span of the three, which is the one a sentence leads with */
  middle: { months: number; usd: number };
  capped: boolean;
  max: number | null;
}

function priceToBeat(hw: Hardware, usage: number): PriceToBeat | null {
  if (hw.price_usd != null) return null;
  // computeView refuses the sum without a price, and the saving does not depend
  // on one, so it is taken with the price set to nothing and never read back.
  const st = { ...defaultState(data), hw: hw.id, ctx: CTX, usage, price: 0 };
  const days = (months: number) => (months / 12) * DAYS_PER_YEAR;
  let best: PriceToBeat | null = null;
  for (const r of fitsOf(computeView(st, data))) {
    const view = computeView({ ...st, model: r.model.id }, data);
    const c = view.calc;
    if (!c || c.dailySaving <= 0) continue;
    const ceilings = SPREAD_MONTHS.map((months) => ({
      months,
      usd: cumulativeSaving(c.cloudCostPerDay, c.localCostPerDay, c.apiDeclinePerYear, days(months)),
    }));
    const middle = ceilings[Math.min(1, ceilings.length - 1)];
    if (best && c.dailySaving <= best.saving) continue;
    best = {
      model: r.model,
      saving: c.dailySaving,
      ceilings,
      middle,
      capped: view.capacity.capped,
      max: view.capacity.maxTokensPerDay ?? null,
    };
  }
  return best;
}

/**
 * "Best GPU for local LLMs" is asked as a ranking question, and this data answers
 * it as a memory question first: a model runs on a card or it does not, and what
 * decides that is whether the weights and the cache fit in the card's memory at
 * once. Speed comes second and follows the bandwidth. So the page is built from
 * what each card holds rather than from a verdict, and the two things a card's
 * price does not include — the computer around it, and whether the money ever
 * comes back — get a section each rather than a footnote.
 */
function gpuPage(): string {
  const st = defaultState(data);
  const kctx = ctxLabel(CTX);
  const cards = graphicsCards(data);
  const rows = cards.map(gpuRow);
  const levels = bestUsageLevels(data);

  // the page's own answer: the strongest open model any card here holds, and the
  // cheapest card that holds it. Both are read out of the data rather than named,
  // so a new card or a new model moves the sentence rather than dating it.
  const heldByACard = new Set(rows.flatMap((r) => r.fits.map((f) => f.model.id)));
  const scored = currentModels
    .filter((m) => m.frontier_equivalent?.score != null)
    .sort((a, b) => b.frontier_equivalent!.score! - a.frontier_equivalent!.score!);
  const ceiling = scored.find((m) => heldByACard.has(m.id)) ?? null;
  const cheapestForCeiling = ceiling
    ? [...rows].filter((r) => r.fits.some((f) => f.model.id === ceiling.id)).sort((a, b) => a.hw.price_usd! - b.hw.price_usd!)[0]
    : null;
  const dearest = [...rows].sort((a, b) => b.hw.price_usd! - a.hw.price_usd!)[0];
  // what the money above that cheapest card actually buys, which is the page's
  // second answer: more models and more speed, not a better model
  const ceilingRow = (r: typeof rows[number]) => r.fits.find((f) => f.model.id === ceiling?.id) ?? null;

  // the models no card here holds, which is where the memory answer stops
  const missed = scored.filter((m) => !heldByACard.has(m.id));
  const best = scored[0] ?? null;
  const bestRunner = best
    ? cheapestPerFamily(runnersFor(best, data)).slice().sort((a, b) => a.hw.price_usd! - b.hw.price_usd!)[0] ?? null
    : null;

  const perGb = rows.map((r) => ({ r, gb: pricePerUsableGb(r.hw)! })).sort((a, b) => a.gb - b.gb);
  const completePerGb = buyable
    .filter((h) => h.price_scope !== 'card_only')
    .map((h) => ({ h, gb: pricePerUsableGb(h)! }))
    .sort((a, b) => a.gb - b.gb)[0];

  const sideBySide = rows
    .map(({ hw, fits, strongest }) => `<tr>
  <td class="c-hw"><a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a></td>
  <td>${strongest ? `<a class="dim" href="${esc(calcLink({ hw: hw.id, model: strongest.model.id }, data))}">${fmtUsd(hw.price_usd)}</a>` : fmtUsd(hw.price_usd)}<span class="c-quant">card only${hw.generation === 'previous' ? ', at launch' : ''}</span></td>
  <td>${fmtGb1(hw.usable_memory_gb)}</td>
  <td>${hw.memory_bandwidth_gbs ? `${fmtNum(hw.memory_bandwidth_gbs, 0)} GB/s` : '<span class="dim">unknown</span>'}</td>
  <td><b>${fits.length}</b> <span class="dim">of ${currentModels.length}</span></td>
  <td class="c-model">${strongest ? `<a href="/models/${esc(strongest.model.id)}/">${esc(strongest.model.display_name)}</a> <span class="dim">${esc(tierName(strongest.model, data))}</span>` : '<span class="dim">none of them</span>'}</td>
  <td>${speedWithBasis(strongest)}</td>
</tr>`)
    .join('');

  const moneyRows = rows
    .map(({ hw, fits, rival, rivalFits }) => `<tr>
  <td class="c-hw"><a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a> <span class="dim">${fmtUsd(hw.price_usd)}, card only</span></td>
  <td>${fmtGb1(hw.usable_memory_gb)}</td>
  <td><b>${fits.length}</b></td>
  <td class="c-hw">${rival ? `<a href="/hardware/${esc(rival.id)}/">${esc(shortHardwareLabel(rival))}</a> <span class="dim">${fmtUsd(rival.price_usd)}</span>` : '<span class="dim">nothing near that price</span>'}</td>
  <td>${rival ? fmtGb1(rival.usable_memory_gb) : '—'}</td>
  <td>${rival ? `<b>${rivalFits}</b>` : '—'}</td>
</tr>`)
    .join('');

  // pay-back, per card, at the levels of use the calculator names. Each cell is the
  // model on that card that gets there soonest, which is the buyer's best case.
  const pay = rows.map(({ hw, fits }) => ({
    hw,
    cells: levels.map((l) => ({ level: l, best: quickestPayback(hw, fits, l.usage) })),
  }));
  const capped = pay.flatMap((p) => p.cells.filter((c) => c.best?.capped).map((c) => ({ hw: p.hw, ...c })));
  const payRows = pay
    .map(({ hw, cells }) => {
      // the model rarely changes down a row; where it does, the cell says which one
      const lead = cells[cells.length - 1]?.best?.model ?? cells.find((c) => c.best)?.best?.model ?? null;
      return `<tr>
  <td class="c-hw"><a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a></td>
  <td class="c-model">${lead ? `<a href="/models/${esc(lead.id)}/">${esc(lead.display_name)}</a>` : '<span class="dim">nothing it holds</span>'}</td>
  ${cells
    .map(({ level, best: b }) => `<td>${
      b == null
        ? '<span class="dim">never</span>'
        : `${esc(fmtDuration(b.days))}${b.capped ? '<span class="c-quant">its ceiling</span>' : ''}${lead && b.model.id !== lead.id ? `<span class="c-quant">on ${holdHyphens(b.model.display_name)}</span>` : ''}`
    }</td>`)
    .join('')}
</tr>`;
    })
    .join('');

  const soonest = pay
    .map((p) => ({ hw: p.hw, cell: p.cells[p.cells.length - 1] }))
    .filter((x) => x.cell?.best)
    .sort((a, b) => a.cell.best!.days - b.cell.best!.days)[0];
  const top = levels[levels.length - 1];

  const body = `<article class="prose">
<h1>Which graphics card should you buy for local LLMs?</h1>
<p class="lede">Memory decides what you can run; bandwidth decides how fast it runs. ${sentenceCase(numberWord(cards.length))} cards are priced here, from ${fmtUsd(perGb[0].r.hw.price_usd)} to ${fmtUsd(dearest.hw.price_usd)} for the card alone, and they are closer together than that gap suggests.${
    ceiling && cheapestForCeiling
      ? ` The strongest open model any of them holds is ${esc(ceiling.display_name)}, and the cheapest card that holds it is the ${esc(shortHardwareLabel(cheapestForCeiling.hw))} at ${fmtUsd(cheapestForCeiling.hw.price_usd)}, card only. The ${esc(shortHardwareLabel(dearest.hw))} at ${fmtUsd(dearest.hw.price_usd)} runs more models and runs them faster. It does not run a better one.`
      : ''
  }</p>

<div class="answer">
  <div class="answer-row"><span class="answer-k">What decides it</span><span class="answer-v">Memory first: the weights and the cache for your context window have to fit in the card at the same time. Bandwidth second: it sets the speed.</span></div>
  ${ceiling && cheapestForCeiling ? `<div class="answer-row"><span class="answer-k">Best model a card runs</span><span class="answer-v"><a href="/models/${esc(ceiling.id)}/">${esc(ceiling.display_name)}</a>, ${esc(tierName(ceiling, data))}. ${sentenceCase(numberWord(rows.filter((r) => r.fits.some((f) => f.model.id === ceiling.id)).length))} of the ${numberWord(cards.length)} cards hold it at ${kctx} context, the cheapest being the <a href="/hardware/${esc(cheapestForCeiling.hw.id)}/">${esc(shortHardwareLabel(cheapestForCeiling.hw))}</a> at ${fmtUsd(cheapestForCeiling.hw.price_usd)}, card only.</span></div>` : ''}
  ${best && bestRunner ? `<div class="answer-row"><span class="answer-k">Best open model there is</span><span class="answer-v"><a href="/models/${esc(best.id)}/">${esc(best.display_name)}</a>, ${fmtGb(best.weights_gb)} of weights. No card here holds it. The cheapest machine that does is the <a href="/hardware/${esc(bestRunner.hw.id)}/">${esc(hardwareLabel(bestRunner.hw))}</a> at ${fmtUsd(bestRunner.hw.price_usd)}.</span></div>` : ''}
  ${soonest ? `<div class="answer-row"><span class="answer-k">Does one pay for itself</span><span class="answer-v">Not at ordinary use. At ${fmtTokens(top.usage)} tokens a day — ${esc(top.label)} — the quickest here is the ${esc(shortHardwareLabel(soonest.hw))}, in ${esc(fmtDuration(soonest.cell.best!.days))} on ${esc(soonest.cell.best!.model.display_name)}${
    soonest.cell.best!.model.id !== ceiling?.id ? ' — the cheapest card working a small model, not the best card working a good one' : ''
  }.</span></div>` : ''}
</div>

${ceiling && cheapestForCeiling ? `<p><a class="cta" href="${esc(calcLink({ hw: cheapestForCeiling.hw.id, model: ceiling.id }, data))}">Run the numbers on the ${esc(shortHardwareLabel(cheapestForCeiling.hw))} with ${esc(ceiling.display_name)}</a></p>` : ''}

<h2>Every card here, side by side</h2>
<p>What each one holds at ${kctx} context, counted against the ${currentModels.length} current models, with the strongest of them and how fast it runs. Each price opens the calculator on that card and that model.</p>
${stack(`<table class="board">
<thead><tr><th>Card</th><th>Price</th><th>Usable memory</th><th>Bandwidth</th><th>Models it runs</th><th>Strongest of them</th><th>Speed on it</th></tr></thead>
<tbody>${sideBySide}</tbody>
</table>`, { fig: 4, labels: { 2: 'Usable', 5: 'Strongest', 6: 'Speed' } })}
<p class="note">Prices are the card on its own: none of them includes the computer you put it in. ${
    sentenceCase(numberWord(rows.filter((r) => r.hw.generation === 'previous').length))
  } of the ${numberWord(cards.length)} are previous-generation cards priced at what they launched at, which is not what you would pay for one today — each card's own page says what to enter instead. Usable memory is what a model gets after the card's own overhead, and speed is on the strongest model in the row, so the column is not a race between equals.</p>

<h2>Memory is the gate</h2>
<p>A card runs a model or it does not, and nothing about the card changes that except how much memory it has. ${
    ceiling ? `${esc(ceiling.display_name)} is ${fmtGb(ceiling.weights_gb)} of weights before a single token of context, and the cache on top grows with every token you keep.` : ''
  } That sum, and not the price, is what puts a model on a card. <a href="${SECTIONS.weightsAndCache}">How the two add up</a> is a page of its own.</p>
${
    missed.length && best && bestRunner
      ? `<p>It is also where these cards stop. ${sentenceCase(numberWord(missed.length))} of the ${scored.length} current models with an index score fit none of the ${numberWord(cards.length)} cards, and ${(() => {
        let n = 0;
        while (n < scored.length && !heldByACard.has(scored[n].id)) n++;
        const names = scored.slice(0, Math.max(n, 1)).map((m) => `<a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a>`);
        const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
        return n > 1
          ? `the ${numberWord(n)} strongest current models here are among them: ${list}`
          : `the strongest current model here is one of them: ${list}`;
      })()}. The dearest card on the list, ${fmtGb1(dearest.hw.usable_memory_gb)} of memory for ${fmtUsd(dearest.hw.price_usd)}, holds none of them either. For a model that size you are buying unified memory instead: ${esc(best.display_name)} runs on the <a href="/hardware/${esc(bestRunner.hw.id)}/">${esc(hardwareLabel(bestRunner.hw))}</a> at ${fmtUsd(bestRunner.hw.price_usd)}, and on nothing cheaper.</p>`
      : ''
  }

<h2>Bandwidth is the speed</h2>
<p>Once a model fits, the card reads every active weight for every token it writes, so tokens a second tracks memory bandwidth more closely than anything else on the spec sheet.${
    ceiling && cheapestForCeiling
      ? (() => {
          const fastest = [...rows].filter((r) => ceilingRow(r)).sort((a, b) => (shownTps(ceilingRow(b)) ?? 0) - (shownTps(ceilingRow(a)) ?? 0))[0];
          const cheap = ceilingRow(cheapestForCeiling);
          const fast = ceilingRow(fastest);
          if (!cheap || !fast || fastest.hw.id === cheapestForCeiling.hw.id) return '';
          return ` On ${esc(ceiling.display_name)} the ${esc(shortHardwareLabel(fastest.hw))} does ${speedWithBasis(fast)} at ${fmtNum(fastest.hw.memory_bandwidth_gbs!, 0)} GB/s, against ${speedWithBasis(cheap)} for the ${esc(shortHardwareLabel(cheapestForCeiling.hw))} at ${fmtNum(cheapestForCeiling.hw.memory_bandwidth_gbs!, 0)} GB/s. Same model, same context, ${fmtNum((fastest.hw.memory_bandwidth_gbs! / cheapestForCeiling.hw.memory_bandwidth_gbs!), 1)}× the bandwidth.`;
        })()
      : ''
  }</p>
<p>Every speed on this page is estimated rather than measured, but not out of thin air: each card's estimate is calibrated against that card's own measured llama.cpp runs, which are listed with their sources on its page. Estimates for small models run high, so read them as an upper bound rather than a promise.</p>

<h2>What the same money buys with a computer around it</h2>
<p>A card's price here buys the card. You still need the machine it goes in, and this site does not guess at what you would build, so every figure above leaves that cost out. What it can show is what the same money already holds when the computer comes with it. Each card is set against the complete machine nearest it in price, with both prices printed, so a near miss is visible rather than smoothed over.</p>
${stack(`<table class="board">
<thead><tr><th>Card</th><th>Its memory</th><th>Models</th><th>Nearest complete computer</th><th>Its memory</th><th>Models</th></tr></thead>
<tbody>${moneyRows}</tbody>
</table>`, { fig: 2, labels: { 1: 'Card memory', 3: 'Computer', 4: 'Its memory', 5: 'Its models' } })}
${(() => {
    // where the money already buys more models with a computer attached, which is
    // the only reading of this table that changes a decision
    const beaten = rows.filter((r) => r.rival && r.rivalFits > r.fits.length);
    if (!beaten.length) return '';
    const worst = [...beaten].sort((a, b) => b.rivalFits - b.fits.length - (a.rivalFits - a.fits.length))[0];
    const gap = worst.hw.price_usd! - worst.rival!.price_usd!;
    return `<p>On ${numberWord(beaten.length)} of the ${numberWord(cards.length)} the complete computer holds more models than the card does: the ${beaten
      .map((r) => `${esc(shortHardwareLabel(r.rival!))} holds ${r.rivalFits} where the ${esc(shortHardwareLabel(r.hw))} holds ${r.fits.length}`)
      .join(', and the ')}. The widest gap is the ${esc(shortHardwareLabel(worst.hw))}: ${worst.rivalFits - worst.fits.length} models fewer than the ${esc(shortHardwareLabel(worst.rival!))}, which costs ${
      gap > 0 ? `${fmtUsd(gap, { cents: false })} less` : gap < 0 ? `${fmtUsd(-gap, { cents: false })} more` : 'the same'
    } and is a computer rather than a part for one. What the card has instead is bandwidth: ${fmtNum(worst.hw.memory_bandwidth_gbs!, 0)} GB/s against ${fmtNum(worst.rival!.memory_bandwidth_gbs!, 0)} GB/s.</p>`;
  })()}
<p>Per gigabyte, most of these cards are the expensive way round. ${
    perGb.length && completePerGb
      ? `The ${esc(shortHardwareLabel(perGb[0].r.hw))} is ${fmtUsd(perGb[0].gb, { cents: false })} for each usable gigabyte and the ${esc(shortHardwareLabel(perGb[perGb.length - 1].r.hw))} is ${fmtUsd(perGb[perGb.length - 1].gb, { cents: false })}. The cheapest gigabyte in a complete computer is the <a href="/hardware/${esc(completePerGb.h.id)}/">${esc(hardwareLabel(completePerGb.h))}</a> at ${fmtUsd(completePerGb.gb, { cents: false })}, and it arrives with the computer attached. ${(() => {
          const under = perGb.filter((x) => x.gb < completePerGb.gb);
          return under.length
            ? `${sentenceCase(numberWord(under.length))} card${under.length === 1 ? '' : 's'} beat${under.length === 1 ? 's' : ''} that — ${under.map((x) => `the ${esc(shortHardwareLabel(x.r.hw))} at ${fmtUsd(x.gb, { cents: false })}` ).join(', ')} — and ${under.length === 1 ? 'it is the smallest card here' : 'they are the smallest cards here'}.`
            : 'No card here beats it.';
        })()} Divide the price by the usable memory yourself: the two figures are in the tables above.`
      : ''
  }${(() => {
    const fastest = buyable
      .filter((h) => h.price_scope !== 'card_only' && h.memory_bandwidth_gbs != null)
      .sort((a, b) => b.memory_bandwidth_gbs! - a.memory_bandwidth_gbs! || a.price_usd! - b.price_usd!)[0];
    if (!fastest) return '';
    const over = rows.filter((r) => (r.hw.memory_bandwidth_gbs ?? 0) > fastest.memory_bandwidth_gbs!);
    if (!over.length)
      return ` What the cards give back is speed, but not on this list: every one of them reads memory more slowly than the <a href="/hardware/${esc(fastest.id)}/">${esc(hardwareLabel(fastest))}</a> at ${fmtNum(fastest.memory_bandwidth_gbs!, 0)} GB/s.`;
    return ` What a card gives back is bandwidth, and only at the top of the range: ${numberWord(over.length)} of the ${numberWord(cards.length)} read memory faster than any complete computer here, at ${fmtNum(Math.max(...over.map((r) => r.hw.memory_bandwidth_gbs!)), 0)} GB/s against ${fmtNum(fastest.memory_bandwidth_gbs!, 0)} GB/s for the <a href="/hardware/${esc(fastest.id)}/">${esc(hardwareLabel(fastest))}</a>. The other ${numberWord(cards.length - over.length)} are slower than that machine.`;
  })()}</p>

<h2>How much use it takes for a card to pay for itself</h2>
<p>Everything above is at ${fmtTokens(st.usage)} tokens a day. Pay-back moves with how hard you work a machine, so here is each card at the ${numberWord(levels.length)} levels of use the calculator names, on whichever model it holds that gets there soonest. The levels run from ${esc(levels[0].label)} to ${esc(top.label)}.</p>
${stack(`<table class="board">
<thead><tr><th>Card</th><th>Soonest on</th>${levels.map((l) => `<th>${fmtTokens(l.usage)} a day</th>`).join('')}</tr></thead>
<tbody>${payRows}</tbody>
</table>`, { fig: levels.length + 1, labels: { 1: 'Soonest on' } })}
${
    capped.length
      ? `<p class="note">${capped.length === 1 ? 'One figure is' : `${numberWord(capped.length)} figures are`} marked as a ceiling: the card cannot generate what that level asks for, so the figure is for the most it can do rather than for the whole of what was asked. The ${esc(shortHardwareLabel(capped[0].hw))} manages at most ${capped[0].best!.max != null ? fmtTokens(capped[0].best!.max!) : 'less than the row asks for'} tokens a day on that model.</p>`
      : ''
  }
<p class="note">These are the best case for each card and they still run to years at anything short of constant use, because the pay-back is against renting the same model from an API, and the small models a card holds are the cheap ones to rent. The card price is also the whole of the outlay here, so a real build pays back later than the table says. For the same question asked the other way round — which machine pays back soonest at a level of use — see <a href="/best/">best buys by usage</a>.</p>

<p class="note">Every figure is at ${kctx} context and at the quantisation named on each model's page, with ${st.ratio}:1 input to output, $${esc(String(data.defaults.electricity.default_price_per_kwh_usd))} per kWh and today's API prices held flat. Models counted are the ${currentModels.length} current ones, the same set every machine page counts. Card prices are list or launch prices for the card alone, read on ${esc(data.defaults.data_last_checked)}, with the source on each card's page. Set two cards against each other in <a href="/compare/">the head-to-heads</a>, rank the models themselves on <a href="/leaderboard/">the leaderboard</a>, or <a href="${esc(calcLink({}, data))}">open the calculator</a> and enter what you actually paid.</p>
</article>`;

  return pageShell(
    {
      title: titleOf([`Best GPU for local LLMs: what ${numberWord(cards.length)} cards really run`, 'Best GPU for local LLMs']),
      description: descOf([
        `What each graphics card here holds at ${kctx} context, the strongest open model it runs, how fast, and how much use it takes before it pays for itself.`,
        `What each graphics card holds, the strongest model it runs, how fast, and how much use it takes to pay for itself.`,
      ]),
      canonical: '/best-gpu/',
      ogImage: GPU_CARD,
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/best-gpu/', label: 'Which graphics card' }],
    },
    body,
    data,
  );
}

/* ------------------------- model head-to-heads ------------------------- */

function modelComparePage(a: Model, b: Model): string {
  // The two rules that cut these pairs ask different questions, and only one of them
  // needs answering in words: on a generation pair the reader already runs one of the
  // two, so the page owes them what swapping it changes.
  const generation = modelGenerations.get(modelComparePath(a, b)) ?? null;
  // and the fourth rule's own section, for the pairs where the figures are level and the
  // page owes the reader a sentence saying which of them are and which one is not
  const family = modelFamilyPairs.get(modelComparePath(a, b)) ?? null;
  const ra = runnersFor(a, data);
  const rb = runnersFor(b, data);
  const shared = cheapestRunsBoth(a, b, ra, rb);
  const st = defaultState(data);
  const ctx = data.defaults.context.default_tokens;
  const ctxK = Math.round(ctx / 1024);
  // Two of the 47 pairs have no machine in common at 32k, so they skipped the two
  // sections every other comparison carries: the like-for-like table and pay-back
  // across the levels of use. They do meet at a shorter context, and that is the
  // answer someone choosing between them wants, so the race runs there and says so.
  const meeting = shared ? null : meetAtShorterContext(a, b, data);
  const race = shared
    ? { s: shared, ctx, shortened: false }
    : meeting
      ? { s: meeting.shared, ctx: meeting.ctx, shortened: true }
      : null;
  const raceK = Math.round((race?.ctx ?? ctx) / 1024);
  const considered = machinesConsidered(data).length;
  const sa = a.frontier_equivalent?.score ?? null;
  const sb = b.frontier_equivalent?.score ?? null;
  const row = (k: string, x: string, y: string) => `<tr><th>${esc(k)}</th><td>${x}</td><td>${y}</td></tr>`;
  // Both sides or neither: half a comparison is the misleading one. See isRated().
  const capRows =
    isRated(a) && isRated(b)
      ? CAPABILITY_KEYS.map(
          (k) => `<tr><th>${esc(CAP_SHORT[k])}</th><td><span class="dot dot-${a.capabilities[k]}"></span> ${esc(ratingWord[a.capabilities[k]])}</td><td><span class="dot dot-${b.capabilities[k]}"></span> ${esc(ratingWord[b.capabilities[k]])}</td></tr>`,
        ).join('')
      : '';

  // what the model asks of any machine: the same figure the machine head-to-heads
  // print under "Needs at 32k", taken from the fit rather than recomputed
  const needGb = (m: Model, runners: Runner[]) =>
    rowFor(runners[0]?.view ?? computeView({ ...st, model: m.id }, data), m)?.fit.needGb ?? null;

  // a call to action that only offers a machine where one exists
  // a model no machine holds at 32k used to open on whatever machine the calculator
  // starts on, which is one that cannot hold it either. Where the pair meets at a
  // shorter context, the link opens there instead: a configuration that runs.
  const openIn = (m: Model, runners: Runner[]) =>
    runners[0]
      ? { href: calcLink({ hw: runners[0].hw.id, model: m.id }, data), text: `${m.display_name} on the ${shortHardwareLabel(runners[0].hw)}` }
      : meeting
        ? {
            href: calcLink({ hw: meeting.shared.hw.id, model: m.id, ctx: meeting.ctx }, data),
            text: `${m.display_name} on the ${shortHardwareLabel(meeting.shared.hw)} at ${raceK}k of context`,
          }
        : { href: calcLink({ model: m.id }, data), text: `${m.display_name} in the calculator` };
  const modelLink = (m: Model, runners: Runner[]) =>
    `<a href="/models/${esc(m.id)}/">${runners.length ? `every machine that runs ${esc(m.display_name)}` : `what ${esc(m.display_name)} needs`}</a>`;
  const ctaA = openIn(a, ra);
  const ctaB = openIn(b, rb);
  // where both models open on the same machine, naming it twice in one line says nothing twice
  const opensOn = (runners: Runner[]) => runners[0]?.hw.id ?? meeting?.shared.hw.id ?? null;
  if (opensOn(ra) && opensOn(ra) === opensOn(rb))
    ctaB.text = rb[0] ? b.display_name : `${b.display_name} at ${raceK}k of context`;

  // the API bill each model's own work would run up, and the model that price is for:
  // where nobody rents the open one, it is the nearest hosted match and has to say so
  // an open model nobody rents by the token is priced at the nearest hosted match,
  // and a price standing in for another model has to say whose it is
  const apiPriceCell = (m: Model) => {
    const ce = m.cloud_equivalent;
    return `$${ce.input_price_per_mtok} in / $${ce.output_price_per_mtok} out${ce.is_exact_match ? '' : `<span class="c-quant">priced as ${holdHyphens(ce.name)}</span>`}`;
  };
  const apiCell = (m: Model, view: View | undefined) => {
    const c = view?.calc;
    if (!c) return '<span class="dim">unknown</span>';
    const ce = m.cloud_equivalent;
    return `${fmtUsd(c.cloudCostPerMonth)}${ce.is_exact_match ? '' : `<span class="c-quant">priced as ${holdHyphens(ce.name)}</span>`}`;
  };

  const sameStart = !!ra[0] && !!rb[0] && ra[0].hw.id === rb[0].hw.id;

  /**
   * What a shorter context buys, for the pairs that need one. The weights do not
   * move; the cache does, and on these pages the cache is the whole of what put a
   * model out of every machine's reach. Every figure here is printed on its own,
   * so nothing asks the reader to add two rounded numbers and get a third.
   */
  const meetingIntro = (s: SharedMachine, atK: number) => {
    const link = `<a href="/hardware/${esc(s.hw.id)}/">${esc(hardwareLabel(s.hw))}</a>`;
    const have = s.hw.usable_memory_gb;
    const biggest = have != null && machinesConsidered(data).every((h) => (h.usable_memory_gb ?? 0) <= have);
    const sides = [
      { m: a, runners: ra, row: s.rowA },
      { m: b, runners: rb, row: s.rowB },
    ];
    const blocked = sides.filter((x) => !x.runners.length);
    const running = sides.filter((x) => x.runners.length);
    const out: string[] = [];
    for (const x of blocked) {
      const atDefault = needGb(x.m, x.runners);
      const atRace = x.row.fit.needGb;
      if (atDefault == null || atRace == null) continue;
      out.push(
        `${esc(x.m.display_name)} needs ${fmtGb(atDefault)} at ${ctxK}k of context.`,
        biggest
          ? `The biggest machine on this list is the ${link}, and it has ${fmtGb(have)} usable.`
          : `The ${link} has ${fmtGb(have)} usable.`,
        x.m.weights_gb != null
          ? `${esc(x.m.display_name)}'s weights are ${fmtGb(x.m.weights_gb)} of that. The rest is the cache, and the cache is the part that shrinks when you ask for less context: at ${atK}k the model needs ${fmtGb(atRace)}, which that machine holds.`
          : `At ${atK}k of context the model needs ${fmtGb(atRace)} instead, which that machine holds.`,
      );
    }
    out.push(
      running.length === 1
        ? `It already runs ${esc(running[0].m.display_name)}, so at ${atK}k of context one machine here runs both. It costs ${priceWithScope(s.hw)}. The rest of this page is what each model does with it.`
        : `So at ${atK}k of context one machine here runs both: the ${link}, at ${priceWithScope(s.hw)}. The rest of this page is what each model does with it.`,
    );
    return out.join(' ');
  };

  const sideBySide = race
    ? (() => {
        const l = shortHardwareLabel(race.s.hw);
        const intro = race.shortened
          ? meetingIntro(race.s, raceK)
          : sameStart
            ? `The cheapest machine that runs either model is the same one, so this is the pair doing the same work on the same hardware: <a href="/hardware/${esc(race.s.hw.id)}/">${esc(hardwareLabel(race.s.hw))}</a>, at ${priceWithScope(race.s.hw)}.`
            : `The table above gives each model the cheapest machine that runs it, and those are two different machines, so nothing in it is a like-for-like race. The <a href="/hardware/${esc(race.s.hw.id)}/">${esc(hardwareLabel(race.s.hw))}</a> is the cheapest machine here that runs both, so this is the pair doing the same work on the same hardware.`;
        return `<h2>Side by side on the ${esc(l)}${race.shortened ? ` at ${raceK}k of context` : ''}</h2>
<p>${intro}</p>
<table class="board compare">
<thead><tr><th></th><th>${esc(a.display_name)}</th><th>${esc(b.display_name)}</th></tr></thead>
<tbody>
${row(`Speed at ${raceK}k`, speedWithBasis(race.s.rowA), speedWithBasis(race.s.rowB))}
${row('Pay-back on this machine', esc(verdictLine(race.s.a.view)), esc(verdictLine(race.s.b.view)))}
${row('API cost per month', apiCell(a, race.s.a.view), apiCell(b, race.s.b.view))}
</tbody>
</table>
<p><a class="cta" href="${esc(calcLink({ hw: race.s.hw.id, model: a.id, ctx: race.ctx }, data))}">Run ${esc(a.display_name)} on the ${esc(l)}</a> · <a href="${esc(calcLink({ hw: race.s.hw.id, model: b.id, ctx: race.ctx }, data))}">or ${esc(b.display_name)}</a></p>`;
      })()
    : '';

  // the table above prices pay-back at one level of use, and pay-back is the figure
  // that moves most with it: the machine is the same either way, so what changes
  // between the two columns is what the same work costs on an API, and a model the
  // machine is too slow to keep up with stops gaining at its own ceiling
  const usageSection = race
    ? (() => {
        const l = shortHardwareLabel(race.s.hw);
        const levels = bestUsageLevels(data);
        const cells = levels.map((lv) => ({
          level: lv,
          a: computeView({ ...st, hw: race.s.hw.id, model: a.id, usage: lv.usage, ctx: race.ctx }, data),
          b: computeView({ ...st, hw: race.s.hw.id, model: b.id, usage: lv.usage, ctx: race.ctx }, data),
        }));
        const days = (v: View) => v.calc?.breakevenDays ?? null;
        const printed = (v: View) => {
          const d = days(v);
          return d === null ? 'Never pays back' : fmtDuration(d);
        };
        const payCell = (v: View) => `${printed(v)}${v.capacity.capped ? '<span class="c-quant">its ceiling</span>' : ''}`;

        // which model earns the machine back first at each level, and whether that
        // answer holds all the way up. the sentence has to hold against the figures
        // the table prints rather than the days behind them, so two figures that
        // print the same are a draw even where one is a few days ahead
        const never = (side: 'a' | 'b') => cells.every((c) => days(c[side]) === null);
        const sooner = cells.map((c) => {
          const [da, db] = [days(c.a), days(c.b)];
          if (da === null && db === null) return '';
          if (da === null) return b.display_name;
          if (db === null) return a.display_name;
          if (printed(c.a) === printed(c.b)) return '';
          return da < db ? a.display_name : b.display_name;
        });
        const winners = [...new Set(sooner.filter(Boolean))];
        const runs: { who: string; last: number }[] = [];
        sooner.forEach((who, i) => {
          if (who && runs.length && runs[runs.length - 1].who === who) runs[runs.length - 1].last = i;
          else if (who) runs.push({ who, last: i });
        });
        const clean = sooner.every(Boolean);
        // a model that never pays the machine back is not simply the slower of the
        // two to do it, so those pages say what is actually happening
        const turns = never('a') && never('b')
          ? `Neither pays for it at any of those levels, even with agents running most of the day.`
          : !winners.length
            // two models the same size, priced against the same hosted model and running
            // at the same speed print the same figure on every row, and "which of them
            // pays for it sooner changes with the level of use" argued with the table
            ? `Pay-back is the same figure on both at every level of use.`
            : never('a') || never('b')
            ? `${esc(never('a') ? b.display_name : a.display_name)} pays for it sooner at every level of use: ${esc(never('a') ? a.display_name : b.display_name)} never pays for it at all.`
            : clean && runs.length === 1
              ? `${esc(runs[0].who)} pays for it sooner at every level of use, so which of them to run does not turn on how hard you work it.`
              : winners.length === 1
                ? `${esc(winners[0])} is never the slower of the two to pay for it, at any level of use.`
                : clean && runs.length === 2
                  ? `${esc(runs[0].who)} pays for it sooner at every level up to ${fmtTokens(levels[runs[0].last].usage)} tokens a day. Above that ${esc(runs[1].who)} does.`
                  : `Which of them pays for it sooner changes with the level of use.`;

        // where the machine cannot generate what the row asks for on a model, that
        // model's figure is for the most it can do, and the page has to say so
        const ceilings = [a, b]
          .map((m, i) => {
            const over = cells.filter((c) => (i === 0 ? c.a : c.b).capacity.capped);
            const v = over[0] && (i === 0 ? over[0].a : over[0].b);
            return over.length && v ? { name: m.display_name, from: over[0].level.usage, rows: over.length, max: v.capacity.maxTokensPerDay } : null;
          })
          .filter((x): x is { name: string; from: number; rows: number; max: number } => !!x && x.max != null);
        // 5 of these pages cap both models at the same level, where a sentence each
        // would say the same thing twice
        const together = ceilings.length === 2 && ceilings[0].from === ceilings[1].from && ceilings[0].rows === ceilings[1].rows;
        const ceilingLine = ceilings.length
          ? `<p class="note">${
              together
                ? `The ${esc(l)} cannot generate ${fmtTokens(ceilings[0].from)} tokens a day on either model: at most ${fmtTokens(ceilings[0].max)} on ${esc(ceilings[0].name)} and ${fmtTokens(ceilings[1].max)} on ${esc(ceilings[1].name)}. ${ceilings[0].rows === 1 ? 'Both figures on that row are' : `Their figures from ${fmtTokens(ceilings[0].from)} tokens a day up are`} for the most it can do.`
                : ceilings
                    .map((c, i) => `${i === 0 ? `The ${esc(l)} generates` : 'It generates'} at most ${fmtTokens(c.max)} tokens a day on ${esc(c.name)}, so ${c.rows === 1 ? `that column's figure at ${fmtTokens(c.from)} tokens a day is` : `that column's figures from ${fmtTokens(c.from)} tokens a day up are`} for the most it can do, not for the whole of what was asked.`)
                    .join(' ')
            }</p>`
          : '';
        const top = levels[levels.length - 1];

        return `<h2>How much use it takes to pay for the machine</h2>
<p>Everything above is at ${fmtTokens(st.usage)} tokens a day. Pay-back moves with how much you actually run, so here are both models at the five levels of use the calculator names, on the ${esc(l)}${race.shortened ? ` at ${raceK}k of context` : ''}. ${turns}</p>
<table class="board compare">
<thead><tr><th>A day's use</th><th>${esc(a.display_name)}</th><th>${esc(b.display_name)}</th></tr></thead>
<tbody>
${cells
  .map((c) => `<tr><th>${fmtTokens(c.level.usage)}<span class="c-quant">${holdHyphens(c.level.label)}</span></th><td>${payCell(c.a)}</td><td>${payCell(c.b)}</td></tr>`)
  .join('\n')}
</tbody>
</table>
${ceilingLine}
<p><a class="cta" href="${esc(calcLink({ hw: race.s.hw.id, model: a.id, usage: top.usage, ctx: race.ctx }, data))}">Run ${esc(a.display_name)} at ${fmtTokens(top.usage)} tokens a day</a> · <a href="${esc(calcLink({ hw: race.s.hw.id, model: b.id, usage: top.usage, ctx: race.ctx }, data))}">or ${esc(b.display_name)}</a></p>`;
      })()
    : '';

  // fit turns on memory, so one model's list of machines is nearly always a
  // superset of the other's; whichever way round it falls, this is what the
  // difference in footprint costs you at the till
  const onlyA = runsOnlyThere(ra, rb);
  const onlyB = runsOnlyThere(rb, ra);
  const [wider, narrower, only] = onlyA.length >= onlyB.length ? [a, b, onlyA] : [b, a, onlyB];
  const shownRunners = only.slice(0, 6);
  const needWider = needGb(wider, wider === a ? ra : rb);
  const needNarrower = needGb(narrower, narrower === a ? ra : rb);
  const needLine = needWider != null && needNarrower != null
    ? `${esc(wider.display_name)} needs ${fmtGb(needWider)} of memory at ${ctxK}k of context and ${esc(narrower.display_name)} needs ${fmtGb(needNarrower)}. `
    : '';
  const machinesSection = only.length
    ? `<h2>Machines that run one and not the other</h2>
<p>${needLine}That puts ${esc(wider.display_name)} on ${only.length} of the ${considered} machines priced here that ${esc(narrower.display_name)} does not, starting at ${fmtUsd(only[0].hw.price_usd)}.</p>
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>Price</th><th>Memory</th><th>Speed on ${esc(wider.display_name)}</th><th>Pay-back</th></tr></thead>
<tbody>
${shownRunners
  .map((r) => {
    const rw = rowFor(r.view, wider);
    return `<tr><td><a href="/hardware/${esc(r.hw.id)}/">${esc(hardwareLabel(r.hw))}</a></td><td>${priceWithScope(r.hw)}</td><td>${r.hw.unified_memory_gb} GB</td><td>${speedWithBasis(rw)}</td><td>${esc(verdictLine(r.view))}</td></tr>`;
  })
  .join('\n')}
</tbody>
</table>`, { fig: 4, labels: { 3: 'Speed' } })}
${only.length > shownRunners.length ? `<p class="note">${only.length - shownRunners.length} more, on the <a href="/models/${esc(wider.id)}/">${esc(wider.display_name)} page</a>.</p>` : ''}`
    : (() => {
        // What is left once memory is equal, and it has to be only the things that
        // actually differ. On two builds of one family at the same size the speed and
        // the API bill are the same figure twice, and a sentence sending the reader to
        // compare them would send them to look at two identical columns. Both are read
        // off the cells the like-for-like table prints rather than off the data behind
        // them: two models at one price can still run up different monthly bills, where
        // the machine cannot generate what the heavier of them was asked for, and two
        // at the same tok/s read differently where one of the figures is measured.
        const sameSpeed = race != null && speedWithBasis(race.s.rowA) === speedWithBasis(race.s.rowB);
        const samePrice = race != null && apiCell(a, race.s.a.view) === apiCell(b, race.s.b.view);
        const turnsOn = [
          'what each is good at',
          ...(sameSpeed ? [] : ['how fast it runs']),
          ...(samePrice ? [] : ['what the same work costs on an API']),
        ];
        // and where the two print the same figure, it is said once: "needs 19.7 GB and
        // the other needs 19.7 GB" reads as a mistake rather than as the point
        const line =
          needWider != null && needNarrower != null && fmtGb(needWider) === fmtGb(needNarrower)
            ? `Both need ${fmtGb(needWider)} of memory at ${ctxK}k of context. `
            : needLine;
        return `<h2>Memory is not what separates them</h2>
<p>${line}Every machine priced here that runs one runs the other, at ${ctxK}k of context. So the choice between them is ${andList(turnsOn)}, not what you have to buy to hold it.</p>`;
      })();

  // What a search result has room for, and it was not being spent on an answer.
  // Every one of these descriptions ended in a list of this page's own columns —
  // "Size, context, licence, API price and the cheapest machine that runs each",
  // 73 of the 155 characters a result shows, given to a table of contents. In its
  // place goes the figure that separates the two models, and it has to be one that
  // does: 25 of the 78 pairs score the same and 13 ask a machine for the same
  // amount of memory, so a description that printed both figures whatever they
  // were would spend itself saying twice over that the two are level. Memory
  // first, because it decides whether a machine can hold the model at all; where
  // that is equal too, how fast each one runs on the one machine both fit in.
  const needA = needGb(a, ra);
  const needB = needGb(b, rb);
  const sameNeed = needA != null && needB != null && fmtGb(needA) === fmtGb(needB);
  // the speeds the like-for-like table further down prints, in the same rounding,
  // and only where the pair meets on a machine at the context this page is written at
  const speedSaid = (() => {
    const ta = shownTps(shared?.rowA);
    const tb = shownTps(shared?.rowB);
    if (!shared || ta == null || tb == null) return null;
    const num = (t: number) => fmtNum(t, t < 10 ? 1 : 0);
    if (num(ta) === num(tb)) return null;
    const where = shortHardwareLabel(shared.hw);
    return [
      `On the ${where}, the cheapest machine here that runs both, ${a.display_name} runs at ${num(ta)} tok/s and ${b.display_name} at ${num(tb)}.`,
      `${a.display_name} runs at ${num(ta)} tok/s on the ${where}, ${b.display_name} at ${num(tb)}.`,
      `On the ${where}: ${num(ta)} tok/s against ${num(tb)}.`,
    ];
  })();
  const memorySaid =
    needA == null || needB == null
      ? null
      : sameNeed
        ? [`Both need ${fmtGb(needA)} of memory at ${ctxK}k of context.`, `Both need ${fmtGb(needA)} at ${ctxK}k.`]
        : [
            `${a.display_name} needs ${fmtGb(needA)} of memory at ${ctxK}k of context, ${b.display_name} ${fmtGb(needB)}.`,
            `${a.display_name} needs ${fmtGb(needA)} at ${ctxK}k, ${b.display_name} ${fmtGb(needB)}.`,
            `Memory needed at ${ctxK}k of context: ${fmtGb(needA)} and ${fmtGb(needB)}.`,
          ];
  const separates = (sa != null && sa === sb && sameNeed ? [speedSaid, memorySaid] : [memorySaid, speedSaid]).find((x) => x) ?? [];
  const scored: { long: string; short: string } =
    sa != null && sb != null
      ? sa === sb
        ? {
            long: `${a.display_name} and ${b.display_name} both score ${sa} on the intelligence index.`,
            short: `Both score ${sa} on the intelligence index.`,
          }
        : {
            long: `${a.display_name} scores ${sa} on the intelligence index, ${b.display_name} scores ${sb}.`,
            short: `${a.display_name} scores ${sa}, ${b.display_name} scores ${sb}.`,
          }
      : // a model the index has not placed says so, in the words the first paragraph
        // uses. It used to print a question mark, which is a figure nobody can read
        // and this site would never put on a page.
        sa != null || sb != null
        ? (() => {
            const [named, score, other] = sa != null ? [a.display_name, sa, b.display_name] : [b.display_name, sb!, a.display_name];
            return {
              long: `${named} scores ${score} on the intelligence index, and ${other} has not been placed on it.`,
              short: `${named} scores ${score}; ${other} has not been placed on the index.`,
            };
          })()
        : {
            long: `Neither ${a.display_name} nor ${b.display_name} has been placed on the intelligence index.`,
            short: 'Neither model has been placed on the intelligence index.',
          };

  const body = `<article class="prose">
<h1>${esc(a.display_name)} vs ${esc(b.display_name)}</h1>
<p class="lede">${modelVerdict(a, b, ra, rb, shared, data, meeting)}</p>
<table class="board compare">
<thead><tr><th></th><th><a href="/models/${esc(a.id)}/">${esc(a.display_name)}</a></th><th><a href="/models/${esc(b.id)}/">${esc(b.display_name)}</a></th></tr></thead>
<tbody>
${row('Intelligence index', sa != null ? `<b>${sa}</b>` : 'not placed', sb != null ? `<b>${sb}</b>` : 'not placed')}
${row('Class', esc(tierName(a, data)), esc(tierName(b, data)))}
${row('Weights', fmtGb(a.weights_gb), fmtGb(b.weights_gb))}
${row(`Needs at ${ctxK}k`, needGb(a, ra) != null ? fmtGb(needGb(a, ra)) : '<span class="dim">unknown</span>', needGb(b, rb) != null ? fmtGb(needGb(b, rb)) : '<span class="dim">unknown</span>')}
${row('Quantisation', esc(a.quantisation), esc(b.quantisation))}
${row('Parameters', `${fmtNum(a.params_b, 1)}B${a.active_params_b && a.active_params_b < a.params_b ? ` (${fmtNum(a.active_params_b, 1)}B active)` : ''}`, `${fmtNum(b.params_b, 1)}B${b.active_params_b && b.active_params_b < b.params_b ? ` (${fmtNum(b.active_params_b, 1)}B active)` : ''}`)}
${row('Max context', a.max_context_tokens ? ctxLabel(a.max_context_tokens) : 'unknown', b.max_context_tokens ? ctxLabel(b.max_context_tokens) : 'unknown')}
${row('API price per 1M', apiPriceCell(a), apiPriceCell(b))}
${row('Licence', esc(a.license), esc(b.license))}
${row('Machines here that run it', `${ra.length} of ${considered}`, `${rb.length} of ${considered}`)}
${row('Cheapest machine that runs it', ra[0] ? `<a href="/hardware/${esc(ra[0].hw.id)}/">${esc(hardwareLabel(ra[0].hw))}</a> ${priceWithScope(ra[0].hw)}` : 'none listed', rb[0] ? `<a href="/hardware/${esc(rb[0].hw.id)}/">${esc(hardwareLabel(rb[0].hw))}</a> ${priceWithScope(rb[0].hw)}` : 'none listed')}
${capRows ? `${capRows}\n` : ''}</tbody>
</table>
<p><a class="cta" href="${esc(ctaA.href)}">Run ${esc(ctaA.text)}</a> · <a href="${esc(ctaB.href)}">or ${esc(ctaB.text)}</a></p>
${capRows ? `<p class="note">Ratings are coarse on purpose: they say what a model is usable for, not where it places to the decimal.</p>\n` : ''}${generation ? modelGenerationSection(generation[0], generation[1], data) : ''}${family ? modelFamilySection(family[0], family[1], data) : ''}${sideBySide}
${usageSection}
${machinesSection}
${modelSiblingNote(a, b)}
<h2>The assumptions behind both columns</h2>
<p class="note">Both columns use the same usage: ${fmtTokens(st.usage)} tokens a day at ${st.ratio}:1 input to output, ${ctxK}k of context, $${st.kwh} per kWh, and today's API prices held flat.${race?.shortened ? ` The two sections that need one machine to hold both models are at ${raceK}k of context instead, which is the longest on the calculator's list where one does.` : ''} Speeds marked <i>estimated</i> are worked out from memory bandwidth rather than measured, and pay-back scales with them. Where nobody rents an open model by the token, its API prices are the nearest hosted model's, named beside them. Machines are the ${considered} here with a published price that are still sold. Change any of it in the calculator.</p>
<p class="note">More head to head: ${modelLink(a, ra)} · ${modelLink(b, rb)} · <a href="${SECTIONS.modelMatchUps}">every other match-up</a> · <a href="/leaderboard/">both against the frontier</a> · <a href="/best/">the quickest pay-back at each level of use</a></p>
</article>`;
  return pageShell(
    {
      title: titleOf([
        `${a.display_name} vs ${b.display_name}: which should you run?`,
        `${a.display_name} vs ${b.display_name}`,
      ]),
      description: descOf([
        // every one of these says both figures, so the richest that fits is simply
        // the longest that fits, and the ladder is the combinations by length
        ...[scored.long, scored.short]
          .flatMap((s) => separates.map((f) => `${s} ${f}`))
          .sort((x, y) => y.length - x.length),
        `${scored.long} Size, context, licence, API price and the cheapest machine that runs each.`,
        `${scored.short} Size, context, licence, API price and the cheapest machine that runs each.`,
        `${scored.short} Size, context, licence and the cheapest machine for each.`,
      ]),
      canonical: modelComparePath(a, b),
      ogImage: versusCardPath(modelComparePath(a, b)),
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/compare/', label: 'Head to head' }, { href: '#', label: `${a.display_name} vs ${b.display_name}` }],
      // both models, each the same entity its own page describes
      about: [modelSoftware(a, `${site}/models/${a.id}/`), modelSoftware(b, `${site}/models/${b.id}/`)],
    },
    body,
    data,
  );
}

/* ------------------------- the head-to-head index ------------------------- */

/**
 * What cuts the two lists on `/compare/`, one entry per rule, in the order
 * `hardwarePairs()` and `modelPairs()` apply them.
 *
 * The sentence above each table is written from this list rather than by hand, because
 * written by hand it drifted: seven rules cut the machine match-ups while the page said
 * five, and three cut the model match-ups while it said two, so 50 of the 189 rows sat
 * under an explanation that did not reach them. A reader who found *Mac mini M6, 32GB vs
 * Radeon AI PRO R9700, 32GB* on a page naming five kinds none of them was had no way to
 * tell why the two were on a page together.
 *
 * `checkMatchUpKinds()` holds the list to the rules: a rule added to `versus-card.ts`
 * without a clause here fails the build naming the match-up nothing explains.
 */
interface MatchUpKind<T> {
  /** every pair this rule cuts, whether or not an earlier rule reached it first */
  pairs: [T, T][];
  /** the clause the page gives it, mid-sentence and without its punctuation */
  clause: string;
}

const gridOf = <T,>(xs: T[]): [T, T][] => {
  const out: [T, T][] = [];
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) out.push([xs[i], xs[j]]);
  return out;
};

const machineMatchUpKinds = (): MatchUpKind<Hardware>[] => [
  {
    pairs: gridOf(flagshipMachines(data)),
    clause: 'One machine per family, the middle of its range by price, against every other',
  },
  {
    pairs: gridOf(graphicsCards(data)),
    clause: 'Every graphics card against every other card, since a card is bought as a part and a part is what people put against another part',
  },
  {
    pairs: memoryTierPairs(data),
    clause: 'Every memory tier of one machine against the others, which is the question left once you have picked the box',
  },
  {
    pairs: sameSiliconPairs(data),
    clause: 'Each box against the cheapest box built on the same GPU with the same memory, where the whole question is what the dearer one charges on top',
  },
  {
    pairs: generationPairs(data),
    clause: 'Every discontinued machine against the one that replaced it, which is the upgrade question',
  },
  {
    pairs: chipStepPairs(data),
    clause: 'The cheapest configuration of a box against the cheapest one with the better chip in it, since what a maker cuts to reach a headline price is the chip and the memory at once',
  },
  {
    pairs: priceNeighbourPairs(data),
    clause: `Each machine against the one from another family nearest it in price, within ${Math.round(PRICE_NEIGHBOUR_GAP * 100)}%, which holds the price still and asks what the same money buys twice`,
  },
];

const modelMatchUpKinds = (): MatchUpKind<Model>[] => {
  const ranked = rankedModels(data);
  const ladder: [Model, Model][] = [];
  for (let i = 0; i + 1 < ranked.length; i++) ladder.push([ranked[i], ranked[i + 1]]);
  return [
    {
      pairs: ladder,
      clause: 'Each model against the next one down the leaderboard, which is the choice you face once you know what your machine holds',
    },
    {
      pairs: modelGenerationPairs(data),
      clause: 'Each last-generation model against the current one of its own family nearest it in size, which is the upgrade question, and one the leaderboard never puts side by side because a year of work separates the two on it',
    },
    {
      pairs: memoryNeighbourPairs(data),
      clause: `Each model against the one from another family nearest it in the memory it needs, within ${Math.round(MODEL_MEMORY_GAP * 100)}%, which is where a reader with a machine already on the desk starts`,
    },
    {
      pairs: familyMemoryPairs(data),
      clause: 'Each model against the one of its own family nearest it in the memory it needs, where neither is superseded and the two are different models rather than one model at two precisions, which is the choice between two builds a maker sells side by side',
    },
  ];
};

/**
 * The kinds, as a line saying how many and one line each.
 *
 * They were a single sentence of clauses while there were two of them and five, and at
 * seven that sentence ran to 170 words and six semicolons — a wall in front of the table
 * it explains, on a page a reader comes to for one row. A list is what it always was.
 */
function matchUpKindsList(kinds: { clause: string }[]): string {
  const items = kinds.map((k) => `<li>${k.clause}.</li>`).join('');
  return `<p>${sentenceCase(numberWord(kinds.length))} kinds of match-up cut this list.</p>
<ul class="rules">${items}</ul>`;
}


/**
 * One page listing every comparison this site writes. Somebody typing
 * "mac studio vs rtx 5090" wants the match-up, not either machine's own page,
 * and until now a comparison could only be found from the two things it
 * compares. Every figure in a row is read from the helpers the comparison page
 * itself uses, so the index cannot promise something the page behind it does
 * not say.
 */
/**
 * The score column of the match-up list, where the memory rule pairs a model the
 * intelligence index has not placed. Printing nothing in half the cell would read as a
 * figure gone missing, so the cell says what the page behind it says: not placed.
 */
function pairScores(a: Model, b: Model): string {
  const [sa, sb] = [a.frontier_equivalent?.score ?? null, b.frontier_equivalent?.score ?? null];
  if (sa == null && sb == null) return '<span class="dim">neither placed</span>';
  const cell = (s: number | null) => (s == null ? '<span class="dim">not placed</span>' : String(s));
  return `${cell(sa)} vs ${cell(sb)}`;
}

function compareIndex(): string {
  const st = defaultState(data);
  const ctxK = Math.round(st.ctx / 1024);
  const modelCount = hwViews.values().next().value!.rows.length;

  // the like-for-like race the comparison page sets out further down itself:
  // both machines on the strongest model each of them holds
  const race = (s: { model: Model; a: ModelRow; b: ModelRow } | null) => {
    if (!s) return '<span class="dim">nothing on this list fits both</span>';
    const ta = shownTps(s.a);
    const tb = shownTps(s.b);
    if (ta == null || tb == null) return '<span class="dim">unknown</span>';
    const basis = [s.a.throughput.measurement, s.b.throughput.measurement];
    const how = basis.every((m) => m === 'measured')
      ? ''
      : basis.every((m) => m !== 'measured')
        ? ', both estimated'
        : ', one measured, one estimated';
    return `${fmtNum(ta, ta < 10 ? 1 : 0)} vs ${fmtNum(tb, tb < 10 ? 1 : 0)} tok/s <span class="dim">on ${esc(s.model.display_name)}${how}</span>`;
  };

  const pairs = hardwarePairs(data).map(([a, b]) => {
    const va = hwViews.get(a.id)!;
    const vb = hwViews.get(b.id)!;
    return { a, b, va, vb, href: hardwareComparePath(a, b), label: `${shortHardwareLabel(a)} vs ${shortHardwareLabel(b)}` };
  });
  // a reader looking for their own machine reads down the first column, so the
  // list is alphabetical rather than in the order the build happens to cut it
  const machines = [...pairs].sort((x, y) => x.label.localeCompare(y.label));

  const machineRows = machines
    .map(({ a, b, va, vb, href, label }) => `<tr>
  <td class="c-hw"><a href="${esc(href)}">${esc(label)}</a></td>
  <td class="c-pair">${priceWithScope(a)} vs ${priceWithScope(b)}</td>
  <td class="c-pair">${a.unified_memory_gb} GB vs ${b.unified_memory_gb} GB</td>
  <td>${fitsOf(va).length} vs ${fitsOf(vb).length}</td>
  <td class="c-pair">${race(strongestShared(va, vb))}</td>
</tr>`)
    .join('');

  const modelRows = modelPairs(data)
    .map(([a, b]) => {
      const ra = runnersFor(a, data);
      const rb = runnersFor(b, data);
      const shared = cheapestRunsBoth(a, b, ra, rb);
      return `<tr>
  <td class="c-model"><a href="${esc(modelComparePath(a, b))}">${esc(a.display_name)} vs ${esc(b.display_name)}</a></td>
  <td class="c-score">${pairScores(a, b)}</td>
  <td class="c-pair">${fmtGb(a.weights_gb)} vs ${fmtGb(b.weights_gb)}</td>
  <td class="c-hw">${shared ? `<a href="/hardware/${esc(shared.hw.id)}/">${esc(hardwareLabel(shared.hw))}</a> ${priceWithScope(shared.hw)}` : '<span class="dim">none listed</span>'}</td>
  <td>${shared ? `<a href="${esc(calcLink({ hw: shared.hw.id, model: a.id }, data))}">Open in the calculator</a>` : ''}</td>
</tr>`;
    })
    .join('');

  // the index's own answer, so the page says something before it starts listing.
  // Every machine the table above puts against another one, which is the family
  // flagships plus the graphics cards the card grid brings in, and each of them once
  const compared = [...new Map(pairs.flatMap(({ a, b }) => [[a.id, a], [b.id, b]] as const)).values()];
  const ranked = compared
    .map((hw) => ({ hw, fits: fitsOf(hwViews.get(hw.id)!).length }))
    .sort((x, y) => y.fits - x.fits || x.hw.price_usd! - y.hw.price_usd!);
  // sorted by what each holds and then by price, so the first machine is the
  // cheapest of however many reach the top of the list rather than one of a tie
  const most = ranked[0];
  const atMost = ranked.filter((r) => r.fits === most?.fits);
  const cheapest = [...ranked].sort((x, y) => x.hw.price_usd! - y.hw.price_usd!)[0];

  // the machines compared here are no longer all machines you can buy: the generation
  // rule brings in discontinued ones, whose price in this data is the one they launched
  // at. Naming one as the cheapest that does something, with no more said, would point a
  // reader at a machine nobody sells.
  const launchNote = (xs: (Hardware | undefined)[]) => {
    const older = [...new Map(
      xs.filter((h): h is Hardware => !!h && (h.generation ?? 'current') === 'previous').map((h) => [h.id, h]),
    ).values()];
    if (!older.length) return '';
    return older.length === 1
      ? ` That is the price the ${esc(shortHardwareLabel(older[0]))} launched at, before it was discontinued.`
      : ' Both of those prices are the ones those machines launched at, before they were discontinued.';
  };

  const body = `<article class="prose">
<h1>Every head-to-head: machine against machine, model against model</h1>
<p class="lede">Every comparison on this site in one place: ${machines.length} machine match-ups and ${modelPairs(data).length} model match-ups, each row carrying the prices, the memory and the speeds the comparison itself opens with. For one machine on its own, start at <a href="/best/">best buys by usage</a>, the <a href="/leaderboard/">leaderboard</a> or <a href="/hardware/">every machine in one table</a>.</p>
${most && cheapest ? `<h2>Does any machine here hold every model?</h2>
<p>The short version: none of the ${ranked.length} machines compared here holds more than ${most.fits} of the ${modelCount} current models${atMost.length > 1 ? `, and ${atMost.length} of them hold that many` : ''}. The cheapest that does is the ${esc(shortHardwareLabel(most.hw))} at ${priceWithScopeText(most.hw)}. The cheapest machine here at all is the ${esc(shortHardwareLabel(cheapest.hw))} at ${priceWithScopeText(cheapest.hw)}, which holds ${cheapest.fits}.${launchNote([most.hw, cheapest.hw])}</p>` : ''}

<h2>Machine against machine</h2>
${matchUpKindsList(machineMatchUpKinds())}
<p>The two speeds in a row are on the strongest model both machines in it can hold at ${ctxK}k of context, so they are running the same work.</p>
${stack(`<table class="board">
<thead><tr><th>Match-up</th><th>Price</th><th>Memory</th><th>Models that fit, of ${modelCount}</th><th>Speed on a model both hold</th></tr></thead>
<tbody>${machineRows}</tbody>
</table>`, { fig: 3, labels: { 4: 'Both speeds' } })}

<h2>Model against model</h2>
${matchUpKindsList(modelMatchUpKinds())}
<p>The machine named in a row is the cheapest here that runs both, so the two can be weighed on one computer.</p>
${stack(`<table class="board">
<thead><tr><th>Match-up</th><th>Score</th><th>Weights</th><th>Cheapest machine that runs both</th><th></th></tr></thead>
<tbody>${modelRows}</tbody>
</table>`, { fig: 1, labels: { 3: 'Cheapest' } })}

<h2>The assumptions behind both tables</h2>
<p class="note">Every figure here is the one the page behind it prints, at the same defaults: ${fmtTokens(st.usage)} tokens a day at ${st.ratio}:1 input to output, ${ctxK}k of context, $${st.kwh} per kWh, and today's API prices held flat. A speed that says <i>estimated</i> is worked out from memory bandwidth rather than measured. Graphics cards are priced as the card alone, so add the PC around one before comparing it with a complete computer. ${cardRankingLine(data)} Scores are the ${esc(data.defaults.frontier_basis?.name ?? 'intelligence index')}. Each calculator link opens the machine in its row running the first model named; change any of it once you are there.</p>
</article>`;

  return pageShell(
    {
      title: titleOf([
        'Compare local LLM hardware and models, head to head',
        'Compare local LLM hardware and models',
      ]),
      description: descOf([
        `${machines.length} machine match-ups and ${modelPairs(data).length} model match-ups in one list: price, memory, speed and the cheapest machine that runs both.`,
        `${machines.length} machine match-ups and ${modelPairs(data).length} model match-ups in one list, with price, memory and speed on each.`,
      ]),
      canonical: '/compare/',
      ogImage: COMPARE_CARD,
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/compare/', label: 'Head to head' }],
    },
    body,
    data,
  );
}

/* --------------------------- the machine index --------------------------- */

/**
 * The index of machines. `/leaderboard/` is the index of models, `/best/` ranks
 * by level of use and `/compare/` lists the match-ups; the 56 machines had no
 * list of their own, and nothing was served at `/hardware/` at all, so a reader
 * who cut a machine's address back to it got nothing.
 *
 * It answers "what hardware runs local models" as a list rather than as an
 * opinion: every configuration, what it costs, what it holds and what that pair
 * takes to pay back. Every figure is the one the machine's own page prints, taken
 * from the same view, so the index and the page behind it cannot disagree.
 */
function hardwareIndex(): string {
  const st = defaultState(data);
  const total = hwViews.values().next().value!.rows.length;

  const entries = data.hardware.map((hw) => {
    const view = hwViews.get(hw.id)!;
    return {
      hw,
      view,
      fits: fitsOf(view).length,
      model: view.model,
      days: view.calc ? view.calc.breakevenDays : undefined,
      previous: (hw.generation ?? 'current') === 'previous',
    };
  });
  const by = new Map(entries.map((e) => [e.hw.id, e] as const));

  // Families in the order of what the cheapest of them costs, and inside a
  // family the machines you can still buy first, cheapest first. That is the
  // order someone shopping reads in, and it is the order `familyRange` already
  // puts a machine's own range in on its page.
  const families = [...new Map(data.hardware.map((hw) => [hw.family, hw.family] as const)).values()]
    .map((family) => {
      const kit = data.hardware
        .filter((hw) => hw.family === family)
        .sort(
          (a, b) =>
            ((a.generation ?? 'current') === 'current' ? 0 : 1) - ((b.generation ?? 'current') === 'current' ? 0 : 1) ||
            (a.price_usd ?? Infinity) - (b.price_usd ?? Infinity),
        );
      const priced = kit.filter((hw) => hw.price_usd != null).sort((a, b) => a.price_usd! - b.price_usd!);
      return { family, kit, from: priced[0] ?? null };
    })
    .sort((a, b) => (a.from?.price_usd ?? Infinity) - (b.from?.price_usd ?? Infinity));

  const priceCell = (e: (typeof entries)[number]) => {
    const link = (label: string, cls: string) =>
      `<a class="${cls}" href="${esc(calcLink(e.model ? { hw: e.hw.id, model: e.model.id } : { hw: e.hw.id }, data))}">${label}</a>`;
    if (e.hw.price_usd == null) return `<span class="dim">not published</span> ${link('price it yourself', 'dim')}`;
    return `${link(fmtUsd(e.hw.price_usd), 'dim')}${e.hw.price_scope === 'card_only' ? '<span class="dim">, card only</span>' : ''}`;
  };

  const paybackCell = (e: (typeof entries)[number]) => {
    if (e.days === undefined) return '<span class="dim">needs a price</span>';
    if (e.days === null) return '<span class="dim">never</span>';
    return `<b>${esc(fmtDuration(e.days))}</b>`;
  };

  const rows = families
    .map(({ family, kit, from }) => {
      const fromText = !from ? '' : from.price_scope === 'card_only' ? `, from ${fmtUsd(from.price_usd)} for the card alone` : `, from ${fmtUsd(from.price_usd)}`;
      const heading = `<tr class="is-frontier"><th colspan="6">${esc(familyGroup(family))} <span class="dim">· ${kit.length === 1 ? 'one configuration' : `${kit.length} configurations`}${fromText}</span></th></tr>`;
      return (
        heading +
        kit
          .map((hw) => {
            const e = by.get(hw.id)!;
            return `<tr>
  <td class="c-hw"><a href="/hardware/${esc(hw.id)}/">${esc(hardwareLabel(hw))}</a>${e.previous ? '<span class="c-quant">discontinued</span>' : ''}</td>
  <td>${priceCell(e)}</td>
  <td>${hw.usable_memory_gb ?? '?'} GB <span class="dim">of ${hw.unified_memory_gb}</span></td>
  <td>${e.fits}</td>
  <td class="c-model">${e.model ? `<a href="/models/${esc(e.model.id)}/">${esc(e.model.display_name)}</a>, ${speedWithBasis(rowFor(e.view, e.model))}` : '<span class="dim">nothing on the list</span>'}</td>
  <td>${paybackCell(e)}</td>
</tr>`;
          })
          .join('')
      );
    })
    .join('');

  // The page's own answer, before it starts listing. The obvious claim — more
  // money, bigger model — is not what the data says: 39 of the 56 machines top
  // out at the same model, from a $999 mini to an $18,000 card. So the answer is
  // the ladder, which is the strongest model each machine holds and the cheapest
  // machine that reaches each step of it.
  const priced = entries.filter((e) => e.hw.price_usd != null).sort((a, b) => a.hw.price_usd! - b.hw.price_usd!);
  const holdAll = entries.filter((e) => e.fits === total);
  const paying = entries.filter((e) => typeof e.days === 'number').sort((a, b) => (a.days as number) - (b.days as number));
  const quickest = paying[0];
  const slowest = paying[paying.length - 1];
  // "Nothing here pays for itself inside a decade" was written once and left. It is
  // true today and is a claim about the data rather than about the site, so the
  // sentence is drawn from the figures and says something else the day one of them
  // drops under ten years.
  const insideDecade = paying.filter((e) => (e.days as number) < DAYS_PER_DECADE);
  const decadeLine =
    insideDecade.length === 0
      ? 'Nothing here pays for itself inside a decade at that usage.'
      : insideDecade.length === 1
        ? `Only the ${esc(shortHardwareLabel(insideDecade[0].hw))} pays for itself inside a decade at that usage.`
        : `${sentenceCase(numberWord(insideDecade.length))} of them pay for themselves inside a decade at that usage.`;
  const swap = paybackBeaten();

  const steps = [...new Map(entries.filter((e) => e.model).map((e) => [e.model!.id, e.model!] as const)).values()]
    .map((model) => {
      const on = entries.filter((e) => e.model?.id === model.id);
      const pricedOn = on.filter((e) => e.hw.price_usd != null).sort((a, b) => a.hw.price_usd! - b.hw.price_usd!);
      return { model, on, cheapest: pricedOn[0] ?? null, dearest: pricedOn[pricedOn.length - 1] ?? null };
    })
    .sort((a, b) => (a.model.frontier_equivalent?.score ?? 0) - (b.model.frontier_equivalent?.score ?? 0));
  // the step most machines are stuck on, which is the sentence's own subject
  const plateau = [...steps].sort((a, b) => b.on.length - a.on.length)[0];
  const above = steps.filter((x) => (x.model.frontier_equivalent?.score ?? 0) > (plateau?.model.frontier_equivalent?.score ?? 0));
  const cheapestAbove = above
    .map((x) => x.cheapest)
    .filter((e): e is (typeof entries)[number] => !!e)
    .sort((a, b) => a.hw.price_usd! - b.hw.price_usd!)[0] ?? null;
  const aboveCount = above.reduce((n, x) => n + x.on.length, 0);

  // A price in this data is the launch price where the machine has been
  // discontinued, and several of the machines these paragraphs name are.
  // Naming one without saying so points a reader at a price nobody sells at.
  const launchSaid = new Set<string>();
  const launchLine = (xs: ((typeof entries)[number] | null)[]) => {
    const older = [...new Map(
      xs.filter((e): e is (typeof entries)[number] => !!e && e.previous && !launchSaid.has(e.hw.id)).map((e) => [e.hw.id, e] as const),
    ).values()];
    if (!older.length) return '';
    for (const e of older) launchSaid.add(e.hw.id);
    const names = older.map((e) => `the ${esc(shortHardwareLabel(e.hw))}`);
    const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
    return older.length === 1
      ? ` ${sentenceCase(list)} is discontinued, so its price is the one it launched at.`
      : ` ${sentenceCase(list)} are discontinued, so their prices are the ones they launched at.`;
  };

  const body = `<article class="prose">
<h1>Every machine that runs local models, priced</h1>
<p class="lede">All ${data.hardware.length} configurations this site lists, in one table: what each costs, how much of its memory the GPU can use, how many of the ${total} current models it holds at ${ctxLabel(st.ctx)} of context, the strongest of those, and how long that pair takes to pay for itself rather than renting the same model. ${publishedPriceLine(data)} Families are in order of what the cheapest of them costs. For the quickest pay-back at a given amount of use, see <a href="/best/">best buys by usage</a>; for two machines side by side, <a href="/compare/">every head-to-head</a>; for what each model needs before you pick a box, <a href="/how-much-memory/">how much memory you need</a>.</p>
${plateau && quickest && slowest ? `<h2>Does a dearer machine run a better model?</h2>
<p>The short version: more money buys memory, and memory buys a stronger model in only ${numberWord(steps.length)} steps. Of the ${entries.length} machines here, ${plateau.on.length} top out at the same model, ${esc(plateau.model.display_name)}${plateau.cheapest && plateau.dearest ? `: everything from the ${esc(shortHardwareLabel(plateau.cheapest.hw))} at ${priceWithScopeText(plateau.cheapest.hw)} to the ${esc(shortHardwareLabel(plateau.dearest.hw))} at ${priceWithScopeText(plateau.dearest.hw)}` : ''}. ${aboveCount ? `${sentenceCase(numberWord(aboveCount))} hold something stronger${cheapestAbove ? `, and the cheapest of those is the ${esc(shortHardwareLabel(cheapestAbove.hw))} at ${priceWithScopeText(cheapestAbove.hw)}` : ''}, while ${holdAll.length === 1 ? 'one machine holds' : `${numberWord(holdAll.length)} hold`} all ${total} current models.` : ''} Between those steps the money buys speed, spare memory and a longer window rather than a better model.${launchLine([plateau.cheapest, plateau.dearest, cheapestAbove])}</p>
<h2>How long each machine takes to pay for itself</h2>
<p>Pay-back runs the other way, because the strongest model a machine holds is never the fastest thing it can run. At ${esc(fmtTokens(st.usage))} tokens a day on that model, the quickest figure in the table is <b>${esc(fmtDuration(quickest.days as number))}</b>, on the ${esc(shortHardwareLabel(quickest.hw))}, and the slowest is ${esc(fmtDuration(slowest.days as number))}. ${decadeLine} What changes the answer is using the machine much harder. ${swapSentence(swap)} <a href="/best/">Best buys by usage</a> ranks every pair.${launchLine([quickest])}</p>` : ''}
<h2>Every machine here, side by side</h2>
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>Price</th><th>Usable memory</th><th>Models it holds, of ${total}</th><th>Strongest model it holds, and its speed</th><th>Pays back in</th></tr></thead>
<tbody>${rows}</tbody>
</table>`, { fig: 5, labels: { 2: 'Usable', 3: 'Models', 4: 'Strongest model' } })}
<h2>The assumptions behind the table</h2>
<p class="note">Usable memory is what the GPU can address, which is less than the memory fitted: on a Mac it follows the macOS wired limit, and on a graphics card it is the VRAM less the gigabyte llama.cpp leaves free. The count is of the ${total} current open models at ${ctxLabel(st.ctx)}; ask for a longer window and the cache grows, so fewer fit, and each machine's own page gives the length it takes every model to. Pay-back is that machine running the strongest model it holds, at ${esc(fmtTokens(st.usage))} tokens a day, ${st.ratio}:1 input to output, $${st.kwh} per kWh, and today's API prices held flat; <a href="/best/">best buys</a> ranks every machine-and-model pair by how soon it pays back instead. Graphics cards are priced as the card alone, so add the PC around one before comparing it with a complete computer. ${cardRankingLine(data)} A discontinued machine is priced at what it launched at, which is not a price you can pay today. Each price opens the calculator on that machine running the model beside it.</p>
</article>`;

  return pageShell(
    {
      title: titleOf(['Local LLM hardware: every machine, priced and measured', 'Local LLM hardware: every machine, priced']),
      description: descOf([
        `All ${data.hardware.length} machines in one table: price, usable memory, how many current models each one holds, and how long it takes to pay for itself.`,
        `All ${data.hardware.length} machines in one table: price, memory, current models each one holds and how long it takes to pay for itself.`,
      ]),
      canonical: '/hardware/',
      ogImage: HARDWARE_CARD,
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/hardware/', label: 'Hardware' }],
    },
    body,
    data,
  );
}

/* --------------------- what a token costs either way --------------------- */

/**
 * The page the rest of the site is an instance of: what a token costs to rent
 * against what it costs to generate, and how many of them it takes before the
 * machine has paid for itself.
 *
 * Break-even here is counted in tokens rather than in months, because at today's
 * prices held flat the saving on each million is a constant: the count that covers
 * a machine is the same whether it arrives in a year or in a lifetime. That is the
 * one claim the page is built on, and `checkTokenCost()` recomputes it at the five
 * levels of use the calculator names.
 */
function tokenCostPage(): string {
  const st = defaultState(data);
  const hw = costMachine(data);
  const view = computeView({ ...st, hw: hw.id }, data);
  const dm = view.model!;
  const drow = rowFor(view, dm)!;
  const tps = drow.throughput.tokensPerSec!;
  const base = tokenCost(dm, hw, tps, data)!;
  const ce = dm.cloud_equivalent;
  const label = hardwareLabel(hw);
  const kctx = Math.round(st.ctx / 1024);
  const costs = tokenCosts(hw, data);
  const priced = costs.filter((c) => c.cost.breakevenTokens != null);
  const n = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 0 });

  // the working behind the two figures in the answer box, in the page's own numbers
  const outTokens = MTOK / (st.ratio + 1);
  const inTokens = MTOK - outTokens;
  const inBill = (inTokens / MTOK) * ce.input_price_per_mtok!;
  const outBill = (outTokens / MTOK) * ce.output_price_per_mtok!;
  const seconds = outTokens / tps;
  const kwh = (seconds / 3600) * (hw.load_watts! / 1000);
  const times = base.generated > 0 ? base.rented / base.generated : null;
  const standInPower = hw.load_watts_status === 'stand_in';

  const costRow = (c: ModelCost) => {
    const m = c.row.model;
    const e = m.cloud_equivalent;
    const x = c.cost.generated > 0 ? c.cost.rented / c.cost.generated : null;
    return `<tr>
  <td class="c-model"><a href="/models/${esc(m.id)}/">${esc(m.display_name)}</a><span class="c-quant">${holdHyphens(m.quantisation)}</span>${e.stand_in ? `<br><span class="dim">nobody rents it; priced as ${esc(e.name)}</span>` : ''}</td>
  <td>${esc(fmtPerMtok(c.cost.rented))}</td>
  <td>${esc(fmtPerMtok(c.cost.generated))}</td>
  <td>${x == null || x < 1 ? '<span class="dim">renting is cheaper</span>' : `${fmtNum(x, x < 10 ? 1 : 0)}×`}</td>
  <td>${c.cost.breakevenTokens == null ? '<span class="dim">never</span>' : `${esc(fmtTokens(c.cost.breakevenTokens))} tokens`}</td>
</tr>`;
  };

  // the same count of tokens, arriving on very different dates
  const levels = bestUsageLevels(data).map((l) => {
    const v = computeView({ ...st, hw: hw.id, model: dm.id, usage: l.usage }, data);
    return { ...l, view: v, days: v.calc!.breakevenDays, tokens: v.calc!.breakevenTokens };
  });
  const levelRows = levels
    .map(
      (l) => `<tr>
  <th>${esc(fmtTokens(l.usage))}<span class="c-quant">${holdHyphens(l.label)}</span></th>
  <td>${esc(fmtTokens(l.tokens))} tokens</td>
  <td>${esc(fmtDuration(l.days))}${l.view.capacity.capped ? '<span class="c-quant">its ceiling</span>' : ''}</td>
</tr>`,
    )
    .join('\n');

  // the mix of input to output moves the answer further than the machine does
  const mixes = data.defaults.use_cases
    .map((u) => ({ use: u, cost: tokenCost(dm, hw, tps, data, u.ratio)! }))
    .sort((a, b) => (a.cost.breakevenTokens ?? Infinity) - (b.cost.breakevenTokens ?? Infinity));
  const mixRows = mixes
    .map(
      (x) => `<tr>
  <td class="c-model">${esc(x.use.label)}${x.use.note ? `<br><span class="dim">${esc(x.use.note)}</span>` : ''}</td>
  <td>${esc(String(x.use.ratio))}:1${x.use.ratio === st.ratio ? '<span class="c-quant">default</span>' : ''}</td>
  <td>${esc(fmtPerMtok(x.cost.rented))}</td>
  <td>${esc(fmtPerMtok(x.cost.generated))}</td>
  <td>${x.cost.breakevenTokens == null ? '<span class="dim">never</span>' : `${esc(fmtTokens(x.cost.breakevenTokens))} tokens`}</td>
</tr>`,
    )
    .join('\n');
  const cheapestMix = mixes[0];
  const dearestMix = mixes[mixes.length - 1];

  // every current machine that runs the same model, so the spread in the electricity
  // can be set against the spread in the price
  const runners = data.hardware
    .filter((h) => h.price_usd != null && (h.generation ?? 'current') === 'current')
    .map((h) => {
      const v = computeView({ ...st, hw: h.id, model: dm.id }, data);
      const r = rowFor(v, dm);
      return v.model?.id === dm.id && r?.throughput.tokensPerSec != null
        ? { hw: h, cost: tokenCost(dm, h, r.throughput.tokensPerSec, data) }
        : null;
    })
    .filter((x): x is { hw: Hardware; cost: TokenCost } => !!x && !!x.cost)
    .sort((a, b) => a.cost.generated - b.cost.generated);
  const cheapestGen = runners[0];
  const dearestGen = runners[runners.length - 1];
  const prices = runners.map((r) => r.hw.price_usd!);

  // where renting wins outright, counted over every machine and model that can be priced
  let beaten = 0;
  let wins = 0;
  const lostOn = new Map<string, Model>();
  for (const h of data.hardware) {
    if (h.price_usd == null || (h.generation ?? 'current') === 'previous') continue;
    for (const m of data.models) {
      if ((m.generation ?? 'current') === 'legacy') continue;
      const v = computeView({ ...st, hw: h.id, model: m.id }, data);
      if (v.model?.id !== m.id || !v.calc) continue;
      const c = tokenCost(m, h, rowFor(v, m)!.throughput.tokensPerSec!, data);
      if (!c) continue;
      if (c.rented > c.generated) wins++;
      else {
        beaten++;
        lostOn.set(m.id, m);
      }
    }
  }
  const pairs = wins + beaten;
  // where the API wins on price it is worth saying which models, because so far it
  // has been one: a dense model priced as the much lighter one nobody rents it beside
  const losers = [...lostOn.values()];
  const loser = losers.length === 1 ? losers[0] : null;
  const loserCe = loser?.cloud_equivalent;
  const loserStandIn = loser && loserCe?.stand_in ? data.models.find((m) => m.display_name === loserCe.name) ?? null : null;

  const body = `<article class="prose">
<h1>Is a local LLM cheaper than an API?</h1>
<p class="lede">Per token, easily. Renting a million tokens of ${esc(dm.display_name)} costs ${esc(fmtPerMtok(base.rented))}. Generating the same million on a ${esc(label)} costs ${esc(fmtPerMtok(base.generated))} of electricity${times ? `, ${fmtNum(times, 0)} times less` : ''}. The machine costs ${fmtUsd(hw.price_usd)}, which is ${esc(fmtTokens(base.breakevenTokens))} tokens of that gap, and that number is the whole argument.</p>

<div class="answer">
  <div class="answer-row"><span class="answer-k">Rent a million tokens</span><span class="answer-v">${esc(fmtPerMtok(base.rented))}, at ${esc(String(st.ratio))} input tokens for every one generated${ce.stand_in ? `, priced as ${esc(ce.name)} because nobody rents ${esc(dm.display_name)}` : ''}${ce.source_url ? ` (<a href="${esc(ce.source_url)}" rel="noopener">${esc(ce.source)}</a>, checked ${esc(ce.checked ?? '')})` : ''}</span></div>
  <div class="answer-row"><span class="answer-k">Generate the same million</span><span class="answer-v">${esc(fmtPerMtok(base.generated))} of electricity, on a <a href="/hardware/${esc(hw.id)}/">${esc(label)}</a> running it at ${fmtNum(tps, 1)} tok/s and ${hw.load_watts} W${standInPower ? `<span class="c-quant">${holdHyphens('stand-in')}</span>` : ''}</span></div>
  <div class="answer-row"><span class="answer-k">What you pay up front</span><span class="answer-v">${fmtUsd(hw.price_usd)} for the machine. Renting starts at nothing.</span></div>
  <div class="answer-row"><span class="answer-k">Where they cross</span><span class="answer-v"><b>${esc(fmtTokens(base.breakevenTokens))} tokens</b> through the machine. The same count whether that takes you a year or a lifetime.</span></div>
</div>

<p><a class="cta" href="${esc(calcLink({ hw: hw.id, model: dm.id }, data))}">Run the numbers on that pairing</a></p>

<h2>Where those two figures come from</h2>
<p>A million tokens at ${esc(String(st.ratio))}:1 is ${n(inTokens)} you send and ${n(outTokens)} the model writes back. The API bills both. At ${fmtUsd(ce.input_price_per_mtok, { cents: true })} per million in and ${fmtUsd(ce.output_price_per_mtok, { cents: true })} per million out, that is ${esc(fmtPerMtok(inBill))} for the input and ${esc(fmtPerMtok(outBill))} for the output: ${esc(fmtPerMtok(base.rented))} the million.${inBill > outBill ? ` Most of the bill is the context you send, not the answer you get.` : ''}</p>
<p>At home you pay for the electricity the machine draws while it writes those ${n(outTokens)} tokens. At ${fmtNum(tps, 1)} tok/s that is ${n(seconds)} seconds, about ${n(seconds / 60)} minutes of generation; at ${hw.load_watts} W it draws ${fmtNum(kwh, 3)} kWh; at ${fmtUsd(st.kwh, { cents: true })} per kWh that is ${esc(fmtPerMtok(base.generated))}.</p>
<p class="note">The input is counted in the million but costs no generation time here, because prompt processing runs far faster than generation. It is not free, so read the electricity figure as a floor rather than a final number.${standInPower ? ` The ${hw.load_watts} W is a stand-in: nobody has put a meter on this machine, and <a href="/hardware/${esc(hw.id)}/">its own page</a> says what the figure borrows. Double it and a million tokens still costs ${esc(fmtPerMtok(base.generated * 2))} to generate against ${esc(fmtPerMtok(base.rented))} to rent.` : ''} Electricity is at ${esc(data.defaults.electricity.country)} prices${data.defaults.electricity.source_url ? ` (<a href="${esc(data.defaults.electricity.source_url)}" rel="noopener">${esc(sourceName(data.defaults.electricity.source_url))}</a>)` : ''}.</p>

<h2>A million tokens, model by model</h2>
<p>Every model a ${esc(label)} holds at ${kctx}k context, priced both ways. The last column is what matters: how many tokens have to go through the machine before the gap has covered the ${fmtUsd(hw.price_usd)}.</p>
${stack(`<table class="board">
<thead><tr><th>Model</th><th>Rented</th><th>Generated</th><th>Cheaper by</th><th>Pays the machine back at</th></tr></thead>
<tbody>${costs.map(costRow).join('\n')}</tbody>
</table>`, { fig: 4 })}
<p class="note">${paybackSentence(priced.length, costs.length)} A model nobody rents is priced as its closest hosted match and the row says so.</p>

<h2>The token count holds still. The date moves.</h2>
<p>Break-even on this site is usually a number of months, and months depend on how hard you work the machine. Counted in tokens it does not: the saving on each million is the same at any level of use, so the count that covers ${fmtUsd(hw.price_usd)} is the same too. Here is ${esc(dm.display_name)} on a ${esc(label)} at the five levels the calculator names.</p>
<table class="board compare">
<thead><tr><th>A day's use</th><th>Tokens to break even</th><th>How long that takes</th></tr></thead>
<tbody>${levelRows}</tbody>
</table>
<p>That is the case for buying, and the case against it, in one table. The machine is cheap per token and expensive to own, so the only thing that makes it pay is volume you actually have. What those months cost as a bill, with the machine divided over the months you keep it, is <a href="/cost-per-month/">on its own page</a>.</p>

<h2>What you use it for moves the line further than what you buy</h2>
<p>The mix matters because the two sides bill it differently. The API charges for every token you send; the machine spends its time and its watts on the tokens it writes. So work that sends a lot and writes a little is the cheapest to rent, and the slowest to justify a machine.</p>
${stack(`<table class="board">
<thead><tr><th>What you do with it</th><th>Mix</th><th>Rented</th><th>Generated</th><th>Pays the machine back at</th></tr></thead>
<tbody>${mixRows}</tbody>
</table>`, { fig: 4 })}
<p>${esc(sentenceCase(cheapestMix.use.label))} pays the machine back in ${esc(fmtTokens(cheapestMix.cost.breakevenTokens))} tokens; ${esc(lowerFirst(dearestMix.use.label))} needs ${esc(fmtTokens(dearestMix.cost.breakevenTokens))}. Buying the hardware changes less than that. Across the ${runners.length} current machines that run ${esc(dm.display_name)} at ${kctx}k, a million tokens costs between ${esc(fmtPerMtok(cheapestGen.cost.generated))} and ${esc(fmtPerMtok(dearestGen.cost.generated))} to generate. Their prices run from ${fmtUsd(Math.min(...prices))} to ${fmtUsd(Math.max(...prices))}.</p>
<p class="note">Each row is a mix the calculator offers, and the one marked default is what every other figure on this site is priced at: ${esc(data.defaults.use_cases.find((u) => u.ratio === st.ratio)?.note ?? '')}, which is why it sends the most.</p>

<h2>Where renting still wins</h2>
<p>Of the ${n(pairs)} machine-and-model pairings this site can price, electricity beats the API on ${n(wins)}. ${
    loser
      ? `The remaining ${n(beaten)} are all one model, ${esc(loser.display_name)}${
          loserCe?.stand_in
            ? `. Nobody rents it, so it is priced as ${esc(loserCe.name)}${loserStandIn?.active_params_b ? `, which moves ${fmtNum(loserStandIn.active_params_b, 1)}B parameters for every token against this one's ${fmtNum(loser.active_params_b ?? loser.params_b, 1)}B` : ''}`
            : ''
        }. It is dense, so it is slow on every machine that holds it, and the price it borrows is one a far lighter model sets.`
      : `It loses on ${n(beaten)}, across ${losers.length} models: a model that is slow on the machine holding it burns watts for longer per token, and a cheap hosted price is not far to fall.`
  }</p>
<p>Renting also wins any time you would not have used the machine. A pay-back counted in billions of tokens is not a prediction that you will reach them: at ${esc(fmtTokens(levels[1].usage))} tokens a day, ${esc(lowerFirst(levels[1].label))}, the count arrives in ${esc(fmtDuration(levels[1].days!))}, which is a long way of saying never. The reasons to buy that survive that table are the ones this arithmetic does not price: your data staying on your desk, no rate limit, no outage, and a model that still runs when the endpoint is retired.</p>

<p class="note">Every figure is ${esc(dm.display_name)} at ${esc(dm.quantisation)} unless the row names another model, at ${kctx}k context, ${esc(String(st.ratio))}:1 input to output, ${fmtUsd(st.kwh, { cents: true })} per kWh, and today's API prices held flat. Rental prices have not held flat: they have fallen steeply and repeatedly for a given level of capability${data.defaults.api_decline.source_url ? ` (<a href="${esc(data.defaults.api_decline.source_url)}" rel="noopener">Epoch AI</a>)` : ''}. The calculator can decay them ${Math.round(data.defaults.api_decline.default_rate_per_year * 100)}% a year, and switching that on pushes every count on this page out. The speed above is ${esc(drow.throughput.measurement === 'measured' ? 'measured' : 'worked out from memory bandwidth rather than measured')}, and each machine page says which of the two it has. To change any of this, <a href="${esc(calcLink({ hw: hw.id, model: dm.id }, data))}">open the calculator</a>, or see <a href="/best/">what pays back soonest at each level of use</a>.</p>
</article>`;

  return pageShell(
    {
      title: titleOf([
        'Local LLM vs API cost: what a million tokens costs',
        'Local LLM vs API cost, per million tokens',
        'Local LLM vs API cost',
      ]),
      description: descOf([
        `Renting a million tokens of ${dm.display_name} costs ${fmtPerMtok(base.rented)}; generating them costs ${fmtPerMtok(base.generated)} of electricity. The machine is ${fmtTokens(base.breakevenTokens)} tokens of that gap.`,
        `What a million tokens costs to rent against what it costs to generate at home, on ${costs.length} open models, and how many it takes to pay a machine back.`,
      ]),
      canonical: '/local-llm-vs-api-cost/',
      ogImage: TOKEN_COST_CARD,
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/local-llm-vs-api-cost/', label: 'Local vs API cost' }],
    },
    body,
    data,
  );
}

/* --------------------- what a month of it costs --------------------- */

/**
 * The other way people ask this site's question: not how long the machine takes
 * to pay for itself, but what running a local model costs each month, because
 * that is the shape of every bill it would replace.
 *
 * The answer the data gives is worth the page on its own. The electricity is
 * cents a month, and it barely moves between machines; what varies, by more than
 * a factor of ten, is the price of the box divided by the months you keep it. So
 * the page is built on that division, said out loud each time: a machine bought
 * once has no monthly cost until you name the months.
 */
function monthlyCostPage(): string {
  const st = defaultState(data);
  const hw = costMachine(data);
  const view = computeView({ ...st, hw: hw.id }, data);
  const dm = view.model!;
  const drow = rowFor(view, dm)!;
  const base = monthlyCost(dm, hw, data)!;
  const ce = dm.cloud_equivalent;
  const label = hardwareLabel(hw);
  const kctx = Math.round(st.ctx / 1024);
  const n = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 0 });
  const standInPower = hw.load_watts_status === 'stand_in';
  const spread = SPREAD_MONTHS.map((months) => ({
    months,
    owned: monthlyOwned(hw, months, base.electricity)!,
    crossing: monthlyCrossing(dm, hw, data, months),
  }));
  const twoYears = spread.find((s) => s.months === 24) ?? spread[Math.min(1, spread.length - 1)];

  // the working behind the electricity figure, in the page's own numbers
  const outTokens = st.usage / (st.ratio + 1);
  const inTokens = st.usage - outTokens;
  const minutesPerDay = base.hoursPerDay * 60;
  const kwhPerMonth = ((base.hoursPerDay * hw.load_watts!) / 1000) * DAYS_PER_MONTH;

  // a month at each level of use, which is the axis the reader is on
  const levels = bestUsageLevels(data).map((l) => ({ ...l, cost: monthlyCost(dm, hw, data, l.usage)! }));
  const levelRows = levels
    .map(
      (l) => `<tr>
  <th>${esc(fmtTokens(l.usage))}<span class="c-quant">${holdHyphens(l.label)}</span></th>
  <td>${esc(fmtHours(l.cost.hoursPerDay))}${l.cost.capped ? '<span class="c-quant">its ceiling</span>' : ''}</td>
  <td>${fmtUsd(l.cost.electricity)}</td>
  <td>${fmtUsd(l.cost.rented)}</td>
  <td>${esc(fmtDuration(l.cost.breakevenDays))}</td>
</tr>`,
    )
    .join('\n');

  // every current machine that runs the same model, priced by the month rather
  // than by the pay-back, so the spread in the power sits beside the spread in
  // the price it is dwarfed by
  const runners = data.hardware
    .filter((h) => h.price_usd != null && (h.generation ?? 'current') === 'current')
    .map((h) => ({ hw: h, cost: monthlyCost(dm, h, data) }))
    .filter((r): r is { hw: Hardware; cost: MonthlyCost } => !!r.cost)
    .sort((a, b) => a.hw.price_usd! - b.hw.price_usd!);
  const elec = runners.map((r) => r.cost.electricity);
  const owned = runners.map((r) => monthlyOwned(r.hw, twoYears.months, r.cost.electricity)!);
  // Watts do not order the power bill, and where the data says so out loud it is
  // worth saying with the two machines that prove it rather than in the abstract:
  // a machine that generates faster is finished sooner, and spends less.
  const byWatts = [...runners].sort((a, b) => a.hw.load_watts! - b.hw.load_watts!);
  const thirsty = byWatts[byWatts.length - 1];
  const frugal = byWatts[0];
  const wattsLine =
    thirsty.cost.electricity < frugal.cost.electricity
      ? `Watts do not order the electricity: the ${esc(shortHardwareLabel(thirsty.hw))} draws ${thirsty.hw.load_watts} W and spends ${fmtUsd(thirsty.cost.electricity)} a month, where the ${esc(shortHardwareLabel(frugal.hw))} draws ${frugal.hw.load_watts} W and spends ${fmtUsd(frugal.cost.electricity)}. A machine that generates faster is finished sooner.`
      : 'A machine that generates faster is finished sooner, so it can spend less on power even where it draws more watts.';

  const runnerRows = runners
    .map(
      (r) => `<tr>
  <td class="c-model"><a href="/hardware/${esc(r.hw.id)}/">${esc(shortHardwareLabel(r.hw))}</a>${r.hw.price_scope === 'card_only' ? '<span class="c-quant">card only</span>' : ''}</td>
  <td>${fmtUsd(r.hw.price_usd)}</td>
  <td>${fmtUsd(r.cost.electricity)}</td>
  ${SPREAD_MONTHS.map((months) => `<td>${fmtUsd(monthlyOwned(r.hw, months, r.cost.electricity))}</td>`).join('\n  ')}
</tr>`,
    )
    .join('\n');

  const body = `<article class="prose">
<h1>What does it cost to run a local LLM per month?</h1>
<p class="lede">The power is cents. Running ${esc(dm.display_name)} on a ${esc(label)} at ${esc(fmtTokens(st.usage))} tokens a day costs ${fmtUsd(base.electricity)} a month in electricity. The monthly number that matters is the machine: ${fmtUsd(hw.price_usd)} once, which is ${fmtUsd(twoYears.owned)} a month if you keep it ${yearSpan(twoYears.months)}. Renting the same month's work costs ${fmtUsd(base.rented)}.</p>

<div class="answer">
  <div class="answer-row"><span class="answer-k">Electricity a month</span><span class="answer-v">${fmtUsd(base.electricity)}, on a <a href="/hardware/${esc(hw.id)}/">${esc(label)}</a>: ${esc(fmtHours(base.hoursPerDay))} of generating a day at ${hw.load_watts} W${standInPower ? `<span class="c-quant">${holdHyphens('stand-in')}</span>` : ''} and ${fmtUsd(st.kwh, { cents: true })} per kWh</span></div>
  <div class="answer-row"><span class="answer-k">The machine, by the month</span><span class="answer-v">${spread.map((s) => `${fmtUsd(s.owned)} over ${yearSpan(s.months)}`).join(', ')}: ${fmtUsd(hw.price_usd)} divided by the months you keep it, plus the power</span></div>
  <div class="answer-row"><span class="answer-k">The same month, rented</span><span class="answer-v">${fmtUsd(base.rented)} to rent ${ce.stand_in ? `${esc(ce.name)}, which is what ${esc(dm.display_name)} is priced as because nobody rents it` : ce.is_exact_match ? 'the same model' : `the nearest hosted equivalent, ${esc(ce.name)}`}, at ${fmtUsd(ce.input_price_per_mtok, { cents: true })} per million in and ${fmtUsd(ce.output_price_per_mtok, { cents: true })} out${ce.source_url ? ` (<a href="${esc(ce.source_url)}" rel="noopener">${esc(ce.source)}</a>, checked ${esc(ce.checked ?? '')})` : ''}</span></div>
  ${twoYears.crossing ? `<div class="answer-row"><span class="answer-k">Where the two meet</span><span class="answer-v">the rental bill passes ${fmtUsd(twoYears.owned)} a month at <b>${esc(fmtTokens(twoYears.crossing))} tokens a day</b>. Below that, renting is the cheaper month.</span></div>` : ''}
</div>

<p><a class="cta" href="${esc(calcLink({ hw: hw.id, model: dm.id }, data))}">Price your own month</a></p>

<h2>Where the ${fmtUsd(base.electricity)} comes from</h2>
<p>${esc(fmtTokens(st.usage))} tokens a day at ${esc(String(st.ratio))}:1 is ${n(inTokens)} you send and ${n(outTokens)} the model writes back. Only the ones it writes take time: at ${fmtNum(base.tokensPerSec, 1)} tok/s that is ${n(minutesPerDay)} minutes of generating a day. At ${hw.load_watts} W that comes to ${fmtNum(kwhPerMonth, 2)} kWh over a month, and at ${fmtUsd(st.kwh, { cents: true })} per kWh${data.defaults.electricity.source_url ? ` (the ${esc(data.defaults.electricity.country)} average, <a href="${esc(data.defaults.electricity.source_url)}" rel="noopener">${esc(sourceName(data.defaults.electricity.source_url))}</a>)` : ''} that is ${fmtUsd(base.electricity)} a month.</p>
<p class="note">That is the power the machine draws while it is generating.${standInPower ? ` The ${hw.load_watts} W is a stand-in: nobody has put a meter on this machine, and <a href="/hardware/${esc(hw.id)}/">its own page</a> says what the figure borrows.` : ''} Left out, all of which favour the machine less than shown: the time and power that reading your prompt takes, the machine idling while you think, and API prompt caching, which cuts the price of context you send again. Left out in the machine's favour: what it is worth when you sell it, and every other job it does while you own it.</p>

<h2>A month at each level of use</h2>
<p>Use it harder and the electricity rises with the hours; the rental bill rises with it, from the same tokens, and a great deal faster. The last column is the machine's price divided by what the month leaves over.</p>
${stack(`<table class="board">
<thead><tr><th>A day's use</th><th>Generating</th><th>Electricity a month</th><th>Rented</th><th>Pays the machine back in</th></tr></thead>
<tbody>${levelRows}</tbody>
</table>`, { fig: 4, labels: { 2: 'Electricity' } })}
<p>At ${esc(fmtTokens(levels[levels.length - 1].usage))} tokens a day, ${esc(lowerFirst(levels[levels.length - 1].label))}, the power bill is ${fmtUsd(levels[levels.length - 1].cost.electricity)} a month and the rental bill is ${fmtUsd(levels[levels.length - 1].cost.rented)}. That gap is the whole case for buying, and at ${esc(fmtTokens(st.usage))} tokens a day it is ${fmtUsd(base.gap)} a month against a ${fmtUsd(hw.price_usd)} machine.</p>

<h2>The power is not the cost. The machine is.</h2>
<p>Across the ${runners.length} current machines that run ${esc(dm.display_name)} at ${kctx}k context, a month of this work costs between ${fmtUsd(Math.min(...elec))} and ${fmtUsd(Math.max(...elec))} in electricity. Divide what they cost to buy over ${yearSpan(twoYears.months)} and the same month runs from ${fmtUsd(Math.min(...owned))} to ${fmtUsd(Math.max(...owned))}. The machine you pick moves the monthly figure by ${fmtNum(Math.max(...owned) / Math.min(...owned), 0)} times; the power it draws moves it by cents.</p>
${stack(`<table class="board">
<thead><tr><th>Machine</th><th>Price</th><th>Electricity a month</th>${SPREAD_MONTHS.map((months) => `<th>A month over ${yearSpan(months)}</th>`).join('')}</tr></thead>
<tbody>${runnerRows}</tbody>
</table>`, { fig: 1, labels: { 2: 'Electricity' } })}
<p class="note">List prices, current machines, each running ${esc(dm.display_name)} at ${kctx}k context and ${esc(fmtTokens(st.usage))} tokens a day. ${cardScopeNote(runners.map((r) => r.hw), data)} ${wattsLine}</p>

<h2>If you pay a subscription instead</h2>
<p>Every rental figure here is priced by the token, from the published rate for ${esc(ce.name)}, because that is a price this site can check. A subscription is a flat monthly bill, and the number to set against it is in the table above: ${fmtUsd(twoYears.owned)} a month for ${esc(fmtTokens(st.usage))} tokens a day on a ${esc(label)}${spread.length > 1 ? `, or ${fmtUsd(spread[spread.length - 1].owned)} if you keep it ${yearSpan(spread[spread.length - 1].months)}` : ''}. If your bill is smaller than that, the machine does not pay for itself by replacing it.</p>
<p>The calculator takes the bill directly: enter what you pay each month and it prices the machine against that instead of against per-token rates. Two things go with it, and both are in the small print there. A subscription buys the lab's own model, so the comparison only holds if ${esc(dm.display_name)} can do the work you are paying for. And a bill you pay whatever you use is not a bill that rises with use, so the falling-price assumption is switched off in that mode.</p>
<p><a class="cta" href="${esc(calcLink({ hw: hw.id, model: dm.id }, data))}">Put your own bill in</a></p>

<p class="note">Every figure is ${esc(dm.display_name)} at ${esc(dm.quantisation)} unless the row names another machine, at ${kctx}k context, ${esc(String(st.ratio))}:1 input to output, ${fmtUsd(st.kwh, { cents: true })} per kWh, and today's API prices held flat. A month is ${fmtNum(DAYS_PER_MONTH, 2)} days, the year divided by twelve. The speed above is ${esc(drow.throughput.measurement === 'measured' ? 'measured' : 'worked out from memory bandwidth rather than measured')}, and each machine page says which of the two it has. For the same arithmetic counted in tokens rather than months, read <a href="/local-llm-vs-api-cost/">what a million tokens costs each way</a>; for the machine that pays back soonest at each level of use, <a href="/best/">the best buys</a>.</p>
</article>`;

  return pageShell(
    {
      title: titleOf([
        'What does it cost to run a local LLM per month?',
        'Local LLM cost per month',
      ]),
      description: descOf([
        `${fmtUsd(base.electricity)} a month of electricity at ${fmtTokens(st.usage)} tokens a day, ${fmtUsd(base.rented)} to rent the same work, and ${fmtUsd(twoYears.owned)} a month for the machine itself. Every machine priced by the month.`,
        `What a local model costs a month: the electricity, the machine spread over the months you keep it, and the API bill for the same work.`,
      ]),
      canonical: '/cost-per-month/',
      ogImage: MONTHLY_CARD,
      crumbs: [{ href: '/', label: 'Sunk Cost' }, { href: '/cost-per-month/', label: 'Cost per month' }],
    },
    body,
    data,
  );
}

/* --------------------------------- build --------------------------------- */

write('/leaderboard/', leaderboard());
write('/best/', bestBuys());
write('/how-much-memory/', memoryPage());
// one page per size a machine here is sold in, because "what can I run with 16 GB"
// is asked about a number on a box rather than about a machine
for (const gb of MEMORY_SIZES) write(memorySizePath(gb), memorySizePage(gb));
write('/best-gpu/', gpuPage());
write('/local-llm-vs-api-cost/', tokenCostPage());
write('/cost-per-month/', monthlyCostPage());
for (const m of data.models) write(`/models/${m.id}/`, modelPage(m));
write('/hardware/', hardwareIndex());
for (const hw of data.hardware) write(`/hardware/${hw.id}/`, hardwarePage(hw));

// comparisons: the flagship current config of each family against every other,
// the pairs `headToHeads` above already worked out and linked from both sides,
// and one index in front of them so a match-up can be found without knowing
// which two things to start from
write('/compare/', compareIndex());
for (const [a, b] of hardwarePairs(data)) write(hardwareComparePath(a, b), comparePage(a, b));

// model head-to-heads: each model against the next one down the leaderboard, which is
// the comparison someone choosing has to make, and each last-generation model against
// the current one of its family nearest it in size, which is the one someone already
// running it asks
for (const [a, b] of modelPairs(data)) write(modelComparePath(a, b), modelComparePage(a, b));

const fingerprints = [
  // the home page has no body of its own; the calculator draws it
  { path: '/', hash: fingerprint({ title: '', description: '', body: readFileSync(new URL('../index.html', import.meta.url), 'utf8') }) },
  // every other page was fingerprinted as it was written, so the day in its own
  // markup and the day in the sitemap cannot be two different readings
  ...meta.map((p) => ({ path: p.path, hash: p.hash })),
];
const urls = fingerprints
  .map(({ path, hash }) => {
    const changed = publishedDate(recordedDates, path, hash);
    return `  <url><loc>${site}${path}</loc>${changed ? `<lastmod>${changed}</lastmod>` : ''}</url>`;
  })
  .join('\n');

// Built here, published at the foot of this file once every guard below has
// passed. Nothing reads these back off disk: a guard that re-opened a file the
// same script had just written would be checking the disk rather than the build,
// and it is the string about to be published that has to be right.
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`;

// Directories a reader reaches by trimming the address bar. /models/ holds all 55 model
// pages and is not a page itself, so trimming a model's address lands on nothing; the
// leaderboard is the model index in everything but its address. Both forms of each
// address are written, because a directory with no page of its own is not a directory
// Cloudflare will add a slash to. checkRedirects() holds the list to the pages this
// build actually writes, both ways, so neither a redirect to a page that has gone nor a
// new family of pages without one can ship.
const PARENT_REDIRECTS: [from: string, to: string][] = [['/models/', '/leaderboard/']];

// A head-to-head is paired by rule rather than by hand, so a model added to the data can
// retire one: the ladder re-sorts around the new score, or a memory neighbour is
// displaced. By then the address has been crawled, and a page that becomes a 404 takes
// whatever it had earned with it. So a retired address keeps answering, with a 301 to
// the page nearest the question it was asked: the model page of the side it names first,
// which carries that model's current match-ups. checkRetiredPages() reads the list back
// against the committed ledger, so the next retirement cannot be a silent one.
const RETIRED_PAGES: [from: string, to: string][] = [
  // 2026-10-21, to Nemotron 3.5 Bolt: it scores between Qwen3.6 27B and Qwen3.6 35B-A3B,
  // which were neighbours on the index until it arrived, and at 32k it asks a machine for
  // the memory that made Gemma 4 31B the nearest model to the two Qwen3 30B-A3B builds.
  ['/compare/qwen3-6-27b-q4-vs-qwen3-6-35b-a3b-q4/', '/models/qwen3.6-27b-q4/'],
  ['/compare/gemma-4-31b-q4-vs-qwen3-30b-a3b-2507-q4/', '/models/gemma-4-31b-q4/'],
  ['/compare/gemma-4-31b-q4-vs-qwen3-coder-30b-a3b-q4/', '/models/gemma-4-31b-q4/'],
  // 2026-10-22, to Qwen3.8 27B: Beam 1.0 scores 30, between it and Inkling Small, which
  // were neighbours on the index until it arrived.
  ['/compare/qwen3-8-27b-q4-vs-inkling-small-ud-q4/', '/models/qwen3.8-27b-q4/'],
  // 2026-10-27: Ling 3.1 flash scores 41, between GLM-5.3-Flash and Qwen3.8 Flash Next,
  // which were neighbours on the index until it arrived.
  ['/compare/glm-5-3-flash-ud-q4-vs-qwen3-8-flash-next-q4/', '/models/glm-5.3-flash-ud-q4/'],
  // and the same day, the Ling 3.0 rows moved on to the latent-attention path, which cut
  // what they ask a machine for at 32k and re-sorted four memory neighbours around them.
  ['/compare/ling-3-0-flash-q4-vs-glm-4-5-air-q4/', '/models/ling-3.0-flash-q4/'],
  ['/compare/ling-3-0-flash-q4-vs-devstral-2-123b-q4/', '/models/ling-3.0-flash-q4/'],
  ['/compare/qwen3-5-122b-a10b-ud-q4-vs-mistral-small-4-119b-q4/', '/models/qwen3.5-122b-a10b-ud-q4/'],
  ['/compare/qwen3-5-9b-q4-vs-ling-3-0-tiny-q4/', '/models/qwen3.5-9b-q4/'],
  // 2026-11-07: the memory rule now reads every model with a footprint rather than only
  // the scored ones, and four pairs had a nearer neighbour among the models the index has
  // not placed.
  ['/compare/nemotron-3-5-bolt-74b-a9b-iq2-vs-qwen3-30b-a3b-2507-q4/', '/models/nemotron-3.5-bolt-74b-a9b-iq2/'],
  ['/compare/nemotron-3-5-bolt-74b-a9b-iq2-vs-qwen3-coder-30b-a3b-q4/', '/models/nemotron-3.5-bolt-74b-a9b-iq2/'],
  ['/compare/granite-4-2-30b-q4-vs-nemotron-3-5-lightning-30b-q4/', '/models/granite-4.2-30b-q4/'],
  ['/compare/ling-3-0-flash-q4-vs-mistral-small-4-119b-q4/', '/models/ling-3.0-flash-q4/'],
  // 2026-11-10: Arete-27B needs 19.35 GB at 32k, which puts it between the three 27B
  // models that were each other's nearest neighbour across families, so Qwen3.6 27B and
  // Qwen3.8 27B both have a nearer one now.
  ['/compare/qwen3-6-27b-q4-vs-gemma-3-27b-q4/', '/models/qwen3.6-27b-q4/'],
  ['/compare/qwen3-8-27b-q4-vs-muse-glimmer-30b-q4/', '/models/qwen3.8-27b-q4/'],
  // 2026-11-22: Inkling 2 Mini needs 18.87 GB at 32k, which falls between the two Qwen
  // 27Bs and the 19.35 GB Arete-27B they were each paired with, so both of them have a
  // nearer neighbour across families now.
  ['/compare/qwen3-6-27b-q4-vs-arete-27b-q4/', '/models/qwen3.6-27b-q4/'],
  ['/compare/qwen3-8-27b-q4-vs-arete-27b-q4/', '/models/qwen3.8-27b-q4/'],
  // 2026-11-24: Ling 3.2 air needs 80.65 GB at 32k, 1.9% above GLM-4.5-Air's 79.16, so
  // GLM-4.5-Air's nearest neighbour across families is no longer the two Mistral rows at
  // 86.71 it had been paired with.
  ['/compare/glm-4-5-air-q4-vs-devstral-2-123b-q4/', '/models/glm-4.5-air-q4/'],
  ['/compare/glm-4-5-air-q4-vs-mistral-medium-3-5-128b-q4/', '/models/glm-4.5-air-q4/'],
  // 2026-11-25: LingSante-3.1-air-VL needs 78.92 GB at 32k, between Ling 3.0 flash's
  // 78.06 and Ling 3.2 air's 80.65, so it is the nearest model of their own family to
  // each of them and the page that paired the two of them directly has come down.
  ['/compare/ling-3-0-flash-q4-vs-ling-3-2-air-q4/', '/models/ling-3.0-flash-q4/'],
  // 2026-11-28: EXAONE 4.5 33B needs 23.00 GB at 32k, between Qwen3.6 35B-A3B's 22.80 and
  // Gemma 4 31B's 23.12, so it is the nearest model of another family to each of them and
  // the page that paired those two directly has come down.
  ['/compare/qwen3-6-35b-a3b-q4-vs-gemma-4-31b-q4/', '/models/qwen3.6-35b-a3b-q4/'],
  // 2026-11-29: Apriel 1.6 15B Thinker needs 15.23 GB at 32k, 0.03 GB above LFM2.5
  // 24B-A2B's 15.20, so the nearest model of another family to the Liquid row is Apriel
  // rather than the Qwen3 14B it had been paired with.
  ['/compare/qwen3-14b-q4-vs-lfm2-5-24b-a2b-q4/', '/models/qwen3-14b-q4/'],
  // 2026-12-03: Raon-1 mini needs 19.95 GB at 32k, between Devstral Small 2 24B's 19.70 and
  // GLM-4.7-Flash's 20.08, so it is the nearest model of another family to each of them and
  // the page that paired those two directly has come down.
  ['/compare/glm-4-7-flash-q4-vs-devstral-small-2-24b-q4/', '/models/glm-4.7-flash-q4/'],
  // 2026-12-04: MiniCPM5 15B-A2.5B needs 10.06 GB at 32k, between Qwen3 8B's 9.86 and
  // Granite 4.2 8B's 10.72, so it is the nearest model of another family to each of them
  // and the page that paired those two directly has come down.
  ['/compare/granite-4-2-8b-q4-vs-qwen3-8b-q4/', '/models/granite-4.2-8b-q4/'],
  // 2026-12-05: Qwen4 35B-A3B needs 22.21 GB at 32k, between KAT-Coder V2.5's 22.06 and
  // Nemotron 3.5 Bolt's 22.29, so it is the nearest model of another family to each of
  // three rows that had been paired with each other, and those pages have come down.
  ['/compare/nemotron-3-5-bolt-74b-a9b-iq2-vs-kat-coder-v2-5-q4/', '/models/nemotron-3.5-bolt-74b-a9b-iq2/'],
  ['/compare/nemotron-3-5-bolt-74b-a9b-iq2-vs-ornith-1-5-35b-a3b-q4/', '/models/nemotron-3.5-bolt-74b-a9b-iq2/'],
  ['/compare/qwen3-6-35b-a3b-q4-vs-qwen3-coder-30b-a3b-q4/', '/models/qwen3.6-35b-a3b-q4/'],
  // 2026-12-06: MedGemma 2 26B-A4B needs 18.43 GB at 32k, 0.18 under Qwen3.8 27B's 18.61,
  // so the nearest model of another family to the Qwen row is MedGemma rather than the
  // Inkling 2 Mini at 18.87 it had been paired with.
  ['/compare/qwen3-8-27b-q4-vs-inkling-2-mini-iq4/', '/models/qwen3.8-27b-q4/'],
  // 2026-12-13: Apodex 1.1 mini needs 22.38 GB at 32k, which is Ornith 1.5 35B-A3B's figure
  // to the hundredth of a gigabyte, so the nearest model of another family to the Ornith row
  // is Apodex rather than the two Olmo 3.1 32B builds at 22.43 it had been paired with.
  ['/compare/ornith-1-5-35b-a3b-q4-vs-olmo-3-1-32b-instruct-q4/', '/models/ornith-1.5-35b-a3b-q4/'],
  ['/compare/ornith-1-5-35b-a3b-q4-vs-olmo-3-1-32b-think-q4/', '/models/ornith-1.5-35b-a3b-q4/'],
  // 2026-12-20: SmolSwarm-9B is a finetune of Qwen3.5 9B that keeps its geometry and its
  // file size, so the two need 6.75 GB at 32k apiece and each is the other's nearest model
  // of another family. Ornith 1.5 9B at 6.85 was the Qwen row's neighbour until today.
  ['/compare/qwen3-5-9b-q4-vs-ornith-1-5-9b-q4/', '/models/qwen3.5-9b-q4/'],
  // 2026-12-21: Relic-Y2K 20B needs 16.49 GB at 32k, a quarter of a gigabyte from Muse
  // Glimmer 1.5 30B's 16.21, so it is that row's nearest model of another family. Apriel
  // 1.6 15B Thinker at 15.23 held the place until today and keeps its Liquid pair.
  ['/compare/apriel-1-6-15b-thinker-q4-vs-muse-glimmer-1-5-30b-qat-q4/', '/models/muse-glimmer-1.5-30b-qat-q4/'],
  // 2026-12-22: Matilda Quokka 1 needs 27.82 GB at 32k, 0.05 above Nanbeige4.3 33B's 27.77,
  // so the nearest model of another family to the Nanbeige row is Matilda rather than the
  // Qwen3-32B at 28.35 it had been paired with. Qwen3-32B's own nearest was already the
  // DeepSeek R1 distill at 28.44 and it keeps that pair.
  ['/compare/qwen3-32b-q4-vs-nanbeige4-3-33b-q4/', '/models/nanbeige4.3-33b-q4/'],
  // 2026-12-23: Loyal 6GB needs 8.31 GB at 32k, which lands between Gemma 4 12B's 7.99 and
  // Mellum2.1 12B-A2.5B's 8.58, so it is now the nearest model of another family to each of
  // them and the pair those two made is two pairs.
  ['/compare/gemma-4-12b-q4-vs-mellum2-1-12b-a2-5b-q4/', '/models/gemma-4-12b-q4/'],
  // 2026-12-24: Edama Petit 0.1 needs 24.40 GB at 32k, 0.03 above Flint 1.1's 24.37, so the
  // nearest model of another family to the Flint row is Edama rather than the Clover 35B-A3B
  // at 23.67 it had been paired with. Clover's own nearest was already Gemma 4 31B at 23.12
  // and it keeps that pair.
  ['/compare/clover-35b-a3b-q4-vs-flint-v1-1-40b-a2-5b-q4/', '/models/flint-v1.1-40b-a2.5b-q4/'],
  // 2026-12-30: MiniCPM-o 5.5 needs 21.84 GB at 32k, between Qwen3-Coder 30B-A3B's 21.78 and
  // Laguna XS 2.1's 21.86, so it is the nearest model of another family to each of them and
  // the page that paired those two directly has come down.
  ['/compare/qwen3-coder-30b-a3b-q4-vs-laguna-xs-2-1-q4/', '/models/qwen3-coder-30b-a3b-q4/'],
  // 2026-12-31: Qwen3.8 Flash Next needs 83.54 GB at 32k now that its weights are the
  // 82.53 GB a machine holds of unsloth's UD-Q4_K_XL, between Ling 3.2 air's 80.65 and the
  // 86.71 Devstral 2 123B and Mistral Medium 3.5 128B both need, so it is the nearest model
  // of another family to all three and the two pages those three made between them have come
  // down. The same move takes it from 180B of parameters to 125.74B, which is 1.87 times
  // Qwen3 235B-A22B Instruct 2507's 235.1B where the generation rule allows 1.5, so the page
  // pairing that retired row with its successor has come down with them.
  ['/compare/devstral-2-123b-q4-vs-ling-3-2-air-q4/', '/models/devstral-2-123b-q4/'],
  ['/compare/ling-3-2-air-q4-vs-mistral-medium-3-5-128b-q4/', '/models/ling-3.2-air-q4/'],
  ['/compare/qwen3-235b-a22b-2507-q4-vs-qwen3-8-flash-next-q4/', '/models/qwen3.8-flash-next-q4/'],
];
const redirectLines = ([from, to]: [string, string]) => `${from.replace(/\/$/, '')} ${to} 301\n${from} ${to} 301`;
const redirectsTxt = `${[...PARENT_REDIRECTS, ...RETIRED_PAGES].map(redirectLines).join('\n')}\n`;
const nextLedger = nextDates(recordedDates, fingerprints, today);

/**
 * A generation head-to-head is the one page on the site that prices a machine nobody
 * sells, so it has more ways to mislead than any other. The launch price is the whole
 * of its pay-back column; the memory is equal on both sides by the rule that paired
 * them, so the page's answer rests on the bandwidth; and the newer machine's wattage is
 * a stand-in borrowed from the older one, which makes two equal numbers in the power row
 * look like a finding.
 *
 * So this holds five claims. The pair really is one family, one chip tier and one memory
 * size a generation apart in the data. The page says the older side's price is a launch
 * price. It names both bandwidth figures, and calls the newer one wider only where the
 * data says it is. It says so where a power figure is standing in for another. And it
 * hands the reader a way to price the older machine at what they would actually pay.
 */
function checkGenerationPairs() {
  const problems: string[] = [];
  let pages = 0;
  let standIns = 0;
  for (const [old, now] of generationPairs(data)) {
    pages++;
    const path = hardwareComparePath(old, now);
    const html = meta.find((m) => m.path === path)?.html ?? '';
    if (!html) {
      problems.push(`${path} is a generation pair with no page`);
      continue;
    }
    const co = appleChip(old);
    const cn = appleChip(now);
    if (!co || !cn || co.tier !== cn.tier || co.gen >= cn.gen || old.family !== now.family
      || old.unified_memory_gb !== now.unified_memory_gb
      || (old.generation ?? 'current') !== 'previous' || (now.generation ?? 'current') !== 'current')
      problems.push(`${path} is not one family, one chip tier and one memory size a generation apart`);
    if (old.price_usd == null || now.price_usd == null)
      problems.push(`${path} prices pay-back on a machine with no published price`);
    if (!unesc(html).includes(`${shortHardwareLabel(old)} is the previous generation, so every figure here for it is priced at what it launched at`))
      problems.push(`${path} does not say the ${shortHardwareLabel(old)}'s price is the one it launched at`);
    const when = discontinuedOn(old);
    if (when && !html.includes(`stopped selling the ${esc(shortHardwareLabel(old))} on ${when}`))
      problems.push(`${path} does not name ${when}, the day the data says the ${shortHardwareLabel(old)} stopped being sold`);
    // the comparison table prints both bandwidths on its own, so this asks for the
    // sentence that says which of them the money buys, in the form the data supports
    const bo = old.memory_bandwidth_gbs;
    const bn = now.memory_bandwidth_gbs;
    const claim = bo == null || bn == null
      ? 'The data does not have a bandwidth figure for both of them.'
      : bn > bo
        ? `the ${now.chip} reads its memory at ${bn} GB/s where the ${old.chip} reads it at ${bo}.`
        : bn === bo
          ? `both read their memory at ${bn} GB/s,`
          : `The older chip has the wider path to memory, ${bo} GB/s against ${bn}.`;
    if (!unesc(html).includes(claim))
      problems.push(`${path} does not say what the ${now.chip} changes about reading memory, in the form the data supports`);
    if (bn != null && bo != null && bn <= bo && unesc(html).includes(`the ${now.chip} reads its memory at ${bn} GB/s where`))
      problems.push(`${path} calls the ${now.chip} the faster read when the data does not say so`);
    if (now.load_watts_status === 'stand_in' || old.load_watts_status === 'stand_in') {
      standIns++;
      if (!unesc(html).includes('stand'))
        problems.push(`${path} prints a stand-in power figure without saying it is one`);
    }
    if (!html.includes(`href="${esc(calcLink({ hw: old.id }, data))}"`))
      problems.push(`${path} gives no way to price the ${shortHardwareLabel(old)} at what a reader would pay`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} generation head-to-head${problems.length === 1 ? '' : 's'} do not hold to the data`);
  }
  console.log(`  ${pages} head-to-heads between a discontinued machine and the one that replaced it, each naming both bandwidths, the launch price it prices and a way to enter your own; ${standIns} say a power figure is standing in`);
}

/**
 * The four head-to-heads between two configurations of one box with different chips in
 * them. The reader arrives at these from a configurator, where the two machines are one
 * line apart and the only visible difference is the memory, so the page's whole job is
 * to say what else changed — and that makes it the page with the most ways to overclaim.
 * The cores are the thing a buyer expects to pay for and the thing that moves the speeds
 * least: a token is written by reading the model out of memory, and on three of these
 * four pairs both chips read it at the same rate.
 *
 * So this holds four claims. The pair really is one box, sold on two chips, both still
 * on sale and both priced, with the cheaper side first and each side the cheapest of its
 * own chip. The page names both chips in the data's own words, and where the data counts
 * the graphics part on both sides it prints both counts and the step between them. It
 * says the dearer chip reads memory faster only where the data says it does, and where
 * both read it at the same rate it says that instead. And it hands the reader a way to
 * price the cheaper box on its own, which is the choice the page is about.
 */
function checkChipStepPairs() {
  const problems: string[] = [];
  let pages = 0;
  let equalBandwidth = 0;
  for (const [lo, hi] of chipStepPairs(data)) {
    pages++;
    const path = hardwareComparePath(lo, hi);
    const html = unesc(meta.find((m) => m.path === path)?.html ?? '');
    if (!html) {
      problems.push(`${path} is a chip-step pair with no page`);
      continue;
    }
    const cheapestOn = (h: Hardware) =>
      data.hardware
        .filter((x) => x.family === h.family && x.chip === h.chip && x.chip_variant === h.chip_variant
          && x.price_usd != null && (x.generation ?? 'current') === 'current')
        .sort((x, y) => x.price_usd! - y.price_usd! || x.id.localeCompare(y.id))[0];
    if (lo.family !== hi.family || lo.chip !== hi.chip || lo.chip_variant === hi.chip_variant)
      problems.push(`${path} is not one box sold on two chips`);
    if (lo.price_usd == null || hi.price_usd == null || lo.price_usd >= hi.price_usd)
      problems.push(`${path} does not put the cheaper configuration first, or prices one of them at nothing`);
    if ((lo.generation ?? 'current') !== 'current' || (hi.generation ?? 'current') !== 'current')
      problems.push(`${path} compares a machine that is no longer sold`);
    if (cheapestOn(lo)?.id !== lo.id || cheapestOn(hi)?.id !== hi.id)
      problems.push(`${path} is not the cheapest machine on each of the two chips`);
    for (const h of [lo, hi])
      if (!html.includes(h.chip_variant ?? ''))
        problems.push(`${path} does not name the ${shortHardwareLabel(h)}'s chip as the data writes it`);
    const cl = gpuCores(lo);
    const ch = gpuCores(hi);
    if (cl != null && ch != null && ch > cl) {
      const unit = /\bCU\b/.test(`${lo.chip_variant ?? ''}${hi.chip_variant ?? ''}`) ? 'compute units' : 'GPU cores';
      if (!html.includes(`The step adds ${ch - cl} ${unit} to the graphics part, ${ch} against ${cl}.`))
        problems.push(`${path} does not print the ${unit} the data counts on both sides`);
    }
    const bl = lo.memory_bandwidth_gbs;
    const bh = hi.memory_bandwidth_gbs;
    const wider = `The dearer chip has the wider path to memory as well, ${bh} GB/s against ${bl}.`;
    const equal = `both chips read it at ${bl} GB/s`;
    if (bl != null && bh != null && bh > bl && !html.includes(wider))
      problems.push(`${path} does not say the dearer chip reads memory faster where the data says it does`);
    if (bl != null && bh != null && bh === bl) {
      equalBandwidth++;
      if (!html.includes(equal))
        problems.push(`${path} does not say both chips read memory at the same rate`);
      if (html.includes('wider path to memory'))
        problems.push(`${path} claims a wider path to memory that the data does not give either side`);
    }
    // the page's own top has a link to the same address, so this asks for the one in
    // this section: the sentence that tells a reader to price the cheaper box first
    if (!html.includes(`<a href="${calcLink({ hw: lo.id }, data)}">Price the ${shortHardwareLabel(lo)} on its own</a>`))
      problems.push(`${path} does not offer the ${shortHardwareLabel(lo)} on its own where it asks the reader to weigh the step`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} chip-step head-to-head${problems.length === 1 ? '' : 's'} do not hold to the data`);
  }
  console.log(`  ${pages} head-to-heads between the two chips one box is sold on, each naming both chips as the data writes them; ${equalBandwidth} say the bigger chip reads memory no faster`);
}

/**
 * Electricity is the running cost in every pay-back figure on this site, and for 30 of
 * the 56 machines the data holds no power figure for the machine at all: it borrows the
 * nearest one it has. Printed bare, a borrowed watt reads as a measurement of the machine
 * beside it — and where a comparison borrows one side's figure for the other, two equal
 * numbers in the power row read as a finding about both.
 *
 * So this holds three claims wherever a power figure prints. The comparison row prints
 * exactly what the data says, marker and all, so a borrowed figure is marked where the
 * reader meets it and a measured one never wears the marker. Every page carrying a
 * borrowed figure says in words that it is one, rather than leaving it to the marker.
 * And every such comparison says what that number is paying for, which is the electricity
 * in its own pay-back column.
 */
function checkStandInPower() {
  const problems: string[] = [];
  const standIn = (h: Hardware) => h.load_watts_status === 'stand_in' && h.load_watts != null;
  // "stand-in" carries its own hyphen, so holdHyphens() holds it to one line inside the marker
  const marker = /<span class="c-quant"><span class="nobreak">stand-in<\/span><\/span>/g;
  let pages = 0;
  for (const [a, b] of hardwarePairs(data)) {
    const path = hardwareComparePath(a, b);
    const html = meta.find((m) => m.path === path)?.html ?? '';
    if (!html) {
      problems.push(`${path} is a machine head-to-head with no page`);
      continue;
    }
    if (!html.includes(`<tr><th>Power under load</th><td>${powerWithSource(a)}</td><td>${powerWithSource(b)}</td></tr>`))
      problems.push(`${path} does not print the power row the data says, marker and all`);
    const borrowed = [a, b].filter(standIn);
    // the marker only means something while a measured figure never wears one
    if ((html.match(marker) ?? []).length !== borrowed.length)
      problems.push(`${path} marks ${(html.match(marker) ?? []).length} power figures as stand-ins where the data has ${borrowed.length}`);
    if (!borrowed.length) continue;
    pages++;
    const prose = unesc(html).replace(marker, '');
    if (!/stand-in|stands the|standing in/.test(prose))
      problems.push(`${path} prints a borrowed power figure and only the marker says so`);
    if (!/prices (?:the|its) electricity|is priced from/.test(prose))
      problems.push(`${path} does not say what its borrowed power figure is paying for`);
  }
  let machines = 0;
  for (const h of data.hardware) {
    if (!standIn(h)) continue;
    const html = meta.find((m) => m.path === `/hardware/${h.id}/`)?.html;
    if (html == null) continue;
    machines++;
    if (!unesc(html).includes(`${h.load_watts} W (stand-in)`))
      problems.push(`/hardware/${h.id}/ prints ${h.load_watts} W without saying it is a stand-in`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page${problems.length === 1 ? '' : 's'} print a borrowed power figure as if it were measured`);
  }
  console.log(`  ${machines} machines carry a borrowed power figure; the ${pages} head-to-heads that print one mark it and say what it prices`);
}


/**
 * The local-vs-API page prices a million tokens both ways and then rests everything
 * on one claim: that break-even counted in tokens is a constant, the same number at
 * every level of use. That is only true while the API price is held flat, which is
 * the calculator's default and could stop being it, and the figures either side of
 * it move whenever a rental price, a wattage or a measured speed changes.
 *
 * So this recomputes the lot: every model the machine holds, both of its prices, the
 * multiple between them, the constant itself, and the spread across the machines that
 * run the same model. A figure that has drifted out of the page stops the build.
 */
function checkTokenCost() {
  const path = '/local-llm-vs-api-cost/';
  const page = meta.find((p) => p.path === path);
  if (!page) throw new Error('no local-vs-API page was written');
  const html = unesc(page.html);
  const problems: string[] = [];
  const st = defaultState(data);
  const hw = costMachine(data);
  const costs = tokenCosts(hw, data);
  if (!costs.length) throw new Error(`${path}: the ${hardwareLabel(hw)} holds no model that can be priced`);

  // every model the machine holds, with both of the prices the page quotes for it
  for (const c of costs) {
    if (!html.includes(`/models/${c.row.model.id}/`))
      problems.push(`${path} leaves out ${c.row.model.id}, which the ${hardwareLabel(hw)} holds`);
    for (const [side, v] of [['rented', c.cost.rented], ['generated', c.cost.generated]] as const)
      if (!html.includes(`>${fmtPerMtok(v)}<`))
        problems.push(`${path} does not print ${fmtPerMtok(v)}, what a million tokens of ${c.row.model.display_name} costs ${side}`);
  }

  // the sweep under the table, both ways round: the sentence the data writes is the
  // sentence on the page, so the sweep wording cannot be dropped where the data holds
  // it and cannot be claimed where it does not
  {
    const said = paybackSentence(costs.filter((c) => c.cost.breakevenTokens != null).length, costs.length);
    if (!html.includes(said)) problems.push(`${path} does not say "${said}", which is what the ${costs.length} models on it come to`);
  }

  // the claim the page is built on: the same count of tokens at every level of use
  const view = computeView({ ...st, hw: hw.id }, data);
  const dm = view.model!;
  const levels = bestUsageLevels(data);
  const counts = levels.map((l) => computeView({ ...st, hw: hw.id, model: dm.id, usage: l.usage }, data).calc?.breakevenTokens ?? null);
  const distinct = new Set(counts.map((c) => (c == null ? 'never' : Math.round(c))));
  if (distinct.size !== 1)
    problems.push(`${path} says the break-even token count is the same at every level of use, and it is not: ${[...distinct].join(', ')}`);
  const constant = fmtTokens(counts[0]);
  const printed = (html.match(new RegExp(`${constant.replace(/\./g, '\\.')} tokens`, 'g')) ?? []).length;
  if (printed < levels.length + 1)
    problems.push(`${path} prints ${constant} tokens ${printed} times; it is the answer and every one of the ${levels.length} levels of use`);
  for (const l of levels) {
    const v = computeView({ ...st, hw: hw.id, model: dm.id, usage: l.usage }, data);
    if (!html.includes(fmtDuration(v.calc!.breakevenDays)))
      problems.push(`${path} does not print ${fmtDuration(v.calc!.breakevenDays)}, how long ${constant} tokens takes at ${fmtTokens(l.usage)} a day`);
  }

  // the headline pairing, its multiple, and the wattage the electricity rests on
  const base = tokenCost(dm, hw, rowFor(view, dm)!.throughput.tokensPerSec!, data)!;
  if (base.generated > 0 && !html.includes(`${fmtNum(base.rented / base.generated, 0)} times less`))
    problems.push(`${path} does not say renting ${dm.display_name} costs ${fmtNum(base.rented / base.generated, 0)} times what generating it does`);
  if (hw.load_watts_status === 'stand_in' && !page.html.includes(`${hw.load_watts} W<span class="c-quant">${holdHyphens('stand-in')}</span>`))
    problems.push(`${path} prices the electricity on ${hw.load_watts} W without saying that figure is a stand-in`);

  // every mix the calculator offers, priced on the same pairing
  for (const u of data.defaults.use_cases) {
    const c = tokenCost(dm, hw, rowFor(view, dm)!.throughput.tokensPerSec!, data, u.ratio)!;
    if (!html.includes(u.label)) problems.push(`${path} leaves out the ${u.label} mix`);
    if (c.breakevenTokens != null && !html.includes(`${fmtTokens(c.breakevenTokens)} tokens`))
      problems.push(`${path} does not print ${fmtTokens(c.breakevenTokens)} tokens, what ${u.label} takes to pay the machine back`);
  }

  // the spread across the machines that run the same model, which the page sets
  // against the spread in their prices
  const runners = data.hardware
    .filter((h) => h.price_usd != null && (h.generation ?? 'current') === 'current')
    .map((h) => {
      const v = computeView({ ...st, hw: h.id, model: dm.id }, data);
      const r = rowFor(v, dm);
      return v.model?.id === dm.id && r?.throughput.tokensPerSec != null ? tokenCost(dm, h, r.throughput.tokensPerSec, data) : null;
    })
    .filter((c): c is TokenCost => !!c);
  const gen = runners.map((c) => c.generated);
  for (const v of [Math.min(...gen), Math.max(...gen)])
    if (!html.includes(fmtPerMtok(v)))
      problems.push(`${path} does not print ${fmtPerMtok(v)}, an end of what a million tokens costs to generate across the ${runners.length} machines that run ${dm.display_name}`);

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} figure${problems.length === 1 ? '' : 's'} on ${path} no longer match the data`);
  }
  console.log(
    `  ${path} prices ${costs.length} models both ways on the ${hardwareLabel(hw)}, and ${constant} tokens pays it back at all ${levels.length} levels of use`,
  );
}

/**
/**
 * The monthly page makes four claims the data can move underneath it, and every
 * one of them reads well while being wrong. The electricity and the rental bill
 * at each level of use; the machine's price divided over each span it offers;
 * the level of use where the rental bill passes that; and the spread across the
 * machines that run the same model, which is the page's own finding — that the
 * box you buy moves the monthly figure by an order of magnitude and the watts it
 * draws move it by cents.
 *
 * So it recomputes the lot and holds the page to it. A wattage, a rental price or
 * a measured speed changing is enough to move any of them.
 */
function checkMonthlyCost() {
  const path = '/cost-per-month/';
  const page = meta.find((p) => p.path === path);
  if (!page) throw new Error('no cost-per-month page was written');
  const html = unesc(page.html);
  const problems: string[] = [];
  const st = defaultState(data);
  const hw = costMachine(data);
  const dm = computeView({ ...st, hw: hw.id }, data).model!;
  const base = monthlyCost(dm, hw, data);
  if (!base) throw new Error(`${path}: the ${hardwareLabel(hw)} cannot be priced on ${dm.display_name}`);

  // the two sides of the headline month, and the hours the electricity is
  for (const [what, v] of [['the electricity', base.electricity], ['the rental bill', base.rented]] as const)
    if (!html.includes(fmtUsd(v))) problems.push(`${path} does not print ${fmtUsd(v)}, ${what} for a month at ${fmtTokens(st.usage)} tokens a day`);
  if (!html.includes(fmtHours(base.hoursPerDay)))
    problems.push(`${path} does not print ${fmtHours(base.hoursPerDay)}, what the machine spends generating a day`);

  // a month at each level of use, both ways, and how long the machine takes at it
  for (const l of bestUsageLevels(data)) {
    const c = monthlyCost(dm, hw, data, l.usage);
    if (!c) {
      problems.push(`${path} prices ${fmtTokens(l.usage)} tokens a day, which cannot be priced`);
      continue;
    }
    for (const [side, v] of [['costs in electricity', c.electricity], ['costs rented', c.rented]] as const)
      if (!html.includes(`>${fmtUsd(v)}<`))
        problems.push(`${path} does not print ${fmtUsd(v)}, what a month at ${fmtTokens(l.usage)} tokens a day ${side}`);
    if (!html.includes(fmtDuration(c.breakevenDays)))
      problems.push(`${path} does not print ${fmtDuration(c.breakevenDays)}, how long the machine takes at ${fmtTokens(l.usage)} a day`);
  }

  // the division the whole page rests on: the price over each span it offers,
  // and the use at which renting stops being the cheaper month
  for (const months of SPREAD_MONTHS) {
    const owned = monthlyOwned(hw, months, base.electricity)!;
    if (!html.includes(fmtUsd(owned)))
      problems.push(`${path} does not print ${fmtUsd(owned)}, what the ${hardwareLabel(hw)} costs a month over ${months} months`);
  }
  const crossing = monthlyCrossing(dm, hw, data, SPREAD_MONTHS[Math.min(1, SPREAD_MONTHS.length - 1)]);
  if (crossing != null && !html.includes(`${fmtTokens(crossing)} tokens a day`))
    problems.push(`${path} does not print ${fmtTokens(crossing)} tokens a day, where the rental bill passes what the machine costs a month`);
  if (crossing == null && html.includes('the rental bill passes'))
    problems.push(`${path} says where the rental bill passes the machine's month, and there is no such level of use`);

  // the spread the page's own finding is drawn from, and the power figure it rests on
  const runners = data.hardware
    .filter((h) => h.price_usd != null && (h.generation ?? 'current') === 'current')
    .map((h) => ({ hw: h, cost: monthlyCost(dm, h, data) }))
    .filter((r): r is { hw: Hardware; cost: MonthlyCost } => !!r.cost);
  const elec = runners.map((r) => r.cost.electricity);
  const owned = runners.map((r) => monthlyOwned(r.hw, SPREAD_MONTHS[Math.min(1, SPREAD_MONTHS.length - 1)], r.cost.electricity)!);
  for (const [what, v] of [
    ['the cheapest month of electricity', Math.min(...elec)],
    ['the dearest month of electricity', Math.max(...elec)],
    ['the cheapest machine by the month', Math.min(...owned)],
    ['the dearest machine by the month', Math.max(...owned)],
  ] as const)
    if (!html.includes(fmtUsd(v)))
      problems.push(`${path} does not print ${fmtUsd(v)}, ${what} across the ${runners.length} machines that run ${dm.display_name}`);
  for (const r of runners) {
    if (!html.includes(`/hardware/${r.hw.id}/`))
      problems.push(`${path} leaves out the ${hardwareLabel(r.hw)}, which runs ${dm.display_name}`);
    // every machine over every span the page offers, so a column cannot quietly
    // go missing: the spread is the page's answer and each row of it is a claim
    for (const months of SPREAD_MONTHS) {
      const v = monthlyOwned(r.hw, months, r.cost.electricity)!;
      if (!html.includes(`>${fmtUsd(v)}<`))
        problems.push(`${path} does not print ${fmtUsd(v)}, what the ${hardwareLabel(r.hw)} costs a month over ${months} months`);
    }
  }
  for (const months of SPREAD_MONTHS)
    if (!html.includes(`A month over ${yearSpan(months)}`))
      problems.push(`${path} prices the machines over ${months} months without a column that says so`);
  if (hw.load_watts_status === 'stand_in' && !page.html.includes(`${hw.load_watts} W<span class="c-quant">${holdHyphens('stand-in')}</span>`))
    problems.push(`${path} prices the electricity on ${hw.load_watts} W without saying that figure is a stand-in`);

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} figure${problems.length === 1 ? '' : 's'} on ${path} no longer match the data`);
  }
  console.log(
    `  ${path} prices a month on ${runners.length} machines: ${fmtUsd(Math.min(...elec))} to ${fmtUsd(Math.max(...elec))} of electricity against ${fmtUsd(Math.min(...owned))} to ${fmtUsd(Math.max(...owned))} for the machines themselves`,
  );
}

/**
 * What the first paragraph of a model page now promises, held to the table it
 * came from. Three claims, all read back out of the rendered page rather than
 * taken from the array that wrote it.
 *
 * The paragraph names the cheapest machine that runs the model. It prints the
 * speed that machine's row prints, to the digit, so a reader who scrolls to the
 * table finds the figure they arrived with rather than one rounded differently.
 * And no page invents one: a pair with no speed says nothing about speed, which
 * is the case the site's honesty rule is actually about.
 */
function checkLedeSpeeds() {
  const problems: string[] = [];
  const text = (html: string) => unesc(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  let named = 0;
  let quoted = 0;
  let silent = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((x) => x.path === path)?.html;
    if (html == null) continue;
    const lede = text(html.match(/<p class="lede">([\s\S]*?)<\/p>/)?.[1] ?? '');
    const cheapest = runnersFor(m, data)[0];
    // A model no machine here holds has no cheapest machine and no speed, and
    // its opening paragraph says so in the block under it. It may not claim one.
    if (!cheapest) {
      if (/tok\/s/.test(lede)) problems.push(`${path} opens with a speed and no machine on this site runs it`);
      continue;
    }
    named++;
    const label = shortHardwareLabel(cheapest.hw);
    if (!lede.includes(label)) problems.push(`${path} does not name the ${label} in its first paragraph, the cheapest machine that runs it`);
    const tps = cheapest.view.throughput?.tokensPerSec ?? null;
    if (tps == null) {
      silent++;
      if (/tok\/s/.test(lede)) problems.push(`${path} opens with a speed and there is none for the ${label}`);
      continue;
    }
    quoted++;
    const said = `${fmtNum(tps, tps < 10 ? 1 : 0)} tok/s`;
    if (!lede.includes(said)) problems.push(`${path} does not open with the ${said} the ${label} runs it at`);
    // the same figure in the table's first row, which is that machine's own
    const firstRow = text(html.split('<tbody>')[1]?.split('</tr>')[0] ?? '');
    const printed = firstRow.match(/([\d,.]+) tok\/s/)?.[1];
    if (printed == null) problems.push(`${path} opens with ${said} and its table's first row prints no speed`);
    else if (`${printed} tok/s` !== said) problems.push(`${path} opens with ${said} and its table's first row says ${printed} tok/s`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model page${problems.length === 1 ? '' : 's'} open with a speed the page itself does not bear out`);
  }
  console.log(
    `  ${named} model pages open by naming the cheapest machine that runs them, ${quoted} of them with the speed that machine's own row prints${silent ? `, ${silent} with no speed to give` : ''}`,
  );
}

/**
 * The same three claims on the other side of the site: what the first paragraph
 * of a machine page now promises about speed, held to the table it came from.
 *
 * A machine page's opening named the strongest model the machine holds and then
 * the money. The speed for that pair was on the page but not in its words, so
 * the one figure somebody searching a machine name and "tokens per second"
 * arrived for was the one thing the paragraph did not say.
 *
 * The strongest model is worked out here from the data rather than taken from
 * the variable that wrote the sentence, so a change to the table's ordering
 * fails this rather than quietly passing it. The speed has to be the one that
 * machine's own first row prints, to the digit, and it has to say whether
 * anybody measured it. And no page invents one: a machine with no speed for the
 * model it leads on says nothing about speed, which is the case the site's
 * honesty rule is actually about.
 */
function checkMachineLedeSpeeds() {
  const problems: string[] = [];
  const text = (html: string) => unesc(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  const ctx = ctxLabel(defaultState(data).ctx);
  let named = 0;
  let quoted = 0;
  let silent = 0;
  for (const hw of data.hardware) {
    const path = `/hardware/${hw.id}/`;
    const html = meta.find((x) => x.path === path)?.html;
    if (html == null) continue;
    const lede = text(html.match(/<p class="lede">([\s\S]*?)<\/p>/)?.[1] ?? '');
    const strongest = computeView({ ...defaultState(data), hw: hw.id }, data).rows.filter((r) => r.fit.status === 'fits')[0];
    // A machine that holds nothing at this context has no strongest model and no
    // speed. It may not claim one.
    if (!strongest) {
      if (/tok\/s/.test(lede)) problems.push(`${path} opens with a speed and holds no model at ${ctx}`);
      continue;
    }
    named++;
    if (!lede.includes(strongest.model.display_name))
      problems.push(`${path} does not name ${strongest.model.display_name} in its first paragraph, the strongest model it holds`);
    const tps = strongest.throughput.tokensPerSec;
    if (tps == null) {
      silent++;
      if (/tok\/s/.test(lede)) problems.push(`${path} opens with a speed and there is none for ${strongest.model.display_name}`);
      continue;
    }
    quoted++;
    const said = `${fmtNum(tps, tps < 10 ? 1 : 0)} tok/s`;
    const basis = strongest.throughput.measurement === 'measured' ? 'measured' : 'worked out from memory bandwidth';
    if (!lede.includes(`The strongest it holds, ${strongest.model.display_name}, runs at ${said} with a ${ctx} window, ${basis}.`))
      problems.push(`${path} does not open with the ${said} it runs ${strongest.model.display_name} at, at ${ctx}, ${basis}`);
    // the same figure in the first row of this machine's own table, which is the
    // row for the model the paragraph leads on
    const firstRow = text(html.split('<tbody>')[1]?.split('</tr>')[0] ?? '');
    if (!firstRow.includes(strongest.model.display_name))
      problems.push(`${path} opens on ${strongest.model.display_name} and its table's first row is a different model`);
    const printed = firstRow.match(/([\d,.]+) tok\/s/)?.[1];
    if (printed == null) problems.push(`${path} opens with ${said} and its table's first row prints no speed`);
    else if (`${printed} tok/s` !== said) problems.push(`${path} opens with ${said} and its table's first row says ${printed} tok/s`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} machine page${problems.length === 1 ? '' : 's'} open with a speed the page itself does not bear out`);
  }
  console.log(
    `  ${named} machine pages open by naming the strongest model they hold, ${quoted} of them with the speed that model's own row prints${silent ? `, ${silent} with no speed to give` : ''}`,
  );
}

/**
 * Two ways a page can print a note out of the data and have it stop reading as
 * the page's own sentence, both of which shipped for weeks.
 *
 * The first: capability_note opens with a line about this site's own ratings on
 * 36 of the 55 models, and the lede printed the whole field. So 36 model pages
 * opened "Not yet rated: released after our last ratings pass" — the site's
 * process, in the paragraph a search result shows — and on 31 of them the next
 * section printed a score from the intelligence index. Qwen3.8 27B, the best
 * model on this site that a graphics card runs, said it was unrated and then
 * scored 34. splitCapabilityNote() keeps the description, which is the half
 * about the model, and the page prints that. The other half belongs on no page:
 * the five blanks it explained are not printed any more either. See isRated().
 *
 * The second: the architecture notes end in a full stop, and the KV cache line
 * added another, so 41 model pages printed "on all 80 layers..". endStop()
 * settles that one, and the doubled stop is checked across every page rather
 * than that line, because any note pasted in front of a template's punctuation
 * can do it.
 */
function checkNotes() {
  const problems: string[] = [];
  let moved = 0;
  for (const m of data.models) {
    const html = meta.find((x) => x.path === `/models/${m.id}/`)?.html;
    if (html == null) continue;
    const { ratings, about } = splitCapabilityNote(m.capability_note);
    const unrated = CAPABILITY_KEYS.every((k) => m.capabilities[k] === 'unknown');
    // A model with nothing rated has to say so in words the split knows, or the
    // sentence lands back in the lede without anyone seeing it happen.
    if (unrated && !ratings) problems.push(`${m.id} has no capability rated and no line the split recognises: "${m.capability_note}"`);
    if (!unrated && ratings) problems.push(`${m.id} carries a line about missing ratings and has ${CAPABILITY_KEYS.filter((k) => m.capabilities[k] !== 'unknown').length} of them`);
    const lede = unesc(html.match(/<p class="lede">([\s\S]*?)<\/p>/)?.[1] ?? '');
    if (!lede) problems.push(`/models/${m.id}/ has no lede`);
    if (about && !lede.includes(about)) problems.push(`/models/${m.id}/ drops what its note says about the model`);
    if (!ratings) continue;
    moved++;
    // and the half about the ratings is on no page of the site, in any section
    for (const page of meta) {
      if (unesc(mainOf(page.html)).includes(ratings)) problems.push(`${page.path} prints the line about this site's ratings pass`);
    }
  }
  const doubled = meta.filter((p) => /\.\.(?!\.)/.test(unesc((p.html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '').replace(/<[^>]+>/g, ' '))));
  for (const p of doubled.slice(0, 3)) problems.push(`${p.path} prints a doubled full stop`);
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page${problems.length === 1 ? '' : 's'} print a note from the data where it does not belong`);
  }
  console.log(`  ${moved} model pages open with what their note says about the model and no page of the ${meta.length} carries the line about this site's ratings pass or a doubled full stop`);
}

/**
 * The machine pages' half of the same fault. hw.notes is the field a machine
 * records everything in, and all of it printed under "Usable by the GPU": the
 * seven graphics cards opened their memory note with the working behind the
 * bandwidth figure in the row above, which printed bare, and ten laptops
 * explained there that sustained speed falls once the fans cap out.
 *
 * splitHardwareNote() sends each sentence to the figure it is about. This holds
 * the result to four things, because a router that drops a sentence, prints it
 * twice, or parks it under a row the page does not print is the kind of fault
 * that reads as finished on every page but the one it ruins.
 */
function checkHardwareNotes() {
  const problems: string[] = [];
  const moved = { bandwidth: 0, speed: 0, availability: 0 };
  for (const hw of data.hardware) {
    const html = meta.find((x) => x.path === `/hardware/${hw.id}/`)?.html;
    if (html == null || !hw.notes) continue;
    const page = unesc(html);
    const sentences = noteSentences(hw.notes);
    // Splitting is a seam, not an edit: the sentences joined back up are the note.
    if (sentences.join(' ') !== hw.notes.trim()) problems.push(`${hw.id}'s note does not come back whole when its sentences are joined`);
    const note = splitHardwareNote(hw.notes);
    const rows: [keyof typeof note, string, string | null][] = [
      ['memory', 'Usable by the GPU', dd(page, 'Usable by the GPU')],
      ['bandwidth', 'Memory bandwidth', dd(page, 'Memory bandwidth')],
      ['availability', 'Availability', dd(page, 'Availability')],
      ['speed', 'the note under the speed column', speedNotes(page)],
    ];
    for (const [key, where, holder] of rows) {
      const text = note[key];
      if (!text) continue;
      if (key !== 'memory') moved[key as 'bandwidth' | 'speed' | 'availability']++;
      // Somewhere on the page, exactly once.
      const seen = page.split(text).length - 1;
      if (seen !== 1) problems.push(`/hardware/${hw.id}/ prints "${text.slice(0, 40)}…" ${seen} times`);
      // And that somewhere is the figure it is about.
      if (holder == null) problems.push(`/hardware/${hw.id}/ has a note about ${where} and no ${where} to print it under`);
      else if (!holder.includes(text)) problems.push(`/hardware/${hw.id}/ does not print its ${key} note under ${where}`);
    }
    // Read from the other end, with markers the router does not use: whatever is
    // left under the memory figure is about memory.
    const under = dd(page, 'Usable by the GPU') ?? '';
    for (const [subject, marker] of [['bandwidth', /\bGbps\b|\bbus ÷\b/], ['speed', /\btokens\/sec\b|\bfans cap out\b/]] as const)
      if (marker.test(under)) problems.push(`/hardware/${hw.id}/ still explains ${subject} under the memory figure`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} machine note${problems.length === 1 ? '' : 's'} print under the wrong figure`);
  }
  console.log(`  ${moved.bandwidth} machine pages explain their bandwidth figure under it, ${moved.speed} put the caveat about speed beside the speed column and ${moved.availability} say under Availability which machine this is`);
}

/** The text of one row of a machine page's specifics list. */
function dd(page: string, label: string): string | null {
  return page.match(new RegExp(`<dt>${label}</dt><dd>([\\s\\S]*?)</dd>`))?.[1] ?? null;
}

/** The notes under the machine's own "What it runs" table, where the speed column is. */
function speedNotes(page: string): string | null {
  const after = page.split(/<h2\b[^>]*>What the [^<]+ runs<\/h2>/)[1]?.split('<h2')[0];
  return after == null ? null : [...after.matchAll(/<p class="note">([\s\S]*?)<\/p>/g)].map((m) => m[1]).join(' ');
}

/**
 * The small label beside a name inside a table — the tier a model sits in, the
 * word that says a machine is discontinued — is a phrase as often as a word, and
 * the two want opposite things on a phone. A phrase held to one line runs past
 * the name it belongs to and under the figure in the track beside it: "Below
 * every hosted tier" is 145px of it, against a name track with a 115px floor.
 * A single word broken mid-way reads as a typo, because the tier names carry
 * their own hyphen — "Haiku-class" split across two lines looks like a mistake
 * in the data rather than in the layout.
 *
 * tierLabel() settles both: a phrase goes in bare and wraps between its words,
 * a word goes in wrapped in .nobreak and holds its line. A table that prints
 * the bare tier name instead gets the wrapping right and the hyphen wrong, and
 * that is a slip nothing else would catch, because the page still reads
 * correctly on every screen wide enough to hold the label.
 */
function checkTierLabels() {
  const tiers = data.defaults.frontier_tiers.map((t) => t.label);
  const oneWord = new Set(tiers.filter((t) => !t.includes(' ')));
  const phrases = new Set(tiers.filter((t) => t.includes(' ')));
  const bare: string[] = [];
  let held = 0;
  let wrapping = 0;
  for (const p of meta) {
    for (const m of p.html.matchAll(/<span class="c-quant">([\s\S]*?)<\/span>/g)) {
      const text = unesc(m[1].replace(/<[^>]*>/g, '')).trim();
      if (oneWord.has(text)) {
        if (/class="nobreak"/.test(m[1])) held++;
        else bare.push(`${p.path} prints ${text} beside a name where a narrow column can break it at its own hyphen`);
      } else if (phrases.has(text)) {
        if (/class="nobreak"/.test(m[1])) bare.push(`${p.path} holds ${text} to one line, which on a phone runs it under the figure beside it`);
        else wrapping++;
      }
    }
  }
  if (bare.length) {
    console.error([...new Set(bare)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${bare.length} tier label${bare.length === 1 ? '' : 's'} beside a name would break the wrong way on a phone`);
  }
  console.log(`  ${held + wrapping} tier labels sit beside a name in a table: ${held} hold their line, ${wrapping} wrap between their words`);
}

/**
 * The same rule, for every other marker beside a figure. A marker is prose and
 * wraps between its words wherever a column is narrow: a phone stacks the row
 * and a tablet-width window wraps every cell, and both have been squeezing these
 * since the table stopped scrolling sideways. A word carrying its own hyphen is
 * the exception — "UD-Q4_K_M" broken after the UD, or a price standing in for
 * "GLM-4.7-Flash" broken after the 4.7, reads as a mistake in the data rather
 * than one in the layout, and five of them were doing exactly that on a phone
 * before holdHyphens() existed.
 *
 * So: no marker may print a hyphenated word bare. The name a figure is qualified
 * by comes out of data/*.json, so a new model or a new engine can bring one in at
 * any time, which is why this is a build guard rather than a one-off sweep.
 *
 * The hold is markup; page.css decides where it applies. It gives way in one
 * layout, the three columns a head-to-head splits a phone screen into, because a
 * cell there is about 95px and a name held whole would push the table and the page
 * past the right edge. A name broken in the wrong place is the lesser fault.
 */
/** The contents of every marker beside a figure, nested spans and all. */
function markerBodies(html: string): string[] {
  const out: string[] = [];
  const open = '<span class="c-quant">';
  for (let i = html.indexOf(open); i !== -1; i = html.indexOf(open, i + 1)) {
    let depth = 1;
    let j = i + open.length;
    const start = j;
    while (depth > 0 && j < html.length) {
      const next = html.indexOf('<span', j);
      const close = html.indexOf('</span>', j);
      if (close === -1) break;
      if (next !== -1 && next < close) {
        depth++;
        j = next + 5;
      } else {
        depth--;
        if (depth === 0) out.push(html.slice(start, close));
        j = close + 7;
      }
    }
  }
  return out;
}

function checkMarkerWords() {
  const hyphenated = /[^\s-]-[^\s-]/;
  const loose: string[] = [];
  let held = 0;
  for (const p of meta) {
    for (const inner of markerBodies(p.html)) {
      const free = unesc(inner.replace(/<span class="nobreak">[\s\S]*?<\/span>/g, ' ').replace(/<[^>]*>/g, ''));
      const bad = free.split(/\s+/).filter((w) => hyphenated.test(w));
      if (bad.length) loose.push(`${p.path} prints ${bad[0]} beside a figure where a narrow column can break it at its own hyphen`);
      else if (/class="nobreak"/.test(inner)) held++;
    }
  }
  if (loose.length) {
    console.error([...new Set(loose)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${loose.length} marker${loose.length === 1 ? '' : 's'} beside a figure would break a word at its own hyphen`);
  }
  console.log(`  ${held} markers beside a figure keep a hyphenated word whole wherever the layout allows it; the phrase around it wraps`);
}

/**
 * The graphics-card page answers a buying question with three claims that the data
 * can move underneath it: which cards there are, how many models each one holds,
 * and which card is the cheapest that reaches the best model any of them reach.
 * The last is the page's own answer, and it is the one a new card or a new model
 * would quietly falsify — the sentence would still read well and would be wrong.
 *
 * So this recomputes all three from the data and holds the page to them. It also
 * holds the page to the rule every table on the site follows: a machine that is not
 * a graphics card does not belong in a list of graphics cards, however close its
 * price, and a count printed here has to be the count that machine's own page prints.
 */
function checkBestGpu() {
  const page = meta.find((p) => p.path === '/best-gpu/');
  if (!page) throw new Error('/best-gpu/ was not written');
  const html = unesc(page.html);
  const cards = graphicsCards(data);
  const problems: string[] = [];

  // the side-by-side table is the page's list of cards: every card in it, nothing else
  const table = html.split(anchoredHeading('Every card here, side by side'))[1]?.split('<h2')[0] ?? '';
  const listed = new Set([...table.matchAll(/\/hardware\/([a-z0-9.-]+)\//g)].map((m) => m[1]));
  for (const c of cards) if (!listed.has(c.id)) problems.push(`the table of cards leaves out the ${shortHardwareLabel(c)}`);
  for (const id of listed)
    if (!cards.some((c) => c.id === id))
      problems.push(`the table of cards lists ${id}, which is not priced as a card`);

  // every count of what a card holds is the count its own page gives
  for (const c of cards) {
    const mine = fitsOn(c).length;
    const row = table.split(`/hardware/${c.id}/`)[1]?.split('</tr>')[0] ?? '';
    if (!row.includes(`<b>${mine}</b>`))
      problems.push(`the row for the ${shortHardwareLabel(c)} does not print the ${mine} models its own page counts`);
  }

  // the answer in the lede: the best model any card holds, and the cheapest card that holds it
  const held = new Set(cards.flatMap((c) => fitsOn(c).map((r) => r.model.id)));
  const ceiling = currentModels
    .filter((m) => m.frontier_equivalent?.score != null)
    .sort((a, b) => b.frontier_equivalent!.score! - a.frontier_equivalent!.score!)
    .find((m) => held.has(m.id));
  if (ceiling) {
    const cheapest = cards
      .filter((c) => fitsOn(c).some((r) => r.model.id === ceiling.id))
      .sort((a, b) => a.price_usd! - b.price_usd!)[0];
    const lede = html.split('<p class="lede">')[1]?.split('</p>')[0] ?? '';
    if (!lede.includes(ceiling.display_name))
      problems.push(`the lede does not name ${ceiling.display_name}, the best model any card holds`);
    if (cheapest && !lede.includes(shortHardwareLabel(cheapest)))
      problems.push(`the lede does not name the ${shortHardwareLabel(cheapest)}, the cheapest card that holds it`);
    // and it must not be read as the best card: a dearer one holds more
    const dearer = cards.filter((c) => c.price_usd! > (cheapest?.price_usd ?? 0) && fitsOn(c).length > fitsOn(cheapest!).length);
    if (dearer.length && !/does not run a better one/.test(lede))
      problems.push('the lede names the cheapest card without saying what the dearer ones buy');
  }

  // pay-back is priced at every level the calculator names, or not at all
  const pay = html.split(anchoredHeading('How much use it takes for a card to pay for itself'))[1]?.split('<h2')[0] ?? '';
  const levels = bestUsageLevels(data);
  const payRows = (pay.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr>/g) ?? []).length;
  if (payRows !== cards.length) problems.push(`pay-back is priced for ${payRows} cards, not ${cards.length}`);
  for (const l of levels)
    if (!pay.includes(`${fmtTokens(l.usage)} a day`)) problems.push(`pay-back skips ${fmtTokens(l.usage)} tokens a day`);
  if (/its ceiling/.test(pay) && !/at most/.test(pay))
    problems.push('pay-back marks a figure as a ceiling without saying what the ceiling is');

  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} claim${problems.length === 1 ? '' : 's'} on /best-gpu/ do not match the data`);
  }
  console.log(
    `  /best-gpu/ ranks ${cards.length} graphics cards on what each holds, prices pay-back at ${levels.length} levels, and names ${
      ceiling ? ceiling.display_name : 'no model'
    } as the best model any of them runs`,
  );
}

/**
 * A graphics card's price buys the card and nothing to put it in, so the pages
 * that print one have always said so. What they also said, until now, was that
 * sentence on pages where nothing on them is a card: 53 of the 86 machine
 * head-to-heads set one complete computer against another and still closed by
 * telling the reader to add a PC around a graphics card. It is a true sentence
 * answering a question the page does not raise, and a note that answers
 * questions nobody asked is how a reader learns to skip the notes.
 *
 * So the caveat is now worked out from the machines each page actually prints,
 * and this holds it to them: the sentence appears only where one of them is a
 * card, it names the card where there is one to name, and where the page has
 * none it does not mention cards at all.
 */
function checkCardScope() {
  const problems: string[] = [];
  const raises = /card alone|card only|Graphics cards/;
  const check = (path: string, opener: string, machines: Hardware[]) => {
    const html = meta.find((m) => m.path === path)?.html;
    if (html == null) return 0;
    const note = html.match(new RegExp(`<p class="note">${opener}[\\s\\S]*?</p>`))?.[0];
    if (note == null) {
      problems.push(`${path} does not carry the assumptions note this check reads`);
      return 0;
    }
    const want = cardScopeNote(machines);
    if (want && !note.includes(want)) problems.push(`${path} should say "${want}" in its assumptions and does not`);
    if (!want && raises.test(note)) problems.push(`${path} raises the price of a graphics card where neither machine on it is one`);
    return want ? 1 : 0;
  };
  let said = 0;
  let pairs = 0;
  for (const [a, b] of hardwarePairs(data)) {
    pairs++;
    said += check(hardwareComparePath(a, b), 'Both columns use the same usage:', [a, b]);
  }
  let machines = 0;
  for (const h of data.hardware) {
    const rows = [...familyRange(h, data), ...priceRivals(h, data)];
    if (!rows.length) continue;
    machines++;
    said += check(`/hardware/${h.id}/`, 'Every row uses the same defaults as the figures above:', rows);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} assumptions note${problems.length === 1 ? '' : 's'} get the card-price caveat wrong`);
  }
  console.log(`  ${said} of the ${pairs + machines} machine head-to-heads and machine pages price a graphics card, and only those say what a card price leaves out`);
}

/**
 * Where the machine index is linked from, and where it is not. `/hardware/`
 * prices all 56 machines in one table and is the page a reader wants after
 * being told how many of them hold their model — and until this guard existed
 * it was reachable from none of the 261 pages inside their own body. Only the
 * footer carried it, which every page carries and no page earns.
 *
 * Three claims. A model page whose reach line counts the machines links the
 * index exactly once and in that sentence, so the count and the place it leads
 * cannot come apart. A model page with no reach line has counted nothing and
 * links it not at all. And the two indexes that offer the reader somewhere else
 * to start each name it once, while no other page on the site does — so the
 * rule stays the rule rather than spreading into every table with a price in it.
 */
function checkMachineIndex() {
  const problems: string[] = [];
  const want = machineIndexLine();
  const ctx = data.defaults.context.default_tokens;
  const ledes = ['/leaderboard/', '/compare/'];
  const links = (path: string) => {
    const html = meta.find((m) => m.path === path)?.html;
    if (html == null) return null;
    const body = mainOf(html);
    return { n: (body.match(/href="\/hardware\/"/g) ?? []).length, body };
  };

  let said = 0;
  const expected = new Set<string>(ledes);
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    // the page says this only where it has a table to say it under, and the
    // table counts the machines you can buy where the reach line counts all of
    // them — so a model held by an unpriced machine alone gets neither
    const counts = cheapestPerFamily(runnersFor(m, data, { ctx })).length > 0 && familyReach(m, data, ctx).length > 0;
    const got = links(path);
    if (got == null) {
      problems.push(`${path} was not written`);
      continue;
    }
    if (!counts) {
      if (got.n) problems.push(`${path} counts no machines and sends the reader to the machine index anyway`);
      continue;
    }
    expected.add(path);
    if (got.n !== 1) problems.push(`${path} counts the machines that hold it and links the index ${got.n} times rather than once`);
    if (!got.body.includes(want)) problems.push(`${path} counts the machines that hold it and does not say where they are all priced`);
    else said++;
  }
  for (const path of ledes) {
    const got = links(path);
    if (got == null || got.n !== 1) problems.push(`${path} offers the reader somewhere else to start and links the machine index ${got?.n ?? 0} times rather than once`);
    else said++;
  }
  for (const m of meta) {
    if (expected.has(m.path)) continue;
    const n = (mainOf(m.html).match(/href="\/hardware\/"/g) ?? []).length;
    if (n) problems.push(`${m.path} links the machine index ${n} times and is not one of the pages the rule covers`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page${problems.length === 1 ? ' has' : 's have'} the link to the machine index wrong`);
  }
  console.log(`  ${said} pages send the reader to all ${data.hardware.length} machines priced in one table, and only those link it`);
}

/**
 * `/best-gpu/` ranks the graphics cards, and it answers the most commercial
 * question this site takes: which card to buy. It was also the least linked
 * page on the site. Measured on 2026-09-19 across the 259 generated pages, the
 * body of `/leaderboard/` had 200 pages pointing at it, `/compare/` 199,
 * `/best/` 146 and `/how-much-memory/` 113 — and `/best-gpu/` had eight: one
 * index and the seven cards' own pages. It is in the footer of every page, so
 * nothing was orphaned; what was missing is the link a reader would follow
 * where the question comes up.
 *
 * The rule is the caveat the site already says. Wherever a page prices a card
 * in a table of machines it says the price leaves out the PC around it, and
 * that sentence now ends with where the cards are ranked, so a page cannot say
 * the one without the other. A card's own page is the exception and says so in
 * its opening paragraph instead, which is why nothing links the ranking twice.
 *
 * This holds three things: every page that prices a card links the ranking once,
 * no page that prices none links it at all, and each of the three indexes whose
 * assumptions raise a card price carries it too.
 */
function checkCardRanking() {
  const problems: string[] = [];
  const want = cardRankingLine(data);
  const links = (path: string) => {
    const html = meta.find((m) => m.path === path)?.html;
    if (html == null) return null;
    const body = mainOf(html);
    // the ranking is one page whether the link lands on it or on its table
    return { n: (body.match(/href="\/best-gpu\/(?:#[^"]*)?"/g) ?? []).length, body };
  };
  const check = (path: string, prices: boolean, inNote: boolean) => {
    const got = links(path);
    if (got == null) {
      problems.push(`${path} was not written`);
      return 0;
    }
    if (!prices) {
      if (got.n) problems.push(`${path} sends the reader to the card ranking where it prices no card`);
      return 0;
    }
    if (got.n !== 1) problems.push(`${path} prices a graphics card and links the ranking ${got.n} times rather than once`);
    if (inNote && !got.body.includes(want)) problems.push(`${path} prices a graphics card and does not say where the cards are ranked`);
    if (!inNote && got.body.includes(want)) problems.push(`${path} is a card's own page and repeats in its notes what its first paragraph says`);
    return 1;
  };

  let said = 0;
  for (const [a, b] of hardwarePairs(data)) said += check(hardwareComparePath(a, b), !!cardScopeNote([a, b]), true);
  for (const h of data.hardware) {
    const rows = [...familyRange(h, data), ...priceRivals(h, data)];
    if (!rows.length) continue;
    said += check(`/hardware/${h.id}/`, !!cardScopeNote(rows), h.price_scope !== 'card_only');
  }
  // a size page prices whatever machines are sold at that size, cards included
  for (const gb of MEMORY_SIZES) said += check(memorySizePath(gb), !!cardScopeNote(machinesAtSize(gb, data)), true);
  for (const path of ['/best/', '/compare/', '/how-much-memory/', '/hardware/']) {
    const got = links(path);
    if (got == null || got.n !== 1) problems.push(`${path} raises what a card price leaves out and links the ranking ${got?.n ?? 0} times rather than once`);
    else said++;
  }
  const own = links('/best-gpu/');
  if (own && own.n) problems.push(`/best-gpu/ links itself ${own.n} times in its own body`);
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page${problems.length === 1 ? ' has' : 's have'} the link to the card ranking wrong`);
  }
  console.log(`  ${said} pages that price a graphics card say where all ${graphicsCards(data).length} of them are ranked, and only those link it`);
}

/**
 * A link's text is one of the few things on a page that says what is on the other
 * end, to a reader deciding whether to click and to a crawler deciding what the
 * link is worth. "source 1" says neither, and 56 machine pages and 55 model pages
 * ended in a row of them.
 *
 * Two claims. No link anywhere on the site is named after nothing — a number, the
 * word source, here, this. And every link in a Sources line is named after whoever
 * publishes it, worked out from the URL here rather than read off the page, so a
 * machine added tomorrow with a host nobody has seen still gets its own domain
 * rather than a number.
 *
 * What it cannot hold is whether a name is the right one: it reads the page with
 * the same function that wrote it, so a wrong entry in the publisher list would
 * pass here and be wrong on 56 pages. That claim is one the build cannot make
 * about itself, so tests/pagekit.test.ts names hosts and expects names.
 */
function checkSourceLinks() {
  const saysNothing = /^(sources?|sources? \d+|here|this|link|read more|click here)\.?$/i;
  const bad: string[] = [];
  let named = 0;
  let disambiguated = 0;
  for (const p of meta) {
    const body = p.html.split('<body')[1] ?? '';
    for (const m of body.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)) {
      const text = unesc(m[1].replace(/<[^>]*>/g, '')).trim();
      if (saysNothing.test(text)) bad.push(`${p.path} has a link named "${text}"`);
    }
    for (const list of body.matchAll(/<dt>Sources<\/dt><dd>([\s\S]*?)<\/dd>/g)) {
      for (const m of list[1].matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
        const url = unesc(m[1]);
        const text = unesc(m[2]);
        const publisher = sourceName(url);
        if (text === publisher) named++;
        else if (text.startsWith(`${publisher} (`) && text.endsWith(')')) disambiguated++;
        else bad.push(`${p.path} names ${url} "${text}" where ${publisher} publishes it`);
      }
    }
  }
  if (bad.length) {
    console.error([...new Set(bad)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${bad.length} link${bad.length === 1 ? '' : 's'} do not say what is on the other end`);
  }
  console.log(
    `  ${named + disambiguated} source links name who publishes them, ${disambiguated} of them saying which page of that publisher's it is`,
  );
}

/**
 * The sitemap's dates are a claim to a crawler, and a claim it stops reading once it
 * catches one out. So: every date is a real day, none of them is in the future, no URL
 * carries two, and a page only carries a date where seo/page-dates.json still recognises
 * its content. The last is the one worth a build failing over — a date left behind by a
 * page that has since changed is exactly the wrong signal, and it is the fault that
 * cannot be seen by reading the sitemap.
 *
 * Each page now says the same day in its own structured data, so the claim is made in
 * two places and the two have to agree: the day, the node it sits on, and the fact of
 * it at all. See withModified in src/pagekit.ts.
 */
function checkPageDates() {
  const problems: string[] = [];
  const entries = [...sitemapXml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)];
  const byPath = new Map(fingerprints.map((f) => [site + f.path, f.hash]));
  let dated = 0;
  for (const [, url, rest] of entries) {
    const stamps = [...rest.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((m) => m[1]);
    if (stamps.length > 1) problems.push(`${url} carries ${stamps.length} dates`);
    if (!stamps.length) continue;
    dated++;
    const at = stamps[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(at)) problems.push(`${url} is dated "${at}", which is not a day`);
    else if (at > today) problems.push(`${url} is dated ${at}, which has not happened yet`);
    const hash = byPath.get(url);
    const was = recordedDates?.pages?.[url.slice(site.length)];
    if (!hash || !was || was.hash !== hash) problems.push(`${url} is dated ${at} but its content is not the content that date was recorded for`);
    else if (was.changed !== at) problems.push(`${url} is dated ${at} where the record says ${was.changed}`);
  }
  // a record that cannot be read is dropped silently by publishedDate, and something
  // dropped silently is something nobody fixes, so say it here instead
  for (const [path, was] of Object.entries(recordedDates?.pages ?? {})) {
    if (was.changed !== null && !/^\d{4}-\d{2}-\d{2}$/.test(was.changed)) problems.push(`${path} is recorded as changing "${was.changed}", which is not a day`);
  }
  // The same day, said twice. A sitemap is a file the reader never sees and the crawler
  // has to take on trust; the page repeating the claim out of the same ledger is what
  // makes it checkable at all. So it is read back out of the markup rather than out of
  // the string that wrote it: a dated page carries the day once, on the node that is
  // the page, and an undated one carries nothing.
  let stamped = 0;
  for (const p of meta) {
    const graph = (JSON.parse(p.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '{"@graph":[]}') as { '@graph': Record<string, unknown>[] })['@graph'];
    const carrying = graph.filter((n) => n.dateModified !== undefined);
    const want = publishedDate(recordedDates, p.path, p.hash);
    if (carrying.length > 1) { problems.push(`${p.path} dates itself ${carrying.length} times over`); continue; }
    const on = carrying[0];
    if (want && !on) problems.push(`${p.path} is dated ${want} in the sitemap and says nothing about it itself`);
    else if (!want && on) problems.push(`${p.path} dates itself ${String(on.dateModified)} where the sitemap will not date it`);
    else if (want && on) {
      stamped++;
      if (on['@type'] !== 'WebPage') problems.push(`${p.path} puts its date on a ${String(on['@type'])} rather than on the page`);
      if (on.dateModified !== want) problems.push(`${p.path} dates itself ${String(on.dateModified)} where the sitemap says ${want}`);
    }
  }
  if (problems.length) {
    console.error(problems.slice(0, 20).map((p) => `  ${p}`).join('\n'));
    throw new Error(`${problems.length} sitemap dates are wrong or cannot be read`);
  }
  // two different reasons a page has no date, and only one of them is a fault to fix
  const waiting = fingerprints.filter((f) => recordedDates?.pages?.[f.path]?.hash === f.hash && !recordedDates.pages[f.path].changed).length;
  const stale = entries.length - dated - waiting;
  const why = [
    waiting ? `${waiting} have not changed since the record began and take a date when they do` : '',
    stale ? `${stale} changed since the record was last written and go out without one` : '',
  ].filter(Boolean);
  console.log(
    `  ${dated} of ${entries.length} sitemap entries carry the day that page's own words last changed` +
      (why.length ? `; ${why.join(', ')}` : ''),
  );
  // the home page is the difference between the two counts: it is a static file the
  // calculator fills, so it is fingerprinted whole and cannot carry a date without
  // changing the words that date is taken over
  console.log(`  ${stamped} of the ${meta.length} generated pages say that day in their own structured data as well`);
}

/**
 * A machine page's first paragraph is the sentence a search engine quotes and
 * the first thing a reader gets, and it used to answer one question only: how
 * much memory this machine has and what fits in it. Memory is the one figure
 * two machines thousands of dollars apart can share, so the paragraph was
 * character-identical to another page's on 50 of the 56, ten of them opening
 * with the same words. What separates them is price and pay-back, and both
 * were already on the page, in the answer block and in the description a
 * search engine prints, but not in the paragraph above either.
 *
 * Three claims: every machine page opens with a paragraph, a machine whose
 * pay-back can be computed names that pay-back and its own price in it, and no
 * two machines open with the same words.
 */
function checkMachineLedes() {
  const problems: string[] = [];
  const seen = new Map<string, string>();
  let priced = 0;
  for (const hw of data.hardware) {
    const path = `/hardware/${hw.id}/`;
    if (!paths.includes(path)) continue;
    const lede = (meta.find((m) => m.path === path)?.html ?? '').match(/<p class="lede">([\s\S]*?)<\/p>/)?.[1];
    if (lede == null) {
      problems.push(`the ${shortHardwareLabel(hw)} page opens with no paragraph`);
      continue;
    }
    const view = hwViews.get(hw.id)!;
    if (view.calc && hw.price_usd != null) {
      priced += 1;
      const verdict = lowerFirst(verdictLine(view));
      if (!lede.includes(verdict))
        problems.push(`the ${shortHardwareLabel(hw)} opens without the pay-back its own answer block prints, "${verdict}"`);
      if (!lede.includes(fmtUsd(hw.price_usd)))
        problems.push(`the ${shortHardwareLabel(hw)} opens without its own price, ${fmtUsd(hw.price_usd)}`);
    }
    const twin = seen.get(lede);
    if (twin) problems.push(`the ${shortHardwareLabel(hw)} opens with the same paragraph as the ${twin}`);
    else seen.set(lede, shortHardwareLabel(hw));
  }
  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} machine page${problems.length === 1 ? '' : 's'} do not open with an answer of their own`);
  }
  console.log(`  ${seen.size} machine pages open with a paragraph no other machine repeats, ${priced} of them naming that machine's own price and pay-back`);
}

/**
 * No speed on this site prints bare. Of the 1,425 pairs where a machine here
 * holds a model and has a speed for it, 1,397 are worked out from memory
 * bandwidth rather than timed, so a figure with no word beside it reads as a
 * measurement almost every time it is not one. The machine pages printed 661 of
 * them that way until this guard was written, and a machine page is where a
 * reader lands: /hardware/ marked all 56 of its own, the head-to-heads marked
 * theirs, and the pages in between said nothing.
 */
/**
 * The yardstick under a speed column, held to the column above it.
 *
 * Every figure the sentence names is recomputed from the rendered table rather
 * than from the helper that wrote it, because a claim checked against its own
 * string proves nothing: the speeds are read back out of the first board table
 * on the page, which is the one the note sits under, and the hosted figure is
 * read out of the data.
 */
function checkHostedSpeed() {
  const problems: string[] = [];
  const hosted = data.defaults.cloud.default_tokens_per_sec;
  let pages = 0;
  for (const p of meta) {
    if (!p.path.startsWith('/hardware/') && !p.path.startsWith('/models/')) continue;
    if (p.path === '/hardware/' || p.path === '/models/') continue;
    // The table the note belongs to: the first one on the page, which is what a
    // machine runs or what runs a model. Anything below it is a different question.
    const table = p.html.split('<table class="board')[1]?.split('</table>')[0] ?? '';
    const speeds = [...table.matchAll(/([\d,]+(?:\.\d+)?) tok\/s/g)].map((m) => Number(m[1].replace(/,/g, '')));
    const said = p.html.match(/For scale, the calculator starts from <b>([^<]+)<\/b> for a hosted API and times a local machine against it\. ([^<]+)</);
    if (!speeds.length) {
      if (said) problems.push(`${p.path} puts a hosted speed under a table with no speed in it`);
      continue;
    }
    if (!said) {
      problems.push(`${p.path} prints ${speeds.length} speeds and says nothing about what a speed is worth`);
      continue;
    }
    pages += 1;
    const seen = p.html.split('For scale, the calculator starts from').length - 1;
    if (seen !== 1) problems.push(`${p.path} says what a speed is worth ${seen} times over`);
    if (said[1] !== `${hosted} tok/s`)
      problems.push(`${p.path} holds its speeds against ${said[1]} where the data says ${hosted} tok/s`);
    const reach = speeds.filter((t) => t >= hosted).length;
    const claimed = said[2].match(/^(\d+) of the (\d+)/);
    if (claimed) {
      if (Number(claimed[1]) !== reach || Number(claimed[2]) !== speeds.length)
        problems.push(`${p.path} says ${claimed[1]} of ${claimed[2]} reach ${hosted} tok/s where the table has ${reach} of ${speeds.length}`);
    } else if (/^All (\d+) above/.test(said[2])) {
      const n = Number(said[2].match(/^All (\d+)/)![1]);
      if (reach !== speeds.length || n !== speeds.length)
        problems.push(`${p.path} says all ${n} reach ${hosted} tok/s where ${reach} of ${speeds.length} do`);
    } else if (said[2].startsWith('Nothing above')) {
      if (reach !== 0) problems.push(`${p.path} says nothing reaches ${hosted} tok/s where ${reach} of ${speeds.length} do`);
    } else if (said[2].startsWith('The one above')) {
      if (speeds.length !== 1) problems.push(`${p.path} says one row where the table has ${speeds.length}`);
      if ((reach === 1) !== !said[2].includes('does not reach'))
        problems.push(`${p.path} gets wrong whether its one speed reaches ${hosted} tok/s`);
    } else {
      problems.push(`${p.path} states its speeds against the hosted figure in words this check does not know`);
    }
    // The figure it names at the end is the slowest or quickest of the column,
    // as the column prints it.
    const named = said[2].match(/(?:at|is) ([\d,]+(?:\.\d+)?) tok\/s\.$/);
    if (!named) {
      problems.push(`${p.path} says how many rows reach the hosted speed and names none of them`);
    } else {
      const want = said[2].includes('the quickest is') || (speeds.length === 1)
        ? Math.max(...speeds)
        : Math.min(...speeds);
      if (Number(named[1].replace(/,/g, '')) !== want)
        problems.push(`${p.path} names ${named[1]} tok/s where the table's is ${want}`);
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page${problems.length === 1 ? '' : 's'} do not hold their speeds to the hosted figure`);
  }
  console.log(`  ${pages} pages hold their speed column against the ${hosted} tok/s the calculator starts from for a hosted API`);
}

function checkSpeedBasis() {
  const problems: string[] = [];
  let cells = 0;
  let answers = 0;
  let notes = 0;
  for (const p of meta) {
    for (const m of p.html.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)) {
      if (!m[1].includes('tok/s')) continue;
      cells += 1;
      if (!/\b(measured|estimated)\b/.test(m[1]))
        problems.push(`${p.path} prints a speed in a table without saying whether anybody measured it`);
    }
    // The answer block is the machine's own headline figure and the model page's
    // fastest machine. Everywhere else a speed sits in prose that says its basis
    // in its own words, which no pattern should try to police.
    if (!p.path.startsWith('/hardware/') && !p.path.startsWith('/models/')) continue;
    for (const m of p.html.matchAll(/<div class="answer-row">([\s\S]*?)<\/div>/g)) {
      if (!m[1].includes('tok/s')) continue;
      answers += 1;
      if (!/\b(measured|estimated)\b/.test(m[1]))
        problems.push(`${p.path} answers with a speed without saying whether anybody measured it`);
    }
  }
  // A mark only means something where the page says what it means.
  for (const hw of data.hardware) {
    const path = `/hardware/${hw.id}/`;
    const html = meta.find((m) => m.path === path)?.html;
    if (html == null || !html.includes(anchoredHeading(runsHeading(hw)))) continue;
    if (!(speedNotes(html) ?? '').includes('Each speed says how it was arrived at')) {
      problems.push(`the ${shortHardwareLabel(hw)} page marks its speeds and never says what the mark means`);
      continue;
    }
    notes += 1;
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} speed${problems.length === 1 ? '' : 's'} print without saying how they were arrived at`);
  }
  console.log(`  ${cells} speeds in tables and ${answers} in answer blocks say whether they were measured or estimated; ${notes} machine pages say what the mark means`);
}

/**
 * The pairs cut by price rather than by hardware. Recut from the rule rather than read
 * off the list the pages were built from: a pair that is no longer anybody's nearest
 * price, or that has drifted past a tenth as a price in data/*.json changes, should fail
 * the build rather than keep a page that says two machines cost the same money.
 *
 * It also holds the other side of it, which is the one a template gets wrong: no page
 * that is not such a pair may carry the section, and where one side is a graphics card
 * the section has to say that its price is the card alone, because the whole claim the
 * heading makes is that the two prices are the same money.
 */
function checkPriceNeighbours() {
  const problems: string[] = [];
  const heading = anchoredHeading('The same money, two different machines');
  const sold = data.hardware.filter((h) => h.price_usd != null && (h.generation ?? 'current') === 'current');
  const nearest = (h: Hardware) =>
    sold
      .filter((o) => o.family !== h.family)
      .sort(
        (x, y) =>
          Math.abs(x.price_usd! - h.price_usd!) - Math.abs(y.price_usd! - h.price_usd!) ||
          x.id.localeCompare(y.id),
      )[0];

  let pages = 0;
  let cards = 0;
  const wanted = new Set<string>();
  for (const [lo, hi] of priceNeighbourPairs(data)) {
    pages++;
    const path = hardwareComparePath(lo, hi);
    wanted.add(path);
    const html = unesc(meta.find((m) => m.path === path)?.html ?? '');
    if (!html) {
      problems.push(`${path} is a price-neighbour pair with no page`);
      continue;
    }
    if (lo.family === hi.family) problems.push(`${path} sets two machines of one family against each other`);
    if ((lo.generation ?? 'current') !== 'current' || (hi.generation ?? 'current') !== 'current')
      problems.push(`${path} compares a machine that is no longer sold`);
    if (lo.price_usd == null || hi.price_usd == null || lo.price_usd > hi.price_usd)
      problems.push(`${path} does not put the cheaper machine first, or prices one of them at nothing`);
    const spread = Math.abs(hi.price_usd! - lo.price_usd!) / Math.min(hi.price_usd!, lo.price_usd!);
    if (spread > PRICE_NEIGHBOUR_GAP)
      problems.push(`${path} is ${Math.round(spread * 100)}% apart in price, past the ${Math.round(PRICE_NEIGHBOUR_GAP * 100)}% this rule allows`);
    if (nearest(lo)?.id !== hi.id && nearest(hi)?.id !== lo.id)
      problems.push(`${path} is neither machine's nearest price outside its own family`);
    if (!html.includes(heading)) {
      problems.push(`${path} costs the same money either way and does not say so`);
      continue;
    }
    const section = html.slice(html.indexOf(heading), html.indexOf('</p>', html.indexOf(heading)));
    for (const h of [lo, hi])
      if (!section.includes(fmtUsd(h.price_usd!, { cents: false })))
        problems.push(`${path} does not print the ${shortHardwareLabel(h)}'s price where it says the two are the same money`);
    const card = [lo, hi].filter((h) => h.price_scope === 'card_only');
    if (card.length) {
      cards++;
      if (!/card only|card alone/.test(section))
        problems.push(`${path} calls a card's price the same money as a whole computer without saying what it buys`);
    }
  }
  for (const m of meta)
    if (m.html.includes(heading) && !wanted.has(m.path))
      problems.push(`${m.path} says two machines cost the same money and is not a pair the rule cut`);

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} price-neighbour head-to-head${problems.length === 1 ? '' : 's'} do not hold to the rule that cut them`);
  }
  console.log(`  ${pages} head-to-heads between machines of different families within ${Math.round(PRICE_NEIGHBOUR_GAP * 100)}% of each other in price, ${cards} of them pricing a card against a whole computer`);
}

/**
 * The model side of the same thing, and it is cut from the memory a model needs rather
 * than from the money a machine costs. A pair that is no longer two models of different
 * families, or that has drifted past a tenth as a figure in data/*.json changes, should
 * fail the build rather than keep a page whose whole reason is that the two ask a machine
 * for the same thing.
 *
 * It holds the other direction too: no page may say two models need much the same memory
 * unless it links a pair this rule cut, and every one of these pages has to print what
 * each model needs, because that figure is the claim.
 */
function checkMemoryNeighbours() {
  const problems: string[] = [];
  const ctx = data.defaults.context.default_tokens;
  const kvScale = kvScaleFor(data.defaults.kv_cache?.default, data.defaults);
  // the same pool the rule is cut from: every model with a footprint, placed on the
  // index or not. Reading the ranked list here would call every pair the rule makes with
  // an unplaced model a fault
  const ranked = pairableModels(data).filter((m) => footprintGb(m, ctx, kvScale) != null);
  const need = (m: Model) => footprintGb(m, ctx, kvScale)!;
  const nearest = (m: Model) =>
    ranked
      .filter((o) => o.family !== m.family)
      .sort((x, y) => Math.abs(need(x) - need(m)) - Math.abs(need(y) - need(m)) || x.id.localeCompare(y.id))[0];

  let pages = 0;
  const cut = new Set<string>();
  for (const [a, b] of memoryNeighbourPairs(data)) {
    pages++;
    const path = modelComparePath(a, b);
    cut.add(path);
    const html = unesc(meta.find((p) => p.path === path)?.html ?? '');
    if (!html) {
      problems.push(`${path} is a memory-neighbour pair with no page`);
      continue;
    }
    if (a.family === b.family) problems.push(`${path} sets two models of one family against each other`);
    const spread = Math.abs(need(a) - need(b)) / Math.min(need(a), need(b));
    if (spread > MODEL_MEMORY_GAP)
      problems.push(`${path} is ${Math.round(spread * 100)}% apart in what it needs at ${Math.round(ctx / 1024)}k, past the ${Math.round(MODEL_MEMORY_GAP * 100)}% this rule allows`);
    if (nearest(a)?.id !== b.id && nearest(b)?.id !== a.id)
      problems.push(`${path} is neither model's nearest in memory outside its own family`);
    const [sa, sb] = [a.frontier_equivalent?.score ?? -1, b.frontier_equivalent?.score ?? -1];
    if (sa < sb || (sa === sb && need(a) > need(b)))
      problems.push(`${path} does not put the stronger model first, or the smaller where the two score the same`);
    for (const m of [a, b])
      if (!html.includes(fmtGb(need(m))))
        problems.push(`${path} does not print what ${m.display_name} needs at ${Math.round(ctx / 1024)}k, which is the whole reason the two are on a page together`);
  }

  // and the only pages that may say it: a model in one of these pairs, or a head-to-head
  // one of whose two sides is in one, which is where the sentence names the others
  const inAPair = new Set(
    [...memoryNeighbourPairs(data), ...familyMemoryPairs(data)].flatMap(([a, b]) => [a.id, b.id]),
  );
  const maySay = new Set<string>();
  for (const m of data.models) if (inAPair.has(m.id)) maySay.add(`/models/${m.id}/`);
  for (const [a, b] of modelPairs(data)) if (inAPair.has(a.id) || inAPair.has(b.id)) maySay.add(modelComparePath(a, b));
  for (const p of meta)
    if (p.html.includes('much the same memory') && !maySay.has(p.path))
      problems.push(`${p.path} says two models need much the same memory and is not a page the rule reaches`);

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} memory-neighbour head-to-head${problems.length === 1 ? ' does' : 's do'} not hold to the rule that cut them`);
  }
  console.log(`  ${pages} head-to-heads between models of different families within ${Math.round(MODEL_MEMORY_GAP * 100)}% of each other in the memory they need at ${Math.round(ctx / 1024)}k`);
}

/**
 * A sentence about two columns, held against the two columns.
 *
 * A model head-to-head is two columns of figures and a few sentences saying which of them
 * separates the two models. Where the figures are level those sentences can be false
 * without a single number on the page being wrong: the pay-back paragraph said "which of
 * them pays for it sooner changes with the level of use" above a table printing the same
 * figure on both at all five levels, and the memory section sent a reader to weigh a speed
 * and an API bill that were also one figure twice. Both were written before this site
 * priced two builds of one family, and neither reads as a mistake until the table under it
 * is read.
 *
 * So each claim is checked against the cells it is about: the pay-back table row by row,
 * and the speed and the API bill in the like-for-like table. It holds both ways, because
 * the sentence that says the two are level is as wrong on a pair that is not.
 */
function checkTwoColumnClaims() {
  const problems: string[] = [];
  const flat = (html: string) => unesc(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  const rows = (html: string) =>
    [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => ({
      head: flat(m[1].replace(/<td[\s\S]*$/, '')),
      cells: [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => flat(c[1])),
    }));
  const section = (html: string, id: string) => {
    const i = html.indexOf(`id="${id}"`);
    if (i < 0) return '';
    const rest = html.slice(i);
    const end = rest.indexOf('<h2', 1);
    return end < 0 ? rest : rest.slice(0, end);
  };
  let paragraphs = 0;
  for (const p of meta) {
    if (!p.path.startsWith('/compare/')) continue;
    const text = flat(p.html);
    const pay = rows(section(p.html, 'how-much-use-it-takes-to-pay-for-the-machine')).filter((r) => r.cells.length === 2);
    if (pay.length) {
      paragraphs++;
      const draw = pay.every((r) => r.cells[0] === r.cells[1]);
      if (draw && text.includes('Which of them pays for it sooner changes with the level of use'))
        problems.push(`${p.path} says which of them pays for the machine sooner changes with the level of use, and prints the same figure on both at every level`);
      if (!draw && text.includes('Pay-back is the same figure on both at every level of use'))
        problems.push(`${p.path} says pay-back is the same figure on both at every level of use and its table prints two figures on some row`);
    }
    const two = rows(p.html).filter((r) => r.cells.length === 2);
    const differs = (head: RegExp) => {
      const r = two.find((x) => head.test(x.head));
      return r ? r.cells[0] !== r.cells[1] : null;
    };
    const choice = /So the choice between them is (.*?), not what you have to buy to hold it\./.exec(text);
    if (!choice) continue;
    paragraphs++;
    for (const { phrase, head, what } of [
      { phrase: 'how fast it runs', head: /^Speed at \d+k$/, what: 'the speed' },
      { phrase: 'what the same work costs on an API', head: /^API cost per month$/, what: 'the API bill' },
    ]) {
      const moved = differs(head);
      if (moved === null) continue;
      if (choice[1].includes(phrase) && !moved)
        problems.push(`${p.path} offers ${what} as what separates the two models and prints the same figure on both`);
      if (!choice[1].includes(phrase) && moved)
        problems.push(`${p.path} leaves ${what} out of what separates the two models and prints a different figure on each`);
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} sentence${problems.length === 1 ? '' : 's'} about two columns disagree with the columns`);
  }
  console.log(`  ${paragraphs} paragraphs on the head-to-heads say which figures separate two models, every one of them read back against those figures`);
}

/**
 * The fourth rule, which is the third one turned inward: two models of one family that
 * need the same memory. What it holds still is what has to be checked, because a figure
 * moving in data/*.json is all it would take to make a page's whole reason untrue: the
 * two sides share a family and a quantisation, neither is superseded, and the two are
 * within the same tenth the cross-family rule allows.
 *
 * And the section these pages carry is held both ways. A pair where the memory, the API
 * price, the pay-back, the ceiling and the index score are all level has to say so, since
 * that is a page of one figure printed twice and the sentence is what the reader is owed.
 * A pair where any of them differs may not say it, because the page would be telling a
 * reader to stop looking at the row that answers them.
 */
function checkFamilyMemoryPairs() {
  const problems: string[] = [];
  const ctx = data.defaults.context.default_tokens;
  const kvScale = kvScaleFor(data.defaults.kv_cache?.default, data.defaults);
  const pool = pairableModels(data).filter((m) => footprintGb(m, ctx, kvScale) != null);
  const need = (m: Model) => footprintGb(m, ctx, kvScale)!;
  const current = (m: Model) => (m.generation ?? 'current') === 'current';
  const nearest = (m: Model) =>
    pool
      .filter((o) => o.id !== m.id && o.family === m.family && current(o) && o.display_name !== m.display_name)
      .sort((x, y) => Math.abs(need(x) - need(m)) - Math.abs(need(y) - need(m)) || x.id.localeCompare(y.id))[0];

  const SAYS = 'What is left to choose between them';
  let pages = 0;
  let level = 0;
  for (const [a, b] of familyMemoryPairs(data)) {
    pages++;
    const path = modelComparePath(a, b);
    const html = unesc(meta.find((p) => p.path === path)?.html ?? '');
    if (!html) {
      problems.push(`${path} is a same-family memory pair with no page`);
      continue;
    }
    if (a.family !== b.family) problems.push(`${path} sets two families against each other and was cut as one family`);
    if (a.display_name === b.display_name) problems.push(`${path} sets ${a.display_name} against itself at another precision, which the model page lists already`);
    for (const m of [a, b]) if (!current(m)) problems.push(`${path} carries ${m.display_name}, which is superseded, where the generation rule says it better`);
    const spread = Math.abs(need(a) - need(b)) / Math.min(need(a), need(b));
    if (spread > MODEL_MEMORY_GAP)
      problems.push(`${path} is ${Math.round(spread * 100)}% apart in what it needs at ${Math.round(ctx / 1024)}k, past the ${Math.round(MODEL_MEMORY_GAP * 100)}% this rule allows`);
    if (nearest(a)?.id !== b.id && nearest(b)?.id !== a.id)
      problems.push(`${path} is neither model's nearest in memory inside its own family`);
    const [sa, sb] = [a.frontier_equivalent?.score ?? -1, b.frontier_equivalent?.score ?? -1];
    if (sa < sb || (sa === sb && need(a) > need(b)))
      problems.push(`${path} does not put the stronger model first, or the smaller where the two score the same`);
    for (const m of [a, b])
      if (!html.includes(fmtGb(need(m))))
        problems.push(`${path} does not print what ${m.display_name} needs at ${Math.round(ctx / 1024)}k, which is the whole reason the two are on a page together`);
    // and the section, against the figures rather than against the rule that wrote it
    const shared = cheapestRunsBoth(a, b, runnersFor(a, data), runnersFor(b, data));
    const pay = (r: Runner | undefined) => r?.view.calc?.breakevenDays ?? null;
    const [pa, pb] = [pay(shared?.a), pay(shared?.b)];
    const [ca, cb] = [a.cloud_equivalent, b.cloud_equivalent];
    const same =
      fmtGb(need(a)) === fmtGb(need(b)) &&
      ca.name === cb.name &&
      ca.input_price_per_mtok === cb.input_price_per_mtok &&
      ca.output_price_per_mtok === cb.output_price_per_mtok &&
      (pa === null ? pb === null : pb !== null && fmtDuration(pa) === fmtDuration(pb)) &&
      a.max_context_tokens === b.max_context_tokens &&
      sa === sb;
    if (same) level++;
    if (same && !html.includes(SAYS))
      problems.push(`${path} prints the same figure in every row of its table and does not say so`);
    if (!same && html.includes(SAYS))
      problems.push(`${path} says nothing separates the two models and some figure on it does`);
  }
  // and no other page of the site may say it, whichever rule put the pair together
  const mine = new Set(familyMemoryPairs(data).map(([a, b]) => modelComparePath(a, b)));
  for (const p of meta)
    if (p.html.includes(SAYS) && !mine.has(p.path))
      problems.push(`${p.path} carries the section for two builds of one family and is not one of those pairs`);

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} same-family head-to-head${problems.length === 1 ? ' does' : 's do'} not hold to the rule that cut them`);
  }
  console.log(`  ${pages} head-to-heads between two models of one family within ${Math.round(MODEL_MEMORY_GAP * 100)}% of each other in the memory they need at ${Math.round(ctx / 1024)}k, ${level} of them level on every figure the page prints and saying so`);
}

/**
 * A pay-back sentence that hands one machine the win and then prints the same figure on
 * both sides argues with the table under it. Two machines at the same price can come out
 * days apart over decades, and days do not survive the rounding the pages print at, so
 * the lede says both or it says which.
 */
function checkPayBackReads() {
  const problems: string[] = [];
  for (const p of meta) {
    const m = unesc(p.html).match(/pays for itself sooner, in ([^<]{1,24}?) against ([^<]{1,24}?) at /);
    if (m && m[1] === m[2]) problems.push(`${p.path} says one machine pays back sooner and prints ${m[1]} on both sides`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} head-to-head${problems.length === 1 ? '' : 's'} call a pay-back sooner than a figure equal to it`);
  }
}

/**
 * A search result shows about 60 characters of a title. On the longest
 * head-to-heads here the two full machine names filled them before the second
 * machine's memory size arrived, so the one figure the page turns on was the
 * part a searcher never saw. The fix is narrow and it has to cut both ways: a
 * title may leave the screen size out of a laptop's name only where no other
 * machine here answers to the name without it, and a head-to-head still over
 * the 60 characters has to be one where neither name had a bracket to lose.
 */
function checkTitleLabels() {
  const problems: string[] = [];
  // cut here rather than taken from the builder, so that a rule that stopped shortening
  // anything at all fails this instead of quietly passing it
  const bare = (h: Hardware) => shortHardwareLabel(h).replace(/ \([^()]*\)/g, '');
  const answerTo = (name: string) => data.hardware.filter((o) => bare(o) === name);
  const bracketed = data.hardware.filter((h) => bare(h) !== shortHardwareLabel(h));
  // nothing anywhere on the site may name a machine by a name a second machine answers to
  for (const h of bracketed.filter((h) => answerTo(bare(h)).length > 1))
    for (const m of meta.filter((m) => m.title.includes(bare(h))))
      problems.push(`${m.path} calls the ${shortHardwareLabel(h)} "${bare(h)}", and ${answerTo(bare(h)).length} machines here answer to that`);
  // and a title still over the limit has to be one this rule could not shorten
  let shortened = 0;
  let over = 0;
  for (const [a, b] of hardwarePairs(data)) {
    const path = hardwareComparePath(a, b);
    const title = meta.find((m) => m.path === path)?.title;
    if (title == null) {
      problems.push(`${path} is a head-to-head with no title`);
      continue;
    }
    const loseable = [a, b].filter((h) => bare(h) !== shortHardwareLabel(h) && answerTo(bare(h)).length === 1);
    const lost = loseable.filter((h) => title.includes(bare(h)));
    if (lost.length) shortened++;
    // and a screen size is only ever dropped where keeping it would not have fit
    const full = lost.reduce((t, h) => t.replace(bare(h), shortHardwareLabel(h)), title);
    if (lost.length && full.length <= TITLE_MAX)
      problems.push(`${path} drops a screen size to reach ${title.length} characters where the full names fit in ${full.length}`);
    if (title.length <= TITLE_MAX) continue;
    over++;
    if (loseable.length)
      problems.push(`${path} is ${title.length} characters and still carries the screen size of the ${loseable.map((h) => shortHardwareLabel(h)).join(' and the ')}`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page titles name a machine by a name that is not its own or are longer than a search result shows`);
  }
  console.log(
    `  ${meta.filter((m) => m.title.length <= TITLE_MAX).length} of ${meta.length} titles fit the ${TITLE_MAX} characters a search result shows; ` +
      `${shortened} head-to-heads drop a screen size only this site's own range makes redundant`,
  );
}

/**
 * The table that answers "what can I run with 32 GB" is keyed on the number the
 * reader knows before they look anything up, which is the one printed on the box.
 * It used to be keyed on usable memory, and that split the sizes apart: the three
 * rungs a 32 GB machine can land on sat at 21, 24 and 31 GB of usable memory with
 * a 36 GB machine in between them, so a reader with 32 GB met their own size
 * three times, never together, and had no way to tell which row was theirs.
 *
 * Four things hold, and the first is the one the paragraph above the table
 * claims: every size a machine on sale here comes in has a row, so the sentence
 * cannot quietly become false when a machine is added. Then that the rows read in
 * order of that size and keep each size in one unbroken run; that every level of
 * usable memory among those machines is there exactly once, which is what stops a
 * machine being dropped rather than merely re-sorted; and that each row ends in a
 * link opening the calculator on that row's own machine and the strongest model it
 * holds.
 */
function checkMemoryLadder() {
  const html = meta.find((m) => m.path === '/how-much-memory/')?.html ?? '';
  const section = html.split(anchoredHeading('What can you run with the memory you already have?'))[1];
  if (!section) throw new Error('/how-much-memory/ no longer asks what the memory you have runs');
  const body = section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
  if (!body) throw new Error('/how-much-memory/ asks what your memory runs and answers with no table');

  const problems: string[] = [];
  const rows = [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => {
    const cells = [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
    return {
      installed: Number(cells[0]?.replace(/<[^>]*>/g, '').replace(/[^\d.]/g, '')),
      usable: Number(cells[1]?.replace(/<[^>]*>/g, '').replace(/[^\d.]/g, '')),
      hw: cells[2]?.match(/href="\/hardware\/([^/"]+)\//)?.[1] ?? '',
      model: cells[4]?.match(/href="\/models\/([^/"]+)\//)?.[1] ?? '',
      // the href is written through esc(), so its separators arrive as &amp;
      link: (cells[5]?.match(/href="([^"]+)"/)?.[1] ?? '').replace(/&amp;/g, '&'),
    };
  });

  const sizes = [...new Set(buyable.map((h) => h.unified_memory_gb))].sort((a, b) => a - b);
  for (const gb of sizes)
    if (!rows.some((r) => r.installed === gb))
      problems.push(`${gb} GB is a size you can buy a machine in here and the table skips it`);

  const runs: number[] = [];
  for (const r of rows) if (runs[runs.length - 1] !== r.installed) runs.push(r.installed);
  for (let i = 1; i < runs.length; i++)
    if (runs[i] <= runs[i - 1])
      problems.push(`the table reads ${runs[i - 1]} GB and then ${runs[i]} GB, so a reader looking for one size meets it in two places`);

  const levels = [...new Set(buyable.map((h) => h.usable_memory_gb!))].sort((a, b) => a - b);
  for (const gb of levels) {
    const at = rows.filter((r) => r.usable === Number(gb.toFixed(1)));
    if (at.length !== 1) problems.push(`${gb} GB of usable memory has ${at.length} rows where it should have one`);
  }

  for (const r of rows) {
    const hw = data.hardware.find((h) => h.id === r.hw);
    if (!hw) {
      problems.push(`a row at ${r.installed} GB names no machine of this site's`);
      continue;
    }
    const top = strongestThatFits(hw, CTX);
    if (!top) {
      if (r.link) problems.push(`the ${shortHardwareLabel(hw)} row holds no model and offers the calculator anyway`);
      continue;
    }
    const want = calcLink({ hw: hw.id, model: top.id, ctx: CTX }, data);
    if (r.model !== top.id)
      problems.push(`the ${shortHardwareLabel(hw)} row names ${r.model || 'nothing'} where ${top.id} is the strongest it holds`);
    if (r.link !== want)
      problems.push(`the ${shortHardwareLabel(hw)} row opens the calculator on something other than its own machine and model`);
  }

  if (problems.length) {
    console.error(problems.slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in what /how-much-memory/ says your own memory runs`);
  }
  console.log(
    `  /how-much-memory/ answers ${sizes.length} memory sizes over ${rows.length} rows, each opening the calculator on the strongest model that size holds`,
  );
}

/**
 * The headings on the 111 pages that are about one thing: a machine or a model.
 *
 * Two claims, and the first is the rule the headings were rewritten to. **No
 * heading on these pages refers to the page's subject as "it."** A heading is
 * where a reader from a search result lands, and it has to say what it is the
 * answer about without the h1 above it. The subject's own name is stripped out
 * before the pronoun is looked for, because two models here are called *Gemma 3
 * 12B it* and one machine could be named the same way tomorrow.
 *
 * The second is that a heading of the shape that names a subject names **this**
 * page's subject. Every one of these headings is built from the page's own
 * machine or model, so the fault it catches is a builder handed the wrong one —
 * the neighbour's name under this page's table, which reads as a fact and is
 * the one mistake a reader could not spot.
 */
function checkSubjectHeadings() {
  const problems: string[] = [];
  // each shape, and the name it holds: the heading a searcher's question lands on
  const shapes: RegExp[] = [
    /^What the (.+) runs$/,
    /^Other machines to weigh against the (.+)$/,
    /^How good is (.+), really\?$/,
    /^What (.+) costs either way$/,
    /^Machines that run (.+)$/,
    /^What has been measured running (.+)$/,
    /^The machines that miss (.+), and what they run$/,
    /^(.+) fits at \d+k of context$/,
  ];
  const subjects = [
    ...data.hardware.map((hw) => ({ path: `/hardware/${hw.id}/`, name: esc(shortHardwareLabel(hw)) })),
    ...data.models.map((m) => ({ path: `/models/${m.id}/`, name: esc(m.display_name) })),
  ];
  let named = 0;
  for (const { path, name } of subjects) {
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const headings = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((h) => h[1]);
    if (!headings.length) problems.push(`${path} has no headings at all`);
    for (const heading of headings) {
      if (/\bits?\b/i.test(heading.split(name).join(' ')))
        problems.push(`${path} heads a section "${heading}", which calls ${name} "it"`);
      const shape = shapes.find((r) => r.test(heading));
      if (!shape) continue;
      const found = heading.match(shape)![1];
      if (found === name) named++;
      else problems.push(`${path} heads a section "${heading}", which names ${found} where the page is about ${name}`);
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} heading${problems.length === 1 ? '' : 's'} on a machine or model page do not name what the page is about`);
  }
  console.log(
    `  ${subjects.length} machine and model pages name their subject in ${named} headings; none of the headings on them calls it "it"`,
  );
}

/**
 * Every page on this site is cut into sections, and no section is the page over
 * again.
 *
 * A page with no `<h2>` on it is a page nothing can link into, a page no search
 * result can offer a jump into, and a page a reader has to read from the top to
 * find the part they came for. It is also the state `/hardware/` and
 * `/leaderboard/` were in for weeks without anyone noticing: 56 machines and 55
 * models under one heading each, while every other index on the site headed five
 * sections or more. The floor is one section, and the print says what the
 * thinnest page actually heads, so the next index written as one slab is caught
 * by the build rather than by the next person to measure it.
 *
 * The second claim is what stops the floor being met with a heading that says
 * nothing: a section headed in the page's own title is the page labelling itself
 * inside itself, which buys the reader nothing and a jump line a repeated line.
 */
function checkPageSections() {
  const problems: string[] = [];
  const words = (h: string) => unesc(h.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  let fewest = { path: '', sections: Infinity };
  for (const { path, html } of meta) {
    const body = mainOf(html);
    const h1 = words(body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
    const sections = [...body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => words(m[1]));
    if (!sections.length) {
      problems.push(`${path} heads no sections at all, so nothing can link into it and a reader has to start at the top`);
      continue;
    }
    if (sections.length < fewest.sections) fewest = { path, sections: sections.length };
    for (const heading of sections)
      if (heading.toLowerCase() === h1.toLowerCase())
        problems.push(`${path} heads a section "${heading}", which is the page's own title said twice`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      problems.length === 1
        ? '1 page does not cut itself into sections a reader can land on'
        : `${problems.length} pages do not cut themselves into sections a reader can land on`,
    );
  }
  console.log(
    `  ${meta.length} pages head at least one section, the fewest being ${fewest.sections} on ${fewest.path}; none of them heads a section in the page's own title`,
  );
}

/**
 * Every section on this site can be linked to, and no two sections on one page
 * answer to the same link.
 *
 * A heading with no id is a section another site has to send a reader to the top
 * of, and a section a search engine cannot offer a jump link into. Two headings
 * sharing one id is worse than neither having one: the browser honours the first
 * and silently ignores the second, so a link that looks right lands wrong.
 *
 * It also holds the one thing the guards above depend on, which is that a slug is
 * a function of the heading's own words. They ask for a heading through
 * `anchoredHeading`, which slugs the text the same way the build did; if an id
 * anywhere were set by hand instead, those guards would start missing sections
 * that are really there and this one says so first.
 *
 * Answering to one link is not the same as reading differently, and until now
 * this guard only held the first. `anchorHeadings` numbers a slug it has already
 * used, so a page headed "The specifics" twice builds clean on ids
 * `the-specifics` and `the-specifics-2`, and the jump line above those sections
 * then offers the reader the same words twice pointing at two different places.
 * Every id is unique and the line is useless. So the last claim is about the
 * words rather than the addresses: no page heads two sections that read the same.
 * Nothing on the site does it today, which is the point of saying so now rather
 * than the day a template repeats a heading.
 */
function checkHeadingAnchors() {
  const problems: string[] = [];
  const words = (h: string) => unesc(h.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  let headings = 0;
  for (const { path, html } of meta) {
    const body = mainOf(html);
    const seen = new Set<string>();
    const read = new Set<string>();
    for (const [, id, text] of body.matchAll(/<h2(?:\s+id="([^"]*)")?[^>]*>([\s\S]*?)<\/h2>/g)) {
      headings++;
      if (!id) {
        problems.push(`${path} heads a section "${text.slice(0, 60)}" with no id, so nothing can link to it`);
        continue;
      }
      if (seen.has(id)) problems.push(`${path} gives two sections the same id, "${id}", so a link to it lands on the first`);
      seen.add(id);
      if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) problems.push(`${path} gives a section the id "${id}", which is not a slug`);
      const expected = headingSlug(text);
      if (read.has(expected))
        problems.push(`${path} heads two sections "${words(text)}", so a jump into them offers the reader the same words twice`);
      read.add(expected);
      if (id !== expected && id !== `${expected}-2` && id !== `${expected}-3`)
        problems.push(`${path} gives "${text.slice(0, 40)}" the id "${id}" where its own words slug to "${expected}"`);
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} section heading${problems.length === 1 ? '' : 's'} cannot be linked to`);
  }
  console.log(
    `  ${headings} section headings across ${meta.length} pages, each with the id a link lands on, no id repeated on its page and no two of them reading the same`,
  );
}

/**
 * A page with more sections than fit on a screen says at the top what is in
 * them, and every jump it offers lands on one of its own.
 *
 * Three claims, and the first is the one that keeps the line honest. A page
 * carries the line where it heads four sections or more and at most one of those
 * headings repeats a name its own h1 already carries — so the head-to-heads and
 * the long indexes have one and the machine and model pages, whose every heading
 * names the machine or the model, do not. Write a fourth section onto a machine
 * page, or take the model's name out of a model page's headings, and the rule
 * changes its mind about that page; this says so rather than leaving it to
 * whoever next reads the page.
 *
 * The second is that the line covers the page: one jump per section, in the
 * order the page puts them in, each landing on an id the page really heads. A
 * line that names three of four sections is a contents page with a section
 * missing, which is worse than none. The third is that it sits above the first
 * section it points into, because a jump link below what it jumps to is a link
 * the reader has already scrolled past.
 *
 * `/best/` writes its own line, shortening five headings that each carry a
 * second clause, and this holds that one to the same three claims.
 */
function checkJumpLines() {
  const problems: string[] = [];
  let lines = 0;
  let jumps = 0;
  let quiet = 0;
  for (const { path, html } of meta) {
    const body = mainOf(html);
    const h1 = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    const sections = [...body.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], heading: m[2] }));
    const named = sections.filter((x) => subjectNames.some((n) => n && h1.includes(n) && x.heading.includes(n)));
    const wanted = sections.length >= JUMP_MIN_SECTIONS && named.length <= 1;
    const line = body.match(/<p class="note">Jump to: ([\s\S]*?)<\/p>/);
    if (!line) {
      if (wanted) problems.push(`${path} heads ${sections.length} sections and offers no way into them`);
      else quiet++;
      continue;
    }
    if (!wanted) {
      problems.push(
        sections.length < JUMP_MIN_SECTIONS
          ? `${path} offers jump links into ${sections.length} sections, which is a contents line for what is already on the screen`
          : `${path} offers jump links whose words name ${named[0]?.heading.slice(0, 40)} and ${named.length - 1} more heading${named.length === 2 ? '' : 's'} carrying the same name`,
      );
      continue;
    }
    lines++;
    const hrefs = [...line[1].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    jumps += hrefs.length;
    if (hrefs.length !== sections.length)
      problems.push(`${path} jumps into ${hrefs.length} of the ${sections.length} sections it heads`);
    const at = hrefs.map((h) => body.indexOf(`id="${h}"`));
    for (const [i, x] of at.entries()) {
      if (x < 0) problems.push(`${path} jumps to #${hrefs[i]}, which is not an id on the page`);
      else if (i && at[i - 1] >= 0 && x <= at[i - 1])
        problems.push(`${path} lists #${hrefs[i]} after #${hrefs[i - 1]}, where the page itself has them the other way round`);
    }
    if (body.indexOf(line[0]) > body.indexOf('<h2 id="'))
      problems.push(`${path} puts its jump links below the first section they point into`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page${problems.length === 1 ? '' : 's'} offer the wrong way into their own sections`);
  }
  console.log(
    `  ${lines} pages offer ${jumps} jumps into their own sections, one a section; ${quiet} pages carry none, each under ${JUMP_MIN_SECTIONS} sections or naming its own subject in more than one`,
  );
}

/**
 * A link that names a section has to land on it. The id it aims at is a
 * function of that section's own heading, so the two ends of the link are
 * written from the same words and a reworded heading moves both — but only on
 * the pages this build writes. A section moved to another page, or a heading
 * reworded in one place and linked from another, leaves a link that scrolls
 * nowhere: the reader arrives at the top of the page and has to find the answer
 * the link promised, which is the thing the link was there to save them.
 *
 * Three claims. Every fragment a page links to exists on the page it points at.
 * Every one of them is the id of a section rather than of something the page
 * happens to carry, so a link cannot quietly start landing on a table. And the
 * five sections named in SECTIONS are each linked from somewhere, so a heading
 * that stops being linked shows up here rather than sitting in the list.
 */
function checkSectionLinks() {
  const problems: string[] = [];
  const sectionsOn = new Map<string, Set<string>>();
  for (const { path, html } of meta) {
    const body = mainOf(html);
    sectionsOn.set(
      path,
      new Set([...body.matchAll(/<(?:h2|section) id="([^"]+)"/g)].map((m) => m[1])),
    );
  }
  const landed = new Set<string>();
  let links = 0;
  for (const { path, html } of meta) {
    for (const [, href, hash] of mainOf(html).matchAll(/<a href="(\/[^"#]*\/|)#([^"]+)"/g)) {
      links++;
      const target = href || path;
      landed.add(`${href}#${hash}`);
      const ids = sectionsOn.get(target);
      if (!ids) {
        problems.push(`${path} links to ${target}#${hash}, and no page here is written at ${target}`);
        continue;
      }
      if (!ids.has(hash)) problems.push(`${path} links to ${target}#${hash}, where ${target} heads no section with that id`);
    }
  }
  for (const [name, href] of Object.entries(SECTIONS))
    if (!landed.has(href)) problems.push(`${href} is the section SECTIONS calls ${name}, and no page on this site links to it`);
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(problems.length === 1 ? '1 link into a section lands nowhere' : `${problems.length} links into a section land nowhere`);
  }
  const pages = new Set([...landed].map((h) => h.split('#')[0]).filter(Boolean));
  console.log(`  ${links} links name a section and land on it, across ${landed.size} sections of ${pages.size} other pages`);
}

/**
 * A page about a memory size is the one page type here whose whole subject is a
 * number somebody else printed on a box, and the figure that decides what runs
 * is a different one. So every claim it makes is recomputed from the data and
 * read back out of the rendered page rather than out of the strings that wrote
 * it.
 *
 * Six things hold on each of them. There is a page for every size a machine
 * here is sold in and for no other. The machine table has a row for every
 * machine at that size, each printing the memory that machine hands a model and
 * the count of models its own page prints. The model table holds exactly the
 * current models the roomiest machine at that size fits at the default context,
 * each with the memory it needs and the number of machines at that size with
 * room for it. The context table counts the same fits the rest of the site
 * counts. What a speed is worth is said against the speeds actually printed.
 * And nothing is an orphan: the memory guide and every machine at that size
 * link the page.
 */
function checkMemorySizes() {
  const problems: string[] = [];
  const kctx = ctxLabel(CTX);
  const cells = (row: string) => [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => c[1]);
  const rowsOf = (html: string, heading: string) => {
    const section = html.split(anchoredHeading(heading))[1]?.split('<h2')[0] ?? '';
    const body = section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
    return body == null ? null : [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => r[1]);
  };
  const figure = (cell: string | undefined) => Number((cell ?? '').replace(/<[^>]*>/g, '').replace(/[^\d.]/g, ''));

  // a page for every size and no page for a size that is not one
  const written = paths.filter((p) => /^\/how-much-memory\/\d+gb\/$/.test(p));
  for (const path of written)
    if (!MEMORY_SIZES.some((gb) => memorySizePath(gb) === path))
      problems.push(`${path} is a page about a size no machine here is sold in`);
  for (const gb of MEMORY_SIZES)
    if (!written.includes(memorySizePath(gb)))
      problems.push(`${gb} GB is a size machines here are sold in and has no page`);

  let machineRows = 0;
  let modelRows = 0;
  for (const gb of MEMORY_SIZES) {
    const path = memorySizePath(gb);
    const page = meta.find((m) => m.path === path);
    if (!page) continue;
    const html = page.html;
    const v = sizeView(gb);

    // the machines at this size, in full, each with what it hands a model and
    // the count its own page prints
    const machines = rowsOf(html, `The machines sold with ${gb} GB`);
    if (machines == null) {
      problems.push(`${path} does not table the machines sold with ${gb} GB`);
    } else {
      if (machines.length !== v.machines.length)
        problems.push(`${path} tables ${machines.length} machines where ${v.machines.length} here are sold with ${gb} GB`);
      for (const [i, hw] of v.machines.entries()) {
        const row = machines[i] ?? '';
        machineRows++;
        if (!row.includes(`/hardware/${hw.id}/`))
          problems.push(`${path} does not name the ${shortHardwareLabel(hw)} in row ${i + 1} of the machines with ${gb} GB`);
        const c = cells(row);
        if (figure(c[1]) !== Number(hw.usable_memory_gb!.toFixed(1)))
          problems.push(`${path} says the ${shortHardwareLabel(hw)} hands a model ${figure(c[1])} GB where the data says ${hw.usable_memory_gb}`);
        if (figure(c[3]) !== fitCount(hw, CTX))
          problems.push(`${path} says the ${shortHardwareLabel(hw)} holds ${figure(c[3])} models at ${kctx} where its own page says ${fitCount(hw, CTX)}`);
        if (hw.price_usd != null && !unesc(row).includes(fmtUsd(hw.price_usd)))
          problems.push(`${path} leaves the ${shortHardwareLabel(hw)} without its ${fmtUsd(hw.price_usd)}`);
      }
    }

    // every model the roomiest machine at this size holds, and nothing else
    const models = rowsOf(html, `Models that fit in ${gb} GB`);
    if (models == null) {
      problems.push(`${path} does not table the models that fit in ${gb} GB`);
    } else {
      const listed = models.map((r) => r.match(/href="\/models\/([^/"]+)\//)?.[1] ?? '');
      const want = v.most.fits.map((m) => m.id);
      for (const id of want) if (!listed.includes(id)) problems.push(`${path} leaves out ${id}, which fits in ${gb} GB at ${kctx}`);
      for (const id of listed)
        if (!want.includes(id)) problems.push(`${path} lists ${id}, which does not fit the roomiest ${gb} GB machine at ${kctx}`);
      for (const [i, m] of v.most.fits.entries()) {
        const row = models[i] ?? '';
        modelRows++;
        const c = cells(row);
        const need = footprintGb(m, CTX);
        if (need != null && figure(c[2]) !== Number(need.toFixed(1)))
          problems.push(`${path} says ${m.id} needs ${figure(c[2])} GB at ${kctx} where the sum is ${fmtGb1(need)}`);
        const held = v.machines.filter((h) => holds(h, m, CTX)).length;
        if (!(c[3] ?? '').includes(`${held} of ${v.machines.length}`))
          problems.push(`${path} does not say ${held} of the ${v.machines.length} machines at ${gb} GB hold ${m.id}`);
      }
    }

    // the context table, counted the way every other page here counts a fit
    const ctxRows = rowsOf(html, `How much context ${gb} GB leaves room for`);
    if (ctxRows == null) {
      problems.push(`${path} does not say how much context ${gb} GB leaves room for`);
    } else {
      if (ctxRows.length !== CTX_STEPS.length)
        problems.push(`${path} counts ${ctxRows.length} context settings where the calculator offers ${CTX_STEPS.length}`);
      for (const [i, c] of CTX_STEPS.entries()) {
        const got = cells(ctxRows[i] ?? '').slice(1);
        if (got.length !== v.levels.length) {
          problems.push(`${path} gives ${got.length} columns at ${ctxLabel(c)} where ${gb} GB is handed over in ${v.levels.length} amounts`);
          continue;
        }
        for (const [j, level] of v.levels.entries())
          if (figure(got[j]) !== fitCount(level.machines[0], c))
            problems.push(
              `${path} says ${figure(got[j])} models fit ${level.usable} GB at ${ctxLabel(c)} where the data says ${fitCount(level.machines[0], c)}`,
            );
      }
    }

    // what a local speed is worth, against the speeds the table actually prints
    const printed = [...(models ?? []).join('').matchAll(/([\d,]+(?:\.\d+)?) tok\/s/g)].map((m) => Number(m[1].replace(/,/g, '')));
    const said = html.includes('For scale, the calculator starts from');
    const want = hostedSpeedLine(printed, data);
    if (printed.length && !said) problems.push(`${path} prints ${printed.length} speeds and says nothing about what a speed is worth`);
    if (said && !unesc(html).includes(unesc(want)))
      problems.push(`${path} holds its speeds against something other than what the data says a hosted API does`);

    // and nothing here is a page only the sitemap knows about
    if (!inbound.get(path)?.has('/how-much-memory/'))
      problems.push(`${path} is not linked from the memory guide the sizes belong to`);
    for (const hw of v.machines)
      if (!inbound.get(path)?.has(`/hardware/${hw.id}/`))
        problems.push(`${path} is not linked from the ${shortHardwareLabel(hw)}, which is sold with ${gb} GB`);
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} claim${problems.length === 1 ? '' : 's'} on the pages about one memory size no longer match the data`);
  }
  console.log(
    `  ${MEMORY_SIZES.length} sizes have a page of their own, tabling ${machineRows} machines and ${modelRows} models that fit them`,
  );
}

/**
 * The sentence a model page uses to send a reader to the size its cheapest
 * machine is sold in, held to the page it points at rather than to the helper
 * that wrote it.
 *
 * Both figures in it are claims about another page: how many machines are sold
 * at that size, and how many models that size page tables. So both are read
 * back out of that page's own rendered markup, and so is the clause that says
 * this model is one of them. A model whose cheapest machine changes size, a
 * machine added or dropped at a size, or a model that stops being current all
 * come back here as a difference, named.
 */
function checkModelSizeLinks() {
  const problems: string[] = [];
  const kctx = ctxLabel(CTX);
  let pages = 0;
  const sizes = new Set<number>();
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const said = html.match(/<p class="note">The cheapest machine that runs it is sold with ([\s\S]*?)<\/p>/);
    const cheapest = runnersFor(m, data)[0];
    const gb = cheapest && MEMORY_SIZES.includes(cheapest.hw.unified_memory_gb) ? cheapest.hw.unified_memory_gb : null;
    const pointsAt = [...html.matchAll(/href="(\/how-much-memory\/(\d+)gb\/)"/g)].map((x) => Number(x[2]));
    if (gb == null) {
      if (said) problems.push(`${path} names the size of a cheapest machine it does not have`);
      // A page with no machine to buy may still link the sizes of the machines
      // that hold the model and are not for sale at a published price, and those
      // sizes only. checkOffMarketHolders() holds that sentence to its figures.
      const offSizes = new Set(offMarketHolders(m, CTX).map((h) => h.unified_memory_gb));
      const stray = pointsAt.filter((x) => !offSizes.has(x));
      if (stray.length) problems.push(`${path} links the page about ${stray[0]} GB and names no machine sold at it`);
      continue;
    }
    if (!said) {
      problems.push(`${path} is run cheapest by a machine sold with ${gb} GB and does not link the page about that size`);
      continue;
    }
    pages++;
    sizes.add(gb);
    const text = unesc(said[1].replace(/<[^>]*>/g, ''));
    // Three kinds of size may be linked from here and no others: the size the
    // cheapest machine is sold in, the smallest size anything here holds the
    // model in, and the sizes of the machines that hold it and are not for sale
    // at a published price. checkSmallestSizeLine() holds the second to its
    // figures and checkOffMarketHolders() the third.
    const allowed = new Set(
      [gb, smallestSizeHolding(m), ...offMarketHolders(m, CTX).map((h) => h.unified_memory_gb)].filter((x) => x != null) as number[],
    );
    const other = pointsAt.filter((x) => !allowed.has(x));
    if (other.length) problems.push(`${path} links the page about ${other[0]} GB, where its cheapest machine is sold with ${gb} GB`);
    if (!said[0].includes(`href="${memorySizePath(gb)}"`))
      problems.push(`${path} says its cheapest machine is sold with ${gb} GB and does not link that size's page`);

    // the two figures, each read back out of the page they are about
    const sizeHtml = meta.find((p) => p.path === memorySizePath(gb))?.html ?? '';
    const rows = (heading: string) => {
      const body = sizeHtml.split(anchoredHeading(heading))[1]?.split('<h2')[0]?.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
      return [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => r[1]);
    };
    const machines = rows(`The machines sold with ${gb} GB`).length;
    const models = rows(`Models that fit in ${gb} GB`);
    const machineSaid = machines === 1 ? 'the one machine here sold at that size' : `the ${machines} machines here sold at that size`;
    if (!text.includes(machineSaid))
      problems.push(`${path} miscounts the machines sold with ${gb} GB, which that size's page tables ${machines} of`);
    if (!text.includes(`and the ${models.length} current model${models.length === 1 ? '' : 's'} the roomiest of them holds at ${kctx}`))
      problems.push(`${path} miscounts the models on the page about ${gb} GB, which tables ${models.length} of them`);

    // and the clause that claims a row on it, checked against the rows
    const listed = models.some((r) => r.includes(`/models/${m.id}/`));
    if (listed !== text.endsWith(', this one among them.'))
      problems.push(
        listed
          ? `${path} has a row on the page about ${gb} GB and does not say so`
          : `${path} says it is among the models the page about ${gb} GB tables, and it is not one of them`,
      );
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model page${problems.length === 1 ? '' : 's'} no longer agree with the size page they send a reader to`);
  }
  console.log(
    `  ${pages} model pages send a reader to the size their cheapest machine is sold in, over ${sizes.size} of the ${MEMORY_SIZES.length} sizes`,
  );
}

/**
 * The machines that hold a model and are not for sale at a published price,
 * held to the pages those machines and that model are on.
 *
 * This sentence exists because the paragraph above it used to be false, so the
 * cheapest way for it to go wrong is to become false in turn. Four ways it
 * could: it could name a machine that does not hold the model, or miss one that
 * does; it could say a machine is no longer sold when it is on sale, or the
 * reverse, which is the clause a reader would go shopping on; it could print a
 * price or a usable-memory figure that the machine's own size page contradicts;
 * and it could send a reader to a size page that does not have the machine on
 * it. So the set of machines and the set of sizes are compared against the data
 * exactly, every figure is read back out of the size page's own tables, and the
 * footprint at the end is the one that page prints beside this model.
 */
function checkOffMarketHolders() {
  const problems: string[] = [];
  const kctx = ctxLabel(CTX);
  let pages = 0;
  let named = 0;
  const sizes = new Set<number>();
  const flat = (s: string) =>
    unesc(s.replace(/<span class="c-quant">/g, ', ').replace(/<[^>]*>/g, ' ')).replace(/\s+([,.])/g, '$1').replace(/\s+/g, ' ').trim();
  const num = (s: string) => Number(flat(s).replace(/[^\d.]/g, ''));

  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    if (!html) continue;
    // The set is worked out here rather than taken from offMarketHolders(), so a
    // change in that helper has to agree with the fit and the two fields that
    // decide what you can buy rather than quietly move both sides at once.
    const rows = data.hardware
      .filter(
        (h) =>
          h.usable_memory_gb != null &&
          !(h.price_usd != null && (h.generation ?? 'current') === 'current') &&
          fit(m, h, CTX, data.defaults.nearly_fits_ratio).status === 'fits',
      )
      .sort((a, b) => a.usable_memory_gb! - b.usable_memory_gb! || a.unified_memory_gb - b.unified_memory_gb);
    // the sentence rides on the section about the machines that miss the model,
    // which is only on the pages one family of machine runs
    const wanted = rows.length > 0 && html.includes(missedHeading(m));
    const said = html.match(/<p>([A-Z][a-z]+ machines? here do(?:es)? hold [\s\S]*?)<\/p>/);
    if (!wanted) {
      if (said) problems.push(`${path} names machines that hold it off the market, and ${rows.length ? 'has no section for them' : 'nothing here holds it that is off the market'}`);
      continue;
    }
    if (!said) {
      problems.push(`${path} says every machine but one misses it, and ${numberWord(rows.length)} off the market hold it`);
      continue;
    }
    pages++;
    named += rows.length;
    const sentence = said[1];
    const text = flat(sentence);

    // the machines it names, and the sizes it sends a reader to, exactly
    const linked = [...sentence.matchAll(/href="\/hardware\/([^"]+)\//g)].map((x) => x[1]).sort();
    const want = rows.map((h) => h.id).sort();
    if (linked.join(',') !== want.join(','))
      problems.push(`${path} names ${linked.join(', ') || 'no machine'} as holding it off the market, and the data says ${want.join(', ')}`);
    const sizesSaid = [...new Set([...sentence.matchAll(/href="\/how-much-memory\/(\d+)gb\//g)].map((x) => Number(x[1])))].sort((a, b) => a - b);
    const sizesWant = [...new Set(rows.map((h) => h.unified_memory_gb))].sort((a, b) => a - b);
    if (sizesSaid.join(',') !== sizesWant.join(','))
      problems.push(`${path} sends a reader to ${sizesSaid.join(', ')} GB for machines sold with ${sizesWant.join(', ')} GB`);
    if (!text.startsWith(`${sentenceCase(numberWord(rows.length))} machine${rows.length === 1 ? '' : 's'} here do`))
      problems.push(`${path} miscounts the ${numberWord(rows.length)} machines off the market that hold it`);
    for (const gb of sizesWant) sizes.add(gb);

    // every figure, out of the tables on the size page each machine is sold at
    const footprint = (m.weights_gb ?? 0) + (kvCacheGb(m, CTX) ?? 0);
    const need = fmtGb(footprint);
    // The size page writes that footprint to a tenth and this page writes it whole, so the
    // two are held at the finer of the two roundings. Reading the table's figure and
    // rounding it a second time put a seam at every half-gigabyte: Ergo's 363.478 GB prints
    // as 363.5 there and 363 here, and a comparison of 364 against 363 called the two pages
    // contradictory when they agree to a twentieth of a percent.
    const needExact = fmtGb1(footprint);
    const usable: number[] = [];
    for (const hw of rows) {
      const gb = hw.unified_memory_gb;
      const sizeHtml = meta.find((p) => p.path === memorySizePath(gb))?.html ?? '';
      const table = sizeHtml.split(anchoredHeading(`The machines sold with ${gb} GB`))[1]?.split('<h2')[0] ?? '';
      const row = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => r[1]).find((r) => r.includes(`/hardware/${hw.id}/`));
      if (!row) {
        problems.push(`${path} names the ${shortHardwareLabel(hw)} and the page about ${gb} GB does not table it`);
        continue;
      }
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
      usable.push(num(cells[1]));
      // the clause a reader would go shopping on, read off that page's own tag
      const previous = /previous</.test(cells[0]);
      if (previous && !text.includes('no longer sold'))
        problems.push(`${path} names the ${shortHardwareLabel(hw)} without saying it is discontinued`);
      if (!previous && !text.includes('on sale with no published price'))
        problems.push(`${path} names the ${shortHardwareLabel(hw)}, which is on sale, and does not say why it is not an answer`);
      if (hw.price_usd != null && !text.includes(flat(cells[2])))
        problems.push(`${path} does not price the ${shortHardwareLabel(hw)} at the ${flat(cells[2])} the page about ${gb} GB prints`);
      if (hw.price_usd == null && new RegExp(`${hardwareLabel(hw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^.]*\\$`).test(text))
        problems.push(`${path} prices the ${shortHardwareLabel(hw)}, which the data has no price for`);
      // and the footprint this page closes on, against that page's own row for
      // this model. A superseded model has no row there, because those lists
      // count the current ones, so on those the arithmetic below stands alone.
      const listed = sizeHtml.split(anchoredHeading(`Models that fit in ${gb} GB`))[1]?.split('<h2')[0] ?? '';
      const mine = [...listed.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => r[1]).find((r) => r.includes(`/models/${m.id}/`));
      if (!mine) {
        if (currentModels.some((x) => x.id === m.id))
          problems.push(`${path} says a machine sold with ${gb} GB holds it, and that page leaves it off the models that fit`);
        continue;
      }
      const printed = flat([...mine.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1])[2]);
      if (printed !== needExact)
        problems.push(`${path} needs ${needExact} at ${kctx} and the page about ${gb} GB says ${printed}`);
    }
    if (!text.endsWith(`against the ${need} ${m.display_name} needs at ${kctx}.`))
      problems.push(`${path} does not close on the ${need} it needs at ${kctx}`);
    const hands = gbRange(usable);
    if (usable.length === rows.length && !text.includes(`hand a model ${hands} of it`))
      problems.push(`${path} does not give the ${hands} those machines' own size pages say they hand a model`);
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model page${problems.length === 1 ? '' : 's'} disagree about the machines off the market that hold them`);
  }
  console.log(
    `  ${pages} model pages name the ${named} machines here that hold them and are not for sale at a published price, over ${sizes.size} sizes`,
  );
}

/**
 * The line about the smallest size that holds a model, held to that size's own
 * page.
 *
 * Three things could go wrong here and none of them would show on the page.
 * The line could appear on a model whose cheapest machine is already at the
 * smallest size that holds it, where it repeats the sentence above it, or go
 * missing from one of the 46 where the two differ. It could name the wrong
 * machine: the size page cuts its own table from the roomiest machine at the
 * size, and a machine added there moves which one that is. And the figures in
 * it could drift, which matters most on the clause about a machine no longer
 * being sold, because a reader who takes a discontinued card for one on sale
 * has been sent shopping for something nobody sells.
 *
 * So every part of it is read back out of the size page's own machine table:
 * the usable memory, the price with its card-only marker, and the previous-
 * generation tag that the clause is drawn from. A current model is held to a
 * row on that page's list of what fits as well, because a size that holds the
 * model and does not list it would mean the two pages disagree about what fits.
 * A superseded model has no row there, since that list counts the current ones.
 */
function checkSmallestSizeLine() {
  const problems: string[] = [];
  const kctx = ctxLabel(CTX);
  let pages = 0;
  const sizes = new Set<number>();
  let older = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    if (!html) continue;
    const said = html.match(/<p class="note">It fits in less memory than that: ([\s\S]*?)<\/p>/);
    const cheapest = runnersFor(m, data)[0];
    const cheapestGb = cheapest && MEMORY_SIZES.includes(cheapest.hw.unified_memory_gb) ? cheapest.hw.unified_memory_gb : null;
    const gb = smallestSizeHolding(m);
    const want = cheapestGb != null && gb != null && gb < cheapestGb;
    if (!want) {
      if (said)
        problems.push(
          gb == null || cheapestGb == null
            ? `${path} names a smallest size that holds it and has no pair of sizes to compare`
            : `${path} says it fits in less than ${cheapestGb} GB, and ${gb} GB is where its cheapest machine is sold`,
        );
      continue;
    }
    if (!said) {
      problems.push(`${path} is held at ${gb} GB, below the ${cheapestGb} GB its cheapest machine is sold with, and does not say so`);
      continue;
    }
    pages++;
    sizes.add(gb!);

    // the machine the size page cuts its own table from, and its row on that page
    const hw = sizeView(gb!).most.example;
    const sizeHtml = meta.find((p) => p.path === memorySizePath(gb!))?.html ?? '';
    const table = sizeHtml.split(anchoredHeading(`The machines sold with ${gb} GB`))[1]?.split('<h2')[0] ?? '';
    const row = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => r[1]).find((r) => r.includes(`/hardware/${hw.id}/`));
    if (!row) {
      problems.push(`${path} names the ${shortHardwareLabel(hw)} as what holds it at ${gb} GB, and that page does not table it`);
      continue;
    }
    const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
    // A marker the table hangs beside a figure is a comma in a sentence, so the
    // two are compared in the sentence's shape rather than the table's.
    const flat = (s: string) =>
      unesc(s.replace(/<span class="c-quant">/g, ', ').replace(/<[^>]*>/g, ' ')).replace(/\s+([,.])/g, '$1').replace(/\s+/g, ' ').trim();
    const linked = (cell: string) => flat(cell.match(/<a[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? '');
    const text = flat(said[1]);

    if (!said[1].includes(`href="${memorySizePath(gb!)}"`)) problems.push(`${path} says ${gb} GB holds it and does not link that size's page`);
    if (!said[1].includes(`href="/hardware/${hw.id}/"`))
      problems.push(`${path} does not link the ${shortHardwareLabel(hw)}, the machine that holds it at ${gb} GB`);
    if (!text.startsWith(`the smallest size here that runs it at ${kctx} is ${gb} GB, on the ${linked(cells[0])}`))
      problems.push(`${path} does not open on the machine the page about ${gb} GB cuts its own table from: ${linked(cells[0])}`);
    if (!text.endsWith(`which hands a model ${flat(cells[1])}.`) && !text.endsWith(`which hands a model ${flat(cells[1])} and is no longer sold.`))
      problems.push(`${path} does not give the ${flat(cells[1])} the page about ${gb} GB says that machine hands a model`);

    // the price, and the marker that says it buys a card and nothing to put it in
    if (hw.price_usd != null && !text.includes(` at ${flat(cells[2])},`))
      problems.push(`${path} does not price the ${shortHardwareLabel(hw)} at the ${flat(cells[2])} the page about ${gb} GB prints`);
    if (hw.price_usd == null && /\$/.test(text))
      problems.push(`${path} prices a machine the data has no price for`);

    // a current model that fits is on that page's own list of what fits; a
    // superseded one is not, because the list counts the current models only
    if (currentModels.some((x) => x.id === m.id)) {
      const listed = sizeHtml.split(anchoredHeading(`Models that fit in ${gb} GB`))[1]?.split('<h2')[0] ?? '';
      if (!listed.includes(`/models/${m.id}/`))
        problems.push(`${path} says ${gb} GB holds it, and the page about ${gb} GB leaves it off the models that fit`);
    }

    // and the clause a reader would go shopping on
    const previous = /previous</.test(cells[0]);
    if (previous !== text.endsWith('and is no longer sold.'))
      problems.push(
        previous
          ? `${path} sends a reader to the ${shortHardwareLabel(hw)} without saying it is discontinued`
          : `${path} calls the ${shortHardwareLabel(hw)} discontinued, and the page about ${gb} GB has it on sale`,
      );
    if (previous) older++;
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model page${problems.length === 1 ? '' : 's'} disagree with the smallest size that holds them`);
  }
  console.log(
    `  ${pages} model pages name the smallest size here that holds them, below the size their cheapest machine is sold in, over ${sizes.size} sizes; ${older} say the machine there is no longer sold`,
  );
}

/**
 * The ladder of memory sizes, held to the pages that belong on it.
 *
 * Six of the twelve sizes were reached from nothing but the machines sold at
 * them and the index above them, which on 12, 192 and 512 GB was two pages in
 * all. Two kinds of page are about a size rather than a machine and so owe it a
 * link: the size page either side of it on the ladder, and the head-to-head
 * between two memory tiers of one box, whose whole subject is the choice between
 * those two amounts.
 *
 * Both directions are checked, because a link that exists and points at the
 * wrong rung reads as an answer and is not one. The neighbour sentence is read
 * back out of the rendered page and matched against the sorted list of sizes,
 * and every size link on a page is held to the set that page is allowed: its own
 * two rungs on a size page, its own two machines' sizes on a tier match-up, and
 * on every other head-to-head none at all.
 */
function checkSizeLadder() {
  const problems: string[] = [];
  const sizeLinks = (html: string) => new Set([...html.matchAll(/href="\/how-much-memory\/(\d+)gb\/"/g)].map((m) => Number(m[1])));
  const htmlOf = (path: string) => meta.find((m) => m.path === path)?.html ?? '';

  for (const [i, gb] of MEMORY_SIZES.entries()) {
    const path = memorySizePath(gb);
    const html = htmlOf(path);
    if (!html) continue;
    const want = [MEMORY_SIZES[i - 1], MEMORY_SIZES[i + 1]].filter((n) => n != null) as number[];
    const said = sizeNeighbourLine(gb);
    if (!html.includes(said))
      problems.push(`${path} does not name the ${want.length === 1 ? 'size' : 'sizes'} next to it on the ladder: ${want.join(' and ')} GB`);
    const got = [...sizeLinks(html)].sort((x, y) => x - y);
    if (got.join() !== want.join())
      problems.push(`${path} links the size pages ${got.join(', ') || 'none'} where the rungs beside it are ${want.join(', ')}`);
  }

  let matchUps = 0;
  let stepUps = 0;
  for (const [a, b] of hardwarePairs(data)) {
    const path = hardwareComparePath(a, b);
    const html = htmlOf(path);
    if (!html) continue;
    const tier = memoryTierNames(a, b);
    const step = tier ? null : (chipStepNames(a, b) ?? chipStepNames(b, a));
    const want = tier || step
      ? [a.unified_memory_gb, b.unified_memory_gb].filter((gb) => MEMORY_SIZES.includes(gb)).sort((x, y) => x - y)
      : [];
    const got = [...sizeLinks(html)].sort((x, y) => x - y);
    if (got.join() !== want.join())
      problems.push(
        tier || step
          ? `${path} sets ${want.join(' GB against ')} GB and links the size pages ${got.join(', ') || 'none'}`
          : `${path} is neither a pair of memory tiers nor a chip step and links the size page for ${got.join(', ')} GB`,
      );
    if (tier) {
      if (!html.includes(tierSizeNote(a, b))) problems.push(`${path} does not offer the pages about the two sizes it sets against each other`);
      matchUps++;
    }
    if (step) {
      if (!html.includes(stepSizeNote(a, b))) problems.push(`${path} does not offer the pages about the two sizes the step moves between`);
      stepUps++;
    }
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} page${problems.length === 1 ? '' : 's'} about a memory size link the wrong rungs of the ladder`);
  }
  const inbounds = MEMORY_SIZES.map((gb) => inbound.get(memorySizePath(gb))?.size ?? 0);
  console.log(
    `  the ${MEMORY_SIZES.length} sizes link the rungs either side of them, and ${matchUps} tier match-ups and ${stepUps} chip steps link both of theirs; the least-linked size page now has ${Math.min(...inbounds)} pages pointing at it`,
  );
}

/**
 * The chip steps' offer of the two size pages, held to the machines sold at the
 * larger size.
 *
 * The note is one sentence of prose about a set this page does not table, so
 * three things can go wrong and none of them would show on the page: the count
 * could drift as machines are added at that size, the cheapest could stop being
 * the cheapest, and the gap and the two bandwidths could belong to a different
 * machine than the one named. So the paragraph is read back out of the rendered
 * page and matched against a set rebuilt from `data.hardware` rather than from
 * `sizeView`, which is what the note itself asks. A page carrying the note
 * where no chip step exists, or missing it where one does, is a failure too.
 */
function checkStepSizeOffers() {
  const problems: string[] = [];
  const lead = /<p class="note">(?:Each size has a page of its own, listing|\d+ GB has a page of its own, listing)[^]*?<\/p>/;
  const steps = new Map<string, [Hardware, Hardware]>();
  for (const [a, b] of chipStepPairs(data)) steps.set(hardwareComparePath(a, b), [a, b]);

  for (const m of meta) {
    const found = m.html.match(lead)?.[0];
    const pair = steps.get(m.path);
    if (!pair) {
      if (found && !m.path.startsWith('/how-much-memory/')) problems.push(`${m.path} offers the two size pages and is not a chip step`);
      continue;
    }
    if (!found) {
      problems.push(`${m.path} is a chip step and does not offer the pages about its two sizes`);
      continue;
    }
    const [lo, hi] = pair[0].price_usd! <= pair[1].price_usd! ? pair : [pair[1], pair[0]];
    const want: string[] = [];
    for (const gb of [lo.unified_memory_gb, hi.unified_memory_gb])
      if (MEMORY_SIZES.includes(gb)) want.push(`<a href="${memorySizePath(gb)}">what ${gb} GB runs</a>`);
    if (want.length !== 2) problems.push(`${m.path} sets two sizes and only ${want.length} of them has a page`);

    // the set the sentence is about, rebuilt from the hardware list itself
    const sold = data.hardware
      .filter((h) => h.unified_memory_gb === hi.unified_memory_gb && h.usable_memory_gb != null)
      .filter((h) => (h.generation ?? 'current') === 'current' && h.price_usd != null)
      .sort((x, y) => x.price_usd! - y.price_usd! || x.id.localeCompare(y.id));
    if (!sold.some((h) => h.id === hi.id)) problems.push(`${m.path} names the ${shortHardwareLabel(hi)} and it is not sold at ${hi.unified_memory_gb} GB`);
    const cheap = sold[0];
    if (sold.length < 2) want.push(`The ${shortHardwareLabel(hi)} is the only machine here still sold at ${hi.unified_memory_gb} GB with a published price.`);
    else if (cheap.id === hi.id) want.push(`Of the ${sold.length} machines here still sold at ${hi.unified_memory_gb} GB, none comes at it for less than the ${priceWithScopeText(hi)} this one costs.`);
    else {
      want.push(`The ${sold.length} machines here still sold at ${hi.unified_memory_gb} GB start with the`);
      want.push(`<a href="/hardware/${cheap.id}/">${shortHardwareLabel(cheap)}</a> at ${priceWithScopeText(cheap)}`);
      want.push(`${fmtUsd(hi.price_usd! - cheap.price_usd!, { cents: false })} below the ${shortHardwareLabel(hi)}.`);
      if (cheap.memory_bandwidth_gbs != null && hi.memory_bandwidth_gbs != null)
        want.push(
          cheap.memory_bandwidth_gbs === hi.memory_bandwidth_gbs
            ? `Both read memory at ${hi.memory_bandwidth_gbs} GB/s.`
            : `It reads memory at ${cheap.memory_bandwidth_gbs} GB/s against that machine's ${hi.memory_bandwidth_gbs}.`,
        );
    }
    for (const w of want) if (!found.includes(w)) problems.push(`${m.path} does not say ${JSON.stringify(w)} in its size offer`);
    // no figure in the paragraph that the data did not put there
    const said = [...found.matchAll(/\d+(?:,\d{3})*(?:\.\d+)?/g)].map((x) => x[0]);
    const allowed = new Set(want.flatMap((w) => [...w.matchAll(/\d+(?:,\d{3})*(?:\.\d+)?/g)].map((x) => x[0])));
    for (const n of said) if (!allowed.has(n)) problems.push(`${m.path} prints ${n} in its size offer and nothing in the data says it`);
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} chip step${problems.length === 1 ? '' : 's'} offer the wrong size pages`);
  }
  const n = steps.size;
  console.log(`  the ${n} chip steps offer both their size pages, with the machines still sold at the size the step buys`);
}

/**
 * The lines about precision, held to the data they are drawn from.
 *
 * A size page says what a heavier build costs only where that decides what the
 * size runs, so three things can go wrong and none of them would show on the
 * page: the line could appear on a size where both builds fit, or be missing
 * from one where only the lighter does; it could claim the wrong one of the two
 * cases; and the figures in it could drift from the footprints and the usable
 * memory the rest of the page computes. Every figure in the paragraph is read
 * back out of the rendered page and matched against the pair and the machine it
 * is about, and the set of pages carrying a paragraph at all is rebuilt from the
 * rule rather than counted.
 */
function checkPrecisionBuilds() {
  const problems: string[] = [];
  const pairs = twoPrecisionPairs().filter(
    ({ light, heavy }) => ![light, heavy].some((m) => m.max_context_tokens != null && m.max_context_tokens < CTX),
  );
  let lines = 0;
  for (const gb of MEMORY_SIZES) {
    const path = memorySizePath(gb);
    const html = meta.find((m) => m.path === path)?.html;
    if (!html) continue;
    const v = sizeView(gb);
    const machine = v.most.machines[0];
    for (const { light, heavy } of pairs) {
      const lightFits = holds(machine, light, CTX);
      const heavyFits = holds(machine, heavy, CTX);
      const want = lightFits && !heavyFits ? 'stops' : heavyFits && smallestSizeHolding(heavy) === gb ? 'both' : 'none';
      // the paragraph is the one that links this heavier build's own page
      const para = [...mainOf(html).matchAll(/<p>[\s\S]*?<\/p>/g)]
        .map((m) => m[0])
        .find((x) => x.includes(`href="/models/${heavy.id}/"`));
      if (want === 'none') {
        if (para) problems.push(`${path} names ${heavy.display_name} at ${heavy.quantisation}, where that size decides nothing between the two builds`);
        continue;
      }
      if (!para) {
        problems.push(`${path} ${want === 'stops' ? `holds ${light.display_name} at ${light.quantisation} and not at ${heavy.quantisation}` : `is the smallest size that holds ${heavy.display_name} at ${heavy.quantisation}`} and does not say so`);
        continue;
      }
      lines++;
      const text = unesc(para.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
      const said = want === 'stops' ? `${gb} GB holds only the lighter build` : `${gb} GB is the smallest size here that holds both builds`;
      if (!text.includes(said)) problems.push(`${path} says the wrong thing about ${heavy.display_name}: it should say ${said}`);
      const lightGb = fmtGb1(footprintGb(light, CTX));
      const heavyGb = fmtGb1(footprintGb(heavy, CTX));
      const smallest = smallestSizeHolding(heavy);
      // every gigabyte figure in the sentence, against the ones the page can honestly print
      const allowed = new Set(
        [lightGb, heavyGb, fmtGb1(v.most.usable), `${gb} GB`].concat(want === 'stops' && smallest != null ? [`${smallest} GB`] : []),
      );
      for (const fig of text.match(/\d+(?:\.\d+)? GB/g) ?? [])
        if (!allowed.has(fig)) problems.push(`${path} prints ${fig} about ${heavy.display_name} and no figure on this page is that`);
      for (const must of [lightGb, heavyGb, fmtGb1(v.most.usable)])
        if (!text.includes(must)) problems.push(`${path} does not give ${must} where the pair and the machine say it should`);
      // The set of figures being right is not the same as each one being against
      // the build it belongs to, and the two swapped would read perfectly. The
      // sentence puts the lighter build's footprint before the link to the heavier
      // one and the heavier build's after it, so that is what is checked.
      if (lightGb !== heavyGb) {
        const [before, after] = text.split(`At ${heavy.quantisation}`).length > 1
          ? text.split(`At ${heavy.quantisation}`)
          : text.split(`at ${heavy.quantisation}`);
        if (before == null || after == null) problems.push(`${path} does not name ${heavy.quantisation} where the figure for it should follow`);
        else if (!before.includes(lightGb) || before.includes(heavyGb) || !after.includes(heavyGb) || after.includes(lightGb))
          problems.push(`${path} gives ${light.display_name} the footprint of the other build: ${lightGb} is the ${light.quantisation} figure and ${heavyGb} the ${heavy.quantisation} one`);
      }
      if (!para.includes(`href="/models/${light.id}/"`)) problems.push(`${path} names ${light.display_name} at ${heavy.quantisation} without offering the lighter build it is set against`);
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} line${problems.length === 1 ? '' : 's'} about what precision costs do not hold to the data`);
  }
  console.log(
    `  ${pairs.length} models are listed at two precisions, and the ${lines} size${lines === 1 ? '' : 's'} where that changes what runs say so, in the footprints the table beside them prints`,
  );
}

/**
 * The speed line on each size page's step section, held to the two pages it is
 * drawn from.
 *
 * Four things could go wrong here and none of them would show on the page. The
 * verdict word could disagree with its own two figures, so a step that costs
 * speed reads as one that buys it. The model could be the wrong one: the
 * sentence calls it the strongest both machines hold, and a weaker one that both
 * hold would read just as well. The two bandwidths could be swapped, which also
 * reads perfectly. And either speed could drift from the figure the table a
 * reader will check it against prints.
 *
 * So nothing here is taken from the sentence's own helper. The shared model is
 * rebuilt from the scores over what each machine holds at this context; each
 * bandwidth is bound to the machine whose name precedes it; and each speed is
 * parsed back out of the model table on the size page whose roomiest machine it
 * belongs to, with the basis word beside it.
 */
/**
 * The precision sections, read back off the rendered pages.
 *
 * Every figure in them is about a build the page is not: the other one's weights,
 * the machines it fits and misses, the cheapest machine for it, and its speed
 * beside this one's. Nothing on the page shows those, so a drift in any of them
 * would read as true. Four things can go wrong and none of them would look wrong:
 * the counts move as machines are added, the cheapest stops being the cheapest,
 * the two speeds get read off different machines, and the claim that the index
 * and the ratings separate the two builds by nothing survives a rating being
 * entered for one of them.
 *
 * So each paragraph is matched against figures rebuilt from `data` rather than
 * from `precisionSection()`: the cache from `kv_cache_gb_per_8k` and the window
 * rather than from `kvCacheGb`, the counts from `fit` over `data.hardware`, the
 * cheapest from `data.hardware` filtered and sorted here. A page carrying a
 * section where the model has one build, or missing one where it has two, is a
 * failure too.
 */
function checkModelPrecision() {
  const problems: string[] = [];
  const twins = new Set(
    data.models.filter((m) => data.models.some((x) => x.display_name === m.display_name && x.id !== m.id)).map((m) => m.id),
  );
  const fleet = data.hardware.filter((h) => h.usable_memory_gb != null);
  const forSale = fleet
    .filter((h) => h.price_usd != null && (h.generation ?? 'current') === 'current')
    .sort((a, b) => a.price_usd! - b.price_usd!);
  let sections = 0;
  let measuredPairs = 0;

  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((p) => p.path === path)?.html ?? '';
    const found = html.match(/<h2\b[^>]*>[^<]* at [^<]* or [^<]*\?<\/h2>([\s\S]*?)(?=<h2\b)/);
    if (!twins.has(m.id)) {
      if (found) problems.push(`${path} carries a precision section for a model listed at one precision`);
      continue;
    }
    if (!found) {
      problems.push(`${path} is one of two builds of the same model and says nothing about the other`);
      continue;
    }
    sections++;
    const body = found[1];
    // the figures are checked against what a reader sees, because half of them sit
    // inside the link to the other build's page
    const text = unesc(body.replace(/<[^>]+>/g, ''));
    const says = (what: string, want: string) => {
      if (!text.includes(unesc(want))) problems.push(`${path} does not say ${what}: expected "${want}"`);
    };

    const builds = data.models
      .filter((x) => x.display_name === m.display_name)
      .sort((a, b) => a.weights_gb! - b.weights_gb!);
    if (builds.length !== 2) {
      problems.push(`${path} is one of ${builds.length} builds, which this section is not written for`);
      continue;
    }
    const [light, heavy] = builds;

    // the cache from the field and the window, not from the helper the page used
    const cache = light.kv_cache_gb_per_8k! * (CTX / 8192);
    if (Math.abs(cache - heavy.kv_cache_gb_per_8k! * (CTX / 8192)) > 1e-9)
      problems.push(`${path} says the cache is the same size either way, and the two builds' own figures differ`);
    // which of the two the reader is on, which is the sentence that orients the rest
    const pairs = data.models.filter((x) => twins.has(x.id)).length / 2;
    says(
      'which build the page is about',
      `${m.display_name} is ${pairs === 1 ? 'the one model' : `one of ${numberWord(pairs)} models`} this site lists at two precisions, and the ${m.id === light.id ? 'lighter' : 'heavier'} build is the subject of this page.`,
    );
    says('the cache once, for both builds', `the same size either way, ${fmtGb1(cache)} at ${ctxLabel(CTX)} of context`);
    says('both weights', `from ${fmtGb1(light.weights_gb)} at ${esc(light.quantisation)} to ${fmtGb1(heavy.weights_gb)} at ${esc(heavy.quantisation)}`);
    says('both footprints', `from ${fmtGb1(light.weights_gb! + cache)} to ${fmtGb1(heavy.weights_gb! + cache)}`);

    // the counts, rebuilt from fit over every machine on the site
    const n = (b: Model) => fleet.filter((hw) => fit(b, hw, CTX, NEARLY).status === 'fits').length;
    const [nl, nh] = [n(light), n(heavy)];
    says(
      'how many machines hold each build',
      nl === fleet.length
        ? `All ${fleet.length} machines on this site hold the lighter build at ${ctxLabel(CTX)}; ${nh} hold the heavier.`
        : `${nl} of the ${fleet.length} machines on this site hold the lighter build at ${ctxLabel(CTX)}, and ${nh} hold the heavier.`,
    );
    // and the same page's own table has to agree about this build
    const own = m.id === light.id ? nl : nh;
    if (own !== fleet.length && !html.includes(`${own} of the ${fleet.length} machines on this site hold it`))
      problems.push(`${path} counts ${own} machines in its precision section and something else above it`);

    // the cheapest still sold for each build, chosen here rather than by runnersFor
    const cheapest = (b: Model) => forSale.find((hw) => fit(b, hw, CTX, NEARLY).status === 'fits') ?? null;
    const [cl, ch] = [cheapest(light), cheapest(heavy)];
    if (cl && ch && cl.id !== ch.id)
      {
        says(
          'the cheapest machine still sold for each build',
          `is the ${esc(shortHardwareLabel(cl))} at ${priceWithScopeText(cl)}${cl.price_scope === 'card_only' ? ',' : ''} for the lighter build and the ${esc(shortHardwareLabel(ch))} at ${priceWithScopeText(ch)}${ch.price_scope === 'card_only' ? ',' : ''} for the heavier`,
        );
        for (const hw of [cl, ch])
          if (!body.includes(`href="/hardware/${esc(hw.id)}/"`))
            problems.push(`${path} names the ${shortHardwareLabel(hw)} without linking its page`);
      }

    // the two speeds, both read off the one machine the paragraph names
    const speedPara = body.split('<p>').find((p) => p.includes('tok/s')) ?? '';
    const named = fleet.find((hw) => speedPara.includes(`<a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a>`));
    if (!named) {
      if (speedPara) problems.push(`${path} quotes a speed without naming the machine it is on`);
    } else {
      const st = defaultState(data);
      const rows = builds.map((b) => computeView({ ...st, hw: named.id, model: b.id, ctx: CTX }, data));
      if (rows.some((v, i) => v.model?.id !== builds[i].id)) {
        problems.push(`${path} quotes both speeds on the ${shortHardwareLabel(named)}, which does not hold both builds`);
      } else {
        const tps = rows.map((v) => v.throughput?.tokensPerSec ?? null);
        const measured = rows.every((v) => v.throughput?.measurement === 'measured');
        if (measured) measuredPairs++;
        const tok = (t: number | null) => (t == null ? '—' : `${fmtNum(t, t < 10 ? 1 : 0)} tok/s`);
        says(
          'both speeds, each at its own precision',
          `${tok(tps[0])} at ${esc(light.quantisation)} and ${tok(tps[1])} at ${esc(heavy.quantisation)}, ${measured ? 'both measured' : 'both worked out from memory bandwidth'}`,
        );
        // the measured pair is worth more than the cheapest machine, so it is used
        // where it exists; where it does not, the machine has to be the cheapest
        // still sold that holds both
        const anyMeasured = fleet.find((hw) =>
          builds.every((b) => {
            const v = computeView({ ...st, hw: hw.id, model: b.id, ctx: CTX }, data);
            return v.model?.id === b.id && v.throughput?.measurement === 'measured';
          }),
        );
        const want = anyMeasured ?? forSale.find((hw) => builds.every((b) => fit(b, hw, CTX, NEARLY).status === 'fits'));
        if (want && want.id !== named.id)
          problems.push(`${path} reads its two speeds off the ${shortHardwareLabel(named)} where the ${shortHardwareLabel(want)} is the machine to use`);
      }
    }

    // and the one claim here that is not a figure: that nothing on the page
    // separates the two builds on what they can do
    const scores = builds.map((b) => b.frontier_equivalent?.score ?? null);
    const rated = builds.every((b) => isRated(b));
    const sameCaps = rated && CAPABILITY_KEYS.every((k) => builds[0].capabilities[k] === builds[1].capabilities[k]);
    if (scores[0] != null && scores[0] === scores[1])
      says('the one score both builds carry', `one score for ${esc(m.display_name)}, ${scores[0]}, which both builds here carry`);
    else if (text.includes('which both builds here carry'))
      problems.push(`${path} says both builds carry one index score, and they do not`);
    if (sameCaps) says('that the ratings are the same five', 'the five ratings above are the same five on both');
    else if (text.includes('the same five on both'))
      problems.push(`${path} says the five ratings are the same on both builds, and they are not`);
    if (scores[0] !== scores[1] && !sameCaps && text.includes('the half this site has no figure for'))
      problems.push(`${path} says nothing here separates the two builds, and the data does`);
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} precision section${problems.length === 1 ? '' : 's'} do not match the data`);
  }
  console.log(
    `  ${sections} model pages are one build of two and weigh the other against it, ${measuredPairs} of them on a machine where both have been measured`,
  );
}

function checkStepSpeeds() {
  const problems: string[] = [];
  const label = (h: Hardware) => shortHardwareLabel(h);
  const flat = (html: string) => unesc(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

  /** the speed a size page's own model table prints for one model */
  const tableSpeed = (gb: number, id: string): { tps: string; basis: string } | null => {
    const html = meta.find((m) => m.path === memorySizePath(gb))?.html;
    if (!html) return null;
    // the machine table links a model too, in its strongest column, so the row
    // wanted is the one in the model table: the one that also carries a speed
    const row = [...html.matchAll(/<tr>[\s\S]*?<\/tr>/g)]
      .map((m) => m[0])
      .find((r) => r.includes(`href="/models/${id}/"`) && r.includes('tok/s'));
    const hit = row ? /([\d,.]+) tok\/s <span class="dim">([a-z]+)<\/span>/.exec(row) : null;
    return hit ? { tps: hit[1], basis: hit[2] } : null;
  };

  const LEADS = ['More memory is not more speed.', 'The step buys speed as well as room.', 'Speed does not move with the step.'];
  let said = 0;
  let costs = 0;
  for (const gb of MEMORY_SIZES) {
    const path = memorySizePath(gb);
    const html = meta.find((m) => m.path === path)?.html;
    if (!html) continue;
    const i = MEMORY_SIZES.indexOf(gb);
    const above = MEMORY_SIZES[i + 1];
    const below = MEMORY_SIZES[i - 1];
    const pair = above != null ? { from: sizeView(gb), to: sizeView(above) } : below != null ? { from: sizeView(below), to: sizeView(gb) } : null;
    const para = [...mainOf(html).matchAll(/<p>[\s\S]*?<\/p>/g)].map((m) => m[0]).find((p) => LEADS.some((l) => flat(p).startsWith(l)));
    if (!pair) {
      if (para) problems.push(`${path} is on no step of the ladder and says what the step does to speed`);
      continue;
    }
    const a = pair.from.most.example;
    const b = pair.to.most.example;
    // the strongest model both machines hold, from the scores rather than from the
    // order a view happens to come back in; a tie is a real tie and either side of
    // it is the strongest
    const both = currentModels.filter((m) => holds(a, m, CTX) && holds(b, m, CTX));
    const top = Math.max(...both.map((m) => m.frontier_equivalent?.score ?? -1));
    const owed = both.length > 0 && a.memory_bandwidth_gbs != null && b.memory_bandwidth_gbs != null;
    if (!owed || top < 0) {
      if (para) problems.push(`${path} says what the step does to speed where ${both.length ? 'neither machine publishes a bandwidth' : 'the two machines hold no model in common'}`);
      continue;
    }
    if (!para) {
      problems.push(`${path} compares ${pair.from.gb} GB with ${pair.to.gb} GB on room and price and says nothing about speed`);
      continue;
    }
    said++;
    const text = flat(para);

    const named = [...para.matchAll(/href="\/models\/([^"]+)\/"/g)].map((m) => m[1]);
    if (named.length !== 1) {
      problems.push(`${path} names ${named.length} models in the sentence about speed, where it is about one both machines hold`);
      continue;
    }
    const model = both.find((m) => m.id === named[0]);
    if (!model) {
      problems.push(`${path} says ${named[0]} is held by both machines across the step and one of them does not hold it`);
      continue;
    }
    if ((model.frontier_equivalent?.score ?? -1) < top)
      problems.push(`${path} calls ${model.display_name} the strongest model both machines hold, and ${both.find((m) => (m.frontier_equivalent?.score ?? -1) === top)!.display_name} scores higher`);

    const to = tableSpeed(pair.to.gb, model.id);
    const from = tableSpeed(pair.from.gb, model.id);
    if (!to || !from) {
      problems.push(`${path} quotes a speed for ${model.display_name} that no size page's own table prints`);
      continue;
    }
    const nTo = Number(to.tps.replace(/,/g, ''));
    const nFrom = Number(from.tps.replace(/,/g, ''));
    const want = nTo < nFrom ? LEADS[0] : nTo > nFrom ? LEADS[1] : LEADS[2];
    if (!text.startsWith(want))
      problems.push(`${path} should open the speed line "${want}": ${model.display_name} runs at ${to.tps} tok/s at ${pair.to.gb} GB and ${from.tps} tok/s at ${pair.from.gb} GB`);
    if (want === LEADS[0]) costs++;

    // each bandwidth against the machine whose name comes before it, and the one
    // sentence that may carry a single figure is the one where the two agree
    if (a.memory_bandwidth_gbs === b.memory_bandwidth_gbs) {
      if (!text.includes(`Both machines read memory at ${b.memory_bandwidth_gbs} GB/s`))
        problems.push(`${path} sets two machines that both read memory at ${b.memory_bandwidth_gbs} GB/s and does not say so`);
    } else {
      if (!text.includes(`The ${label(b)} reads memory at ${b.memory_bandwidth_gbs} GB/s`))
        problems.push(`${path} does not give the ${label(b)} the ${b.memory_bandwidth_gbs} GB/s its own page does`);
      if (!text.includes(`and the ${label(a)} at ${a.memory_bandwidth_gbs} GB/s`))
        problems.push(`${path} does not give the ${label(a)} the ${a.memory_bandwidth_gbs} GB/s its own page does`);
    }
    for (const fig of text.match(/[\d,.]+ GB\/s/g) ?? [])
      if (![`${a.memory_bandwidth_gbs} GB/s`, `${b.memory_bandwidth_gbs} GB/s`].includes(fig))
        problems.push(`${path} prints ${fig} in the speed line and neither machine on the step reads memory at that`);

    // each speed against its own side of the step, so the two swapped cannot pass
    if (nTo === nFrom) {
      if (!text.includes(`runs at ${to.tps} tok/s on either`))
        problems.push(`${path} should say ${model.display_name} runs at ${to.tps} tok/s on either machine, which is what both tables print`);
    } else {
      if (!text.includes(`${to.tps} tok/s on the ${pair.to.gb} GB machine`))
        problems.push(`${path} does not put ${to.tps} tok/s, the figure the ${pair.to.gb} GB table prints, on the ${pair.to.gb} GB machine`);
      if (!text.includes(`${from.tps} tok/s on the ${pair.from.gb} GB one`))
        problems.push(`${path} does not put ${from.tps} tok/s, the figure the ${pair.from.gb} GB table prints, on the ${pair.from.gb} GB machine`);
    }
    for (const fig of text.match(/[\d,.]+ tok\/s/g) ?? [])
      if (![`${to.tps} tok/s`, `${from.tps} tok/s`].includes(fig))
        problems.push(`${path} prints ${fig} in the speed line and no table on either size page gives ${model.display_name} that`);

    // a bare speed reads as a measurement, and nearly none of these is one
    const basis = (b2: string) => (b2 === 'measured' ? 'measured' : 'worked out from memory bandwidth');
    for (const [side, b2] of [[pair.to.gb, to.basis], [pair.from.gb, from.basis]] as [number, string][])
      if (!text.includes(basis(b2)))
        problems.push(`${path} gives the ${side} GB speed without saying it is ${basis(b2)}`);
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} line${problems.length === 1 ? '' : 's'} about what a step of memory does to speed do not hold to the pages they are drawn from`);
  }
  console.log(
    `  ${said} size pages say what the step up the ladder does to speed, in the bandwidths and the tok/s the two pages print; on ${costs} of them the roomier machine is the slower one`,
  );
}

/**
 * The rating blocks, held to the ratings there are.
 *
 * The five capability dots are the one thing on a model page that is a
 * judgement rather than a figure, and 36 of the 55 models here have none of
 * them: every dot reads `unknown`, which prints as "not rated". That word
 * appeared 665 times over 102 pages — five dots and a line about this site's
 * ratings pass on 36 model pages, and ten table cells on 66 head-to-heads, 35
 * of which set a rated model against an unrated one, so the table read as a
 * verdict on whichever of the two was newer. A block is printed where there
 * are ratings now, and this holds both ways of getting that wrong: a rated
 * model still has to print all five, with the word its own data gives each
 * one, and a head-to-head between two rated models still has to table them.
 */
function checkRatingBlocks() {
  const problems: string[] = [];
  // Every word below is read back through the same map the page writes it from,
  // so a swapped pair would match itself and invert every rating on the site at
  // once, and a renamed fourth would turn the sweep at the end of this check
  // into a no-op. These are the four words the site means, written out again.
  const means: Record<string, string> = { green: 'good', amber: 'usable', red: 'don’t', unknown: 'not rated' };
  for (const [rating, word] of Object.entries(means))
    if (ratingWord[rating] !== word) problems.push(`a ${rating} rating reads "${ratingWord[rating]}" where it should read "${word}"`);
  let printed = 0;
  for (const m of data.models) {
    const html = meta.find((x) => x.path === `/models/${m.id}/`)?.html;
    if (html == null) continue;
    const list = mainOf(html).match(/<ul class="caps">([\s\S]*?)<\/ul>/)?.[1] ?? null;
    const rated = CAPABILITY_KEYS.filter((k) => m.capabilities[k] !== 'unknown').length;
    if (!isRated(m)) {
      if (list != null) problems.push(`/models/${m.id}/ prints a rating block with ${rated} of the ${CAPABILITY_KEYS.length} ratings in the data`);
      continue;
    }
    if (list == null) {
      problems.push(`/models/${m.id}/ is rated for all ${CAPABILITY_KEYS.length} jobs and prints none of them`);
      continue;
    }
    printed++;
    for (const k of CAPABILITY_KEYS) {
      const cell = `<span class="dot dot-${m.capabilities[k]}"></span><b>${esc(CAP_SHORT[k])}</b> — ${esc(ratingWord[m.capabilities[k]])}`;
      if (!list.includes(cell)) problems.push(`/models/${m.id}/ does not print ${CAP_SHORT[k].toLowerCase()} as ${ratingWord[m.capabilities[k]]}, which is what its data says`);
    }
  }
  let tabled = 0;
  const coarse = 'Ratings are coarse on purpose';
  for (const [a, b] of modelPairs(data)) {
    const path = modelComparePath(a, b);
    const html = meta.find((x) => x.path === path)?.html;
    if (html == null) continue;
    const main = mainOf(html);
    const shown = CAPABILITY_KEYS.filter((k) => main.includes(`<tr><th>${esc(CAP_SHORT[k])}</th>`));
    const both = isRated(a) && isRated(b);
    if (!both) {
      if (shown.length) problems.push(`${path} tables ${shown.length} ratings and ${[a, b].filter((m) => !isRated(m)).map((m) => m.display_name).join(' and ')} ${isRated(a) || isRated(b) ? 'has' : 'have'} none`);
      if (main.includes(coarse)) problems.push(`${path} explains the ratings and tables none`);
      continue;
    }
    tabled++;
    if (!main.includes(coarse)) problems.push(`${path} tables the ratings and does not say how coarse they are`);
    for (const k of CAPABILITY_KEYS) {
      const row = `<tr><th>${esc(CAP_SHORT[k])}</th><td><span class="dot dot-${a.capabilities[k]}"></span> ${esc(ratingWord[a.capabilities[k]])}</td><td><span class="dot dot-${b.capabilities[k]}"></span> ${esc(ratingWord[b.capabilities[k]])}</td></tr>`;
      if (!main.includes(row)) problems.push(`${path} does not table ${CAP_SHORT[k].toLowerCase()} as ${ratingWord[a.capabilities[k]]} against ${ratingWord[b.capabilities[k]]}, which is what the two models' data says`);
    }
  }
  // and nowhere on the site, in any section of any page, does a model read as unrated
  for (const page of meta) {
    const text = unesc(mainOf(page.html).replace(/<[^>]+>/g, ' '));
    if (text.includes(means.unknown)) problems.push(`${page.path} says a model is ${means.unknown}`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} rating ${problems.length === 1 ? 'block does' : 'blocks do'} not hold to the ratings in the data`);
  }
  console.log(
    `  ${printed} of the ${data.models.length} models are rated for all ${CAPABILITY_KEYS.length} jobs and print them, ${tabled} head-to-heads table the five for both sides, and no page of the ${meta.length} calls a model ${means.unknown}`,
  );
}

/**
 * Every page on this site sits under a directory, and most of those directories are a
 * page in their own right: /hardware/ indexes the machines, /compare/ the head-to-heads,
 * /how-much-memory/ the sizes. /models/ is the one that is not, and a reader who trims a
 * model's address to see the list gets a 404 from a site that has the list.
 *
 * So this holds six claims about the redirect that fixes it, all of them read off the
 * pages this build is about to write rather than off a list kept by hand. Every
 * directory that holds pages and is not one has a redirect, so the next family of pages
 * added here cannot quietly repeat the fault. No redirect shadows a real page. None
 * starts from an address that is above nothing, which is a rule written down for a page
 * family that has since been renamed. None points at a page that is not there. No
 * address is redirected twice, because the second line would never run. And the file
 * says every address twice, with and without its trailing slash, because the shorter
 * form is what a reader actually types and there is no directory here for Cloudflare to
 * lengthen it into.
 */
function checkRedirects() {
  const problems: string[] = [];
  const pages = new Set(paths);
  const parents = new Set<string>();
  for (const p of paths) {
    const parts = p.split('/').filter(Boolean);
    for (let i = 1; i < parts.length; i++) parents.add(`/${parts.slice(0, i).join('/')}/`);
  }
  const orphans = [...parents].filter((d) => !pages.has(d));
  const named = new Set(PARENT_REDIRECTS.map(([from]) => from));
  for (const d of orphans)
    if (!named.has(d)) problems.push(`${d} holds pages and is not one, and nothing sends a reader who trims to it anywhere`);
  for (const [from, to] of PARENT_REDIRECTS) {
    if (pages.has(from)) problems.push(`${from} is a page of its own, and a redirect would shadow it`);
    else if (!orphans.includes(from)) problems.push(`${from} is above no page on this site, so nobody arrives there by trimming an address`);
    if (!pages.has(to)) problems.push(`${from} is sent to ${to}, which is not a page this build writes`);
    for (const form of [from.replace(/\/$/, ''), from])
      if (!redirectsTxt.split('\n').includes(`${form} ${to} 301`))
        problems.push(`${form} is not in the redirects file, so only one of its two forms is answered`);
  }
  if (named.size !== PARENT_REDIRECTS.length) problems.push('one address is redirected twice, and the second line is dead');

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in the redirects for the directories that are not pages`);
  }
  console.log(
    `  ${PARENT_REDIRECTS.map(([from, to]) => `${from} holds ${paths.filter((p) => p.startsWith(from) && p !== from).length} pages and is not one, so it sends a reader to ${to}`).join('; ')}`,
  );
}

/**
 * The other half of the redirects: addresses this site used to answer and no longer
 * writes. Nothing retires a page here by hand, so the evidence is the committed ledger
 * in seo/page-dates.json, which holds every path the last build wrote. A path in it that
 * this build has no page for is a page coming down, and it needs a 301 before it goes.
 *
 * So this holds five claims. Every path the ledger has and this build does not is on the
 * list. No retired address shadows a page this build writes, which would make the
 * redirect answer in front of a real page. Every target is a page this build writes.
 * None is listed twice, or in both lists, because the second line would never run. And
 * the file says each address with and without its trailing slash, as the parent
 * redirects do.
 *
 * The ledger is the build's own output, so a second build in the same working tree reads
 * a ledger the first one already rewrote and sees nothing missing. That is why the check
 * is worth having in CI, where the ledger is the committed one and a retirement without
 * a redirect fails the run.
 */
function checkRetiredPages() {
  const problems: string[] = [];
  const pages = new Set(paths);
  const named = new Set(RETIRED_PAGES.map(([from]) => from));
  const parents = new Set(PARENT_REDIRECTS.map(([from]) => from));
  for (const path of Object.keys(recordedDates?.pages ?? {}))
    // the home page is in the ledger and not in `paths`: the calculator is a static file
    // Vite builds, not a page this script writes
    if (path !== '/' && !pages.has(path) && !named.has(path))
      problems.push(`${path} was a page on this site and is not one now, and nothing sends a reader who has the address anywhere`);
  for (const [from, to] of RETIRED_PAGES) {
    if (pages.has(from)) problems.push(`${from} is a page this build writes, and a redirect would answer in front of it`);
    if (!pages.has(to)) problems.push(`${from} is sent to ${to}, which is not a page this build writes`);
    if (parents.has(from)) problems.push(`${from} is redirected twice, and the second line is dead`);
    for (const form of [from.replace(/\/$/, ''), from])
      if (!redirectsTxt.split('\n').includes(`${form} ${to} 301`))
        problems.push(`${form} is not in the redirects file, so only one of its two forms is answered`);
  }
  if (named.size !== RETIRED_PAGES.length) problems.push('one retired address is listed twice, and the second line is dead');

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} fault${problems.length === 1 ? '' : 's'} in the redirects for the pages that have come down`);
  }
  console.log(
    `  ${RETIRED_PAGES.length} addresses this site used to answer send a reader to the page nearest what they asked, and every page in the ledger is either still written or on that list`,
  );
}

checkMeta();
checkNoMissingValues();
checkDescriptionFigures();
checkLinks();
checkSectionLinks();
checkFooter();
checkHeadToHeads();
checkMatchUpSiblings();
checkCanonicals();
checkPageSubjects();
checkRedirects();
checkRetiredPages();
checkOgCards();
checkFonts();
checkCounts();
checkCardPrices();
checkCardScope();
checkCardRanking();
checkMachineIndex();
checkMachineLedes();
checkSubjectHeadings();
checkPageSections();
checkHeadingAnchors();
checkJumpLines();
checkSpeedBasis();
checkHostedSpeed();
checkTables();
checkPairedColumns();
checkArticles();
checkCompareIndex();
checkMatchUpKinds();
checkHardwareIndex();
checkPricedRows();
checkBoardLedes();
checkPayback();
checkMeetingPoint();
checkHeadroom();
checkSharedHeadroom();
checkSameSilicon();
checkGenerationPairs();
checkChipStepPairs();
checkPriceNeighbours();
checkMemoryNeighbours();
checkFamilyMemoryPairs();
checkTwoColumnClaims();
checkPayBackReads();
checkStandInPower();
checkModelContexts();
checkMachineContexts();
checkShorterFits();
checkShorterMachines();
checkMissedMachines();
checkHiddenModels();
checkFamilyReach();
checkModelGenerations();
checkIndexBasis();
checkVisionNotes();
checkWeightsFiles();
checkLazyWeights();
checkPatchedRuntime();
checkLeaderboardLinks();
checkLeaderboardBuilds();
checkBestGpu();
checkBestCuts();
checkNotes();
checkLedeSpeeds();
checkMachineLedeSpeeds();
checkHardwareNotes();
checkTierLabels();
checkTokenCost();
checkMonthlyCost();
checkMarkerWords();
checkSourceLinks();
checkPageDates();
checkTitleLabels();
checkMemoryLadder();
checkMemorySizes();
checkModelSizeLinks();
checkSmallestSizeLine();
checkOffMarketHolders();
checkSizeLadder();
checkStepSizeOffers();
checkPrecisionBuilds();
checkModelPrecision();
checkStepSpeeds();
checkRatingBlocks();
checkCapabilityDots();
checkTableWidths();
checkMeasuredRows();
checkSupersededModels();
checkFastestRow();
checkBestValueRow();
checkMeasuredMachines();
checkContextCost();
checkMachineCountScope();

/**
 * The measurements a model page prints, machine by machine.
 *
 * The mirror of `checkMeasuredRows()`, and it has more ways to go wrong, because
 * the page it sits on already prints a table of machines with a speed in it. Two
 * figures that look alike are not: the table above quotes every machine at this
 * page's context, and this section quotes each measurement twice, once at that
 * context and once as its source published it, at whatever window the source ran
 * it at. Mix the two and the page either flatters a machine or calls a slower
 * figure a measurement nobody took.
 *
 * So nothing here is read off `measuredWith()`. Each row is rebuilt from
 * `data/throughput.json` and the decay this site documents, the set of machines
 * is rebuilt from the same rule the table above uses, and the paragraph's four
 * counts — how many machines have a figure, how many of those the table above
 * holds, and why the rest are not in it — are counted from the data rather than
 * from the sentence that states them.
 */
function checkMeasuredMachines() {
  const problems: string[] = [];
  const state = defaultState(data);
  const kv = kvScaleFor(state.kv, data.defaults);
  const k = ctxLabel(state.ctx);
  const text = (h: string) => unesc(h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  const tps = (n: number) => `${fmtNum(n, n < 10 ? 1 : 0)} tok/s`;
  const round = (n: number) => (n < 10 ? Math.round(n * 10) / 10 : Math.round(n));
  let pages = 0;
  let printed = 0;
  let offTable = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((x) => x.path === path)?.html;
    if (html == null) continue;
    const want = data.throughput
      .filter((t) => t.model_id === m.id && t.measurement === 'measured' && t.tokens_per_sec != null)
      .flatMap((t) => {
        const hw = data.hardware.find((h) => h.id === t.hardware_id);
        if (!hw) {
          problems.push(`${path} has a measured speed on ${t.hardware_id}, which is not a machine here`);
          return [];
        }
        const ctx = fit(m, hw, state.ctx, data.defaults.nearly_fits_ratio, kv).status === 'fits'
          ? state.ctx
          : longestContext(m, hw, data);
        if (ctx == null) return [];
        const at = t.measured_at_context ?? 0;
        return [{
          hw,
          at,
          published: t.tokens_per_sec!,
          ctx,
          tps: t.tokens_per_sec! * contextSpeedFactor(m, at, ctx, kv),
          sourceUrl: t.source_url ?? '',
        }];
      })
      .sort((a, b) => b.tps - a.tps || hardwareLabel(a.hw).localeCompare(hardwareLabel(b.hw)));
    // the machines the table above shows, rebuilt from the rule it is built on
    const above = cheapestPerFamily(runnersFor(m, data));
    const shownIds = new Set(above.map((r) => r.hw.id));
    const extra = want.filter((r) => !shownIds.has(r.hw.id));
    const section = sectionUnder(html, measuredWithHeading(m));
    if (!extra.length) {
      if (section != null) problems.push(`${path} prints a measurements section and the table above already holds every measurement`);
      continue;
    }
    if (section == null) {
      problems.push(`${path} has ${extra.length} measured speed${extra.length === 1 ? '' : 's'} in no table on it and prints no measurements section`);
      continue;
    }
    pages += 1;
    offTable += extra.length;
    const tbody = section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
    const rows = [...tbody.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((x) => x[1]);
    if (rows.length !== want.length) {
      problems.push(`${path} tables ${rows.length} measurements where the data has ${want.length}`);
      continue;
    }
    want.forEach((r, i) => {
      printed += 1;
      const label = hardwareLabel(r.hw);
      const cells = [...rows[i].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => x[1]);
      if (cells.length !== 4) {
        problems.push(`${path} writes a measurement row of ${cells.length} cells`);
        return;
      }
      if (!cells[0].includes(`href="/hardware/${esc(r.hw.id)}/"`))
        problems.push(`${path} does not link the ${label} from its measurement row`);
      if (!meta.some((x) => x.path === `/hardware/${r.hw.id}/`))
        problems.push(`${path} links /hardware/${r.hw.id}/ from its measurements and there is no such page`);
      const marked = cells[0].includes('discontinued');
      if (marked !== ((r.hw.generation ?? 'current') === 'previous'))
        problems.push(`${path} ${marked ? 'calls' : 'does not call'} the ${label} discontinued, against the data`);
      if (cells[1] !== priceWithScope(r.hw))
        problems.push(`${path} prices the ${label} at ${text(cells[1])} where the data says ${priceWithScopeText(r.hw)}`);
      if (!text(cells[2]).startsWith(`${tps(round(r.tps))} measured`))
        problems.push(`${path} prints ${text(cells[2])} on the ${label} where the measurement reads ${tps(round(r.tps))} at ${ctxLabel(r.ctx)}`);
      const short = `<span class="c-quant">at ${ctxLabel(r.ctx)}</span>`;
      if (r.ctx !== state.ctx && !cells[2].includes(short))
        problems.push(`${path} quotes the ${label} at ${ctxLabel(r.ctx)} under a column headed ${k} and does not say so`);
      if (r.ctx === state.ctx && cells[2].includes('c-quant'))
        problems.push(`${path} says the ${label} is quoted short of ${k} where it holds this model there`);
      if (r.ctx !== state.ctx && !section.includes(`Where a machine does not hold ${esc(m.display_name)} at ${k}`))
        problems.push(`${path} quotes a speed short of ${k} and never says why`);
      const at = r.at === 0 ? 'measured at an empty window' : r.at < 1024 ? `measured at ${r.at} tokens` : `measured at ${ctxLabel(r.at)}`;
      if (text(cells[3]) !== `${tps(r.published)} ${at}`)
        problems.push(`${path} publishes ${text(cells[3])} on the ${label} where the row says ${tps(r.published)}, ${at}`);
      // the figure carries its own source, so 16 rows do not become a list of 16
      // links in which one publisher's name stands five times over
      if (!cells[3].includes(`<a href="${esc(r.sourceUrl)}" rel="noopener">${tps(r.published)}</a>`))
        problems.push(`${path} does not link ${r.sourceUrl}, which published ${tps(r.published)} on the ${label}`);
      if (round(r.tps) > round(r.published) && r.at < r.ctx)
        problems.push(`${path} reads the ${label} faster at ${ctxLabel(r.ctx)} than the window it was measured at`);
    });
    // the counts the paragraph makes, every one of them from the data
    const lede = text(section.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '');
    const n = want.length;
    const held = n - extra.length;
    if (!lede.includes(`${sentenceCase(numberWord(n))} ${n === 1 ? 'machine here has' : 'machines here have'} a published speed`))
      problems.push(`${path} does not say ${numberWord(n)} machines here have a published speed for this model`);
    // the table above calls a speed measured exactly where this site holds one
    const inTable = above.filter((r) => r.view.throughput?.measurement === 'measured').length;
    if (inTable !== held)
      problems.push(`${path} has ${inTable} measured speeds in its table of machines and ${held} of its measurements are on machines in that table`);
    if (held && !lede.includes(`The table above has ${numberWord(held)} of them`))
      problems.push(`${path} does not say the table above holds ${numberWord(held)} of the ${n} measurements`);
    if (!held && !/the table above (has none of them|leaves it out)/.test(lede))
      problems.push(`${path} has no measurement in the table above and does not say so`);
    if (held && !lede.startsWith(`${sentenceCase(numberWord(held))} of the speeds in the table above ${held === 1 ? 'was' : 'were'} measured`))
      problems.push(`${path} opens its measurements section without saying how many of the speeds above were measured`);
    if (!held && !lede.startsWith('Every speed in the table above is worked out from memory bandwidth'))
      problems.push(`${path} has no measured speed in the table above and does not open the section by saying so`);
    const gone = extra.filter((r) => (r.hw.generation ?? 'current') === 'previous').length;
    const unpriced = extra.filter((r) => r.hw.price_usd == null && (r.hw.generation ?? 'current') === 'current').length;
    const dearer = extra.length - gone - unpriced;
    // Why each machine is in no table above, counted and in words: a reason said
    // without its own count, or with the count of another reason, is the half of
    // this that reads fine and is false.
    const reasons = [
      { n: gone, one: 'is no longer sold', many: 'are no longer sold' },
      { n: unpriced, one: 'has no published price', many: 'have no published price' },
      { n: dearer, one: 'is still sold but not the cheapest of its family', many: 'are still sold but not the cheapest of their family' },
    ];
    const given = reasons.filter((x) => x.n > 0);
    for (const x of reasons) {
      if (!x.n && (lede.includes(x.one) || lede.includes(x.many)))
        problems.push(`${path} says a machine ${x.many} and none of its measurements is on one`);
    }
    const expected =
      given.length > 1
        ? andList(given.map((x) => `${numberWord(x.n)} ${x.n === 1 ? x.one : x.many}`))
        : held
          ? `the other ${numberWord(extra.length)} ${extra.length === 1 ? given[0].one : given[0].many}`
          : n === 1
            ? `it ${given[0].one}`
            : `every one ${given[0].one}`;
    if (!lede.includes(expected))
      problems.push(`${path} should say ${expected} of the machines its measurements are on, and says "${lede.slice(-90)}"`);
    // and the two sentences the rows can call for
    const launch = section.includes("A discontinued machine's price is the one it launched at.");
    const anyGone = want.some((r) => (r.hw.generation ?? 'current') === 'previous');
    if (launch !== anyGone)
      problems.push(`${path} ${launch ? 'says a price is a launch price and tables no discontinued machine' : 'tables a discontinued machine and does not say its price is the one it launched at'}`);
    const tiers = section.includes('Where two memory tiers of one machine carry the same figure');
    const anyTier = want.some((a) => want.some((b) => sameBox(a.hw, b.hw) && a.published === b.published));
    if (tiers !== anyTier)
      problems.push(`${path} ${tiers ? 'explains two memory tiers carrying one figure and tables no such pair' : 'tables two memory tiers of one machine at the same figure and does not say why'}`);
    // every source the rows cite, and no source the rows do not
    const cited = [...section.matchAll(/href="([^"]+)" rel="noopener"/g)].map((x) => unesc(x[1]));
    const sources = want.map((r) => r.sourceUrl);
    if (cited.join('|') !== sources.join('|'))
      problems.push(`${path} links ${cited.length} sources in its measurements where its ${sources.length} rows name ${[...new Set(sources)].length}`);
    if (!section.includes('Each published figure links the source that took it.'))
      problems.push(`${path} links a source from every measurement and never says that is what the link is`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} measured speed${problems.length === 1 ? '' : 's'} on a model page do not hold to data/throughput.json`);
  }
  console.log(
    `  ${pages} model pages print the ${printed} speeds anybody has published running them, ${offTable} of those on machines their own tables leave out`,
  );
}

/**
 * The "fastest machine that runs it" row in the answer block of a model page.
 *
 * The row is chosen over every machine here that holds the model; the table
 * below it is one machine per family and the cheapest of each. The two sets are
 * not the same, so on most of these pages the quickest box is in no table on the
 * page, and the row used to call it the fastest "of the ones listed" while
 * listing something else. It also ran on the pages where one machine runs the
 * model, where it repeated the cheapest row's machine and added a speed.
 *
 * Four things hold on every page with the row, and all four are worked out from
 * `data` rather than read off the page that prints them. It names the quickest
 * runner, not merely a quick one: no speed in the page's own table may beat the
 * one it quotes. It carries that machine's price, which matters most on the
 * pages where the machine appears nowhere else. It quotes the speed and the
 * basis that machine's own figure gives at this page's context. And it is
 * absent exactly where the cheapest row has already named the machine.
 */
function checkFastestRow() {
  const problems: string[] = [];
  const text = (html: string) => unesc(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  const ctx = data.defaults.context.default_tokens;
  const ROW = /<div class="answer-row"><span class="answer-k">Fastest machine that runs it<\/span><span class="answer-v">([\s\S]*?)<\/span><\/div>/;
  let named = 0;
  let offTable = 0;
  let dropped = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((x) => x.path === path)?.html;
    if (html == null) continue;
    const row = html.match(ROW)?.[1] ?? null;
    const runners = runnersFor(m, data);
    const cheapest = runners[0];
    const fastest = runners
      .filter((r) => r.view.throughput?.tokensPerSec != null)
      .sort((a, b) => b.view.throughput!.tokensPerSec! - a.view.throughput!.tokensPerSec!)[0];
    if (!fastest || !cheapest || fastest.hw.id === cheapest.hw.id) {
      if (row) problems.push(`${path} gives the fastest machine a row of its own and it is the machine the block already names`);
      else if (fastest) dropped++;
      continue;
    }
    const label = hardwareLabel(fastest.hw);
    if (!row) {
      problems.push(`${path} does not name the ${label}, the fastest machine here that runs it`);
      continue;
    }
    named++;
    const said = text(row);
    if (!row.includes(`href="/hardware/${esc(fastest.hw.id)}/"`)) problems.push(`${path} says the ${label} is the fastest machine and does not link its page`);
    if (!said.includes(label)) problems.push(`${path} should name the ${label} as the fastest machine here and says "${said.slice(0, 60)}"`);
    if (!row.includes(priceWithScope(fastest.hw))) problems.push(`${path} names the ${label} as the fastest machine and not the ${priceWithScopeText(fastest.hw)} it costs`);
    const tps = fastest.view.throughput!.tokensPerSec!;
    const speed = `${fmtNum(tps, tps < 10 ? 1 : 0)} tok/s`;
    if (!said.includes(speed)) problems.push(`${path} should say the ${label} runs it at ${speed} and says "${said.slice(0, 60)}"`);
    if (!said.includes(fastest.view.throughput!.measurement)) problems.push(`${path} quotes ${speed} on the ${label} without saying whether it was measured`);
    if (!said.includes(`${Math.round(ctx / 1024)}k context`)) problems.push(`${path} quotes ${speed} on the ${label} without the context it is quoted at`);
    // The claim is that nothing here is quicker, so no cell of this page's own
    // table of machines may print a bigger figure than the row does. It is that
    // table alone: every figure in it is quoted at this page's context, which is
    // what makes the comparison a comparison. The measurements table below it
    // prints each figure as published too, at the window its source ran it at,
    // and those are higher by the decay this site documents.
    const runnersTable = sectionUnder(html, runnersHeading(m)) ?? '';
    const cells = [...runnersTable.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].flatMap((c) => [...text(c[1]).matchAll(/([\d,.]+) tok\/s/g)].map((t) => Number(t[1].replace(/,/g, ''))));
    const quoted = Number(speed.replace(/,/g, '').replace(' tok/s', ''));
    const beaten = cells.filter((n) => n > quoted);
    if (beaten.length) problems.push(`${path} calls ${speed} on the ${label} the fastest and its own table prints ${Math.max(...beaten)} tok/s`);
    if (!(html.match(/<table[\s\S]*?<\/table>/g) ?? []).some((t) => t.includes(`href="/hardware/${esc(fastest.hw.id)}/"`))) offTable++;
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model page${problems.length === 1 ? '' : 's'} do not bear out the fastest machine they name`);
  }
  console.log(
    `  ${named} model pages name the fastest machine here that runs them, with its price and its speed; on ${offTable} of them that machine is in no table on the page, and ${dropped} pages leave the row out because the cheapest machine is also the fastest`,
  );
}
/**
 * The "Shortest pay-back" row on a model page.
 *
 * The row is chosen over every machine here that runs the model, and what it offers
 * is a second machine to buy instead of the cheapest one. That only reads as an
 * offer where the two answers differ. On three pages the shortest pay-back was a
 * machine $30 dearer whose figure rounded to the one the "Honest answer on cost"
 * row prints underneath it, 22 years against 22, so the block named a dearer box
 * and gave the reader the same number twice.
 *
 * Four things hold on every page with the row, worked out from `data` rather than
 * read off the page. It names the machine with the shortest pay-back of any that
 * run the model. It prints that machine's own pay-back, and the page's own table
 * of machines agrees with it figure for figure. Nothing in that table pays back
 * sooner than the row claims. And the row is absent exactly where the cheapest
 * machine is also the best value, or where its pay-back prints as the one the row
 * below already gives.
 */
function checkBestValueRow() {
  const problems: string[] = [];
  const text = (html: string) => unesc(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
  const ROW = /<div class="answer-row"><span class="answer-k">Shortest pay-back<\/span><span class="answer-v">([\s\S]*?)<\/span><\/div>/;
  let named = 0;
  let sameMachine = 0;
  let tied = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((x) => x.path === path)?.html;
    if (html == null) continue;
    const row = html.match(ROW)?.[1] ?? null;
    const runners = runnersFor(m, data);
    const cheapest = runners[0];
    const best = runners
      .filter((r) => r.view.calc?.breakevenDays != null)
      .sort((a, b) => a.view.calc!.breakevenDays! - b.view.calc!.breakevenDays!)[0];
    if (!cheapest || !best) {
      if (row) problems.push(`${path} offers a shortest pay-back and no machine here has one`);
      continue;
    }
    const label = hardwareLabel(best.hw);
    const verdict = verdictLine(best.view);
    if (best.hw.id === cheapest.hw.id) {
      if (row) problems.push(`${path} gives the shortest pay-back a row of its own and it is the machine the block already names`);
      else sameMachine++;
      continue;
    }
    if (verdict === verdictLine(cheapest.view)) {
      if (row) problems.push(`${path} offers the ${label} as the shortest pay-back and the row below it prints the same figure, "${verdict}"`);
      else tied++;
      continue;
    }
    if (!row) {
      problems.push(`${path} does not name the ${label}, which pays back soonest of the machines that run it`);
      continue;
    }
    named++;
    const said = text(row);
    if (!row.includes(`href="/hardware/${esc(best.hw.id)}/"`)) problems.push(`${path} says the ${label} pays back soonest and does not link its page`);
    if (!said.includes(label)) problems.push(`${path} should name the ${label} as the shortest pay-back and says "${said.slice(0, 60)}"`);
    if (!said.includes(verdict)) problems.push(`${path} says the ${label} pays back soonest and not that it ${verdict.toLowerCase()}`);
    // The claim is that nothing here pays back sooner, so the page's own table of
    // machines is read back row by row: each cell against the machine it sits
    // beside, and every one of them against the figure the row quotes. The table is
    // one machine per family and the cheapest of each, so it can miss the machine
    // the row names; it can never hold one that pays back sooner.
    const table = sectionUnder(html, runnersHeading(m)) ?? '';
    for (const tr of table.match(/<tr>[\s\S]*?<\/tr>/g) ?? []) {
      const id = tr.match(/href="\/hardware\/([^/"]+)\//)?.[1];
      const runner = runners.find((r) => r.hw.id === id);
      if (!id || !runner) continue;
      const cells = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => text(c[1]));
      const printed = cells.find((c) => /^(Pays back in |Never pays back|Not enough data)/.test(c));
      if (printed == null) problems.push(`${path} tables the ${hardwareLabel(runner.hw)} with no pay-back in the row`);
      else if (printed !== verdictLine(runner.view)) problems.push(`${path} prints "${printed}" against the ${hardwareLabel(runner.hw)}, which ${verdictLine(runner.view).toLowerCase()}`);
      const days = runner.view.calc?.breakevenDays;
      if (days != null && days < best.view.calc!.breakevenDays!) problems.push(`${path} calls the ${label} the shortest pay-back and tables the ${hardwareLabel(runner.hw)} at ${printed}`);
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} model page${problems.length === 1 ? '' : 's'} do not bear out the shortest pay-back they offer`);
  }
  console.log(
    `  ${named} model pages offer a second machine as the shortest pay-back; ${sameMachine} leave the row out because the cheapest machine is also the best value, and ${tied} because the machine that pays back soonest prints the same figure as the cheapest`,
  );
}
/**
 * The sixteen "still worth running?" sections, read back off the rendered pages.
 *
 * Every figure in one is about a model the page is not. Nothing else on the page
 * shows the replacement's memory, its score, its speed or the price of the machine
 * it needs, so each of them could drift and still read as true. Five things can go
 * wrong quietly: a model added to `data/models.json` changes the count and can take
 * over as the strongest; a score re-read at a new index version changes who is above
 * whom; a machine added or repriced changes which is the cheapest for either side;
 * the two speeds get read off different machines, which is the one mistake that
 * makes the comparison meaningless rather than merely wrong; and a `generation`
 * flipped from legacy to current should take the whole section off the page.
 *
 * So the set is rebuilt here from `data.models` and `footprintGb` rather than from
 * `betterInLessMemory()`, the machines from `data.hardware` filtered and sorted
 * here rather than from `runnersFor`, and the speeds from `computeView` on the one
 * machine the paragraph names. A page carrying the section that is not a legacy
 * model, or a legacy model's page missing it, is a failure too.
 */
function checkSupersededModels() {
  const problems: string[] = [];
  const forSale = data.hardware
    .filter((h) => h.usable_memory_gb != null && h.price_usd != null && (h.generation ?? 'current') === 'current')
    .sort((a, b) => a.price_usd! - b.price_usd!);
  const cheapestFor = (x: Model) => forSale.find((hw) => fit(x, hw, CTX, NEARLY).status === 'fits') ?? null;
  let sections = 0;
  let cheaperMachines = 0;
  let quickerStill = 0;

  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((pg) => pg.path === path)?.html ?? '';
    const found = html.match(/<h2\b[^>]*>Is [^<]*still worth running\?<\/h2>([\s\S]*?)(?=<h2\b)/);

    // the set, rebuilt from the data rather than from the function that wrote it
    const mine = m.frontier_equivalent?.score ?? null;
    const room = footprintGb(m, CTX);
    const set =
      (m.generation ?? 'current') !== 'legacy' || mine == null || room == null
        ? []
        : data.models.filter((c) => {
            const s = c.frontier_equivalent?.score;
            const r = footprintGb(c, CTX);
            return (c.generation ?? 'current') === 'current' && s != null && r != null && s > mine && r <= room;
          });

    if (!set.length) {
      if (found) problems.push(`${path} says the model is superseded and nothing current here beats it in the memory it uses`);
      continue;
    }
    if (!found) {
      problems.push(`${path} is a legacy model that ${set.length} current models beat in no more memory, and says nothing about it`);
      continue;
    }
    sections++;
    const body = found[1];
    const text = unesc(body.replace(/<[^>]+>/g, ''));
    const says = (what: string, want: string) => {
      if (!text.includes(unesc(want))) problems.push(`${path} does not say ${what}: expected "${want}"`);
    };

    const best = [...set].sort(
      (a, b) =>
        b.frontier_equivalent!.score! - a.frontier_equivalent!.score! ||
        footprintGb(a, CTX)! - footprintGb(b, CTX)! ||
        a.id.localeCompare(b.id),
    )[0];
    const said = (x: Model) =>
      `${x.frontier_equivalent!.score}${x.frontier_equivalent!.score_note ? ` (${x.frontier_equivalent!.score_note})` : ''}`;
    const count = numberWord(set.length);

    says(
      'how many current models beat it in the memory it uses, and by how much',
      `puts ${count} of the current models here above ${m.display_name}, and ${set.length === 1 ? 'it asks' : 'not one of them asks'} more of a machine: at ${ctxLabel(CTX)} of context it needs ${fmtGb1(room)} and scores ${said(m)}, where ${set.length === 1 ? 'that model' : `the strongest of the ${count}`}, ${best.display_name}, needs ${fmtGb1(footprintGb(best, CTX))} and scores ${said(best)}`,
    );
    if (!body.includes(`href="/models/${esc(best.id)}/"`))
      problems.push(`${path} names ${best.display_name} without linking its page`);

    // the machine, chosen here rather than by runnersFor, and the speeds read off it
    const ours = cheapestFor(m);
    const theirs = cheapestFor(best);
    if (!ours) {
      if (/cheapest machine still sold/.test(text))
        problems.push(`${path} names a cheapest machine still sold and nothing still sold holds the model at ${ctxLabel(CTX)}`);
      continue;
    }
    says(
      'the cheapest machine still sold that holds it, and that the replacement holds there too',
      `is the ${shortHardwareLabel(ours)} at ${priceWithScopeText(ours)}, which holds ${best.display_name} as well.`,
    );
    for (const hw of theirs && theirs.id !== ours.id ? [ours, theirs] : [ours])
      if (!body.includes(`href="/hardware/${esc(hw.id)}/"`))
        problems.push(`${path} names the ${shortHardwareLabel(hw)} without linking its page`);

    const st = defaultState(data);
    const views = [m, best].map((x) => computeView({ ...st, hw: ours.id, model: x.id, ctx: CTX }, data));
    const rows = views.map((v, i) => v.rows.find((r) => r.model.id === [m, best][i].id) ?? null);
    if (rows.some((r) => r == null || shownTps(r) == null)) {
      if (text.includes('tok/s')) problems.push(`${path} quotes a speed for a pair the calculator has no figure for`);
    } else {
      const [a, b] = rows as ModelRow[];
      says(
        'both speeds, read off that one machine',
        `quotes ${best.display_name} at ${fmtNum(shownTps(b)!, shownTps(b)! < 10 ? 1 : 0)} tok/s ${b.throughput.measurement} there and ${m.display_name} at ${fmtNum(shownTps(a)!, shownTps(a)! < 10 ? 1 : 0)} tok/s ${a.throughput.measurement}.`,
      );
      // the one claim that is a direction rather than a figure
      const quicker = shownTps(a)! > shownTps(b)!;
      const flagged = text.includes('Speed is the one figure that goes the other way');
      if (quicker && !flagged)
        problems.push(`${path} quotes the older model as the quicker of the two and does not say so`);
      if (!quicker && flagged)
        problems.push(`${path} says the older model is the quicker of the two and the figures do not`);
      if (quicker) quickerStill++;
    }

    // and the money, which is only money where both prices buy the same kind of thing
    const scopesMatch = theirs != null && (ours.price_scope ?? null) === (theirs.price_scope ?? null);
    const saving =
      theirs && scopesMatch && theirs.price_usd! < ours.price_usd! ? `, ${fmtUsd(ours.price_usd! - theirs.price_usd!)} less` : '';
    if (theirs && theirs.id !== ours.id) {
      says('the cheaper machine the replacement needs', `${best.display_name} itself runs on the ${shortHardwareLabel(theirs)} at ${priceWithScopeText(theirs)}${saving}.`);
      if (theirs.price_usd! < ours.price_usd!) cheaperMachines++;
      if (!saving && / less\./.test(text))
        problems.push(`${path} prices one machine against another of a different scope and calls the gap a saving`);
    } else if (/itself runs on/.test(text)) {
      problems.push(`${path} sends the reader to another machine for the replacement and the cheapest is the same one`);
    }

    // half the scores here are the index's own estimate, and this section is one score against another
    const guessed = [m, best].filter((x) => x.frontier_equivalent?.estimated);
    const marked = /Artificial Analysis's own estimate/.test(text);
    if ((guessed.length > 0) !== marked)
      problems.push(
        guessed.length
          ? `${path} compares ${guessed.length} estimated score${guessed.length === 1 ? '' : 's'} in this section without saying so`
          : `${path} marks a score as the index's own estimate and neither of the two is`,
      );
    if (guessed.length === 2) says('that both scores are estimates', 'Both scores above are');
    if (guessed.length === 1) says('which of the two scores the index estimated', `${guessed[0].display_name}'s score is`);
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} thing${problems.length === 1 ? '' : 's'} wrong in the superseded-model sections`);
  }
  console.log(
    `  ${sections} last-generation model pages weigh what beats them in the memory they use; ${cheaperMachines} name a cheaper machine for the replacement and ${quickerStill} say the older model is still the quicker`,
  );
}

/**
 * Every capability dot on the site, held to a rating that exists.
 *
 * A dot beside the word it means is a rating; a dot on its own is a colour the
 * reader has to decode. The model tables carried the second kind in a "Good at"
 * column, five dots per row with no word anywhere near them, and 3,415 of them
 * were the grey that means unrated: 652 of the 661 rows across the 56 machine
 * pages, 47 of which had not one rated row, and 31 of the leaderboard's 48. A
 * ranked table is where that reads worst, because a grey row beside a coloured
 * one is a verdict the data never made. The column is gone, and the dots are
 * left where they carry their word: the five on a rated model's page, and the
 * ten a head-to-head tables when both sides are rated.
 *
 * So the count is the check. Five dots per rated model page and ten per
 * head-to-head between two rated models is the whole site's supply, drawn from
 * the data rather than from the pages, and no dot anywhere may be the grey one.
 */
function checkCapabilityDots() {
  const problems: string[] = [];
  const rated = data.models.filter((m) => isRated(m) && meta.some((x) => x.path === `/models/${m.id}/`));
  const pairs = modelPairs(data).filter(
    ([a, b]) => isRated(a) && isRated(b) && meta.some((x) => x.path === modelComparePath(a, b)),
  );
  const expected = rated.length * CAPABILITY_KEYS.length + pairs.length * CAPABILITY_KEYS.length * 2;
  let drawn = 0;
  for (const page of meta) {
    const main = mainOf(page.html);
    const dots = [...main.matchAll(/class="dot dot-([a-z]+)"/g)].map((m) => m[1]);
    drawn += dots.length;
    const grey = dots.filter((d) => d === 'unknown').length;
    if (grey) problems.push(`${page.path} draws ${grey} dot${grey === 1 ? '' : 's'} for a rating that is not in the data`);
    // a dot in a table a phone reads as a block has no room for its word beside
    // it, which is the column this check exists to keep gone
    for (const t of main.matchAll(/<table class="board stack"[\s\S]*?<\/table>/g)) {
      const n = [...t[0].matchAll(/class="dot dot-/g)].length;
      if (n) problems.push(`${page.path} puts ${n} wordless dot${n === 1 ? '' : 's'} in a table`);
    }
  }
  if (drawn !== expected) {
    problems.push(
      `the site draws ${drawn} capability dots where the data has ${expected}: ${CAPABILITY_KEYS.length} each on ${rated.length} rated model pages and ${CAPABILITY_KEYS.length * 2} each on ${pairs.length} head-to-heads`,
    );
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} capability ${problems.length === 1 ? 'dot does' : 'dots do'} not stand for a rating in the data`);
  }
  console.log(
    `  ${drawn} capability dots on the site, every one beside the word it means: ${CAPABILITY_KEYS.length} on each of ${rated.length} rated model pages and ${CAPABILITY_KEYS.length * 2} on each of ${pairs.length} head-to-heads`,
  );
}

/**
 * The measurements a machine page prints, held to the rows in data/throughput.json.
 *
 * Every figure is read back out of the rendered section and recomputed from the
 * data rather than from measuredSection(): the published speed off the
 * throughput row, the window off `measured_at_context`, and the figure at 32k
 * from the context-decay formula applied to that published speed, which is the
 * one thing a section like this can get silently wrong. It also holds the two
 * claims the prose makes — how many measurements there are, and how many of
 * them the table above leaves out — and the other side of the rule: a machine
 * with no measurement on a superseded model may not carry the section, and a
 * model the section calls superseded may not be in the table above as well.
 */
function checkMeasuredRows() {
  const problems: string[] = [];
  const state = defaultState(data);
  const kv = kvScaleFor(state.kv, data.defaults);
  const k = ctxLabel(state.ctx);
  const tps = (n: number) => `${fmtNum(n, n < 10 ? 1 : 0)} tok/s`;
  const round = (n: number) => (n < 10 ? Math.round(n * 10) / 10 : Math.round(n));
  let pages = 0;
  let printed = 0;
  let superseded = 0;
  for (const hw of data.hardware) {
    const path = `/hardware/${hw.id}/`;
    const html = meta.find((x) => x.path === path)?.html;
    if (html == null) continue;
    // What the data says this machine has been measured on, worked out here
    // rather than taken from the helper that wrote the section.
    const want = data.throughput
      .filter((t) => t.hardware_id === hw.id && t.measurement === 'measured' && t.tokens_per_sec != null)
      .flatMap((t) => {
        const model = data.models.find((m) => m.id === t.model_id);
        if (!model) {
          problems.push(`${path} has a measured speed for ${t.model_id}, which is not a model here`);
          return [];
        }
        const ctx = fit(model, hw, state.ctx, data.defaults.nearly_fits_ratio, kv).status === 'fits'
          ? state.ctx
          : longestContext(model, hw, data);
        if (ctx == null) return [];
        const at = t.measured_at_context ?? 0;
        return [{
          model,
          at,
          published: t.tokens_per_sec!,
          ctx,
          // the measurement read at the window the row quotes it at, from the
          // decay the site documents rather than from resolveThroughput()
          tps: t.tokens_per_sec! * contextSpeedFactor(model, at, ctx, kv),
          sourceUrl: t.source_url ?? '',
        }];
      })
      .sort((a, b) => b.tps - a.tps || a.model.display_name.localeCompare(b.model.display_name));
    const older = want.filter((r) => r.model.generation === 'legacy');
    const section = sectionUnder(html, measuredHeading(hw));
    if (!older.length) {
      if (section != null) problems.push(`${path} prints a measurements section and has no measurement on a superseded model`);
      continue;
    }
    if (section == null) {
      problems.push(`${path} has ${want.length} measured speed${want.length === 1 ? '' : 's'} on it and prints no measurements section`);
      continue;
    }
    pages += 1;
    superseded += older.length;
    const tbody = section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
    const rows = [...tbody.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => m[1]);
    if (rows.length !== want.length) {
      problems.push(`${path} tables ${rows.length} measurements where the data has ${want.length}`);
      continue;
    }
    want.forEach((r, i) => {
      printed += 1;
      const row = rows[i];
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1]);
      const text = (h: string) => unesc(h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      if (cells.length !== 3) {
        problems.push(`${path} writes a measurement row of ${cells.length} cells`);
        return;
      }
      if (!cells[0].includes(`href="/models/${r.model.id}/"`))
        problems.push(`${path} does not link ${r.model.display_name} from its measurement row`);
      if (!meta.some((x) => x.path === `/models/${r.model.id}/`))
        problems.push(`${path} links /models/${r.model.id}/ from its measurements and there is no such page`);
      if (!cells[0].includes(`>${holdHyphens(r.model.quantisation)}<`))
        problems.push(`${path} does not name the quantisation ${r.model.quantisation} measured for ${r.model.display_name}`);
      const marked = cells[0].includes('superseded');
      if (marked !== (r.model.generation === 'legacy'))
        problems.push(`${path} ${marked ? 'calls' : 'does not call'} ${r.model.display_name} superseded, against the data`);
      // a superseded model is in no other table on the page, which is the gap
      // the section exists to fill
      if (r.model.generation === 'legacy' && (html.split('<table class="board')[1]?.split('</table>')[0] ?? '').includes(`/models/${r.model.id}/`))
        problems.push(`${path} calls ${r.model.display_name} a model the table above leaves out and tables it there`);
      if (!text(cells[1]).startsWith(`${tps(round(r.tps))} measured`))
        problems.push(`${path} prints ${text(cells[1])} for ${r.model.display_name} where the measurement reads ${tps(round(r.tps))} at ${ctxLabel(r.ctx)}`);
      const short = `<span class="c-quant">at ${ctxLabel(r.ctx)}</span>`;
      if (r.ctx !== state.ctx && !cells[1].includes(short))
        problems.push(`${path} quotes ${r.model.display_name} at ${ctxLabel(r.ctx)} under a column headed ${k} and does not say so`);
      if (r.ctx === state.ctx && cells[1].includes('c-quant'))
        problems.push(`${path} says ${r.model.display_name} is quoted short of ${k} where this machine holds it there`);
      // and the sentence that explains those rows, on the pages that have one
      if ((r.ctx !== state.ctx) && !section.includes(`Where this machine does not hold a model at ${k}`))
        problems.push(`${path} quotes a speed short of ${k} and never says why`);
      const said = text(cells[2]);
      const at = r.at === 0 ? 'measured at an empty window' : r.at < 1024 ? `measured at ${r.at} tokens` : `measured at ${ctxLabel(r.at)}`;
      if (said !== `${tps(r.published)}${at}`.replace(/measured/, ' measured'))
        problems.push(`${path} publishes ${said} for ${r.model.display_name} where the row says ${tps(r.published)}, ${at}`);
      if (round(r.tps) > round(r.published) && r.at < r.ctx)
        problems.push(`${path} reads ${r.model.display_name} faster at ${ctxLabel(r.ctx)} than the window it was measured at`);
    });
    // the two counts the paragraph makes, against the data and against the
    // table above it
    const lede = unesc((section.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '').replace(/<[^>]+>/g, ''));
    const n = want.length;
    if (!lede.includes(`This site holds ${numberWord(n)} published ${n === 1 ? 'speed' : 'speeds'} taken on this machine`))
      problems.push(`${path} does not say it holds ${numberWord(n)} published speeds on this machine`);
    if (older.length < n && !lede.includes(`${numberWord(older.length)} of them on`))
      problems.push(`${path} does not say ${numberWord(older.length)} of its ${n} measurements are on models the table above leaves out`);
    if (older.length === n && n > 1 && !/\b(both|every one) on/.test(lede))
      problems.push(`${path} has every measurement on a superseded model and does not say so`);
    const inTable = [...(html.split('<table class="board')[1]?.split('</table>')[0] ?? '').matchAll(/tok\/s <span class="dim">measured/g)].length;
    if (inTable === 0 && !lede.startsWith('Not one of the speeds above was measured on this machine'))
      problems.push(`${path} has no measured speed in the table above and does not open the section by saying so`);
    if (inTable > 0 && !lede.startsWith(`${sentenceCase(numberWord(inTable))} of the speeds above ${inTable === 1 ? 'is' : 'are'} measured`))
      problems.push(`${path} has ${inTable} measured speeds in the table above and the section says otherwise`);
    // every source behind the figures, and no other
    const cited = [...section.matchAll(/<p class="note">[\s\S]*?<\/p>/g)]
      .flatMap((m) => [...m[0].matchAll(/href="([^"]+)" rel="noopener"/g)].map((x) => unesc(x[1])));
    const sources = [...new Set(want.map((r) => r.sourceUrl))];
    if (cited.join('|') !== sources.join('|'))
      problems.push(`${path} credits ${cited.length} sources for its measurements where the rows name ${sources.length}`);
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} published measurement${problems.length === 1 ? '' : 's'} do not hold to data/throughput.json`);
  }
  console.log(
    `  ${pages} machine pages print the ${printed} speeds anybody has published on them, ${superseded} of those on superseded models their own tables leave out`,
  );
}

/**
 * Every table fills the columns its own head names.
 *
 * Dropping a column from a table means editing two places that do not look
 * alike: the head that names it, and every `colspan` in the body that was
 * counted to reach across the old width. Miss one and nothing throws — the
 * table renders, and on a phone `stack()` reads the cells past the end as
 * something they are not, so a heading becomes a figure or a figure a label.
 * This counts the head's columns once per table and holds every row to it.
 */
function checkTableWidths() {
  const problems: string[] = [];
  let tables = 0;
  for (const page of meta) {
    for (const t of mainOf(page.html).matchAll(/<table[^>]*>([\s\S]*?)<\/table>/g)) {
      const head = t[1].match(/<thead>([\s\S]*?)<\/thead>/);
      if (!head) continue;
      const width = [...head[1].matchAll(/<th[^>]*>/g)].reduce(
        (n, m) => n + Number(m[0].match(/colspan="(\d+)"/)?.[1] ?? 1),
        0,
      );
      tables++;
      for (const body of t[1].matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)) {
        for (const r of body[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
          const cells = [...r[1].matchAll(/<(?:td|th)[^>]*>/g)].reduce(
            (n, m) => n + Number(m[0].match(/colspan="(\d+)"/)?.[1] ?? 1),
            0,
          );
          if (cells !== width) problems.push(`${page.path} has a table ${width} columns wide with a row of ${cells}`);
        }
      }
    }
  }
  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      `${problems.length} ${problems.length === 1 ? 'row does not fill the columns its table names' : 'rows do not fill the columns their tables name'}`,
    );
  }
  console.log(`  ${tables} tables with a head of their own, every row of every one filling the columns it names`);
}

/**
 * The prices to beat, held to the formula they invert.
 *
 * Two machines here are announced and not priced, and their pages now answer the
 * pay-back question backwards: the most one could cost and still come back inside
 * a year, two or three. Every one of those figures is an inverse, and an inverse
 * is the easiest thing on this site to get quietly wrong — a sign, a span, a
 * rounding, a model that is not the one the sentence names.
 *
 * So nothing here trusts priceToBeat(). Each dollar figure is read off the
 * rendered page, put back into the machine as the price a buyer paid, and the
 * site's own forward sum is asked when it breaks even: a ceiling for two years
 * that does not break even in two years is not a ceiling. The model named is
 * checked against every model the machine holds, scored by the same sum, so a
 * sentence cannot name the second-best saver. And a machine with a price may not
 * print any of it.
 */
function checkPriceToBeat() {
  const problems: string[] = [];
  const flat = (html: string) => unesc(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  const usd = (s: string) => Number(s.replace(/[$,]/g, ''));
  const st = defaultState(data);
  const levels = bestUsageLevels(data);
  const heavy = levels[levels.length - 1];

  /** the day a machine at this price breaks even on this model, from the forward sum */
  const breaksEven = (hw: Hardware, model: Model, usage: number, price: number) =>
    computeView({ ...st, hw: hw.id, ctx: CTX, usage, price, model: model.id }, data).calc?.breakevenDays ?? null;

  /** every model the machine holds that saves anything, best saver first */
  const savers = (hw: Hardware, usage: number) =>
    fitsOf(computeView({ ...st, hw: hw.id, ctx: CTX, usage, price: 0 }, data))
      .map((r) => ({ model: r.model, calc: computeView({ ...st, hw: hw.id, ctx: CTX, usage, price: 0, model: r.model.id }, data).calc }))
      .filter((x) => x.calc != null && x.calc.dailySaving > 0)
      .sort((a, b) => b.calc!.dailySaving - a.calc!.dailySaving);

  const unpriced = data.hardware.filter((h) => h.price_usd == null);
  const spans = new Map(SPREAD_MONTHS.map((months) => [yearSpan(months), months]));
  let figures = 0;

  /**
   * One sentence that prices a span: every dollar figure in it, against the span
   * each is claimed for and the model it is claimed on.
   */
  const holdSentence = (where: string, hw: Hardware, usage: number, text: string, named: string[], ceilings: number[]) => {
    const best = savers(hw, usage)[0];
    if (!best) {
      problems.push(`${where} prices a span of ${shortHardwareLabel(hw)} ownership at ${fmtTokens(usage)} tokens a day, where nothing it holds saves anything`);
      return;
    }
    if (named.length !== 1 || named[0] !== best.model.id)
      problems.push(
        `${where} names ${named.join(' and ') || 'no model'} as the best saver on the ${shortHardwareLabel(hw)} at ${fmtTokens(usage)} tokens a day, where it is ${best.model.id}`,
      );
    const model = data.models.find((m) => m.id === named[0]) ?? best.model;
    const day = fmtUsd(best.calc!.dailySaving, { cents: true });
    if (named[0] === best.model.id && !text.includes(`${day} a day`))
      problems.push(`${where} does not print ${day} a day, which is what ${best.model.display_name} saves on the ${shortHardwareLabel(hw)} at ${fmtTokens(usage)} tokens a day`);
    if (ceilings.length !== SPREAD_MONTHS.length)
      problems.push(`${where} prices ${ceilings.length} spans of ownership where this site offers ${SPREAD_MONTHS.length}`);
    // each ceiling against the span it is claimed for, in the order the site keeps
    ceilings.forEach((price, i) => {
      const months = SPREAD_MONTHS[i];
      if (months == null) return;
      figures++;
      const owed = (months / 12) * DAYS_PER_YEAR;
      const days = breaksEven(hw, model, usage, price);
      if (days == null) {
        problems.push(`${where} says the ${shortHardwareLabel(hw)} comes back inside ${yearSpan(months)} at ${fmtUsd(price, { cents: false })} and at that price it never comes back`);
        return;
      }
      // a dollar's worth of days, which is what rounding to whole dollars costs
      const slack = Math.max(1 / best.calc!.dailySaving, 1);
      if (Math.abs(days - owed) > slack)
        problems.push(
          `${where} puts ${fmtUsd(price, { cents: false })} on the ${shortHardwareLabel(hw)} as the most it can cost and come back inside ${yearSpan(months)}, and at that price it comes back in ${fmtDuration(days)}`,
        );
      if (price <= 0) problems.push(`${where} prices ${yearSpan(months)} of the ${shortHardwareLabel(hw)} at nothing`);
    });
    for (let i = 1; i < ceilings.length; i++)
      if (ceilings[i] <= ceilings[i - 1])
        problems.push(`${where} does not raise the ceiling with the span: ${fmtUsd(ceilings[i - 1], { cents: false })} then ${fmtUsd(ceilings[i], { cents: false })}`);
  };

  // the size page whose machines carry no price between them
  for (const gb of MEMORY_SIZES) {
    const v = sizeView(gb);
    const path = memorySizePath(gb);
    const html = meta.find((m) => m.path === path)?.html;
    if (!html) continue;
    const para = [...mainOf(html).matchAll(/<p>[\s\S]*?<\/p>/g)]
      .map((m) => m[0])
      .find((x) => flat(x).startsWith(`No machine here with ${gb} GB has a published price`));
    if (v.priced) {
      if (para) problems.push(`${path} has a priced machine at ${gb} GB and says none of them carries a price`);
      continue;
    }
    if (!para) {
      problems.push(`${path} prices no machine at ${gb} GB and says nothing about what one would have to cost`);
      continue;
    }
    const text = flat(para);
    if (!savers(v.most.example, st.usage).length) {
      if (/would have to cost/.test(text))
        problems.push(`${path} prices a span of ownership where nothing the ${shortHardwareLabel(v.most.example)} holds saves anything`);
      continue;
    }
    // the two sentences the page prices, split on the level of use each is at
    const parts = text.split(`At ${fmtTokens(heavy.usage)} tokens a day`);
    if (parts.length !== 2 && heavy.usage !== st.usage) {
      problems.push(`${path} says what a ${gb} GB machine would have to cost and never at ${fmtTokens(heavy.usage)} tokens a day`);
      continue;
    }
    const links = (seg: string) => [...seg.matchAll(/href="\/models\/([^"]+)\/"/g)].map((m) => m[1]);
    const figs = (seg: string) => (flat(seg).match(/\$[\d,]+(?:\.\d\d)?/g) ?? []).map(usd);
    const halves = para.split(`At ${esc(fmtTokens(heavy.usage))} tokens a day`);
    for (const [i, lv] of [{ usage: st.usage }, { usage: heavy.usage }].entries()) {
      if (i === 1 && heavy.usage === st.usage) break;
      const seg = halves[i] ?? '';
      // the daily saving leads each half and the ceilings follow it
      const all = figs(seg);
      holdSentence(path, v.most.example, lv.usage, flat(seg), links(seg), all.slice(1));
    }
    if (!/not prices anyone has announced/.test(text))
      problems.push(`${path} prices a machine nobody has priced and does not say the figures are not a published price`);
    if (v.most.example.load_watts_status === 'stand_in' && !text.includes('is a stand-in'))
      problems.push(`${path} prices the electricity in those figures at a borrowed draw and does not say so`);
  }

  // each unpriced machine's own page: the middle span, in the lede and the answer box
  for (const hw of unpriced) {
    const path = `/hardware/${hw.id}/`;
    const html = meta.find((m) => m.path === path)?.html;
    if (!html) {
      problems.push(`${path} is not among the pages this build wrote`);
      continue;
    }
    const best = savers(hw, st.usage)[0];
    if (!best) continue;
    const middle = SPREAD_MONTHS[Math.min(1, SPREAD_MONTHS.length - 1)];
    const row = /Pay-back against the API<\/span><span class="answer-v">([^<]*)</.exec(html);
    const said = unesc(row?.[1] ?? '');
    const hit = /needs a price under (\$[\d,]+(?:\.\d\d)?) to come back inside ([a-z]+ years?)/.exec(said);
    if (!hit) {
      problems.push(`${path} prices nothing and its answer box says "${said}" rather than the price it would need`);
      continue;
    }
    if (spans.get(hit[2]) !== middle)
      problems.push(`${path} answers the pay-back over ${hit[2]} where every other page on this site leads with ${yearSpan(middle)}`);
    figures++;
    const days = breaksEven(hw, best.model, st.usage, usd(hit[1]));
    const owed = (middle / 12) * DAYS_PER_YEAR;
    if (days == null || Math.abs(days - owed) > Math.max(1 / best.calc!.dailySaving, 1))
      problems.push(`${path} says it needs a price under ${hit[1]} to come back inside ${yearSpan(middle)} and at that price it comes back in ${days == null ? 'never' : fmtDuration(days)}`);
    const lede = flat(/<p class="lede">([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '');
    if (!lede.includes(hit[1]) || !lede.includes(best.model.display_name))
      problems.push(`${path} answers the pay-back with ${hit[1]} on ${best.model.display_name} in its answer box and opens with something else`);
  }

  // and no machine with a price pretends to need one
  for (const m of meta) {
    if (!/^\/hardware\/[^/]+\/$/.test(m.path)) continue;
    const hw = data.hardware.find((h) => `/hardware/${h.id}/` === m.path);
    if (!hw || hw.price_usd == null) continue;
    if (/needs a price under/.test(m.html))
      problems.push(`${m.path} carries a published price of ${fmtUsd(hw.price_usd)} and says it needs one`);
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 6).map((x) => `  ${x}`).join('\n'));
    throw new Error(
      `${problems.length} figure${problems.length === 1 ? ' about what an unpriced machine would have to cost does not invert' : 's about what an unpriced machine would have to cost do not invert'} this site's own pay-back`,
    );
  }
  const sizesUnpriced = MEMORY_SIZES.filter((gb) => !sizeView(gb).priced).length;
  console.log(
    `  ${unpriced.length} machines are announced and not priced; their pages and the ${sizesUnpriced} size page${sizesUnpriced === 1 ? '' : 's'} with no priced machine put ${figures} prices on them, every one breaking even on the span it claims`,
  );
}

checkPriceToBeat();

/**
 * The mirror of checkMachineCountScope(), on the pages whose subject is a machine.
 *
 * A machine page counts models twice over. Everything above its table is counted
 * over the list the calculator counts, which is the 39 current models, and the
 * site prices 16 superseded ones besides — the 26 machine pages with a published
 * benchmark print speeds for some of those same models further down the page. The
 * lede said "27 of the 39 open models on this site fit", which reads as the whole
 * of what this site prices and is not: 37 of the 55 fit that card. Every count of
 * that set now says "current", and each machine page names the superseded models
 * it holds rather than leaving them to be inferred from a measured row.
 *
 * So this holds four things. No page counts models in the words the bug used. The
 * denominator on a machine page and a machine head-to-head is the size of the
 * current list. The numerators are recomputed from the data rather than read off
 * the helper that writes the sentence. And every model the superseded note names
 * is one this machine holds, is superseded, and has the section the note sends a
 * reader to.
 */
function checkModelCountScope() {
  const problems: string[] = [];
  const all = data.models.length;
  const current = data.models.filter((m) => (m.generation ?? 'current') !== 'legacy');
  const legacy = data.models.filter((m) => m.generation === 'legacy');
  if (!legacy.length) problems.push(`no model here is superseded, so no count of the current ones can be read as a count of all ${all}`);
  const text = (path: string) => {
    const page = meta.find((pg) => pg.path === path);
    return page ? unesc(mainOf(page.html).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ') : null;
  };
  const fitsAt = (hw: Hardware, set: Model[], ctx: number) =>
    set.filter((m) => hw.usable_memory_gb != null && fit(m, hw, ctx, NEARLY).status === 'fits');

  // The words the bug was written in, on any page of the site. "open-weight
  // models" is the leaderboard counting its own ranked rows and says so there.
  for (const page of meta) {
    // the description as well as the page: the snippet is where a count without
    // its set is read by more people than read the page it is on
    const body = `${unesc(mainOf(page.html).replace(/<[^>]+>/g, ' '))} ${page.description}`.replace(/\s+/g, ' ');
    for (const hit of body.matchAll(/(?:of the|all|the same) \d+ open models|\d+ of \d+ open models|(?:the strongest of (?:the )?)?\d+ open models (?:that )?fit/g))
      problems.push(`${page.path} counts models without naming the set: "${hit[0]}"`);
    for (const hit of body.matchAll(/the same \d+ models\b/g))
      problems.push(`${page.path} counts models without naming the set: "${hit[0]}"`);
    for (const hit of body.matchAll(/of the \d+ models both machines hold/g))
      problems.push(`${page.path} counts models without naming the set: "${hit[0]}"`);
  }

  let ledes = 0;
  let notes = 0;
  for (const hw of data.hardware) {
    const path = `/hardware/${hw.id}/`;
    const body = text(path);
    if (!body) continue;
    const held = fitsAt(hw, current, CTX);
    const older = fitsAt(hw, legacy, CTX);

    // the lede, in the words a search result shows. A machine with room for
    // every current model says so instead of printing the count twice, so both
    // forms are read here and the count is the same claim either way.
    for (const hit of body.matchAll(/Yes — (?:(\d+) of the (\d+)|all (\d+)) current models on this site fit/g)) {
      ledes++;
      const said = Number(hit[1] ?? hit[3]);
      const outOf = Number(hit[2] ?? hit[3]);
      if (said !== held.length) problems.push(`${path} says ${said} current models fit it at ${ctxLabel(CTX)} and ${held.length} do`);
      if (outOf !== current.length) problems.push(`${path} counts out of ${outOf} current models and the site lists ${current.length}`);
      if (!!hit[3] !== (held.length === current.length))
        problems.push(
          hit[3]
            ? `${path} says every current model fits it and ${held.length} of ${current.length} do`
            : `${path} holds all ${current.length} current models and counts them out of themselves`,
        );
    }

    // and the note that says what those counts leave out
    const said = body.match(/The (\d+) counted above are the current models\. This site prices ([a-z0-9]+) superseded ones as well, because people still run them, and this machine holds ([a-z0-9]+) of those at (\d+k)([^:]*): (.+?)\. (?:Each of those pages|That page) asks whether the model is still worth running\./);
    if (!older.length) {
      if (said) problems.push(`${path} names superseded models it holds and holds none at ${ctxLabel(CTX)}`);
      continue;
    }
    if (!said) {
      problems.push(`${path} holds ${older.length} superseded model${older.length === 1 ? '' : 's'} at ${ctxLabel(CTX)} and names none of them`);
      continue;
    }
    notes++;
    if (Number(said[1]) !== current.length) problems.push(`${path} says ${said[1]} models are counted above and the current list is ${current.length}`);
    if (said[2] !== numberWord(legacy.length)) problems.push(`${path} says the site prices ${said[2]} superseded models and it prices ${numberWord(legacy.length)}`);
    if (said[3] !== (older.length === 1 ? 'one' : numberWord(older.length))) problems.push(`${path} says it holds ${said[3]} superseded models and it holds ${numberWord(older.length)}`);
    if (said[4] !== ctxLabel(CTX)) problems.push(`${path} counts the superseded models it holds at ${said[4]} and prices the page at ${ctxLabel(CTX)}`);
    // every name in the list, in the order the sentence claims
    const named = said[6].split(',').map((s) => s.trim());
    const want = [...older].sort(
      (x, y) =>
        (y.frontier_equivalent?.score ?? -1) - (x.frontier_equivalent?.score ?? -1) ||
        (x.weights_gb ?? 0) - (y.weights_gb ?? 0),
    );
    if (named.length !== want.length) problems.push(`${path} names ${named.length} superseded models and holds ${want.length}`);
    want.forEach((m, i) => {
      const label = sharedNames.has(m.display_name) ? `${m.display_name} at ${m.quantisation}` : m.display_name;
      if (named[i] !== label) problems.push(`${path} names "${named[i]}" in place ${i + 1} of its superseded models, strongest first, where that is ${label}`);
      const page = meta.find((pg) => pg.path === `/models/${m.id}/`);
      if (!page) problems.push(`${path} links /models/${m.id}/ and no such page is built`);
      else if (!page.html.includes(`still worth running?`))
        problems.push(`${path} sends a reader to /models/${m.id}/ for whether it is still worth running and that page does not ask`);
      if (!meta.find((pg) => pg.path === path)!.links.includes(`/models/${m.id}/`))
        problems.push(`${path} names ${m.display_name} and does not link it`);
    });
    const claimsOrder = said[5].includes('strongest first');
    if (claimsOrder !== want.every((m) => m.frontier_equivalent?.score != null))
      problems.push(`${path} ${claimsOrder ? 'claims an order over' : 'leaves unordered'} superseded models the index has ${claimsOrder ? 'not scored' : 'scored'}`);
  }

  // the head-to-heads, where the same denominator is two machines' columns
  let pairs = 0;
  for (const [a, b] of hardwarePairs(data)) {
    const path = hardwareComparePath(a, b);
    const body = text(path);
    if (!body) continue;
    for (const hit of body.matchAll(/(?:of|holds) the (\d+) current models here/g)) {
      pairs++;
      if (Number(hit[1]) !== current.length) problems.push(`${path} counts out of ${hit[1]} current models and the site lists ${current.length}`);
    }
    for (const hit of body.matchAll(/Of the (\d+) current models both machines hold/g)) {
      pairs++;
      const both = fitsAt(a, current, CTX).filter((m) => fitsAt(b, current, CTX).some((x) => x.id === m.id)).length;
      if (Number(hit[1]) !== both) problems.push(`${path} says both machines hold ${hit[1]} current models at ${ctxLabel(CTX)} and they share ${both}`);
    }
  }

  if (ledes !== data.hardware.length) problems.push(`${ledes} of the ${data.hardware.length} machine pages open by counting the current models, which is too few for this guard to be reading them`);
  if (pairs < 50) problems.push(`only ${pairs} counts on the head-to-heads name the current list, which is too few for this guard to be reading them`);
  if (problems.length) {
    console.error(`\n${problems.length} model count${problems.length === 1 ? '' : 's'} on a machine page does not say which set it counts:`);
    for (const p of [...new Set(problems)].slice(0, 8)) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log(`  model counts: ${ledes} machine pages and ${pairs} counts on the head-to-heads count the ${current.length} current models and say so, and ${notes} machine pages name the superseded ones they hold of the ${legacy.length} this site prices besides`);
}
checkModelCountScope();

/**
 * A count divided by itself is a sweep written in the shape of a near miss.
 * "39 of the 39 current models on this site fit" is the strongest thing a
 * machine page here can say, and in a first paragraph a reader takes the shape
 * before the numbers: two counts, one smaller than the other. Every such
 * sentence on the site says all of them instead.
 *
 * A count of nothing is the same mistake at the other end of the same set. "0
 * of the 54 machines" is a plain no written as a fraction, and the clause that
 * follows one is worse: "on the other 54" after it, or "on the other 0" after a
 * sweep, is a sentence that stopped halfway. The prices that take a figure to
 * every machine can take it to none, so the empty end is read here too.
 *
 * The guard reads it both ways. No prose and no snippet may print a figure out
 * of itself or out of nothing, and the pages that do hold everything have to
 * say so, which is what stops the sweep wording being dropped again where the
 * data no longer reaches it. A ratio in a table is a different thing — "2 of 2"
 * under a column head naming the pair is how a table says it — so the tables
 * come out before the text is read.
 */
function checkSweepCounts() {
  const problems: string[] = [];
  const total = currentModels.length;
  const prose = (page: (typeof meta)[number]) =>
    `${unesc(mainOf(page.html).replace(/<table[^]*?<\/table>/g, ' ').replace(/<[^>]+>/g, ' '))} ${page.description}`.replace(/\s+/g, ' ');

  for (const page of meta) {
    const text = prose(page);
    for (const hit of text.matchAll(/\b(\d+) of (?:the )?(\d+)\b/g)) {
      if (hit[1] === hit[2]) problems.push(`${page.path} counts ${hit[1]} out of itself: "${hit[0]}"`);
      if (hit[1] === '0') problems.push(`${page.path} writes a count of nothing as a fraction: "${hit[0]}"`);
    }
    // the clause on the far side of a fraction, which goes empty at whichever
    // end the count lands on
    for (const hit of text.matchAll(/\b(?:the other|the remaining) 0\b/g))
      problems.push(`${page.path} names the far side of a count it has already swept: "${hit[0]}"`);
  }

  // the size pages, where the count opens the description a search result
  // shows. Both ways round: the sweep has to be claimed where the data holds
  // it, and nowhere else, so the count is rebuilt here off the machines at the
  // size rather than off the helper that writes the sentence.
  let sizes = 0;
  let sweptSizes = 0;
  for (const gb of MEMORY_SIZES) {
    const path = memorySizePath(gb);
    const page = meta.find((pg) => pg.path === path);
    if (!page) {
      problems.push(`${path} is a size with a page and no page was built`);
      continue;
    }
    const v = sizeView(gb);
    const [lo, hi] = [v.least.fits.length, v.most.fits.length];
    const said = lo !== hi ? `${lo} to ${hi} of the ${total}` : hi === total ? `All ${total}` : `${hi} of the ${total}`;
    if (hi === total && lo === total) sweptSizes++;
    // the shortest description this page has carries no count at all, and a
    // page long-named enough to fall back to it is not making a claim here
    if (page.description.startsWith('What fits in')) continue;
    sizes++;
    if (!page.description.startsWith(`${said} current models fit at ${ctxLabel(CTX)} of context.`))
      problems.push(`${path} holds ${lo === hi ? hi : `${lo} to ${hi}`} of the ${total} current models at ${ctxLabel(CTX)} and its description opens "${page.description.slice(0, 64)}"`);
  }

  // and the step section, where the sentence names the machine it counts
  let steps = 0;
  for (const gb of MEMORY_SIZES) {
    const page = meta.find((pg) => pg.path === memorySizePath(gb));
    if (!page) continue;
    for (const hit of unesc(page.html).matchAll(/<a href="\/hardware\/([a-z0-9-]+)\/">[^<]+<\/a>, at [\d.]+ GB, and it holds (all \d+|\d+)\./g)) {
      steps++;
      const hw = data.hardware.find((h) => h.id === hit[1]);
      if (!hw) {
        problems.push(`${page.path} names /hardware/${hit[1]}/ in its step section and no such machine is in the data`);
        continue;
      }
      const held = currentModels.filter((m) => holds(hw, m, CTX)).length;
      const want = held === total ? `all ${total}` : `${held}`;
      if (hit[2] !== want) problems.push(`${page.path} says the ${shortHardwareLabel(hw)} holds "${hit[2]}" and it holds ${want} of the ${total} current models`);
    }
  }

  // the machine ledes are read by checkModelCountScope, which has the set; this
  // only has to know the sweep is reachable, or the halves above pass on nothing
  const sweeps = data.hardware.filter((h) => currentModels.filter((m) => holds(h, m, CTX)).length === total).length;
  if (!sweeps) problems.push(`no machine here holds all ${total} current models at ${ctxLabel(CTX)}, so no page can be read for how it says so`);
  if (!steps) problems.push(`no size page prints the step sentence that counts what the roomiest machine at a size holds`);

  if (problems.length) {
    console.error(`\n${problems.length} count${problems.length === 1 ? '' : 's'} is written as a ratio of itself or of nothing:`);
    for (const x of [...new Set(problems)].slice(0, 8)) console.error(`  ${x}`);
    process.exit(1);
  }
  console.log(`  sweeps: ${sweeps} machines and ${sweptSizes} memory size${sweptSizes === 1 ? '' : 's'} hold all ${total} current models at ${ctxLabel(CTX)} and say so, over ${sizes} size descriptions and ${steps} step sentences read back, and no prose on any page divides a count by itself or by nothing`);
}
checkSweepCounts();


/**
 * What a page says a model's own context ceiling is.
 *
 * The ceiling is read in the first paragraph and again in the specifics, and it
 * went out two ways nobody writes. "1024k tokens" is a figure a reader has to
 * divide before it means anything, where everyone says 1M. And the note the data
 * keeps beside the ceiling records it the way the model card writes it, so
 * printing that note whole put the same number twice on 37 of these pages, in a
 * parenthesis a reader stops to read. Every figure here is rebuilt from
 * `data.models` rather than from the helpers that write the lines, and whatever
 * the parenthesis prints has to be the data's own words with none of the figure
 * left in it: the line can neither say the ceiling twice nor invent a caveat for
 * it.
 */
function checkContextCeilings() {
  const problems: string[] = [];
  const prose = (page: (typeof meta)[number]) =>
    `${unesc(mainOf(page.html).replace(/<[^>]+>/g, ' '))} ${page.title} ${page.description}`.replace(/\s+/g, ' ');

  // no page counts a context in four-figure thousands, whatever writes it
  for (const page of meta)
    for (const hit of prose(page).matchAll(/\b(\d{4,})k\b/g))
      problems.push(`${page.path} prints a context length as "${hit[0]}", which is ${Number(hit[1]) / 1024}M`);

  let ledes = 0;
  let notes = 0;
  let plain = 0;
  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const page = meta.find((pg) => pg.path === path);
    if (!page) {
      problems.push(`${path} is a model with a page and no page was built`);
      continue;
    }
    if (!m.max_context_tokens) continue;
    const label = ctxLabel(m.max_context_tokens);
    const opens = new RegExp(`^${label.replace('.', '\\.')}\\b`, 'i');
    ledes++;
    if (!prose(page).includes(`context ceiling of ${label} tokens`))
      problems.push(`${path} does not open on the ${label} ceiling the data gives it`);
    const cell = unesc(page.html).match(/<dt>Maximum context<\/dt><dd>([\s\S]*?)<\/dd>/);
    if (!cell) {
      problems.push(`${path} prints no maximum context in its specifics`);
      continue;
    }
    const said = cell[1].replace(/\s+/g, ' ').trim();
    if (!said.startsWith(`${label} tokens`)) {
      problems.push(`${path} gives its maximum context as "${said}" and the ceiling is ${label} tokens`);
      continue;
    }
    const rest = said.slice(`${label} tokens`.length).trim();
    // The note is read off the data here rather than off the page, so the line
    // is held in both directions. Reading the page alone let a note be dropped
    // without a word: the figure printed bare, which is what a plain ceiling
    // prints, and nothing knew the row had more to say.
    const fault = ceilingNoteFault(m);
    if (fault) {
      problems.push(`${path}: ${fault}`);
      continue;
    }
    const want = maxContextNote(m);
    if (!rest) {
      if (want != null) {
        problems.push(`${path} prints its ceiling alone and the data says "${want}" of it`);
        continue;
      }
      plain++;
      continue;
    }
    const inside = /^\((.*)\)$/s.exec(rest);
    if (!inside) {
      problems.push(`${path} puts "${rest}" after its ceiling, where this line prints a note in brackets or nothing at all`);
      continue;
    }
    notes++;
    if (inside[1] !== want)
      problems.push(`${path} says "${inside[1]}" of its ceiling and the data's note gives "${want ?? 'nothing to print'}"`);
    if (opens.test(inside[1])) problems.push(`${path} opens its ceiling note with the ceiling again: "${inside[1]}"`);
    if (/\(/.test(inside[1])) problems.push(`${path} nests a bracket inside its ceiling note: "${inside[1]}"`);
  }

  // and the head-to-heads, where two ceilings are a row of the table
  let rows = 0;
  for (const [a, b] of modelPairs(data)) {
    const page = meta.find((pg) => pg.path === modelComparePath(a, b));
    if (!page) continue;
    const row = unesc(page.html).match(/<tr><th>Max context<\/th><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/);
    if (!row) {
      problems.push(`${page.path} sets two models against each other and prints neither ceiling`);
      continue;
    }
    rows++;
    for (const [i, m] of [a, b].entries()) {
      const want = m.max_context_tokens ? ctxLabel(m.max_context_tokens) : 'unknown';
      if (row[i + 1] !== want)
        problems.push(`${page.path} gives ${m.display_name} a ceiling of "${row[i + 1]}" and the data says ${want}`);
    }
  }

  // A note that only restates the ceiling is nothing to print; one that goes on
  // past a clause break is saying something else, and that part cannot be lost
  // with the restatement. Read off the data's own punctuation, so dropping a
  // note wholesale is caught whether or not it opened with the figure.
  let said = 0;
  for (const m of data.models) {
    const note = m.max_context_note?.trim() ?? '';
    const brk = [note.indexOf(';'), note.indexOf('(')].filter((i) => i >= 0).sort((a, b) => a - b)[0];
    if (brk == null) continue;
    const tail = note.slice(brk + 1).replace(/[()]/g, '').trim();
    if (!tail) continue;
    const page = meta.find((pg) => pg.path === `/models/${m.id}/`);
    if (!page) continue;
    said++;
    if (!unesc(page.html).includes(tail))
      problems.push(`${page.path} leaves out what the data says of its ceiling past the figure: "${tail}"`);
  }

  if (!said) problems.push('no context note in the data says anything past the figure, so the rule that keeps that part on the page passes on nothing');
  if (!notes) problems.push('no model page prints a note beside its ceiling, so the half of this rule that reads one passes on nothing');
  if (!plain) problems.push('every model page prints a note beside its ceiling, so a restatement would have nothing to be read against');

  if (problems.length) {
    console.error(`\n${problems.length} context ceiling${problems.length === 1 ? ' is' : 's are'} printed in a way nobody reads:`);
    for (const x of [...new Set(problems)].slice(0, 8)) console.error(`  ${x}`);
    process.exit(1);
  }
  console.log(`  context ceilings: ${ledes} model pages open on the ceiling the data gives them and print it in the specifics, ${notes} with a note that says more than the figure, word for word as the data has it, and ${plain} with the figure alone because the data adds nothing to it, ${said} keeping what the data says past the figure, and ${rows} head-to-heads set two ceilings in one row`);
}
checkContextCeilings();


// Every guard has passed, so the four files the build publishes rather than
// generates go out now. A build that stops at a guard leaves the last sitemap
// that earned its place, and leaves the ledger alone — it records the day a
// page's words changed, and a page a guard refused is not a page that changed.
// Writing it anyway cost the next build a lastmod on every page touched, and
// the build after that stamped those pages with the day the fault was fixed.
writeFileSync(new URL('sitemap.xml', outRoot), sitemapXml);
writeFileSync(new URL('robots.txt', outRoot), robotsTxt);
writeFileSync(new URL('_redirects', outRoot), redirectsTxt);
writeFileSync(datesFile, `${JSON.stringify(nextLedger, null, 2)}\n`);
// /hardware/ is the index of the machines, not one of them, so it is not counted as one
console.log(`wrote ${paths.length} static pages + sitemap.xml (${paths.filter((p) => p.startsWith('/models')).length} models, ${paths.filter((p) => p.startsWith('/hardware/') && p !== '/hardware/').length} machines, ${paths.filter((p) => p.startsWith('/compare')).length} comparisons)`);

/**
 * What a model page says a longer window costs.
 *
 * Every figure in the section is rebuilt here from `data.models` and
 * `data.hardware` rather than from the function that wrote it: the footprint at
 * both windows, the cache at both, the machines that hold it at each, and the two
 * speeds, each read off the one machine the section quotes them on. Two ways to
 * get it wrong matter more than the rest. A figure at the wrong window reads as a
 * discount on a model that needs twice the memory a reader thinks; and a machine
 * set that grew with the window would be arithmetic running backwards, because the
 * weights are fixed and the cache only grows, so this set can shrink and never
 * gain. Both stop the build.
 */
function checkContextCost() {
  const problems: string[] = [];
  const options = [...data.defaults.context.options].sort((a, b) => a - b);
  const longestOffered = options[options.length - 1];
  const forSale = data.hardware
    .filter((h) => h.usable_memory_gb != null && h.price_usd != null && (h.generation ?? 'current') === 'current')
    .sort((a, b) => a.price_usd! - b.price_usd!);
  const holdersAt = (m: Model, ctx: number) => forSale.filter((hw) => fit(m, hw, ctx, NEARLY).status === 'fits');
  // The set every count in this section is over, named rather than left to the
  // reader to guess: the sentence under the table above counts all 56 machines
  // on the site, and this one counts the ones it is worth buying. Spelled out
  // here off `forSale` rather than off the page's own helper, so losing the
  // denominator shows up as a failure instead of as agreement.
  const ofPriced = (n: number) =>
    `${n === forSale.length ? `all ${forSale.length}` : `${numberWord(n)} of the ${forSale.length}`} machines here still sold at a published price`;
  let sections = 0;
  let freeWindows = 0;
  let nothingHolds = 0;

  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const html = meta.find((pg) => pg.path === path)?.html ?? '';
    const found = html.match(/<h2\b[^>]*>How much memory does [^<]*?need at (\d+k)\?<\/h2>([\s\S]*?)(?=<h2\b)/);

    const limit = m.max_context_tokens ?? Infinity;
    const longer = options.filter((o) => o > CTX && o <= limit);
    const top = longer.length ? longer[longer.length - 1] : null;
    const now = holdersAt(m, CTX);
    const want = top != null && now.length > 0 && footprintGb(m, CTX) != null && footprintGb(m, top) != null;

    if (!want) {
      if (found) problems.push(`${path} prices a longer window than this page has one to price`);
      continue;
    }
    if (!found) {
      problems.push(`${path} is priced at ${ctxLabel(CTX)} and says nothing about what ${ctxLabel(top!)} costs`);
      continue;
    }
    sections++;
    const body = found[2];
    const text = unesc(body.replace(/<[^>]+>/g, ''));
    const says = (what: string, said: string) => {
      if (!text.includes(unesc(said))) problems.push(`${path} does not say ${what}: expected "${said}"`);
    };
    if (found[1] !== ctxLabel(top!))
      problems.push(`${path} heads the section ${found[1]} and the longest window it can price is ${ctxLabel(top!)}`);

    const then = holdersAt(m, top!);
    // the weights are fixed and the cache only grows, so this set can only shrink
    const held = new Set(now.map((h) => h.id));
    const gained = then.filter((h) => !held.has(h.id));
    if (gained.length)
      problems.push(`${path} has ${gained.length} machine${gained.length === 1 ? '' : 's'} holding it at ${ctxLabel(top!)} and not at ${ctxLabel(CTX)}`);

    const said =
      top === limit
        ? top === longestOffered
          ? `, which is this model's own ceiling and the longest the calculator offers`
          : `, this model's own ceiling`
        : top === longestOffered
          ? `, the longest the calculator offers`
          : `, the longest setting the calculator offers below this model's own ${ctxLabel(limit)} limit`;
    says(
      `what it needs at ${ctxLabel(top!)} against ${ctxLabel(CTX)}, and the cache at each`,
      `Every figure above is priced at ${ctxLabel(CTX)} of context. At ${ctxLabel(top!)}${said}, ${m.display_name} needs ${fmtGb1(footprintGb(m, top!))} rather than ${fmtGb1(footprintGb(m, CTX))}. The weights are the same either way; the key-value cache goes from ${fmtGb1(kvCacheGb(m, CTX))} to ${fmtGb1(kvCacheGb(m, top!))}.`,
    );

    const cheapNow = now[0];
    const cheapTop = then[0] ?? null;
    if (!cheapTop) {
      nothingHolds++;
      says(
        `that nothing still sold holds it at ${ctxLabel(top!)}`,
        `No machine here that is still sold at a published price holds ${m.display_name} at ${ctxLabel(top!)}.`,
      );
      says(
        `what does hold it at ${ctxLabel(CTX)}`,
        now.length === 1
          ? `${sentenceCase(ofPriced(1))} holds it at ${ctxLabel(CTX)}, and it is the ${shortHardwareLabel(cheapNow)} at ${priceWithScopeText(cheapNow)}.`
          : `${sentenceCase(ofPriced(now.length))} hold it at ${ctxLabel(CTX)}, from the ${shortHardwareLabel(cheapNow)} at ${priceWithScopeText(cheapNow)}.`,
      );
      // the machines outside that set which do hold it there, and why each is outside it
      const off = data.hardware.filter(
        (h) => !forSale.some((s) => s.id === h.id) && h.usable_memory_gb != null && fit(m, h, top!, NEARLY).status === 'fits',
      );
      if (off.length) {
        says(
          `how many machines outside that set hold it at ${ctxLabel(top!)}`,
          `${sentenceCase(numberWord(off.length))} machine${off.length === 1 ? '' : 's'} here ${off.length === 1 ? 'does' : 'do'} hold it there:`,
        );
        // why each is outside that set, written out here rather than read off the
        // helper the section writes it with, so dropping the launch price shows up
        const why = (h: Hardware) => {
          const gone = (h.generation ?? 'current') === 'previous';
          if (gone && h.price_usd != null) return `no longer sold, at the ${fmtUsd(h.price_usd)} it launched at`;
          return gone ? 'no longer sold, with no published price' : 'on sale with no published price';
        };
        for (const h of off) {
          says(`why the ${shortHardwareLabel(h)} is not an answer to what to buy`, `${shortHardwareLabel(h)}, ${why(h)}`);
          if (!body.includes(`href="/hardware/${esc(h.id)}/"`))
            problems.push(`${path} names the ${shortHardwareLabel(h)} without linking its page`);
        }
      } else if (/do hold it there|does hold it there/.test(text)) {
        problems.push(`${path} names a machine holding it at ${ctxLabel(top!)} and nothing here does`);
      }
    } else if (then.length === now.length) {
      freeWindows++;
      says(
        `that the longer window costs no more machine`,
        now.length === 1
          ? `The window costs nothing in hardware: the one machine here still sold at a published price that holds ${m.display_name} at ${ctxLabel(CTX)}, the ${shortHardwareLabel(cheapNow)} at ${priceWithScopeText(cheapNow)}, holds it at ${ctxLabel(top!)} as well.`
          : `The window costs nothing in hardware: ${now.length === forSale.length ? '' : 'the same '}${ofPriced(now.length)} hold ${m.display_name} at both lengths, and the cheapest of them is the ${shortHardwareLabel(cheapNow)} at ${priceWithScopeText(cheapNow)}.`,
      );
    } else {
      says(
        `how many of the machines still sold hold it at each window`,
        `${sentenceCase(ofPriced(now.length))} hold${now.length === 1 ? 's' : ''} ${m.display_name} at ${ctxLabel(CTX)} and ${numberWord(then.length)} hold${then.length === 1 ? 's' : ''} it at ${ctxLabel(top!)}.`,
      );
      says(
        `what the cheapest machine still sold is at each window`,
        cheapTop.id === cheapNow.id
          ? `The cheapest still sold is the same at both lengths: the ${shortHardwareLabel(cheapNow)} at ${priceWithScopeText(cheapNow)}.`
          : `The cheapest still sold goes from the ${shortHardwareLabel(cheapNow)} at ${priceWithScopeText(cheapNow)} to the ${shortHardwareLabel(cheapTop)} at ${priceWithScopeText(cheapTop)}.`,
      );
    }

    for (const hw of cheapTop && cheapTop.id !== cheapNow.id ? [cheapNow, cheapTop] : [cheapNow])
      if (!body.includes(`href="/hardware/${esc(hw.id)}/"`))
        problems.push(`${path} names the ${shortHardwareLabel(hw)} without linking its page`);
    // a price priced as a card alone says so wherever it is printed
    const cards = (cheapTop && cheapTop.id !== cheapNow.id ? [cheapNow, cheapTop] : [cheapNow]).filter((h) => h.price_scope === 'card_only');
    if (cards.length && !/priced as the card alone/.test(text))
      problems.push(`${path} prices a graphics card here without saying the price is the card alone`);

    if (cheapTop) {
      const st = defaultState(data);
      const rows = [CTX, top!].map((ctx) => {
        const v = computeView({ ...st, hw: cheapTop.id, model: m.id, ctx }, data);
        return v.rows.find((r) => r.model.id === m.id) ?? null;
      });
      if (rows.some((r) => shownTps(r) == null)) {
        if (/ it runs /.test(text)) problems.push(`${path} quotes a speed at two windows the calculator has no pair of figures for`);
      } else {
        const [a, b] = rows as ModelRow[];
        const tps = (r: ModelRow) => `${fmtNum(shownTps(r)!, shownTps(r)! < 10 ? 1 : 0)} tok/s ${r.throughput.measurement}`;
        says(
          `both speeds, read off the one machine`,
          `On the ${shortHardwareLabel(cheapTop)} it runs ${tps(a)} at ${ctxLabel(CTX)} and ${tps(b)} at ${ctxLabel(top!)}.`,
        );
        if (shownTps(b)! > shownTps(a)!)
          problems.push(`${path} quotes the longer window as the quicker of the two`);
      }
    }
  }

  if (problems.length) {
    console.error([...new Set(problems)].slice(0, 5).map((x) => `  ${x}`).join('\n'));
    throw new Error(`${problems.length} thing${problems.length === 1 ? '' : 's'} wrong in what a longer context costs`);
  }
  console.log(
    `  ${sections} model pages price the longest window they can hold as well as the ${ctxLabel(CTX)} everything else is quoted at; on ${freeWindows} it costs no more machine and on ${nothingHolds} nothing still sold holds it there`,
  );
}

/**
 * Every count of machines on a model page says which set it counts.
 *
 * This site keeps two sets of machines and counts both out loud. One is every
 * machine it lists, 56 of them, which is what answers "does the box I already
 * own run this": a discontinued graphics card and a Mac with no published price
 * still run a model. The other is the 37 it buys from, priced and still sold,
 * which is what answers "what should I buy". A page is entitled to both, and the
 * model pages print both within three paragraphs of each other: the sentence
 * under the table of machines counts the 56, and the section pricing a longer
 * window counts the 37.
 *
 * Neither said so. So 44 model pages read "All 56 machines on this site run it
 * at 32k" and then, further down, "37 machines here hold Gemma 3 12B it at 32k",
 * two counts of the same claim at the same window, differing, with nothing to
 * tell them apart. Both figures were right and the page was not.
 *
 * The denominator is what separates them, so this holds every count to one: a
 * count of machines reads as "of the 56 machines on this site" or "of the 37
 * machines here still sold at a published price", each denominator is the size
 * of the set it names, each numerator is recomputed from the data, and a count
 * with no set behind it fails the build.
 */
function checkMachineCountScope() {
  const problems: string[] = [];
  const all = data.hardware.length;
  const priced = data.hardware.filter((h) => h.price_usd != null && (h.generation ?? 'current') === 'current').length;
  if (all === priced) problems.push(`the two machine sets are the same size, so no count on a model page can be read wrong`);
  // the numbers as the pages write them, numerals and words both
  const num = `(?:\\d+|${NUMBER_WORDS.slice(1).join('|')})`;
  let counts = 0;

  for (const m of data.models) {
    const path = `/models/${m.id}/`;
    const page = meta.find((pg) => pg.path === path);
    if (!page) continue;
    const text = unesc(mainOf(page.html).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

    // A count with nothing behind it. Written as the bug was written, so the
    // sentence that caused this guard would fail the build that shipped it.
    for (const hit of text.matchAll(new RegExp(`(?:the same )?${num} machines? here (?:hold|run)`, 'gi')))
      problems.push(`${path} counts machines without naming the set: "${hit[0]}"`);

    // Every denominator is the size of the set its words name.
    for (const hit of text.matchAll(/(?:of the|all) (\d+) machines on this site/g))
      if (Number(hit[1]) !== all) problems.push(`${path} counts out of ${hit[1]} machines on this site and the site lists ${all}`);
    for (const hit of text.matchAll(/(?:of the|all) (\d+)(?: machines here)? still sold at a published price/g))
      if (Number(hit[1]) !== priced) problems.push(`${path} counts out of ${hit[1]} machines still sold at a published price and ${priced} are`);

    // And the two numerators, each recomputed from the data rather than read off
    // the helper that writes its sentence.
    const holds = (set: Hardware[], ctx: number) => set.filter((hw) => hw.usable_memory_gb != null && fit(m, hw, ctx, NEARLY).status === 'fits').length;
    const siteHolders = holds(data.hardware, CTX);
    for (const hit of text.matchAll(/All (\d+) machines on this site run it at (\d+k)/g)) {
      counts++;
      if (Number(hit[1]) !== siteHolders) problems.push(`${path} says all ${hit[1]} machines on this site run it at ${hit[2]} and ${siteHolders} hold it`);
      if (hit[2] !== ctxLabel(CTX)) problems.push(`${path} counts the site's machines at ${hit[2]} and prices the page at ${ctxLabel(CTX)}`);
    }
    for (const hit of text.matchAll(/(\d+) of the \d+ machines on this site hold it at (\d+k)/g)) {
      counts++;
      if (Number(hit[1]) !== siteHolders) problems.push(`${path} says ${hit[1]} machines on this site hold it at ${hit[2]} and ${siteHolders} do`);
      if (hit[2] !== ctxLabel(CTX)) problems.push(`${path} counts the site's machines at ${hit[2]} and prices the page at ${ctxLabel(CTX)}`);
    }
  }

  if (counts < 40) problems.push(`only ${counts} model pages count the site's machines, which is too few for this guard to be reading the pages`);
  if (problems.length) {
    console.error(`\n${problems.length} machine count${problems.length === 1 ? '' : 's'} on a model page does not say which set it counts:`);
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log(`  machine counts: ${counts} model pages count the ${all} machines on the site, and every count of the ${priced} still sold at a published price says so`);
}
