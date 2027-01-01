/**
 * Shared pieces for the statically generated pages (leaderboard, per model,
 * per machine, comparisons). Pure string builders with no DOM, so the build
 * script and the app can both use them.
 *
 * Every page is real HTML with its content in the markup: these exist to be
 * read by someone arriving from a search, and to be indexable, so nothing here
 * may depend on JavaScript running.
 */
import { calculate, DAYS_PER_MONTH } from './calc';
export { DAYS_PER_MONTH };
import { computeView, hardwareLabel, modelLabel, type ModelRow, type View } from './compute';
import { footprintGb, kvCacheGb, KV_BYTES_PER_VALUE } from './fit';
import { fmtDuration, fmtGb, fmtHours, fmtNum, fmtTokens, fmtUsd, esc } from './format';
// Four helpers that turn the data's own words into a reader's: they live in
// format.ts because the calculator's assumptions panel prints the same fields
// and cannot import this module, which is the build's rather than the bundle's.
// They are re-exported here so the pages that use them keep one import site.
export {
  endStop, indexVersion, noteSentences, powerSourceLabel, sourceKind, sourceLinks, sourceName,
  splitHardwareNote,
  type HardwareNote,
} from './format';
import { fit as memoryFit, kvScaleFor } from './fit';
import { defaultState, serializeState, type State } from './state';
import type { Dataset, Hardware, Model, ModelArchitecture } from './types';

export const CAP_SHORT: Record<string, string> = {
  summarisation: 'Summarising',
  translation: 'Translation',
  everyday_coding: 'Everyday coding',
  complex_reasoning: 'Reasoning & maths',
  agentic: 'Agentic work',
};

export function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/**
 * Search results cut a title at about 60 characters and a description at about
 * 155, so anything past that is written for nobody. Rather than truncate a
 * sentence mid-word, every title and description is written as a few complete
 * variants, richest first, and the first one that fits is used.
 */
export const TITLE_MAX = 60;
export const DESC_MAX = 155;

export function fit(variants: string[], max: number): string {
  return variants.find((v) => v.length <= max) ?? variants[variants.length - 1];
}

const BRAND = ' · Sunk Cost';

/**
 * The fullest title that fits, then the brand on the end if there is still room.
 * Saying more about the page beats saying the name of the site, which is in the
 * result as a domain either way.
 */
export function titleOf(variants: string[]): string {
  const core = fit(variants, TITLE_MAX);
  return core.length + BRAND.length <= TITLE_MAX ? core + BRAND : core;
}

export function descOf(variants: string[]): string {
  return fit(variants, DESC_MAX);
}

/**
 * A compact machine name for titles and descriptions, where a long one gets cut
 * before the reader reaches the point. Vendor and platform prefixes are dropped
 * where the chip already names the product, and kept where the family is the
 * product. The full name stays on the page itself.
 */
const CHIP_NAMES_THE_PRODUCT = new Set(['NVIDIA', 'AMD', 'Strix Halo']);

export function shortHardwareLabel(h: Hardware): string {
  if (h.family === 'DGX Spark') return `${h.family}, ${h.unified_memory_gb}GB`;
  if (CHIP_NAMES_THE_PRODUCT.has(h.family)) return `${h.chip}, ${h.unified_memory_gb}GB`;
  return hardwareLabel(h);
}

/**
 * The screen size in a laptop's name tells a reader which of two machines this
 * is, and only where both are priced here. Where only one size of a chip is
 * sold, those ten characters separate nothing, and in a title they cost the
 * second machine's memory size, which is the figure the page is about. So a
 * title may drop the bracket where nothing else here answers to the name
 * without it, and must keep it where something does. Every other label on the
 * site, and the page's own heading, keeps the full name.
 */
export function titleHardwareLabel(h: Hardware, fleet: Hardware[]): string {
  const label = shortHardwareLabel(h);
  const bare = withoutBracket(label);
  if (bare === label) return label;
  return fleet.some((o) => o.id !== h.id && withoutBracket(shortHardwareLabel(o)) === bare) ? label : bare;
}

export function withoutBracket(label: string): string {
  return label.replace(/ \([^()]*\)/g, '');
}

/**
 * The part that decides how fast a machine runs a model. `chip_variant` writes the CPU
 * and the GPU either side of a middle dot where a machine has both, so the GPU is the
 * last segment of it; where the field names one thing, that one thing is the answer.
 */
export function gpuPart(h: Hardware): string {
  const v = h.chip_variant ?? '';
  const i = v.lastIndexOf('\u00b7');
  return (i === -1 ? v : v.slice(i + 1)).trim();
}

/**
 * The same hardware in someone else's box: the same GPU, the same memory at the same
 * bandwidth, the same amount of it left to the GPU, sold by a different manufacturer.
 * Seven Strix Halo boxes carry the same 40-CU Radeon 8060S with 128 GB at 256 GB/s, and
 * they sit $2,095 apart. Fit is memory and memory is equal, so the whole question on
 * such a pair is the price.
 */
export function sameSilicon(a: Hardware, b: Hardware): boolean {
  return (
    a.id !== b.id &&
    a.family === b.family &&
    a.chip !== b.chip &&
    gpuPart(a) !== '' &&
    gpuPart(a) === gpuPart(b) &&
    a.unified_memory_gb === b.unified_memory_gb &&
    a.memory_bandwidth_gbs === b.memory_bandwidth_gbs &&
    a.usable_memory_gb === b.usable_memory_gb
  );
}

/**
 * Apple writes a generation and a tier into every chip name — M4, M4 Pro, M5 Max,
 * M3 Ultra — so the machine that replaced a discontinued one can be read out of the
 * data rather than guessed at from prices or dates. No other family on this list names
 * its parts that way: a GeForce RTX 4090 does not say in its name that an RTX 5090
 * followed it, and the two carry different amounts of memory anyway.
 */
export function appleChip(h: Hardware): { gen: number; tier: string } | null {
  const m = /^M(\d+)(?: (Pro|Max|Ultra))?(?: \(|,|$)/.exec(h.chip);
  return m ? { gen: Number(m[1]), tier: m[2] ?? '' } : null;
}

/**
 * The GPU cores a machine's `chip_variant` states, where it states them. Apple writes
 * "40-core GPU" and AMD writes "40 CU" into the same field, and on two configurations
 * of one box that count is the part of the chip that changed. Null where the data does
 * not say, which is every graphics card on the list: a card's variant names the board,
 * not its cores.
 */
export function gpuCores(h: Hardware): number | null {
  const v = h.chip_variant ?? '';
  const m = /(\d+)-core GPU/.exec(v) ?? /(\d+)\s*CU\b/.exec(v);
  return m ? Number(m[1]) : null;
}

/**
 * Two configurations of one box where the step up changes the chip as well as the
 * memory. A maker who sells a Framework Desktop with a Ryzen AI Max 385 and with a
 * Max+ 395, or a Mac Studio with a 32-core GPU and with a 40-core one, is selling two
 * machines under one name, and the cheaper one is the one in the headline price. The
 * memory-tier rule refuses these on purpose — it holds the silicon equal so the memory
 * is what the money bought — so without this rule the entry-level configuration of a
 * box appears in no head-to-head at all.
 *
 * The names come back split, cheaper side first, so a title can say the box once and
 * spend its characters on the two sizes, which is what the configurator asks. Both
 * sides need a price and both have to be on sale, because pay-back is what the page is
 * for and this is a choice you make at the checkout. Null for every other pair.
 */
export function chipStepNames(
  a: Hardware,
  b: Hardware,
): { machine: string; a: string; b: string } | null {
  if (a.id === b.id || a.family !== b.family || a.chip !== b.chip) return null;
  if ((a.chip_variant ?? '') === (b.chip_variant ?? '') || !a.chip_variant || !b.chip_variant) return null;
  if (a.price_usd == null || b.price_usd == null || a.price_usd >= b.price_usd) return null;
  if ((a.generation ?? 'current') !== 'current' || (b.generation ?? 'current') !== 'current') return null;
  const label = shortHardwareLabel(a);
  const suffix = `, ${a.unified_memory_gb}GB`;
  if (!label.endsWith(suffix)) return null;
  return {
    machine: label.slice(0, -suffix.length),
    a: `${a.unified_memory_gb}GB`,
    b: `${b.unified_memory_gb}GB`,
  };
}

/**
 * The same machine one generation on: the same case, the same class of chip and the
 * same memory size, with the older one discontinued and the newer one still sold.
 * Somebody with an M4 Mac mini asks what the M6 would change, and somebody looking at
 * a used one asks what they are giving up; both are the same pair of machines. The
 * names come back split so a title can say the family once and spend its characters on
 * the two chips, which is what the reader typed. Both sides need a price, because
 * pay-back is what the page is for. Null for every other pair.
 */
export function generationNames(
  a: Hardware,
  b: Hardware,
): { machine: string; a: string; b: string; size: string } | null {
  if ((a.generation ?? 'current') !== 'previous' || (b.generation ?? 'current') !== 'current') return null;
  if (a.price_usd == null || b.price_usd == null) return null;
  if (a.family !== b.family || a.unified_memory_gb !== b.unified_memory_gb) return null;
  const ca = appleChip(a);
  const cb = appleChip(b);
  if (!ca || !cb || ca.tier !== cb.tier || ca.gen >= cb.gen) return null;
  return { machine: a.family, a: a.chip, b: b.chip, size: `${a.unified_memory_gb}GB` };
}

/**
 * The day a machine stopped being sold, where the data records one. It is written into
 * the availability note the machine's own page prints, as an ISO date at the front, so
 * this reads that rather than holding the same fact in a second place.
 */
export function discontinuedOn(h: Hardware): string | null {
  const m = /^Discontinued (\d{4})-(\d{2})-(\d{2})\b/.exec(h.status ?? '');
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** "Pays back in two years" as a clause inside a sentence. */
export function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/**
 * English picks between "a" and "an" from the sound a name opens with, not the
 * letter, and a machine name leads with a maker about as often as with a word.
 * NVIDIA and AMD are read out letter by letter, so both open on a vowel sound
 * and want "an"; Radeon and Mac are read as words and want "a". So a name set
 * in capitals is taken as an initialism and answered on the name of its first
 * letter — eff, aitch, em and the rest start with a vowel sound — and anything
 * else is answered on its first letter. A capitalised name read as a word, the
 * way RAM is, would come out wrong; there is none in the data, and the test
 * over every machine on the site is what keeps it that way.
 */
const SPELT_OUT = /^[A-Z][A-Z0-9]*$/;
const LETTERS_NAMED_WITH_A_VOWEL = 'AEFHILMNORSX';
/** Vowels read as consonants: a unified machine, a one-off, a EULA. */
const SOUNDS_LIKE_A_CONSONANT = /^(?:uni|use|usa|usu|uti|ubi|eu|one|once)/i;

export function indefiniteArticle(name: string): 'a' | 'an' {
  const word = name.trim().split(/[\s,]+/)[0] ?? '';
  if (!word) return 'a';
  if (SPELT_OUT.test(word)) return LETTERS_NAMED_WITH_A_VOWEL.includes(word[0]) ? 'an' : 'a';
  if (SOUNDS_LIKE_A_CONSONANT.test(word)) return 'a';
  return /^[aeiou]/i.test(word) ? 'an' : 'a';
}

/**
 * Apple sells the Macs and the graphics cards carry their maker's name in the
 * family. A Strix Halo box is somebody else's machine built around an AMD chip,
 * and that somebody leads the chip field, which is where the box is named.
 */
const BRAND_BY_FAMILY: Record<string, string> = {
  'Mac mini': 'Apple',
  'Mac Studio': 'Apple',
  'MacBook Air': 'Apple',
  'MacBook Pro': 'Apple',
  'DGX Spark': 'NVIDIA',
  NVIDIA: 'NVIDIA',
  AMD: 'AMD',
};

export function brandOf(hw: Hardware): string {
  return BRAND_BY_FAMILY[hw.family] ?? hw.chip.split(' ')[0];
}

/**
 * The two faces that paint first: body text and the figures in the tables. Both
 * live on this origin, declared in page.css, so the browser could find them by
 * parsing that stylesheet. Preloading starts the download alongside the CSS
 * instead of after it. The rest of the faces (the other mono weights, the
 * italic, the latin-ext subsets) are left to the stylesheet, because preloading
 * a file the page may never need only takes bandwidth from the ones it does.
 *
 * A change to either filename has to be made here as well, and the build checks
 * that both files exist.
 */
export const FONT_PRELOAD = {
  sans: '/fonts/instrument-sans-v4-400-700-latin.woff2',
  mono: '/fonts/ibm-plex-mono-v20-400-latin.woff2',
} as const;

export type LdNode = Record<string, unknown>;

/**
 * JSON-LD, escaped so that nothing inside a machine or model name can close the
 * script tag early. This is the same content the page already shows, written so
 * a search engine can read the trail a page sits in and what it is about.
 *
 * Deliberately no Offer: this site does not sell anything. The prices here are
 * list prices read from the maker's own page on a stated date, and marking them
 * up as an offer would claim you can buy them from sunkcost.ai.
 */
export function jsonLd(graph: LdNode[]): string {
  const doc = { '@context': 'https://schema.org', '@graph': graph };
  return `<script type="application/ld+json">${JSON.stringify(doc).replace(/</g, '\\u003c')}</script>`;
}

/** the one structured-data block a page carries, found in its head */
const LD_TAG = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;

/**
 * The day a page's own words last changed, written into the page as well as into
 * the sitemap.
 *
 * `seo/page-dates.json` has dated every page in the sitemap since page-dates.ts was
 * written, and a sitemap is a file a reader never sees and a crawler has to take on
 * trust. This puts the same day, out of the same ledger, where the page itself can be
 * read for it. On a site whose whole subject is what a machine costs this week, that
 * is the claim most worth making twice.
 *
 * It goes on after the body is final, because until then the ledger cannot recognise
 * the page. The node it lands in sits in the head, outside the title, the description
 * and the `<main>` the fingerprint is taken over, so dating a page can never change
 * the date the page is given.
 */
export function withModified(html: string, changed: string): string {
  const found = html.match(LD_TAG);
  if (!found) throw new Error('a page reached its date with no structured data to carry it');
  const graph = (JSON.parse(found[1]) as { '@graph': LdNode[] })['@graph'];
  const page = graph.find((n) => n['@type'] === 'WebPage');
  if (!page) throw new Error('a page reached its date with nothing in its structured data that is the page');
  page.dateModified = changed;
  return html.replace(LD_TAG, () => jsonLd(graph));
}

/**
 * The machine a hardware page is about. Only figures that are somebody's
 * published specification go in: a stand-in or an estimate needs the sentence
 * next to it that says so, and a machine-readable property has nowhere to put
 * that sentence. Those figures stay on the page, with their caveat.
 */
export function hardwareProduct(hw: Hardware, url: string): LdNode {
  const props: LdNode[] = [{ '@type': 'PropertyValue', name: 'Memory', value: `${hw.unified_memory_gb} GB` }];
  if (hw.memory_bandwidth_gbs)
    props.push({ '@type': 'PropertyValue', name: 'Memory bandwidth', value: `${hw.memory_bandwidth_gbs} GB/s` });
  if (hw.load_watts != null && hw.load_watts_status === 'published')
    props.push({ '@type': 'PropertyValue', name: 'Rated power under load', value: `${hw.load_watts} W` });
  // the maker's name for the machine, not the site's: "Framework Desktop, 128GB"
  // rather than "Strix Halo Framework Desktop, 128GB", with the site's own label
  // kept alongside it so both match.
  const name = shortHardwareLabel(hw);
  const full = hardwareLabel(hw);
  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name,
    ...(full === name ? {} : { alternateName: full }),
    brand: { '@type': 'Brand', name: brandOf(hw) },
    category: 'Computer hardware',
    url,
    additionalProperty: props,
  };
}

/**
 * The model a model page is about. The same rule as the machine above: only
 * figures somebody published, and each one written the way the page's own
 * specification list writes it, so the two can never drift apart. The
 * quantisation is a property rather than part of the name, because the name
 * belongs to whoever trained the model and the build is this site's choice.
 *
 * No score and no price. The index score is an estimate on most rows and the
 * rental price is the cheapest endpoint on a stated day; both need the
 * sentence beside them that says so, and a machine-readable property has
 * nowhere to put it.
 */
export function modelSoftware(m: Model, url: string): LdNode {
  const props: LdNode[] = [
    { '@type': 'PropertyValue', name: 'Parameters', value: `${fmtNum(m.params_b, 1)}B` },
  ];
  if (m.active_params_b && m.active_params_b < m.params_b)
    props.push({ '@type': 'PropertyValue', name: 'Active parameters per token', value: `${fmtNum(m.active_params_b, 1)}B` });
  props.push({ '@type': 'PropertyValue', name: 'Quantisation', value: m.quantisation });
  if (m.max_context_tokens)
    props.push({ '@type': 'PropertyValue', name: 'Maximum context', value: `${ctxLabel(m.max_context_tokens)} tokens` });
  props.push({ '@type': 'PropertyValue', name: 'Licence', value: m.license });
  return {
    '@type': 'SoftwareApplication',
    '@id': `${url}#model`,
    name: m.display_name,
    // the file, not the memory: on a row whose runtime leaves part of the download on
    // disk the two differ, and fileSize is a claim about the file
    ...(m.lazy_weights?.download_gb != null
      ? { fileSize: fmtGb(m.lazy_weights.download_gb) }
      : m.weights_gb != null
        ? { fileSize: fmtGb(m.weights_gb) }
        : {}),
    url,
    additionalProperty: props,
  };
}

export interface PageChrome {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string | null;
  crumbs: { href: string; label: string }[];
  /**
   * What the page is about, as one schema.org node with an `@id`, or as the
   * several a page is about at once: a head-to-head is about both machines.
   */
  about?: LdNode | LdNode[];
}

export function pageGraph(c: PageChrome, data: Dataset): LdNode[] {
  const site = data.defaults.site_url.replace(/\/$/, '');
  const subjects = c.about ? (Array.isArray(c.about) ? c.about : [c.about]) : [];
  const url = site + c.canonical;
  const website: LdNode = {
    '@type': 'WebSite',
    '@id': `${site}/#website`,
    url: `${site}/`,
    name: 'Sunk Cost',
    description: 'Works out whether buying a machine to run open models at home pays back against API prices.',
  };
  const breadcrumb: LdNode = {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: c.crumbs.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: b.label,
      // a step with no page of its own carries a name and nothing else
      ...(b.href === '#' ? {} : { item: b.href.startsWith('/') ? site + b.href : b.href }),
    })),
  };
  const page: LdNode = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: c.title,
    description: c.description,
    isPartOf: { '@id': website['@id'] },
    breadcrumb: { '@id': breadcrumb['@id'] },
    ...(c.ogImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: site + c.ogImage, width: 1200, height: 630 } } : {}),
    ...(subjects.length ? { about: subjects.length === 1 ? { '@id': subjects[0]['@id'] } : subjects.map((s) => ({ '@id': s['@id'] })) } : {}),
  };
  return [website, page, breadcrumb, ...subjects];
}

/**
 * The way back to the hubs, at the foot of every page.
 *
 * Four pages on this site are indexes rather than answers — the leaderboard,
 * the best buys, the head-to-heads and the memory guide — and a reader who has
 * finished one machine page has no other route to them. The foot of the page is
 * that route, so it names every one of them. `/compare/` was the one it walked
 * past: 133 comparisons hang off it and only the 187 pages that happen to
 * mention a match-up linked it at all.
 *
 * It is one list rather than markup in the shell so the build can hold every
 * page to it, and so adding an index without adding it here fails the build
 * rather than quietly stranding the page.
 */
export const FOOTER_LINKS: { href: string; label: string }[] = [
  { href: '/', label: 'Run the numbers on your own configuration' },
  { href: '/leaderboard/', label: 'All models against the frontier' },
  { href: '/hardware/', label: 'Every machine, priced' },
  { href: '/best/', label: 'Best buys by usage' },
  { href: '/compare/', label: 'Every head-to-head' },
  { href: '/how-much-memory/', label: 'How much memory you need' },
  { href: '/best-gpu/', label: 'Which graphics card' },
  { href: '/local-llm-vs-api-cost/', label: 'What a token costs either way' },
  { href: '/cost-per-month/', label: 'What it costs a month' },
];

export function footerHtml(): string {
  return `<footer class="doc-foot">
  <p>${FOOTER_LINKS.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join(' · ')}</p>
</footer>`;
}

export function pageShell(c: PageChrome, body: string, data: Dataset): string {
  const site = data.defaults.site_url.replace(/\/$/, '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}" />
<meta name="theme-color" content="#f1f3f2" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#0b1014" media="(prefers-color-scheme: dark)" />
<link rel="canonical" href="${esc(site + c.canonical)}" />
<meta property="og:type" content="article" />
<meta property="og:url" content="${esc(site + c.canonical)}" />
<meta property="og:site_name" content="Sunk Cost" />
<meta property="og:title" content="${esc(c.title)}" />
<meta property="og:description" content="${esc(c.description)}" />
${c.ogImage ? `<meta property="og:image" content="${esc(site + c.ogImage)}" />\n<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />\n<meta name="twitter:card" content="summary_large_image" />` : '<meta name="twitter:card" content="summary" />'}
<meta name="twitter:title" content="${esc(c.title)}" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="preload" href="${FONT_PRELOAD.sans}" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="${FONT_PRELOAD.mono}" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/page.css" />
${jsonLd(pageGraph(c, data))}
</head>
<body class="doc">
<header class="topbar">
  <a class="topbar-brand" href="/">
    <span class="mark" aria-hidden="true"></span>
    <span class="wordmark">Sunk Cost</span>
    <span class="domain">sunkcost.ai</span>
  </a>
  <nav class="topbar-line" aria-label="Breadcrumb">
    ${c.crumbs
      .map(
        (b, i) =>
          `${i ? '<span class="sep">/</span>' : ''}${
            b.href === '#' ? `<span class="here">${esc(b.label)}</span>` : `<a href="${esc(b.href)}">${esc(b.label)}</a>`
          }`,
      )
      .join('')}
  </nav>
  <span class="stamp">Data checked ${esc(data.defaults.data_last_checked)}</span>
</header>
<main class="doc-main">
${body}
</main>
${footerHtml()}
</body>
</html>
`;
}

/**
 * The id a section heading answers to, so a link can land on the section rather
 * than on the top of the page.
 *
 * Two things want one. Another site linking to what a machine runs should be able
 * to send a reader to that table, not to a page they then have to scan; and a
 * search engine can only offer a jump straight into a section of a result if the
 * section has somewhere to jump to.
 *
 * The slug reads the heading the way a person does: markup dropped, entities put
 * back, accents folded, everything else that is not a letter or a digit becoming
 * a hyphen. A heading with no letters or digits in it gets no slug, and
 * `anchorHeadings` leaves it as it found it.
 */
export function headingSlug(heading: string): string {
  return heading
    .replace(/<[^>]*>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * One section heading as it is published. The build writes headings without an
 * id and `anchorHeadings` puts them in, so this is also how a guard asks for the
 * heading it wants: the slug is a function of the heading's own words, so the
 * two cannot drift apart.
 */
export function anchoredHeading(heading: string): string {
  const slug = headingSlug(heading);
  return slug ? `<h2 id="${slug}">${heading}</h2>` : `<h2>${heading}</h2>`;
}

/**
 * Every section heading in a page body, given the id a link can land on.
 *
 * Only a bare `<h2>` is touched, so a heading that already carries attributes —
 * and an id of its own — keeps them. Where two headings on one page would slug
 * the same, the second and any after it take a number, because an id that is not
 * unique on the page is an id a browser cannot honour.
 */
export function anchorHeadings(html: string): string {
  const used = new Map<string, number>();
  return html.replace(/<h2>([\s\S]*?)<\/h2>/g, (whole, inner: string) => {
    const slug = headingSlug(inner);
    if (!slug) return whole;
    const n = (used.get(slug) ?? 0) + 1;
    used.set(slug, n);
    return `<h2 id="${n === 1 ? slug : `${slug}-${n}`}">${inner}</h2>`;
  });
}

/**
 * How many sections a page needs before a line of jumps into them is worth the
 * row it takes. Below four, the headings are on the screen the reader is
 * already looking at.
 */
export const JUMP_MIN_SECTIONS = 4;

/**
 * A page body with a line of jumps into its own sections, where it should carry
 * one.
 *
 * A reader from a search result does not arrive at the top of a page. They
 * arrive at whatever matched what they typed, and then have to work out which of
 * the sections below holds the rest of the answer. A search engine can offer a
 * jump straight into a section of a result only where the page itself offers
 * one. Both want the same line, and until now `/best/` was the only page on this
 * site that had it.
 *
 * It is not worth having everywhere, and the reason is what the headings say.
 * Where a page is about one machine or one model, every heading names it, so a
 * line built from those headings prints that name three times in a row: the
 * reader's own search term sold back to them, which is the keyword stuffing this
 * site does not do. Where the headings name different things, the same line is a
 * contents page.
 *
 * So the cut is two counts the build takes for itself. Four sections or more,
 * and at most one heading repeating a name the page's own `h1` already carries.
 * The head-to-heads pass, because their four headings name the pair once between
 * them; the machine and model pages do not. A page that writes its own line, the
 * way `/best/` shortens its usage bands, keeps the one it wrote.
 *
 * The line goes above the first section rather than under the lede, because the
 * top of the page is the answer and a contents line in front of it pushes the
 * answer down.
 */
export function addJumpLine(html: string, names: readonly string[]): string {
  if (html.includes('Jump to:')) return html;
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1];
  if (!h1) return html;
  const sections = [...html.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], heading: m[2] }));
  if (sections.length < JUMP_MIN_SECTIONS) return html;
  const subject = names.filter((n) => n && h1.includes(n));
  if (sections.filter((s) => subject.some((n) => s.heading.includes(n))).length > 1) return html;
  const line = `<p class="note">Jump to: ${sections
    .map((s) => `<a href="#${s.id}">${s.heading.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}</a>`)
    .join(' · ')}</p>`;
  // In front of the first section, and in front of whatever wraps it, so the
  // line belongs to the page rather than to the section it points into.
  const at = html.search(/(?:<section\b[^>]*>\s*)?<h2 id="/);
  return at < 0 ? html : `${html.slice(0, at)}${line}\n${html.slice(at)}`;
}

/**
 * The address of one section of one page, built from that section's own heading.
 *
 * A link that names a section's subject should land on the section rather than
 * the top of the page it is on. Both ends of such a link are a function of the
 * same words — the heading's — so the link is written from the heading rather
 * than from a hand-typed id, the way `anchoredHeading` writes the heading
 * itself. Reword the heading and the two still agree; move the section to
 * another page and `checkSectionLinks` in the build stops it, because the id
 * will not be there to land on.
 */
export function sectionLink(path: string, heading: string): string {
  return `${path}#${headingSlug(heading)}`;
}

/**
 * The sections other pages link to by name. Each entry is the heading the build
 * writes on that page, kept here so a reworded heading is one edit rather than
 * a hunt through the emitters.
 */
export const SECTIONS = {
  machineMatchUps: sectionLink('/compare/', 'Machine against machine'),
  modelMatchUps: sectionLink('/compare/', 'Model against model'),
  cardsSideBySide: sectionLink('/best-gpu/', 'Every card here, side by side'),
  weightsAndCache: sectionLink('/how-much-memory/', 'Where the cache figure comes from'),
  millionTokens: sectionLink('/local-llm-vs-api-cost/', 'A million tokens, model by model'),
} as const;

export function calcLink(state: Partial<State>, data: Dataset): string {
  return `/?${serializeState({ ...defaultState(data), ...state })}`;
}

/**
 * The data's capability_note glues two different sentences together, and only
 * one of them is about the model. "Not yet rated: released after our last
 * ratings pass." is about this site's own five capability ratings, and 36 of
 * the 55 models carry it; what follows is the description — what the model is
 * for, what it needs, what it is quick at.
 *
 * A model page printed the whole thing as its opening paragraph, so 36 pages
 * opened by telling the reader the model was unrated, and on 31 of them the
 * next section printed the score: Qwen3.8 27B said "Not yet rated" and then
 * scored 34. Split, the description opens the page and the other half is left
 * where it was written, in the data. It was printed for a while under the five
 * ratings, as the explanation of a blank; the blank is not printed any more
 * either, so there is nothing left for it to explain.
 */
const RATING_SENTENCES = [
  'Not yet rated: released after our last ratings pass.',
  'Sizes and prices are current.',
];

export function splitCapabilityNote(note: string | null | undefined): { ratings: string; about: string } {
  const text = (note ?? '').trim();
  let cut = 0;
  for (;;) {
    const next = RATING_SENTENCES.find((s) => text.startsWith(s, cut));
    if (!next) break;
    cut += next.length;
    while (text[cut] === ' ') cut++;
  }
  return { ratings: text.slice(0, cut).trim(), about: text.slice(cut).trim() };
}

export function tierScale(m: Model, data: Dataset): string {
  const tier = m.frontier_equivalent?.tier ?? null;
  const bars = data.defaults.frontier_tiers
    .map((t) => `<i class="${tier != null && t.tier <= tier ? 'on' : ''}"></i>`)
    .join('');
  return `<span class="scale${tier == null ? ' unplaced' : ''}" aria-hidden="true">${bars}</span>`;
}

export function tierName(m: Model, data: Dataset): string {
  const tier = m.frontier_equivalent?.tier;
  return tier == null ? 'not yet placed' : data.defaults.frontier_tiers[tier].label;
}

/**
 * The same name for a table cell that sits beside the scale. A tier label is
 * one word — "Haiku-class" — and a column narrow enough breaks it at its own
 * hyphen, which reads as a typo. A one-word label holds its line here; a label
 * that is a phrase still wraps between its words, and the cell wraps between
 * the scale and the label either way.
 */
export function tierLabel(m: Model, data: Dataset): string {
  const name = tierName(m, data);
  return name.includes(' ') ? esc(name) : `<span class="nobreak">${esc(name)}</span>`;
}

/**
 * How many models here are scored at all. The ranking's own denominator: the
 * sentence about the index and the guard on the data both count the same rows.
 */
export function scoredModels(data: Dataset): Model[] {
  return data.models.filter((m) => m.frontier_equivalent?.score != null);
}

/**
 * When the scores were read, across all of them. The basis carries one date and
 * the leaderboard printed it as the date for every row, which four of the 54 have
 * never been: they were added later and read then, on the same index. One date
 * where they agree, the span where they do not.
 */
export function scoresReadLine(data: Dataset): string {
  const dates = [...new Set(scoredModels(data).map((m) => m.frontier_equivalent!.checked).filter(Boolean) as string[])].sort();
  const basis = data.defaults.frontier_basis?.checked;
  if (!dates.length) return basis ? `read on ${esc(basis)}` : '';
  return dates.length === 1 ? `read on ${esc(dates[0])}` : `read between ${esc(dates[0])} and ${esc(dates[dates.length - 1])}`;
}

/**
 * What a reader cannot get from the score itself: the link beside it no longer
 * leads to the index the number is on. Artificial Analysis replaced v4.3 with
 * v5.0.1, which counts other evaluations and had been run on ten of these
 * models, so following the link finds either a different number or none at all.
 * Leaving that to be discovered is the page keeping a figure a reader cannot
 * check it against. Written here because the leaderboard and all 54 model pages
 * print the same sentences and a test holds them at every count.
 */
export function supersededIndexLine(data: Dataset): string {
  const basis = data.defaults.frontier_basis;
  const sup = basis?.superseded_by;
  const version = basis?.version?.trim();
  if (!sup || !version) return '';
  const total = scoredModels(data).length;
  const rest = total - sup.scored_here;
  return [
    `<a href="${esc(sup.url)}" rel="noopener">${esc(sup.name)}</a> has replaced ${esc(version)} at the source, on a different set of evaluations, so a score on it is not comparable with one here.`,
    rest === total
      ? `Read on ${esc(sup.checked)} it covered none of the ${total} models ranked on this site, so the figures here stay on ${esc(version)}.`
      : `Read on ${esc(sup.checked)} it covered ${countOfSet(sup.scored_here, total)} models ranked on this site and not the other ${rest}, so the figures here stay on ${esc(version)}, the one scale that covers all of them.`,
  ].join(' ');
}

/**
 * The sentence a model page prints where the index has no score for the row.
 *
 * "It has not been placed on the intelligence index yet" is true of most of
 * them and the opposite of the truth on the ones the index has placed on a
 * later version of itself: Artificial Analysis scores Inkling 2 Mini 20,
 * Nanbeige4.3 33B 20 and Mistral Medium 3.5 5 on v5.0.1, none of which can sit
 * in bands set from v4.3. Each of those rows says so in its own
 * `frontier_equivalent.basis`, and only the calculator was printing it, so the
 * page contradicted its own data. The basis is the sentence where a row has
 * one, and the fallback covers a row that has none.
 */
export function unplacedIndexNote(m: Model): string {
  const fe = m.frontier_equivalent;
  if (fe?.score != null) return '';
  const basis = fe?.basis?.trim();
  return basis || 'It has not been placed on the intelligence index yet.';
}

/** The same, under the one sentence on a model page that prints that model's score. */
export function indexBasisNote(m: Model, data: Dataset): string {
  const fe = m.frontier_equivalent;
  if (fe?.score == null) return '';
  const read = fe.checked ? `That score was read on ${esc(fe.checked)}.` : '';
  return [read, supersededIndexLine(data)].filter(Boolean).join(' ');
}

/**
 * The same rule for the markers beside a figure that are not tier labels: a
 * quantisation, the model a price stands in for, the label on a level of use.
 * The phrase wraps between its words wherever a column is narrow, but a word
 * carrying its own hyphen holds its line — "UD-Q4_K_M" or "GLM-4.7-Flash"
 * broken at the hyphen reads as a mistake in the data rather than one in the
 * layout, which is the same thing "Haiku-class" would do above.
 */
export function holdHyphens(text: string): string {
  return text
    .split(' ')
    .map((w) => (/[^\s-]-[^\s-]/.test(w) ? `<span class="nobreak">${esc(w)}</span>` : esc(w)))
    .join(' ');
}

/** The cheapest machine each family can run this model on, with the verdict at default usage. */
export interface Runner {
  hw: Hardware;
  view: View;
  fits: boolean;
}

/**
 * The machines every "cheapest machine that runs it" on the site is chosen
 * from: the ones with a published price that are still sold. A discontinued
 * machine is not an answer to what to buy, and one with no price cannot be
 * weighed against an API bill.
 */
export function machinesConsidered(data: Dataset): Hardware[] {
  return data.hardware.filter((h) => h.price_usd != null && (h.generation ?? 'current') === 'current');
}

export function runnersFor(m: Model, data: Dataset, opts: { ctx?: number } = {}): Runner[] {
  const ctx = opts.ctx ?? data.defaults.context.default_tokens;
  return machinesConsidered(data)
    .map((hw) => {
      const view = computeView({ ...defaultState(data), hw: hw.id, model: m.id, ctx }, data);
      return { hw, view, fits: view.model?.id === m.id };
    })
    .filter((r) => r.fits)
    .sort((a, b) => a.hw.price_usd! - b.hw.price_usd!);
}

export function cheapestPerFamily(runners: Runner[]): Runner[] {
  const seen = new Set<string>();
  const out: Runner[] = [];
  for (const r of runners) {
    if (seen.has(r.hw.family)) continue;
    seen.add(r.hw.family);
    out.push(r);
  }
  return out;
}

export function verdictLine(view: View): string {
  if (!view.calc) return 'Not enough data to compute a pay-back.';
  return view.calc.breakevenDays === null ? 'Never pays back' : `Pays back in ${fmtDuration(view.calc.breakevenDays)}`;
}

/**
 * Someone reading about one machine is nearly always choosing between several.
 * The rest of its range is the first comparison they make, and what else that
 * money could go on is the second.
 */

/** Every other configuration sold under the same name, current generation first, then cheapest first. */
export function familyRange(hw: Hardware, data: Dataset): Hardware[] {
  const rank = (h: Hardware) => ((h.generation ?? 'current') === 'current' ? 0 : 1);
  return data.hardware
    .filter((h) => h.family === hw.family && h.id !== hw.id)
    .sort((a, b) => rank(a) - rank(b) || (a.price_usd ?? Infinity) - (b.price_usd ?? Infinity));
}

/**
 * The machine closest in price from each other family. One per family rather
 * than the five nearest overall, because five Mac Studios within $300 of each
 * other answer nobody's question. Nearest in price decides who is in the list;
 * the list itself comes back cheapest first, which is how a column reads.
 */
export function priceRivals(hw: Hardware, data: Dataset, limit = 5): Hardware[] {
  if (hw.price_usd == null) return [];
  const gap = (h: Hardware) => Math.abs(h.price_usd! - hw.price_usd!);
  const best = new Map<string, Hardware>();
  for (const h of data.hardware) {
    if (h.family === hw.family || h.price_usd == null || (h.generation ?? 'current') !== 'current') continue;
    const held = best.get(h.family);
    if (!held || gap(h) < gap(held)) best.set(h.family, h);
  }
  // chosen by how close the price is, then shown cheapest first so the column reads in order
  return [...best.values()]
    .sort((a, b) => gap(a) - gap(b))
    .slice(0, limit)
    .sort((a, b) => a.price_usd! - b.price_usd!);
}

/** How to introduce the rest of a range: a Mac mini is a product line, a Strix Halo box is a chip. */
export function familyHeading(hw: Hardware): string {
  if (hw.family === 'NVIDIA' || hw.family === 'AMD') return `Other ${hw.family} cards`;
  if (hw.family === 'Strix Halo') return 'Other Strix Halo machines';
  return `The rest of the ${hw.family} range`;
}

/**
 * What a group of machines is called where the group is the subject: a family
 * name on its own reads as a product ("NVIDIA", "AMD") where the row above it is
 * a heading over six cards. The machine index groups its table with these and the
 * share card names its rows with them, so the two say the same thing.
 */
export function familyGroup(family: string): string {
  if (family === 'NVIDIA' || family === 'AMD') return `${family} graphics cards`;
  if (family === 'Strix Halo') return 'Strix Halo boxes';
  if (family === 'DGX Spark') return 'NVIDIA DGX Spark';
  return family;
}

/** The same model at another quantisation: a different download, a different memory bill. */
export function otherQuantisations(m: Model, data: Dataset): Model[] {
  return data.models.filter((x) => x.display_name === m.display_name && x.id !== m.id);
}

/**
 * The memory question: weights plus cache, and what holds the total.
 */

/**
 * A decimal where there is one. A page that adds 42.5 and 10.7 together cannot
 * round each figure to a whole gigabyte first, or the column stops adding up in
 * front of the reader; a machine with 24 GB does not need the nought either.
 */
export function fmtGb1(gb: number | null | undefined): string {
  if (gb == null || !Number.isFinite(gb)) return '—';
  return `${gb.toFixed(1).replace(/\.0$/, '')} GB`;
}

/**
 * The cheapest machine whose usable memory holds this much, on the same terms as
 * the rest of the site: current generation, price published. Cheapest rather than
 * smallest, because the machine with the least memory that clears the bar is
 * often not the one you would buy.
 */
export function cheapestThatHolds(needGb: number | null | undefined, data: Dataset): Hardware | null {
  if (needGb == null || !Number.isFinite(needGb)) return null;
  return (
    data.hardware
      .filter(
        (h) =>
          h.price_usd != null &&
          (h.generation ?? 'current') === 'current' &&
          h.usable_memory_gb != null &&
          h.usable_memory_gb >= needGb,
      )
      .sort((a, b) => a.price_usd! - b.price_usd!)[0] ?? null
  );
}

/**
 * The graphics cards, ordered the way the question is asked: most usable memory
 * first, because memory is what decides whether a model runs at all, and the
 * cheaper card first where two hold the same amount. A card is one priced
 * without the PC around it, which is the only thing that separates a part from a
 * computer in this data. The page build and the share card both cut the list
 * here, so the two cannot disagree about which cards there are or what order
 * they come in.
 */
export function graphicsCards(data: Dataset): Hardware[] {
  return data.hardware
    .filter((h) => h.price_scope === 'card_only' && h.price_usd != null && h.usable_memory_gb != null)
    .sort((a, b) => b.usable_memory_gb! - a.usable_memory_gb! || a.price_usd! - b.price_usd!);
}

/**
 * The complete computer nearest in price to a card. A card's price buys the card,
 * so the question a buyer actually faces is what the same money already holds with
 * a computer attached — and the honest way to ask it is to let the prices pick the
 * machine rather than choose one that flatters the answer. Both prices print
 * wherever this is used, so a near miss is visible rather than smoothed over.
 */
export function nearestCompleteComputer(card: Hardware, data: Dataset): Hardware | null {
  if (card.price_usd == null) return null;
  return (
    data.hardware
      .filter(
        (h) =>
          h.price_scope !== 'card_only' &&
          h.price_usd != null &&
          (h.generation ?? 'current') === 'current' &&
          h.usable_memory_gb != null,
      )
      .sort(
        (a, b) =>
          Math.abs(a.price_usd! - card.price_usd!) - Math.abs(b.price_usd! - card.price_usd!) ||
          b.usable_memory_gb! - a.usable_memory_gb!,
      )[0] ?? null
  );
}

/** What a machine costs for each gigabyte a model can actually use. */
export function pricePerUsableGb(hw: Hardware): number | null {
  if (hw.price_usd == null || !hw.usable_memory_gb) return null;
  return hw.price_usd / hw.usable_memory_gb;
}

/** "42.5 GB", or "4.9 GB to 42.5 GB" when the two ends differ. */
export function gbRange(values: number[]): string {
  const real = values.filter((v) => Number.isFinite(v));
  if (!real.length) return '—';
  const lo = Math.min(...real);
  const hi = Math.max(...real);
  return fmtGb1(lo) === fmtGb1(hi) ? fmtGb1(lo) : `${fmtGb1(lo)} to ${fmtGb1(hi)}`;
}

export function median(values: number[]): number | null {
  const xs = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!xs.length) return null;
  const mid = Math.floor(xs.length / 2);
  return xs.length % 2 ? xs[mid] : (xs[mid - 1] + xs[mid]) / 2;
}

/**
 * The parameter bands people search by. The boundaries are editorial, the numbers
 * inside each one are not: every figure on the page is computed from the models
 * that land in the band.
 */
export interface SizeBand {
  question: string;
  /** the same band in two or three words, for a column that has no room for the question */
  label: string;
  min: number;
  max: number;
}

export const SIZE_BANDS: SizeBand[] = [
  { question: 'How much memory for a 7B or 8B model?', label: '7B and 8B', min: 0, max: 10 },
  { question: 'How much memory for a 14B to 32B model?', label: '14B to 32B', min: 10, max: 40 },
  { question: 'How much memory for a 70B model?', label: '70B', min: 40, max: 100 },
  { question: 'How much memory for a 100B model or larger?', label: '100B and larger', min: 100, max: Infinity },
];

export function modelsInBand(band: SizeBand, data: Dataset): Model[] {
  return data.models
    .filter((m) => m.params_b >= band.min && m.params_b < band.max)
    .sort((a, b) => (a.weights_gb ?? 0) - (b.weights_gb ?? 0));
}

/** A model in a band and what it asks of a machine: weights plus cache, held at once. */
export interface BandModel {
  m: Model;
  need: number;
}

/**
 * A size band worked out: every model in it ordered by what it needs, the
 * hungriest, and the hungriest the list can actually hold. The page and its
 * share card both read this, so the picture cannot name a model or a machine
 * the page does not.
 */
export interface BandFit {
  band: SizeBand;
  /** every model in the band with a known footprint, hungriest last */
  sized: BandModel[];
  /** the one that asks the most */
  biggest: BandModel;
  /** the cheapest machine that holds the hungriest, where one does */
  holder: Hardware | null;
  /** the hungriest this list can hold, which is the hungriest itself where that fits */
  held: BandModel | null;
  heldBy: Hardware | null;
}

export function bandFit(band: SizeBand, data: Dataset, contextTokens: number): BandFit | null {
  const sized = modelsInBand(band, data)
    .map((m) => ({ m, need: footprintGb(m, contextTokens) }))
    .filter((x): x is BandModel => x.need != null)
    .sort((a, b) => a.need - b.need);
  if (!sized.length) return null;
  const biggest = sized[sized.length - 1];
  const held = [...sized].reverse().find((x) => cheapestThatHolds(x.need, data) != null) ?? null;
  return {
    band,
    sized,
    biggest,
    holder: cheapestThatHolds(biggest.need, data),
    held,
    heldBy: held ? cheapestThatHolds(held.need, data) : null,
  };
}

/**
 * The cache arithmetic written out for one model, so the figure in the table has
 * its working next to it. Only for the plain multi-head case: an architecture
 * that caches a compressed vector, or caches different lengths per layer, does
 * not reduce to one line of multiplication.
 */
export function kvWorking(m: Model, contextTokens: number): string | null {
  const a = m.architecture;
  if (!a || a.n_layers == null || a.n_kv_heads == null || a.head_dim == null) return null;
  const bytes = a.kv_bytes_per_value ?? 2;
  const perLayer = 2 * a.n_kv_heads * a.head_dim * bytes;
  const perToken = perLayer * a.n_layers;
  const total = (perToken * contextTokens) / 1e9;
  // If this line of multiplication does not reproduce the figure the site uses,
  // the model caches something else and the working would be a lie.
  const actual = kvCacheGb(m, contextTokens);
  if (actual == null || Math.abs(actual - total) > 0.01) return null;
  const n = (v: number) => v.toLocaleString('en-US');
  return `2 (a key and a value) × ${a.n_kv_heads} key-value heads × ${a.head_dim} numbers per head × ${bytes} bytes = ${n(perLayer)} bytes per token, per layer. Over ${a.n_layers} layers that is ${n(perToken)} bytes for every token in the window. Fill ${n(contextTokens)} tokens of context and the cache is ${fmtGb1(total)}.`;
}

export { computeView, hardwareLabel, modelLabel, fmtDuration, fmtGb, fmtHours, fmtNum, fmtTokens, fmtUsd, esc };

/* --------------------- machine head-to-heads --------------------- */

/**
 * A head-to-head is read as a buying decision, so every figure on one has to
 * survive being set beside its opposite number. Three of them did not: a card
 * priced without the PC around it sat next to a complete computer's price, an
 * estimated speed sat next to another estimated speed with neither said to be
 * one, and the two speeds were for *different* models, because each column
 * took the strongest model its own machine could hold. These builders exist so
 * that each figure carries what it needs to be compared honestly.
 */

/** The models a machine holds, strongest first, in the site's own order. */
export function fitsOf(view: View): ModelRow[] {
  return view.rows.filter((r) => r.fit.status === 'fits');
}

/** The strongest model both machines hold, and each one's row for it. */
export function strongestShared(va: View, vb: View): { model: Model; a: ModelRow; b: ModelRow } | null {
  const inB = new Map(fitsOf(vb).map((r) => [r.model.id, r]));
  for (const r of fitsOf(va)) {
    const b = inB.get(r.model.id);
    if (b) return { model: r.model, a: r, b };
  }
  return null;
}

/** The models the first machine holds and the second does not, strongest first. */
export function runsOnlyOn(va: View, vb: View): Model[] {
  const inB = new Set(fitsOf(vb).map((r) => r.model.id));
  return fitsOf(va).filter((r) => !inB.has(r.model.id)).map((r) => r.model);
}

/**
 * A context length the way a person says it: 32768 tokens is "32k" and
 * 1048576 is "1M". The calculator's own settings stop at 256k, so the
 * millions are only ever a model's own ceiling, and "1024k tokens" is a
 * figure a reader has to divide before it means anything.
 */
export function ctxLabel(tokens: number): string {
  const k = Math.round(tokens / 1024);
  if (k < 1024) return `${k}k`;
  const m = k / 1024;
  return `${Number.isInteger(m) ? m : fmtNum(m, 1)}M`;
}

/**
 * What a model's maximum-context note adds to the figure printed beside it.
 *
 * The note in the data records the ceiling the way its model card writes it, so
 * most of them are the figure again: "256k" against 256k tokens is the same
 * fact twice, in a parenthesis a reader stops to read. What is left after the
 * restatement is the part that says something, and where nothing is left there
 * is nothing to print.
 */
export function maxContextNote(m: Model): string | null {
  const note = m.max_context_note?.trim();
  if (!note) return null;
  if (!m.max_context_tokens) return note;
  const lead = new RegExp(`^${ctxLabel(m.max_context_tokens).replace('.', '\\.')}(\\s+nativ(?:e|ely))?\\b[\\s,;:]*`, 'i');
  if (!lead.test(note)) return note;
  // a note that parenthesised its own aside would nest inside ours
  const rest = note.replace(lead, '').trim().replace(/^\((.*)\)$/s, '$1').trim();
  return rest || null;
}

/**
 * The context figure a note opens with, read in tokens, or null where it opens
 * with words. A note is written the way a model card writes its ceiling, so the
 * figure at the head of one is "256k", "1M", "32k" or the token count itself,
 * sometimes behind an "up to" or a tilde.
 */
function noteOpeningFigure(note: string): { tokens: number; after: string } | null {
  const open = /^(?:up to|about|around|roughly|~)?\s*(\d[\d.,]*)\s*([kKmM])?(?:\s*tokens?)?/.exec(note);
  if (!open) return null;
  const count = Number(open[1].replace(/,/g, ''));
  if (!Number.isFinite(count) || count <= 0) return null;
  const unit = open[2]?.toLowerCase();
  const tokens = unit === 'k' ? count * 1024 : unit === 'm' ? count * 1024 * 1024 : count;
  return { tokens, after: note.slice(open[0].length) };
}

/** Bytes a token the units a note writes a cache figure in, biggest first so "KiB" beats "B". */
const PER_TOKEN_UNITS: Array<[string, number]> = [
  ['GiB', 1024 ** 3],
  ['GB', 1e9],
  ['MiB', 1024 ** 2],
  ['MB', 1e6],
  ['KiB', 1024],
  ['KB', 1000],
  ['bytes', 1],
  ['byte', 1],
];

/**
 * Every cache width a note states, in bytes, with the rounding it was written at:
 * "93 KiB a token" is 95,232 bytes written to no decimal place, so it can only be read
 * back against a figure that rounds to 93 KiB again. A note states what a token costs in
 * one layer and, often, what it costs across the model, and it writes either of them
 * three ways — "1,152 bytes a layer", "a token costs 4,096 bytes", "360,448 bytes across
 * the model" — so this reads all of them and leaves the judging to the caller.
 */
function perTokenFigures(note: string): Array<{ value: number; base: number; places: number; written: string }> {
  const units = PER_TOKEN_UNITS.map(([u]) => u).join('|');
  const num = String.raw`(\d[\d,]*(?:\.\d+)?)`;
  const about = String.raw`(?:about\s+|roughly\s+|around\s+|~)?`;
  const re = new RegExp(
    [
      String.raw`${num}\s*(${units})\s+(?:a|per|each)\s+(?:token|layer)`,
      String.raw`${num}\s*(${units})\s+across\s+the\s+(?:whole\s+)?model`,
      String.raw`(?:a|per|each)\s+(?:token|layer)\s+(?:costs|holds|takes|is)\s+${about}${num}\s*(${units})`,
    ].join('|'),
    'gi',
  );
  const out: Array<{ value: number; base: number; places: number; written: string }> = [];
  for (const hit of note.matchAll(re)) {
    // one alternative matches at a time, so the figure is whichever pair of groups is set
    const pairs: Array<[string | undefined, string | undefined]> = [[hit[1], hit[2]], [hit[3], hit[4]], [hit[5], hit[6]]];
    const [written, unitName] = pairs.find(([n]) => n != null) ?? [];
    if (written == null || unitName == null) continue;
    const value = Number(written.replace(/,/g, ''));
    const unit = PER_TOKEN_UNITS.find(([u]) => u.toLowerCase() === unitName.toLowerCase());
    if (!Number.isFinite(value) || value <= 0 || !unit) continue;
    out.push({ value, base: unit[1], places: written.split('.')[1]?.length ?? 0, written: hit[0] });
  }
  return out;
}

/** Does a figure as written round off this many bytes: is "6.9 KB" 6,880 bytes to one place? */
const figureReadsBack = (f: { value: number; base: number; places: number }, bytes: number) =>
  Number((bytes / f.base).toFixed(f.places)) === f.value;

/** The fewest bytes a figure as written could have been rounded from: "6.9 KB" is 6,850 up. */
const figureFloor = (f: { value: number; base: number; places: number }) => (f.value - 0.5 * 10 ** -f.places) * f.base;

/**
 * Why a whole-model cache figure cannot be trusted as it stands, or null where it can.
 *
 * Two rows state their cache as one figure for the whole model, because their layers do
 * not cache alike: every GLM-5.3-SLIM block holds a compressed latent and a fifth of them
 * hold index keys as well, and DeepSeek V4-Flash compresses its cache by a different ratio
 * in three groups of layers. `kvCacheGb()` reads that one figure and nothing else, which
 * leaves the rest of the architecture as decoration: set GLM-5.3-SLIM's 78 layers to 45 and
 * no figure on this site moves, while the note printed beside the cache on its model page
 * goes on saying all 78 blocks cache. A layer count nothing reads is a layer count that can
 * drift, and it is prose on a page either way.
 *
 * So the figure is held against the geometry it was summed over. The groups have to account
 * for every layer the row claims, no more and no fewer, and where a source states each
 * group's width they have to multiply out to the total exactly, a group that fills a fixed
 * window and then grows by nothing counting its zero. The note is held to the same
 * figure: both rows state what the whole model costs a token in so many words, so that
 * figure is read back, and a figure larger than the total is refused outright, since no
 * group of layers can cost more a token than the whole model does.
 */
export function kvTotalGeometryFault(m: Model): string | null {
  const a = m.architecture;
  if (!a) return null;
  const total = a.kv_bytes_per_token_total;
  const groups = a.kv_layer_groups ?? null;
  if (total == null) {
    if (!groups?.length) return null;
    return 'cache groups are the working behind a whole-model cache figure, and this row states no kv_bytes_per_token_total for them to come to';
  }
  if (typeof total !== 'number' || total <= 0) return `a whole-model cache of ${total} bytes a token is not a width`;
  if (!groups?.length) {
    return `the cache is one figure of ${total} bytes a token with no working behind it; kv_layer_groups states the layers it is summed over`;
  }
  if (a.n_layers == null) return 'a whole-model cache figure needs a layer count to hold its groups against';

  let counted = 0;
  let summed = 0;
  let allKnown = true;
  for (const g of groups) {
    if (!Number.isInteger(g.layers) || g.layers <= 0) return `a cache group of ${g.layers} layers is not a count of layers`;
    counted += g.layers;
    if (g.bytes_per_token == null) {
      if (!g.bytes_per_token_TODO) return `the ${g.layers}-layer cache group states no width and nothing saying why, which a null needs`;
      allKnown = false;
      continue;
    }
    // zero is a width: a group of fixed-window layers fills its window and then grows by nothing
    if (typeof g.bytes_per_token !== 'number' || !Number.isFinite(g.bytes_per_token) || g.bytes_per_token < 0)
      return `a cache group holding ${g.bytes_per_token} bytes a token is not a width`;
    summed += g.layers * g.bytes_per_token;
  }
  if (counted !== a.n_layers) {
    return `the cache groups account for ${counted} layers and the row has ${a.n_layers}, so ${total} bytes a token is summed over a model this is not`;
  }
  if (allKnown && summed !== total) {
    return `the cache groups come to ${summed} bytes a token and the row states ${total}`;
  }

  const note = a.note?.trim();
  if (!note) return `a cache of ${total} bytes a token needs the note that says what it is summed over, which is what the model page prints beside it`;
  const figures = perTokenFigures(note);
  const over = figures.find((f) => figureFloor(f) > total);
  if (over) return `the note states "${over.written}", more than the ${total} bytes a token the whole model caches`;
  if (!figures.some((f) => figureReadsBack(f, total))) {
    return `the note states no figure that reads back as ${total} bytes a token, so the figure the site uses and the words printed beside it are held apart`;
  }
  return null;
}

/**
 * How many layer slots a token is cached in, or null where the row states no
 * layer count. On nearly every model that is the layer count itself: each layer
 * runs once a token and holds one key and one value for it.
 */
export function cachedLayerSlots(a: ModelArchitecture): number | null {
  if (a.n_layers == null) return null;
  return a.n_layers + (a.loop_layers ?? 0) * ((a.loop_passes ?? 1) - 1);
}

/**
 * Why the layers a row counts as caching cannot be held against its own layer
 * count, or null where they can.
 *
 * The two counts have to fit inside the layers the row claims, and they need not
 * fill them: 13 of LFM3 1.7B's 24 layers are convolutions that cache nothing and
 * are in neither count. A looped model breaks that reading, because it runs some
 * of its layers again with the same weights and llama.cpp gives every pass its
 * own cache. Inkling 2 Mini runs its middle 12 of 24 layers three times, so a
 * token is held in 48 slots from 24 layers of weights, and 8 growing against 40
 * windowed is the truth about it rather than a count that overruns its model.
 * The loop is two fields set together, and the slots they come to are what the
 * counts are then held against — which keeps the check on every other row, where
 * a loop of one pass is no loop and the ceiling is the layer count as before.
 */
export function cachedLayerFault(m: Model): string | null {
  const a = m.architecture;
  if (!a) return null;
  const looped = a.loop_layers ?? null;
  const passes = a.loop_passes ?? null;
  if ((looped == null) !== (passes == null)) {
    return 'a loop is the layers that run again and the number of passes together, and this row states one of the two';
  }
  if (looped != null && passes != null) {
    if (a.n_layers == null) return 'a looped row needs the layer count the loop runs inside';
    if (!Number.isInteger(looped) || looped <= 0 || looped > a.n_layers) {
      return `${looped} looped layers is not a count of layers within the ${a.n_layers} this row has`;
    }
    if (!Number.isInteger(passes) || passes < 2) {
      return `${passes} passes through the looped layers is not a loop; one pass is every other row here`;
    }
  }
  if (a.n_layers == null) return null;
  if (a.full_attention_layers == null && a.sliding_window_layers == null) return null;
  const counted = (a.full_attention_layers ?? 0) + (a.sliding_window_layers ?? 0);
  const slots = cachedLayerSlots(a)!;
  if (counted <= slots) return null;
  const held = looped == null
    ? `the model has ${a.n_layers}`
    : `its ${a.n_layers} layers are ${slots} slots a token, ${looped} of them run ${passes} times`;
  return `${counted} layers are counted as caching (${a.full_attention_layers ?? 0} full, ${a.sliding_window_layers ?? 0} windowed) and ${held}`;
}

/**
 * Why a row's ceiling note cannot be printed as it stands, or null where it can.
 *
 * Three mistakes, none of them visible to a rule that only asks whether the
 * words on the page came out of the data. A note that is nothing but a figure
 * reads as the ceiling it sits beside, so one that differs from it contradicts
 * the number in front of it: "256k tokens (1M)". A ceiling whose note is gone
 * prints bare, which is the right page for a plain ceiling and the wrong one
 * for the sixteen that need a word, so the note is required on every row and a
 * plain ceiling states its own figure, the way forty of them do.
 *
 * And the figure a note opens with is read against the ceiling in front of it
 * however the note goes on, which is the half the bare-figure test missed:
 * "128k tokens (256k native)" says the model reaches twice what the page just
 * said it does, and a corrected ceiling with its note left behind prints
 * exactly that. So the opening figure has to be the ceiling again, which is the
 * restatement the line above strips, or smaller than it and called the native
 * window in so many words, the way the four Qwen3 rows say 32k natively under a
 * config that counts 40,960 positions. Larger than the ceiling it cannot be.
 * What this does not reach is a ceiling raised with a native figure left under
 * it: "512k tokens (256k native)" is the shape those four rows truthfully have,
 * and nothing on the page can tell a stale one from a real one.
 */
export function ceilingNoteFault(m: Model): string | null {
  if (m.max_context_tokens == null) return null;
  const note = m.max_context_note?.trim();
  if (!note) return 'a ceiling needs a note; a row with nothing to add states its own figure, which prints as the figure alone';
  const ceiling = ctxLabel(m.max_context_tokens);
  const rest = maxContextNote(m);
  if (rest != null && /^(?:up to |about |around |~)?[\d.,]+\s*[kKmM]?\s*(?:tokens)?$/.test(rest)) {
    return `the note adds "${rest}" to a ceiling of ${ceiling} tokens, and a bare figure beside the ceiling can only be read as the ceiling`;
  }
  const open = noteOpeningFigure(note);
  if (open && ctxLabel(open.tokens) !== ceiling) {
    if (open.tokens > m.max_context_tokens) {
      return `the note opens on ${ctxLabel(open.tokens)}, past the ceiling of ${ceiling} tokens printed in front of it, so the line says the model reaches two different lengths`;
    }
    if (!/^\s+nativ(?:e|ely)\b/i.test(open.after)) {
      return `the note opens on ${ctxLabel(open.tokens)} against a ceiling of ${ceiling} tokens without calling it the native window, so the shorter figure reads as the ceiling restated and contradicts it`;
    }
  }
  return null;
}

/**
 * Why a row's licence cannot be printed as it stands, or null where it can.
 *
 * The licence is the one field on a model page that answers a question of law, and
 * it is printed as the data states it in the specifics and in every head-to-head
 * table the row appears in. Six rows stated it as a pointer rather than an answer —
 * "other (see repo)" on Devstral 2 123B and MiniMax M2.7, "LFM 1.0 (see repo)" on
 * the three Liquid rows, "Modified MIT (see repo)" on Mistral Medium 3.5 — and a
 * reader comparing one of those against a row that says Apache 2.0 could not tell
 * whether it may be used at work, which is the whole reason the field is there.
 * Every one of those terms is published; the words are a read away, so a deferral
 * is a gap in the data rather than a limit on it.
 *
 * What this holds is the shape, not the name: a row may still say Apache 2.0 where
 * its repository says MIT, and only a re-read of the terms could contradict that.
 */
export function licenceDeferralFault(m: Model): string | null {
  const l = m.license?.trim() ?? '';
  if (!l) return 'the licence says nothing, and every page that prints it is answering a question of law';
  const deferral = /\bsee\s+(?:the\s+)?(?:repo\b|repository|licen[cs]e|terms|card|model\s+card)/i.exec(l);
  if (deferral) return `the licence reads "${l}", which sends a reader to look it up rather than naming it`;
  if (/^other\b/i.test(l)) return `the licence reads "${l}", and "other" is the absence of a name rather than one`;
  const empty = /\b(?:unknown|TODO|tbd|n\/a)\b/i.exec(l);
  if (empty) return `the licence reads "${l}", which states no terms a reader could act on`;
  return null;
}

/**
 * The widths a note may truthfully call the cost of a cached token, in bytes.
 *
 * There are only ever a few: what one layer that grows with the context holds, what a
 * windowed layer holds where the two differ, what the layers that grow hold between
 * them, and, on a row whose layers do not cache alike, the one whole-model figure it
 * states. A note writes one or two of those and nothing else, so a figure in prose that
 * is none of them is a figure that has come loose from the arithmetic beside it.
 *
 * A row whose layers cache in groups states each group's width too, because the whole-model
 * figure is the only thing those groups are held against and a reader is owed the working:
 * DeepSeek V4-Flash caches 320 bytes a token in 21 layers and 8 in another 20, and until
 * those two widths were data the note could say neither of them.
 */
function cacheWidths(a: ModelArchitecture): number[] {
  const bytes = a.kv_bytes_per_value ?? KV_BYTES_PER_VALUE;
  let full = a.bytes_per_token_full ?? null;
  if (full == null) {
    if (a.kv_lora_rank != null) full = (a.kv_lora_rank + (a.qk_rope_head_dim ?? 0)) * bytes;
    else if (a.n_kv_heads != null && a.head_dim != null) full = 2 * a.n_kv_heads * a.head_dim * bytes;
  }
  const out: number[] = [];
  if (a.kv_bytes_per_token_total != null) out.push(a.kv_bytes_per_token_total);
  for (const g of a.kv_layer_groups ?? []) if (g.bytes_per_token != null) out.push(g.bytes_per_token);
  if (full != null) {
    out.push(full);
    if (a.bytes_per_token_sliding != null) out.push(a.bytes_per_token_sliding);
    const growing = a.full_attention_layers ?? (a.n_layers == null ? null : a.n_layers - (a.sliding_window_layers ?? 0));
    if (growing != null && growing > 0) out.push(growing * full);
  }
  return out.filter((v) => v > 0);
}

/**
 * Why the figures a row's architecture note states cannot be printed as they stand, or
 * null where they can.
 *
 * Each `architecture.note` is printed whole in the KV cache row of its model page, so
 * the arithmetic a reader checks the site's figures against is prose, and prose was the
 * one thing here nothing read back. Sixteen notes say what a token costs; eight say what
 * a window costs in gigabytes; three say what the weights come to. All of them agreed
 * with the data on the day they were written, and none of them was held there, so a note
 * could outlive a correction to the architecture it describes: the 2026-10-27 run moved
 * both Ling 3.0 rows' cache by a factor of fourteen and only happened not to have quoted
 * it in words, and mutation walked through this twice — Raon-1 nano's two figures moved
 * on 2026-11-13, and the Mellum row's 2,048 bytes doubled to 4,096 on 2026-11-21, with
 * validate and every page passing both times.
 *
 * So each figure is read back against the field it is about. A cache at a window goes
 * against `kvCacheGb()` at that window, a weights figure against `weights_gb`, and a
 * width against the few widths the geometry actually has. Each is held at the rounding
 * it was written at and no finer: "about 39 GB" beside 38.745 is that figure to the
 * nought, and a note is wrong here only when the words a reader sees no longer round to
 * the number the site prints beside them.
 */
export function noteFigureFault(m: Model): string | null {
  const a = m.architecture;
  const note = a?.note?.trim();
  if (!a || !note) return null;

  const num = String.raw`(\d[\d,]*(?:\.\d+)?)`;
  const about = String.raw`(?:about\s+|roughly\s+|around\s+|~)?`;

  // "the whole 256k window costs about 6.4 GB", "the full 1M window is 15.1 GB of cache"
  const windows = new RegExp(String.raw`(?:whole|full)\s+${num}\s*([kKmM])\s+window\s+(?:costs|is|takes|needs)\s+${about}${num}\s*(GB|GiB)`, 'gi');
  for (const hit of note.matchAll(windows)) {
    const count = Number(hit[1].replace(/,/g, ''));
    const tokens = count * (hit[2].toLowerCase() === 'k' ? 1024 : 1024 * 1024);
    const places = hit[3].split('.')[1]?.length ?? 0;
    const written = Number(hit[3].replace(/,/g, ''));
    const base = hit[4].toLowerCase() === 'gib' ? 1024 ** 3 : 1e9;
    if (m.max_context_tokens != null && tokens > m.max_context_tokens) {
      return `the note prices a ${ctxLabel(tokens)} window and the model's ceiling is ${ctxLabel(m.max_context_tokens)}`;
    }
    const actual = kvCacheGb(m, tokens);
    if (actual == null) return `the note states what a ${ctxLabel(tokens)} window costs and the architecture cannot work the cache out`;
    if (Number(((actual * 1e9) / base).toFixed(places)) !== written) {
      return `the note says "${hit[0]}" and the cache at ${ctxLabel(tokens)} is ${actual.toFixed(2)} GB`;
    }
  }

  // "against 2.08 GB of weights"
  const weights = new RegExp(String.raw`${num}\s*(GB|GiB)\s+of\s+weights`, 'gi');
  for (const hit of note.matchAll(weights)) {
    if (m.weights_gb == null) return `the note states ${hit[0]} and the row has no weights figure`;
    const places = hit[1].split('.')[1]?.length ?? 0;
    const written = Number(hit[1].replace(/,/g, ''));
    const base = hit[2].toLowerCase() === 'gib' ? 1024 ** 3 : 1e9;
    if (Number(((m.weights_gb * 1e9) / base).toFixed(places)) !== written) {
      return `the note says "${hit[0]}" and the row's weights are ${m.weights_gb.toFixed(2)} GB`;
    }
  }

  // "1,152 bytes a layer", "a token costs 4,096 bytes", "360,448 bytes across the model"
  const widths = cacheWidths(a);
  if (!widths.length) return null;
  for (const f of perTokenFigures(note)) {
    if (widths.some((w) => figureReadsBack(f, w))) continue;
    const had = widths.map((w) => fmtNum(w, 0)).join(' or ');
    return `the note states "${f.written}", which is none of the widths the geometry has (${had} bytes)`;
  }
  return null;
}

/**
 * What a model that reads images costs beyond its language weights.
 *
 * Every figure on this site is the weights plus a KV cache, and on a model that
 * takes pictures the weights are the language model alone: llama.cpp loads the
 * vision tower from a second file, the multimodal projector, and only when you
 * feed it an image. So the sentence says the figures are the text run and names
 * the file, and where no repository behind the row publishes one it says a
 * projector is needed without inventing a size for it.
 */
/**
 * The leaderboard asserts that the weights column is the download. On a model
 * that reads images it is the language model alone, so the sentence says how
 * many of the rows that is and sends the reader to the page that has the file.
 */
export function visionFleetLine(data: Dataset): string | null {
  const vis = data.models.filter((m) => m.vision);
  if (!vis.length) return null;
  const sized = vis.filter((m) => m.vision!.projector_gb != null).length;
  const lead = `${numberWord(vis.length)} of these models read images as well as text, and there the download is the language model alone`;
  if (sized === 0) return `${lead}, with a vision projector loading beside it.`;
  if (sized === vis.length) return `${lead}: each one's own page prices the vision projector that loads beside it.`;
  return `${lead}: ${numberWord(sized)} of their pages price the vision projector that loads beside it.`;
}

/**
 * What a model whose download is larger than its memory footprint costs to hold.
 *
 * Qwen4 ships a 20B n-gram embedding table beside a 35B trunk, and llama.cpp does
 * not keep it in memory: under `--lazy-mode auto`, its default, a per-layer
 * embedding tensor above 4 GiB is read from disk a row at a time. So the download
 * and the memory a machine needs are two figures, and `weights_gb` is the memory
 * one, because every sum on this site asks whether a machine holds the model. The
 * sentence states the download, names the tensor and says which figure the page
 * is working from, so a reader who sees a smaller number than the file they just
 * downloaded is told why.
 */
export function lazyWeightsSpec(m: Model): string | null {
  const l = m.lazy_weights;
  if (!l || m.weights_gb == null) return null;
  const what = l.source_url
    ? `<a href="${esc(l.source_url)}" rel="noopener">${esc(l.what)}</a>`
    : esc(l.what);
  return `${fmtGb(l.download_gb)} to download, and ${fmtGb(m.weights_gb)} of that stays in memory. The other ${fmtGb(l.gb)} is ${what}, <code>${esc(l.tensor)}</code>, which llama.cpp reads from disk as it runs instead of holding it. Every figure on this page is the ${fmtGb(m.weights_gb)}.`;
}

/**
 * The leaderboard asserts that the weights column is the download, so the rows
 * where it is not say so there as well as on their own pages.
 */
export function lazyWeightsFleetLine(data: Dataset): string | null {
  const lazy = data.models.filter((m) => m.lazy_weights);
  if (!lazy.length) return null;
  if (lazy.length === 1) {
    const m = lazy[0];
    return `On one row it is less than that: ${m.display_name} downloads at ${fmtGb(m.lazy_weights!.download_gb)} and holds ${fmtGb(m.weights_gb)}, because llama.cpp reads the rest from disk as it runs.`;
  }
  return `On ${numberWord(lazy.length)} rows it is less than that, because llama.cpp reads part of those files from disk as it runs rather than holding them in memory; each one's own page has both figures.`;
}

/**
 * Why no llama.cpp a reader can install opens the file this row prices, or null
 * where one does.
 *
 * Every GGUF names its own architecture in its header, and llama.cpp loads a file
 * only where that name is in its own table. A publisher who converts weights with
 * a branch of their own ships a file whose name master has never carried, and a
 * released build stops at `unknown model architecture` before it loads a tensor.
 * That is not the only line a released build stops on — a file can name an
 * architecture master carries and a sign mode its loader does not — so the row
 * says which, and this sentence quotes it rather than assuming the common case.
 * The memory this site works from is the file's own and does not change with the
 * build that reads it, so the row and its arithmetic stand; what cannot stand is
 * a page that prices a 2 GB download and leaves a reader to find that out.
 */
export function patchedRuntimeSpec(m: Model): string | null {
  const r = m.needs_patched_runtime;
  if (!r) return null;
  return [
    `The file priced here declares itself a <code>${esc(r.architecture)}</code> build, and`,
    `<a href="${esc(r.master_url)}" rel="noopener">llama.cpp's own source</a> shows what happens next:`,
    `${esc(r.refusal)}, so a released build stops at <code>${esc(r.refuses_at)}</code> before it loads a tensor.`,
    `It loads in <a href="${esc(r.loads_in_url)}" rel="noopener">${esc(r.loads_in)}</a>, built from source.`,
    "The figures on this page are the file's own and do not change with the build that reads it.",
  ].join(' ');
}

/**
 * The same fact, short, for the note under the machine table, where a reader is
 * about to click a machine and a speed. The long form is in the specifics.
 */
export function patchedRuntimeLede(m: Model): string | null {
  const r = m.needs_patched_runtime;
  if (!r) return null;
  return `A llama.cpp you can install will not open this file. It is a ${r.architecture} build, and ${r.refusal}, so a released build stops at ${r.refuses_at}. It loads in ${r.loads_in}, built from source. The memory and the speeds on this page are the file's own either way.`;
}

/**
 * The leaderboard sends readers to a model by what it costs to hold, so the row
 * whose file no released build opens says so there as well as on its own page.
 */
export function patchedRuntimeFleetLine(data: Dataset): string | null {
  const rows = data.models.filter((m) => m.needs_patched_runtime);
  if (!rows.length) return null;
  if (rows.length === 1) {
    const m = rows[0];
    return `One row prices a file no llama.cpp release opens: a released build stops on what ${m.display_name}'s file declares before it loads a tensor, and its page says what does load it.`;
  }
  return `No llama.cpp release opens the files ${numberWord(rows.length)} of these rows price, because a released build stops on what each of those files declares before it loads a tensor; each page says what does load it.`;
}

/**
 * Which file the weights figure is, where a run has pinned it down.
 *
 * Every sum on this site starts from one rounded number for the weights, and a
 * reader has no way to check it against a ladder of a dozen rungs in three
 * repositories unless the page says which file it is. So the sentence names the
 * file, links the repository that publishes it and gives the byte count the
 * gigabytes are a rounding of, which is one request to verify.
 *
 * A download of this size is usually a shard set, and there the byte count is the
 * set's rather than the named file's, so the sentence counts the rest of the shards
 * in. Without that a reader would read a 111 GB figure against a first shard of 10 MB.
 */
export function weightsFileSpec(m: Model): string | null {
  const w = m.weights_source;
  if (!w) return null;
  const n = (v: number) => v.toLocaleString('en-US');
  const file = `<a href="${esc(w.url)}" rel="noopener"><code>${esc(w.file)}</code></a>`;
  if (!w.shards) return `That is ${file}, ${n(w.bytes)} bytes.`;
  const rest = w.shards - 1;
  const beside = rest === 1 ? 'the shard beside it' : `the ${numberWord(rest)} shards beside it`;
  return `That is ${file} and ${beside}, ${n(w.bytes)} bytes in all.`;
}

/** The weights line on a model page: what the machine holds, and which file that is. */
export function weightsOnDisk(m: Model): string {
  const held = lazyWeightsSpec(m) ?? fmtGb(m.weights_gb);
  const file = weightsFileSpec(m);
  return file ? `${held.replace(/\.?$/, '.')} ${file}` : held;
}

export function visionSpec(m: Model): string | null {
  const v = m.vision;
  if (!v) return null;
  const lead = 'It reads images as well as text, and the weights above are the language model.';
  if (v.projector_gb == null) {
    return `${lead} Feeding it pictures loads a vision projector too, a separate file on top of every figure on this page.`;
  }
  const file = v.projector_source_url
    ? `<a href="${esc(v.projector_source_url)}" rel="noopener"><code>${esc(v.projector_file)}</code></a>`
    : `<code>${esc(v.projector_file)}</code>`;
  return `${lead} Feeding it pictures loads a separate ${fmtGb(v.projector_gb)} vision projector, ${file}, on top of every figure on this page.`;
}

/**
 * The longest context the calculator offers that this machine still holds this
 * model at. Fit is the site's own: the weights plus the KV cache at that length
 * against usable memory, and never past the model's own context limit. So a
 * figure here is capped by whichever runs out first, the machine or the model.
 */
export function longestContext(m: Model, hw: Hardware, data: Dataset): number | null {
  const kvScale = kvScaleFor(data.defaults.kv_cache?.default, data.defaults);
  let longest: number | null = null;
  for (const ctx of [...data.defaults.context.options].sort((x, y) => x - y)) {
    if (memoryFit(m, hw, ctx, data.defaults.nearly_fits_ratio, kvScale).status === 'fits') longest = ctx;
  }
  return longest;
}

/**
 * What stopped a longest-context figure from going further: the model's own
 * context limit, the end of the calculator's list, or the machine's memory.
 * Only the last of those says anything about the machine, so a page printing
 * one of these figures has to know which it is looking at before it draws a
 * conclusion from it.
 */
export function contextCappedBy(m: Model, tokens: number, data: Dataset): 'model' | 'list' | 'both' | 'memory' {
  const options = [...data.defaults.context.options].sort((x, y) => x - y);
  const next = options.find((o) => o > tokens);
  const limit = m.max_context_tokens;
  if (next == null) return limit != null && limit <= tokens ? 'both' : 'list';
  return limit != null && next > limit ? 'model' : 'memory';
}

export interface Headroom {
  model: Model;
  a: number | null;
  b: number | null;
}

/**
 * Where two machines hold the same models, memory has not stopped mattering — it
 * has moved into the context. The weights are fixed, but the KV cache grows with
 * every token you keep, so the machine with more memory left over takes the same
 * model further. These are the models where that shows, in the order the page
 * already lists them.
 */
export function contextHeadroom(models: Model[], a: Hardware, b: Hardware, data: Dataset): Headroom[] {
  return models
    .map((model) => ({ model, a: longestContext(model, a, data), b: longestContext(model, b, data) }))
    .filter((r) => r.a !== r.b);
}

/**
 * Where one machine holds models the other cannot, a page that stops at that
 * list has answered half the question. The models they both hold are not held
 * to the same length: fit turns on usable memory, so the roomier machine has
 * more left over once the weights are in, and that is what the cache grows into
 * as you keep more tokens. These are the models both hold at the context the
 * page prices, in the order the page already lists them, with `a` the roomier
 * machine's longest window.
 */
export function sharedHeadroom(roomier: Hardware, tighter: Hardware, tighterView: View, data: Dataset): Headroom[] {
  return contextHeadroom(fitsOf(tighterView).map((r) => r.model), roomier, tighter, data);
}

/**
 * The model whose two windows are furthest apart, which is the one worth naming
 * when the page has room for one rather than a table. Measured as a ratio, so a
 * jump from 32k to 256k beats one from 128k to 256k; ties keep the page's own
 * order, which puts the strongest model first.
 */
export function widestHeadroom(rows: Headroom[]): Headroom | null {
  let best: Headroom | null = null;
  for (const r of rows) {
    if (r.a == null || r.b == null) continue;
    if (best === null || r.a / r.b > best.a! / best.b!) best = r;
  }
  return best;
}

export interface ShorterFit {
  model: Model;
  /** the longest window the calculator offers that this machine holds it at */
  ctx: number;
  /** weights plus cache at that window */
  needGb: number;
  /** what the same model would need at the context everything else is priced at */
  needAtDefaultGb: number;
}

/**
 * Models a machine does not hold at the context the site prices everything at,
 * but does hold at a shorter window. The weights are a fixed size and the cache
 * is not, so a model that misses at 32k can fit at 16k or 8k with nothing else
 * changed. A page that only counts what fits at 32k answers "no" to someone who
 * would happily keep a shorter window, which is the wrong answer to their
 * question. Longest window first, then the heavier model, so the nearest miss
 * leads.
 */
export function fitsShorter(hw: Hardware, models: Model[], data: Dataset): ShorterFit[] {
  const ctx = data.defaults.context.default_tokens;
  const kvScale = kvScaleFor(data.defaults.kv_cache?.default, data.defaults);
  const at = (m: Model, tokens: number) => memoryFit(m, hw, tokens, data.defaults.nearly_fits_ratio, kvScale);
  const out: ShorterFit[] = [];
  for (const model of models) {
    if (at(model, ctx).status === 'fits') continue;
    const longest = longestContext(model, hw, data);
    if (longest == null || longest >= ctx) continue;
    const needGb = at(model, longest).needGb;
    const needAtDefaultGb = at(model, ctx).needGb;
    if (needGb == null || needAtDefaultGb == null) continue;
    out.push({ model, ctx: longest, needGb, needAtDefaultGb });
  }
  return out.sort((a, b) => b.ctx - a.ctx || (b.model.weights_gb ?? 0) - (a.model.weights_gb ?? 0));
}

export interface ShorterMachine {
  hw: Hardware;
  /** the longest window the calculator offers that this machine holds the model at */
  ctx: number;
  /** weights plus cache at that window */
  needGb: number;
}

/**
 * The same 45 rows as `fitsShorter`, read from the model's side: the machines
 * that miss this model at the context the site prices everything at and hold it
 * at a shorter one. A model page lists what runs it at 32k and stops, so on
 * twelve of these models the cheapest machine on the page is not the cheapest
 * machine that runs the model — Llama 3.3 70B reads $3,449 and runs on a $1,700
 * box at 16k. One machine per family, cheapest first, the same rule the table
 * above it uses, and a family already in that table may still appear here on a
 * cheaper machine.
 */
export function machinesShorter(m: Model, data: Dataset): ShorterMachine[] {
  const ctx = data.defaults.context.default_tokens;
  const kvScale = kvScaleFor(data.defaults.kv_cache?.default, data.defaults);
  const at = (hw: Hardware, tokens: number) => memoryFit(m, hw, tokens, data.defaults.nearly_fits_ratio, kvScale);
  const out: ShorterMachine[] = [];
  const seen = new Set<string>();
  for (const hw of [...machinesConsidered(data)].sort((a, b) => a.price_usd! - b.price_usd!)) {
    if (at(hw, ctx).status === 'fits') continue;
    const longest = longestContext(m, hw, data);
    if (longest == null || longest >= ctx) continue;
    const needGb = at(hw, longest).needGb;
    if (needGb == null || seen.has(hw.family)) continue;
    seen.add(hw.family);
    out.push({ hw, ctx: longest, needGb });
  }
  return out;
}

/** One family of machine, and how far down it this model reaches. */
export interface FamilyReach {
  family: string;
  /** every machine of this family the site lists, current or not */
  total: number;
  /** how many of them hold the model at this context */
  runs: number;
  /** the smallest memory size in the family that holds it, as the machine's own name gives it */
  floorGb: number;
  /** the machine itself, where the family is one machine and has no range to describe */
  only: Hardware | null;
}

/** Every machine the site lists that holds this model at this context, priced or not, current or not. */
export function machinesThatHold(m: Model, data: Dataset, ctx: number): Hardware[] {
  const kvScale = kvScaleFor(data.defaults.kv_cache?.default, data.defaults);
  return data.hardware.filter((hw) => memoryFit(m, hw, ctx, data.defaults.nearly_fits_ratio, kvScale).status === 'fits');
}

/* ---------------------------- one memory size ---------------------------- */

/** The page about one size of memory, which is the size printed on the box. */
export function memorySizePath(gb: number): string {
  return `/how-much-memory/${gb}gb/`;
}

/**
 * Every machine this site lists that is sold with a given amount of memory,
 * the one that hands a model the most of it first.
 *
 * A size is not a machine. 16 GB on a Mac reaches a model as 10.5 GB and on a
 * GeForce RTX 4080 as 15 GB, because the system keeps a share of unified memory
 * and a card keeps a margin. So anything said about a size has to be said about
 * the machines sold at it, and the order is the order that decides what runs.
 */
export function machinesAtSize(gb: number, data: Dataset): Hardware[] {
  return data.hardware
    .filter((h) => h.unified_memory_gb === gb && h.usable_memory_gb != null)
    .sort(
      (a, b) =>
        b.usable_memory_gb! - a.usable_memory_gb! ||
        (a.price_usd ?? Infinity) - (b.price_usd ?? Infinity) ||
        a.id.localeCompare(b.id),
    );
}

/**
 * The amounts of memory a model actually gets at one size, tightest first, with
 * the machines that hand it over. Two machines at the same level hold exactly
 * the same models, because fit is the weights plus the cache against that
 * figure and nothing else, so this is the smallest list a page about a size can
 * answer from.
 */
export function memoryLevels(gb: number, data: Dataset): { usable: number; machines: Hardware[] }[] {
  const machines = machinesAtSize(gb, data);
  return [...new Set(machines.map((h) => h.usable_memory_gb!))]
    .sort((a, b) => a - b)
    .map((usable) => ({ usable, machines: machines.filter((h) => h.usable_memory_gb === usable) }));
}

/**
 * How far down each family a model reaches, counted over every machine the
 * site lists rather than the priced current ones the table is drawn from.
 *
 * A model page's table is one machine per family, so a reader who owns a
 * larger machine in one of those families was left to guess. They do not have
 * to: fit here is the weights plus the cache against the memory the GPU can
 * address, so inside a family the only thing that decides is how much memory
 * the machine has. What differs between families is the share of it the GPU
 * gets — about two-thirds on a Mac, nearly all of it on a card — which is why
 * the line is drawn one family at a time and never across them.
 *
 * Families the model reaches nothing in are left out. Everything else is in,
 * so the families here account for every machine that holds it, which is what
 * lets checkFamilyReach() hold the sentence to the data on every build.
 */
export function familyReach(m: Model, data: Dataset, ctx: number): FamilyReach[] {
  const held = new Set(machinesThatHold(m, data, ctx).map((hw) => hw.id));
  const families = new Map<string, Hardware[]>();
  for (const hw of data.hardware) families.set(hw.family, [...(families.get(hw.family) ?? []), hw]);
  const out: FamilyReach[] = [];
  for (const [family, hws] of families) {
    const runs = hws.filter((hw) => held.has(hw.id));
    if (!runs.length) continue;
    out.push({
      family,
      total: hws.length,
      runs: runs.length,
      floorGb: Math.min(...runs.map((h) => h.unified_memory_gb)),
      only: hws.length === 1 ? hws[0] : null,
    });
  }
  // the biggest families first, since that is where most readers are
  return out.sort((a, b) => b.total - a.total || b.runs - a.runs || a.family.localeCompare(b.family));
}

/** A family as it reads in a sentence about one of its machines: "every Strix Halo box". */
export function familyNoun(family: string): string {
  if (family === 'NVIDIA' || family === 'AMD') return `${family} card`;
  if (family === 'Strix Halo') return 'Strix Halo box';
  return family;
}

/** "a, b and c" — the list this site writes by hand everywhere else. */
export function andList(parts: string[]): string {
  if (parts.length < 2) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

export const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n);

/**
 * A count against the set it was taken out of. Where the two are the same
 * number the ratio stops being one: "39 of the 39 current models fit" is a
 * clean sweep written in the shape of a near miss, and a reader skimming a
 * first paragraph reads the shape before the numbers. The empty end reads the
 * same way round: "0 of the 39 current models fit" is a plain no written as a
 * fraction. A table column of ratios is a different thing and keeps its form;
 * this is for prose.
 */
export const countOfSet = (n: number, total: number) =>
  n === total ? `all ${total}` : n === 0 ? `none of the ${total}` : `${n} of the ${total}`;

/**
 * What `/hardware/` says about swapping the model, written here because the page
 * prints it and `checkBoardLedes()` reads the same sentence back. The count in it
 * has three shapes, and only the middle one is a fraction. A sweep written as "54
 * of the 54" reads as a near miss; an empty count written as "0 of the 54
 * machines, and on the other 54" reads as a sentence that stopped halfway, and
 * the same prices that take the figure to every machine can take it to none. So
 * both ends get a sentence of their own. Where nothing pays back there is no
 * count to make, and the paragraph this belongs to is not written at all.
 */
export function swapSentence(swap: { beaten: number; paying: number }): string {
  if (swap.paying === 0) return '';
  if (swap.beaten === 0)
    return `Swapping the model does not change it: on every one of the ${swap.paying} machines that pay back at all, nothing else the machine holds pays back sooner than the model in the table.`;
  if (swap.beaten === swap.paying)
    return `Swapping the model changes it on every one of the ${swap.paying} machines that pay back at all: each of them holds something that pays back sooner than the model in the table.`;
  return `Swapping the model changes it on ${swap.beaten} of the ${swap.paying} machines that pay back at all; on the other ${swap.paying - swap.beaten}, nothing else the machine holds pays back sooner than the model in the table.`;
}

/**
 * How many of a machine's models pay it back, the sweep under the table on
 * `/local-llm-vs-api-cost/`, written here for the same reason and read back by
 * `checkTokenCost()`. Three shapes again: every model, none of them, or a
 * fraction. The other half of the sum is a model whose rented million costs less
 * than the electricity to generate it, which is what the empty end is made of.
 */
export function paybackSentence(priced: number, total: number): string {
  if (total === 0) return '';
  if (priced === total) return `Every one of the ${total} models here pays the machine back at some point.`;
  if (priced === 0)
    return `None of the ${total} models here pays the machine back at any point: on every one of them a rented million costs less than the electricity to generate it.`;
  return `${priced} of the ${total} models here pay the machine back at some point; on the other ${total - priced} a rented million costs less than the electricity to generate it.`;
}

/**
 * What a model page says under its table of machines. The table names the
 * cheapest machine in each family, and nothing said which of the others hold
 * the model too — so a reader who owns the 64GB one of something had to open
 * its page to find out. Naming them is not the answer here the way it was on
 * the machine pages: a small model runs on all 56, and 56 names is a list
 * nobody reads. The rule behind them is one sentence, so this says the rule —
 * which families hold it outright, and from which memory size up in the ones
 * that do not. Every machine that holds it is covered by one of these clauses,
 * which is the claim the guard checks.
 */
/**
 * What a class on `/best/` leaves out, each figure in the unit it is counted in.
 * The page lists the few models in a class that pay back soonest, so two different
 * things sit behind the rows: models that pay back on some machine and are not
 * listed, and machine-and-model pairs that fit and never pay back at all. Counting
 * them together would read as one number and be two.
 *
 * The count alone was a dead end for the reader it was written for. A class saying
 * *14 more models in this class pay back and are not listed* sent someone who wanted
 * the fourth-best buy to a leaderboard ranked by score, which is a different order
 * from the one they were reading. So the sentence names the next model down: the
 * quickest pay-back the cut left out, on the machine that gets it, which is the one
 * row the reader would have asked for next. Naming all fourteen is the table again.
 *
 * The page prints these sentences and its guard checks for them, so the words under
 * a table and the figures behind it cannot drift apart. It wants the uncut list of
 * picks, which is what `bestByTier(data, usage, Infinity)` returns.
 */
export function bestLeftOut(
  t: {
    picks: { hw: Hardware; model: Model; days: number }[];
    considered: number;
    never: number;
    overCapacity: number;
  },
  perClass: number,
): { more: number; moreSaid: string; pairsSaid: string; nextSaid: string } {
  const more = Math.max(0, t.picks.length - perClass);
  const counted = [
    t.never ? `${t.never} never pay back` : '',
    t.overCapacity ? `${t.overCapacity} can’t produce this much in a day` : '',
  ].filter(Boolean);
  // the picks are sorted by pay-back, so the first one past the cut is the next one down
  const next = more ? t.picks[perClass] : undefined;
  const nextSaid = next
    ? `<a href="/models/${esc(next.model.id)}/">${esc(next.model.display_name)}</a>, in ${esc(fmtDuration(next.days))} on a <a href="/hardware/${esc(next.hw.id)}/">${esc(hardwareLabel(next.hw))}</a>`
    : '';
  return {
    more,
    moreSaid: more
      ? more === 1
        ? `One more model in this class pays back behind these ${numberWord(perClass)}: ${nextSaid}.`
        : `${more} more models in this class pay back behind these ${numberWord(perClass)}. The quickest of them is ${nextSaid}.`
      : '',
    nextSaid,
    pairsSaid: counted.length ? `of the ${t.considered} machine-and-model pairs that fit, ${counted.join(' and ')}.` : '',
  };
}

export function familyReachNote(reach: FamilyReach[], listed: number, rows: number, ctx: number): string {
  if (!reach.length) return '';
  const held = reach.reduce((n, r) => n + r.runs, 0);
  if (held === listed)
    return `All ${listed} machines on this site run it at ${ctxLabel(ctx)}, not just the ${rows === 1 ? 'one' : numberWord(rows)} in the table. ${machineIndexLine()}`;
  // a family of one has no range to draw a line through, so it goes in by name
  const singles = reach.filter((r) => r.only);
  const whole = reach.filter((r) => !r.only && r.runs === r.total);
  const part = reach.filter((r) => !r.only && r.runs < r.total);
  const clauses: string[] = [];
  // "at any size" rather than "here": the sentence above this one says "every
  // machine here" of the table's own rows, and two different heres in a row is
  // one too many. It also says the thing the floor clauses say, in their words.
  if (whole.length) clauses.push(`every ${andList(whole.map((r) => familyNoun(r.family)))} at any size`);
  // one clause per memory size, so two families that draw the line in the same
  // place read as one phrase rather than two
  const floors = new Map<number, FamilyReach[]>();
  for (const r of part) floors.set(r.floorGb, [...(floors.get(r.floorGb) ?? []), r]);
  for (const [gb, rs] of [...floors.entries()].sort((a, b) => a[0] - b[0]))
    clauses.push(`every ${andList(rs.map((r) => familyNoun(r.family)))} with ${gb}GB or more`);
  for (const r of singles) clauses.push(`the ${shortHardwareLabel(r.only!)}`);
  return `The table is the cheapest machine in each family, not the only one that runs it: ${held} of the ${listed} machines on this site hold it at ${ctxLabel(ctx)}. Within a family only memory decides, so that is ${andList(clauses)}. ${machineIndexLine()}`;
}

/**
 * Where all the machines are, said on the pages that have just counted them.
 * A reader told that 37 of the 56 machines here hold their model has been given
 * a number and nowhere to take it, and the page that answers it — every machine
 * priced in one table — was reachable from none of the 261 pages inside their
 * own body. It goes at the end of the reach line rather than anywhere else on
 * the page because that is the sentence that raises the question, so the two
 * cannot come apart. It claims no scope of its own — not "here", not "on this
 * site" — because the sentence it follows has just counted the machines on this
 * site, and saying that twice running reads as filler.
 */
export function machineIndexLine(): string {
  return '<a href="/hardware/">One table sets every machine against the others</a>: price, the memory its GPU can use, what it holds and how long it takes to pay for itself.';
}

/**
 * What a machine page says about the models that fit it but sit below its
 * table. The table stops at twelve, so on the largest machines it answered
 * "twenty-six more fit" and named none of them — a count, and then the reader
 * who wanted to know whether their model was one of the twenty-six had nowhere
 * to go. Every one of them is named here, in the order the table would have
 * put them, and every name is that model's own page. The ones the intelligence
 * index has not scored come last, because a table ordered by class cannot
 * place them, and that is worth saying rather than leaving as an odd tail.
 */
export function runsOnNote(hidden: Model[], link: (m: Model) => string): string {
  if (!hidden.length) return '';
  const scored = hidden.filter((m) => m.frontier_equivalent?.score != null);
  const unscored = hidden.filter((m) => m.frontier_equivalent?.score == null);
  const names = (ms: Model[]) => ms.map(link).join(', ');
  const pages = hidden.length === 1 ? 'Its page shows what it needs and what runs it.' : 'Their pages show what each one needs and what runs it.';
  const count = hidden.length === 1 ? 'One more fits' : `${hidden.length} more fit`;
  if (!scored.length) {
    const why =
      hidden.length === 1
        ? 'and the intelligence index has not scored it, so the table above cannot place it'
        : 'and the intelligence index has scored none of them, so the table above cannot place them';
    return `${count}, ${why}: ${names(unscored)}. ${pages}`;
  }
  if (!unscored.length) return `${count}, ranked below the twelve above: ${names(scored)}. ${pages}`;
  const tail =
    unscored.length === 1
      ? `The other has no intelligence-index score, so the ranking cannot place it: ${names(unscored)}.`
      : `The other ${unscored.length} have no intelligence-index score, so the ranking cannot place them: ${names(unscored)}.`;
  return `${count}. Ranked below the twelve above: ${names(scored)}. ${tail} ${pages}`;
}

export interface MissedMachine {
  hw: Hardware;
  /** weights plus cache at the shortest window the calculator offers */
  needGb: number;
  /** how much more usable memory it would take at that window */
  shortGb: number;
}

/**
 * The machines that hold this model at no window the calculator offers. On a
 * model one machine runs, the page names that machine and stops, which leaves
 * the reader who owns one of the other fifty-odd with nothing: not how close
 * theirs comes, not whether a shorter window would close it, not what it runs
 * instead. Every figure here is the same fit the rest of the site uses, taken
 * at the shortest window on the calculator's list, so it is the kindest reading
 * a machine can get. One machine per family — the one in it that comes closest
 * — nearest miss first.
 */
export function missedMachines(m: Model, data: Dataset): MissedMachine[] {
  const shortest = Math.min(...data.defaults.context.options);
  const kvScale = kvScaleFor(data.defaults.kv_cache?.default, data.defaults);
  const out: MissedMachine[] = [];
  for (const hw of machinesConsidered(data)) {
    if (longestContext(m, hw, data) != null) continue;
    const f = memoryFit(m, hw, shortest, data.defaults.nearly_fits_ratio, kvScale);
    if (f.needGb == null || f.haveGb == null) continue;
    out.push({ hw, needGb: f.needGb, shortGb: f.needGb - f.haveGb });
  }
  out.sort((a, b) => a.shortGb - b.shortGb || (a.hw.price_usd ?? 0) - (b.hw.price_usd ?? 0));
  const seen = new Set<string>();
  return out.filter((r) => {
    if (seen.has(r.hw.family)) return false;
    seen.add(r.hw.family);
    return true;
  });
}

/** A price, with the note that a graphics card is priced without the PC around it. */
export function priceWithScope(hw: Hardware): string {
  if (hw.price_usd == null) return '<span class="dim">not published</span>';
  return `${fmtUsd(hw.price_usd)}${hw.price_scope === 'card_only' ? '<span class="c-quant">card only</span>' : ''}`;
}

/**
 * The same price where there is no markup to hang the scope on: a description
 * a search engine prints, or a share card drawn as one picture. A graphics
 * card's price buys the card and nothing to put it in, and $1,299 beside a
 * machine name reads as a whole computer unless the line says otherwise.
 */
export function priceWithScopeText(hw: Hardware): string {
  if (hw.price_usd == null) return 'not published';
  return `${fmtUsd(hw.price_usd)}${hw.price_scope === 'card_only' ? ', card only' : ''}`;
}

/**
 * The card-price caveat, said only on the pages it applies to and about the
 * machines it applies to. A graphics card's price buys the card and nothing to
 * put it in, so a page that sets one against a complete computer has to say so.
 * A page where nothing on it is a card should not raise the question at all,
 * and a page where both sides are cards should not send the reader looking for
 * which one it means.
 */
export function cardScopeNote(machines: Hardware[], rankedIn?: Dataset): string {
  const all = [...new Map(machines.map((h) => [h.id, h])).values()];
  const cards = all.filter((h) => h.price_scope === 'card_only');
  if (!cards.length) return '';
  const caveat =
    cards.length === 1
      ? `The ${esc(shortHardwareLabel(cards[0]))} is priced as the card alone, so add the PC around it before comparing it with a complete computer.`
      : cards.length === all.length && all.length === 2
        ? 'Both are priced as the card alone, so neither figure includes the PC to put it in.'
        : 'Graphics cards are priced as the card alone, so add the PC around one before comparing it with a complete computer.';
  return rankedIn ? `${caveat} ${cardRankingLine(rankedIn)}` : caveat;
}

/**
 * Where the cards are ranked, said on the pages that price one. A reader told
 * that a card's price leaves out the PC is being warned about cards, and the
 * next thing they need is whether it is the right card — which is one page on
 * this site and was reachable from eight of the 259. The sentence goes wherever
 * the caveat goes, so the two cannot come apart, and it counts the cards from
 * the same list the ranking page itself cuts, so the number cannot drift from
 * what the reader finds on the other end of the link.
 */
export function cardRankingLine(data: Dataset): string {
  return `All ${numberWord(graphicsCards(data).length)} cards here are <a href="${SECTIONS.cardsSideBySide}">ranked by what each one holds</a>.`;
}

/**
 * What the machine index says about its own prices. The table has a row for
 * every machine on this site, and not every machine here has a price: a
 * configuration can be announced before it is sold, and until somebody
 * publishes a figure the site will not print one. A first paragraph that says
 * the site prices all of them is a promise the table does not keep, and the
 * reader who scrolls to the row finds out the hard way.
 *
 * So the split is counted from the data and the machines without a price are
 * named, which is the part a reader can act on: those rows are the two the
 * calculator wants a number for. A price published tomorrow rewrites the
 * sentence rather than dating it.
 */
export function publishedPriceLine(data: Dataset): string {
  const unpriced = data.hardware.filter((h) => h.price_usd == null);
  const priced = data.hardware.length - unpriced.length;
  if (!unpriced.length) return 'Every one of them carries a published price.';
  const count = priced === 1 ? 'One of them carries a published price.' : `${priced} of them carry a published price.`;
  const names = andList(unpriced.map((h) => `the ${esc(shortHardwareLabel(h))}`));
  const rest =
    unpriced.length === 1
      ? `${names} does not, so its row opens the calculator for you to put in what you would pay.`
      : `${names} do not, so their rows open the calculator for you to put in what you would pay.`;
  return `${count} ${rest[0].toUpperCase()}${rest.slice(1)}`;
}

/**
 * One row a model on the leaderboard, and this is the rule that picks which
 * build gets it. This site prices some models at two quantisations — the same
 * weights, downloaded at a different precision, for a different memory bill —
 * and they share a name, a score and a page each. The table ranks by score, so
 * two builds of one model would be two rows with the same number in the Score
 * column, one under the other, telling a reader nothing they can act on.
 *
 * So the table keeps one, and it keeps the lightest, because the column that
 * ends the row is the cheapest machine that runs it: the smaller download runs
 * on more of them, which is the answer the row exists to give. The heavier
 * build is named in the row it was cut from rather than dropped, so every model
 * this site prices is somewhere on the page.
 *
 * It wants the scored models already sorted by score, which is the order the
 * rows come out in.
 */
export function leaderboardRows(scored: Model[], data: Dataset): { model: Model; alsoAt: Model[] }[] {
  const out: { model: Model; alsoAt: Model[] }[] = [];
  const done = new Set<string>();
  const byWeight = (a: Model, b: Model) => (a.weights_gb ?? 0) - (b.weights_gb ?? 0);
  for (const m of scored) {
    if (done.has(m.display_name)) continue;
    done.add(m.display_name);
    const builds = [m, ...otherQuantisations(m, data)];
    // An unscored build is never promoted into a table of scores; it is named
    // alongside the row the same way, because it is still a download this site
    // prices.
    const model = builds.filter((b) => b.frontier_equivalent?.score != null).sort(byWeight)[0] ?? m;
    out.push({ model, alsoAt: builds.filter((b) => b.id !== model.id).sort(byWeight) });
  }
  return out;
}

/**
 * What the leaderboard says about that cut, in its own first paragraph. Without
 * it the page opened by counting models and then printed a table with fewer
 * rows than the site has builds, and the two it left out sat in no row and in
 * no figure — a reader on a 48 GB machine wondering whether to run Qwen3 32B at
 * eight bits found the question answered nowhere on the page that ranks it.
 *
 * The sentence is written from the rows themselves, so a second build entered
 * tomorrow rewrites it rather than dating it, and a site that prices every
 * model once drops it rather than printing a rule about nothing.
 */
export function leaderboardBuildsLine(rows: { alsoAt: Model[] }[]): string {
  const doubled = rows.filter((r) => r.alsoAt.length).length;
  if (!doubled) return '';
  const which = doubled === 1 ? 'one of them is' : `${numberWord(doubled)} of them are`;
  return `Each model has one row, at the lightest build this site prices, and ${which} also priced at a heavier quantisation, named in the row itself.`;
}

/**
 * A power figure, marked where the data has no figure for that machine and
 * borrows one. Electricity is the running cost in every pay-back sum on the
 * site, so a borrowed watt printed bare reads as a measurement of the machine
 * beside it — and where two of them come out equal, as a finding about both.
 */
export function powerWithSource(hw: Hardware): string {
  if (hw.load_watts == null) return '<span class="dim">not published</span>';
  return `${hw.load_watts} W${hw.load_watts_status === 'stand_in' ? `<span class="c-quant">${holdHyphens('stand-in')}</span>` : ''}`;
}

/**
 * A speed as the page prints it. Anything said about two speeds is worked out
 * from these rather than from the full precision behind them, so that a reader
 * dividing one figure on the page by another gets the third figure on the page.
 */
export function shownTps(row: ModelRow | null | undefined): number | null {
  return roundTps(row?.throughput.tokensPerSec);
}

function roundTps(tps: number | null | undefined): number | null {
  if (tps == null) return null;
  return tps < 10 ? Math.round(tps * 10) / 10 : Math.round(tps);
}

/** A speed, always with how it was arrived at, the way every other page shows one. */
export function speedWithBasis(row: ModelRow | null | undefined): string {
  return speedFrom(row?.throughput);
}

/**
 * The same, for the places that hold a speed without the row it came from — an
 * answer block naming the fastest machine, say. A speed on this site never
 * prints without saying whether anybody measured it: of the 1,425 pairs where a
 * machine here holds a model and has a speed for it, 1,397 are worked out from
 * memory bandwidth, so a bare figure is almost always an estimate reading as a
 * measurement.
 */
export function speedFrom(tp: { tokensPerSec: number | null; measurement: string } | null | undefined): string {
  const tps = roundTps(tp?.tokensPerSec);
  if (tps == null) return '<span class="dim">unknown</span>';
  return `${fmtNum(tps, tps < 10 ? 1 : 0)} tok/s <span class="dim">${esc(tp!.measurement)}</span>`;
}

/** A speed the way a table cell prints it, for a sentence about the table. */
const tpsWord = (tps: number): string => `${fmtNum(tps, tps < 10 ? 1 : 0)} tok/s`;

/**
 * What a local speed is worth, said under the table of them.
 *
 * The machine pages print 661 speeds between them and the model pages another
 * 334, and none of them said whether a figure in that column is quick. A reader
 * meets "19 tok/s" with nothing to hold it against, and the thing they are
 * actually choosing between is a hosted API. The site already holds that
 * yardstick and only the calculator used it: `cloud.default_tokens_per_sec` in
 * the data, which is what the calculator times a local answer against, and
 * which a reader can change.
 *
 * The count is taken over the speeds as the page prints them rather than the
 * full precision behind them, so a reader counting the rows gets the same
 * answer the sentence gives.
 */
export function hostedSpeedLine(speeds: (number | null | undefined)[], data: Dataset): string {
  const shown = speeds.map((s) => roundTps(s)).filter((t): t is number => t != null);
  const hosted = data.defaults.cloud?.default_tokens_per_sec;
  if (!shown.length || hosted == null) return '';
  const reach = shown.filter((t) => t >= hosted).length;
  const n = shown.length;
  const slowest = tpsWord(Math.min(...shown));
  const quickest = tpsWord(Math.max(...shown));
  const verdict =
    n === 1
      ? reach
        ? `The one above reaches it, at ${quickest}.`
        : `The one above does not reach it, at ${quickest}.`
      : reach === 0
        ? `Nothing above reaches it, and the quickest is ${quickest}.`
        : reach === n
          ? `All ${n} above reach it, and the slowest is ${slowest}.`
          : `${reach} of the ${n} above ${reach === 1 ? 'reaches' : 'reach'} it, and the slowest is ${slowest}.`;
  return `For scale, the calculator starts from <b>${tpsWord(hosted)}</b> for a hosted API and times a local machine against it. ${verdict}`;
}

/** How a pair of speeds was arrived at, as a clause to hang off a sentence. */
function basisClause(a: ModelRow, b: ModelRow, la: string, lb: string): string {
  const ma = a.throughput.measurement;
  const mb = b.throughput.measurement;
  if (ma === 'estimated' && mb === 'estimated') return ', both estimated from memory bandwidth';
  if (ma === 'measured' && mb === 'measured') return ', both measured';
  const measured = ma === 'measured' ? la : lb;
  return `, ${measured}'s measured and the other estimated from memory bandwidth`;
}

/**
 * The answer, in the first paragraph: what each one runs, what it costs, which
 * is quicker on a model they both hold, and whether either ever pays for
 * itself. Every figure is one the table underneath shows.
 */
export function machineVerdict(a: Hardware, b: Hardware, va: View, vb: View, data: Dataset): string {
  const la = shortHardwareLabel(a);
  const lb = shortHardwareLabel(b);
  const fa = fitsOf(va);
  const fb = fitsOf(vb);
  const out: string[] = [];

  // the same hardware in two boxes: what they hold and how fast they run it are the
  // same by construction, so the page has to open with that rather than let a reader
  // work through a table of identical rows looking for the difference
  const twins = sameSilicon(a, b);
  if (twins) {
    out.push(
      `The ${la} and the ${lb} are the same machine inside: ${gpuPart(a)}, ${a.unified_memory_gb} GB of memory at ${a.memory_bandwidth_gbs} GB/s. Both hold ${fa.length} of the ${va.rows.length} current models here.`,
    );
  } else if (fa.length === fb.length) {
    out.push(`Both hold ${fa.length} of the ${va.rows.length} current models here.`);
  } else {
    const [more, mc, less, lc] = fa.length > fb.length ? [la, fa.length, lb, fb.length] : [lb, fb.length, la, fa.length];
    out.push(`The ${more} holds ${mc} of the ${va.rows.length} current models here, and the ${less} holds ${lc}.`);
  }

  if (a.price_usd != null && b.price_usd != null) {
    const gap = Math.abs(a.price_usd - b.price_usd);
    const cards = [a, b].filter((h) => h.price_scope === 'card_only');
    // one side a bare card and the other a whole computer is not a like-for-like price
    const caveat = cards.length === 1
      ? `, though the ${shortHardwareLabel(cards[0])} is priced as the card alone, without the PC around it`
      : cards.length === 2
        ? ', both priced as the card alone, without the PC around either'
        : '';
    out.push(gap === 0
      ? `They cost the same${caveat}.`
      : `The ${a.price_usd < b.price_usd ? la : lb} costs ${fmtUsd(gap, { cents: false })} less${caveat}.`);
  }

  const shared = strongestShared(va, vb);
  const ta = shownTps(shared?.a);
  const tb = shownTps(shared?.b);
  if (shared && ta != null && tb != null && ta > 0 && tb > 0) {
    const hi = Math.max(ta, tb);
    const lo = Math.min(ta, tb);
    const num = (t: number) => fmtNum(t, t < 10 ? 1 : 0);
    const basis = basisClause(shared.a, shared.b, la, lb);
    const both = `On ${shared.model.display_name}, the strongest model both hold,`;
    // on a same-silicon pair the two figures are one GPU benchmarked twice, so a gap
    // between them is a gap between the sources, not between the machines, and calling
    // one of them faster would be the site inventing a difference its own data denies
    out.push(hi / lo < 1.05
      ? `${both} they run at much the same speed: ${num(ta)} and ${num(tb)} tok/s${basis}.`
      : twins
        ? `${both} the two figures are ${num(ta)} and ${num(tb)} tok/s${basis}, and with the same GPU at the same bandwidth on both sides that gap is between the two figures rather than between the two machines.`
        : `${both} the ${ta > tb ? la : lb} is about ${fmtNum(hi / lo, 1)}× faster: ${num(hi)} tok/s against ${num(lo)}${basis}.`);
  } else if (!shared) {
    out.push('No model on this list fits both machines, so there is nothing to time them on side by side.');
  }

  const usage = fmtTokens(defaultState(data).usage);
  const da = va.calc?.breakevenDays ?? null;
  const db = vb.calc?.breakevenDays ?? null;
  // each column's pay-back is for that machine's own strongest model. Where those are
  // two different models the figures are not a race, and the sentence has to say so.
  const sameModel = !!fa[0] && !!fb[0] && fa[0].model.id === fb[0].model.id;
  const onEachOwn = sameModel ? '' : ', though that is each machine on its own strongest model rather than on the same one';
  if (va.calc && vb.calc) {
    if (da === null && db === null) out.push(`Neither pays for itself at ${usage} tokens a day.`);
    else if (da === null || db === null) {
      const [payer, days] = da === null ? [lb, db!] : [la, da!];
      out.push(`At ${usage} tokens a day the ${payer} pays for itself in ${fmtDuration(days)}${sameModel ? '' : ', on its own strongest model'}; the other never does.`);
    } else if (fmtDuration(da) === fmtDuration(db)) {
      // two machines at the same price on the same model can come out days apart over
      // decades, and "sooner, in 17 years against 17 years" is a sentence that argues
      // with the table under it. Where the two figures print the same, they are the same
      // answer at the precision this site gives, and the page says so.
      out.push(`Both pay for themselves in ${fmtDuration(da)} at ${usage} tokens a day${onEachOwn}.`);
    } else {
      out.push(`The ${da < db ? la : lb} pays for itself sooner, in ${fmtDuration(Math.min(da, db))} against ${fmtDuration(Math.max(da, db))} at ${usage} tokens a day${onEachOwn}.`);
    }
  }

  // a previous generation's price in this data is the price it launched at, and on these
  // pages it is usually the cheaper of the two, so it is usually the one the sentences
  // above hand the win to. Said last, it qualifies the price and the pay-back together;
  // said next to the price, it would read as being only about the price.
  const older = [a, b].filter((h) => (h.generation ?? 'current') === 'previous' && h.price_usd != null);
  if (older.length === 1)
    out.push(`The ${shortHardwareLabel(older[0])} is the previous generation, so every figure here for it is priced at what it launched at rather than at a price you can pay today.`);
  else if (older.length === 2)
    out.push('Both are previous-generation parts, so every figure here is priced at what they launched at rather than at prices you can pay today.');

  return out.join(' ');
}

/* --------------------- model head-to-heads --------------------- */

/**
 * Two models are compared by people deciding which to run, and running one
 * costs what the machine for it costs. The specification table answers which
 * is cleverer; these builders answer what each one takes to run, where the two
 * meet on the same hardware, and which of them gets more out of it.
 */

/** This model's row in a view built around it. */
export function rowFor(view: View, m: Model): ModelRow | undefined {
  return view.rows.find((r) => r.model.id === m.id);
}

export interface SharedMachine {
  hw: Hardware;
  a: Runner;
  b: Runner;
  rowA: ModelRow;
  rowB: ModelRow;
}

/**
 * The cheapest machine on the list that runs both, with each model's row on it.
 * The main table gives each model the cheapest machine that runs *it*, and
 * those are usually two different machines, so nothing in it is a race. This is.
 */
export function cheapestRunsBoth(a: Model, b: Model, ra: Runner[], rb: Runner[]): SharedMachine | null {
  const inB = new Map(rb.map((r) => [r.hw.id, r]));
  // ra is cheapest first, so the first machine that runs both is the cheapest that does
  for (const r of ra) {
    const other = inB.get(r.hw.id);
    if (!other) continue;
    const rowA = rowFor(r.view, a);
    const rowB = rowFor(other.view, b);
    if (rowA && rowB) return { hw: r.hw, a: r, b: other, rowA, rowB };
  }
  return null;
}

/**
 * Where no machine holds both at the context the site assumes, the longest
 * context on the calculator's own list where one does.
 *
 * What pushes a big model past a machine's memory is usually the cache, not the
 * weights: the weights are fixed and the cache grows with the context you ask
 * for. So a pair with no machine in common at 32k can still have one at 16k,
 * and that is a real answer rather than a longer page — it is the context to
 * open the calculator at if you want to run both.
 */
export function meetAtShorterContext(a: Model, b: Model, data: Dataset): { ctx: number; shared: SharedMachine } | null {
  const shorter = data.defaults.context.options
    .filter((c) => c < data.defaults.context.default_tokens)
    .sort((x, y) => y - x);
  for (const ctx of shorter) {
    const shared = cheapestRunsBoth(a, b, runnersFor(a, data, { ctx }), runnersFor(b, data, { ctx }));
    if (shared) return { ctx, shared };
  }
  return null;
}

/** The machines that run the first model and not the second, cheapest first. */
export function runsOnlyThere(ra: Runner[], rb: Runner[]): Runner[] {
  const inB = new Set(rb.map((r) => r.hw.id));
  return ra.filter((r) => !inB.has(r.hw.id));
}

/** Named prices where one of them is a graphics card without the PC around it. */
function cardPriceNote(hardware: Hardware[]): string {
  const cards = [...new Map(hardware.filter((h) => h.price_scope === 'card_only').map((h) => [h.id, h])).values()];
  if (!cards.length) return '';
  if (cards.length === 1) return ` The ${shortHardwareLabel(cards[0])} is priced as the card alone, without the PC around it.`;
  return ' Both are priced as the card alone, without the PC around either.';
}

/**
 * The answer, in the first paragraph: which model is ahead, what machine each
 * one needs and what that costs, which is quicker where they meet, and whether
 * that machine ever pays for itself. Every figure is one the page itself shows,
 * and anything worked out from two speeds uses the rounded figures the page
 * prints, so a reader dividing one by the other gets the third.
 */
export function modelVerdict(
  a: Model,
  b: Model,
  ra: Runner[],
  rb: Runner[],
  shared: SharedMachine | null,
  data: Dataset,
  meeting?: { ctx: number; shared: SharedMachine } | null,
): string {
  const out: string[] = [];
  const sa = a.frontier_equivalent?.score ?? null;
  const sb = b.frontier_equivalent?.score ?? null;
  const ctxK = Math.round(data.defaults.context.default_tokens / 1024);
  // Every machine named in this paragraph is drawn from the set the table below
  // counts out of, so a model nothing on sale holds says which set missed it:
  // two 512 GB Macs hold Beam 1.0, one discontinued and one unpriced, and
  // "no machine on this list" read as a claim about all 56.
  const sold = `${machinesConsidered(data).length} machines here still sold at a published price`;

  if (sa != null && sb != null) {
    out.push(
      sa === sb
        ? `${a.display_name} and ${b.display_name} both score ${sa} on the intelligence index.`
        : `${sa > sb ? a.display_name : b.display_name} scores higher on the intelligence index, ${Math.max(sa, sb)} against ${Math.min(sa, sb)}.`,
    );
  } else if (sa != null || sb != null) {
    const [placed, score, other] = sa != null ? [a.display_name, sa, b.display_name] : [b.display_name, sb!, a.display_name];
    out.push(`${placed} scores ${score} on the intelligence index, and ${other} has not been placed on it.`);
  } else {
    // both sides unplaced, which the memory rule reaches: two models that ask a machine
    // for the same memory and neither of them scored. The paragraph still has to name
    // them, because on a page where both start on one machine no other sentence does.
    out.push(`Neither ${a.display_name} nor ${b.display_name} has been placed on the intelligence index.`);
  }

  const ca = ra[0];
  const cb = rb[0];
  if (ca && cb) {
    const la = shortHardwareLabel(ca.hw);
    const lb = shortHardwareLabel(cb.hw);
    const pa = ca.hw.price_usd!;
    const pb = cb.hw.price_usd!;
    if (ca.hw.id === cb.hw.id) {
      out.push(`Both take the same machine to start: the cheapest here that runs either is the ${la}, at ${fmtUsd(pa)}.${cardPriceNote([ca.hw])}`);
    } else if (pa === pb) {
      out.push(`Both start at ${fmtUsd(pa)}: the ${la} for ${a.display_name}, the ${lb} for ${b.display_name}.${cardPriceNote([ca.hw, cb.hw])}`);
    } else {
      const dear = pa > pb ? { name: a.display_name, l: la, p: pa } : { name: b.display_name, l: lb, p: pb };
      const cheap = pa > pb ? { name: b.display_name, l: lb, p: pb } : { name: a.display_name, l: la, p: pa };
      out.push(
        `The cheapest machine here that runs ${dear.name} is the ${dear.l}, at ${fmtUsd(dear.p)}. ${cheap.name} runs on the ${cheap.l} at ${fmtUsd(cheap.p)}, ${fmtUsd(dear.p - cheap.p, { cents: false })} less.${cardPriceNote([ca.hw, cb.hw])}`,
      );
    }
  } else if (ca || cb) {
    const runner = (ca ?? cb)!;
    const [runs, missing] = ca ? [a.display_name, b.display_name] : [b.display_name, a.display_name];
    out.push(
      `None of the ${sold} runs ${missing} at ${ctxK}k of context. ${runs} runs on the ${shortHardwareLabel(runner.hw)}, from ${fmtUsd(runner.hw.price_usd)}.${cardPriceNote([runner.hw])}`,
    );
  } else {
    out.push(`None of the ${sold} runs either model at ${ctxK}k of context.`);
  }

  const sameStart = !!ca && !!cb && ca.hw.id === cb.hw.id;
  const ta = shownTps(shared?.rowA);
  const tb = shownTps(shared?.rowB);
  const label = shared ? shortHardwareLabel(shared.hw) : '';
  if (shared && ta != null && tb != null && ta > 0 && tb > 0) {
    const hi = Math.max(ta, tb);
    const lo = Math.min(ta, tb);
    const num = (t: number) => fmtNum(t, t < 10 ? 1 : 0);
    const clause = basisClause(shared.rowA, shared.rowB, a.display_name, b.display_name);
    const where = sameStart ? 'On it,' : `On the ${label}, the cheapest machine here that runs both,`;
    out.push(
      hi / lo < 1.05
        ? `${where} they run at much the same speed: ${num(ta)} and ${num(tb)} tok/s${clause}.`
        : `${where} ${ta > tb ? a.display_name : b.display_name} is about ${fmtNum(hi / lo, 1)}× quicker: ${num(hi)} tok/s against ${num(lo)}${clause}.`,
    );
  }

  const usage = fmtTokens(defaultState(data).usage);
  if (shared && shared.a.view.calc && shared.b.view.calc) {
    const da = shared.a.view.calc.breakevenDays;
    const db = shared.b.view.calc.breakevenDays;
    if (da === null && db === null) {
      out.push(`At ${usage} tokens a day the ${label} never pays for itself on either.`);
    } else if (da === null || db === null) {
      const [payer, days, never] = da === null ? [b.display_name, db!, a.display_name] : [a.display_name, da!, b.display_name];
      out.push(`At ${usage} tokens a day the ${label} pays for itself in ${fmtDuration(days)} running ${payer}, and never running ${never}.`);
    } else if (fmtDuration(da) === fmtDuration(db)) {
      out.push(`At ${usage} tokens a day the ${label} pays for itself in ${fmtDuration(da)} running either.`);
    } else {
      const [sooner, later] = da < db ? [a.display_name, b.display_name] : [b.display_name, a.display_name];
      out.push(
        `At ${usage} tokens a day the ${label} pays for itself in ${fmtDuration(Math.min(da, db))} running ${sooner}, against ${fmtDuration(Math.max(da, db))} running ${later}.`,
      );
    }
  } else if (!shared && (ca || cb)) {
    const runner = (ca ?? cb)!;
    const name = ca ? a.display_name : b.display_name;
    const days = runner.view.calc?.breakevenDays;
    if (runner.view.calc) {
      out.push(
        days === null
          ? `At ${usage} tokens a day that machine never pays for itself running ${name}.`
          : `At ${usage} tokens a day that machine pays for itself in ${fmtDuration(days!)} running ${name}.`,
      );
    }
  }

  // Where nothing on the list holds both at the context the site assumes, the lede
  // says where they do meet, because that is the question someone weighing the two
  // has just been told has no answer. It goes last so the sentence before it, which
  // is about the machine one model runs on, keeps its "that machine".
  if (meeting) {
    const k = Math.round(meeting.ctx / 1024);
    const sameOne = (ca ?? cb)?.hw.id === meeting.shared.hw.id;
    out.push(
      sameOne
        ? `Shorten the context to ${k}k and that machine holds both.`
        : `Shorten the context to ${k}k and one machine here holds both: the ${shortHardwareLabel(meeting.shared.hw)}, at ${fmtUsd(meeting.shared.hw.price_usd)}.${cardPriceNote([meeting.shared.hw])}`,
    );
  }

  return out.join(' ');
}

/**
 * What a reader gets for swapping the model they are running for the current one of its
 * family. Every other section of a model head-to-head weighs two models a buyer is
 * choosing between; on a generation pair the reader already has one of them, so the
 * question is not "which" but "is the newer file worth the download", and the answer is
 * three figures: what it scores, what it asks of the machine, and whether that changes
 * what runs it.
 *
 * Nothing here is asserted that the data does not carry. The memory figures are the same
 * weights-plus-cache sum the rest of the site prints, split into its two parts rather
 * than explained, because the split is the whole of why a newer model of the same size
 * can need less room. Every claim has a branch for each way the data can fall: a newer
 * model that scores the same, or lower, or asks for more memory, or loses machines, says
 * so in its own words.
 */
export function modelGenerationSection(old: Model, now: Model, data: Dataset): string {
  const ctxK = Math.round(data.defaults.context.default_tokens / 1024);
  const need = (m: Model) => {
    const v = computeView({ ...defaultState(data), model: m.id }, data);
    return v.rows.find((r) => r.model.id === m.id)?.fit.needGb ?? null;
  };
  const [needOld, needNow] = [need(old), need(now)];
  const [ro, rn] = [runnersFor(old, data), runnersFor(now, data)];
  const considered = machinesConsidered(data).length;
  const [so, sn] = [old.frontier_equivalent?.score ?? null, now.frontier_equivalent?.score ?? null];
  const params = (m: Model) => `${fmtNum(m.params_b, 1)}B`;

  const score =
    so == null || sn == null
      ? ''
      : sn > so
        ? ` On the intelligence index it scores ${sn} where ${esc(old.display_name)} scores ${so}.`
        : sn === so
          ? ` The intelligence index puts both at ${sn}.`
          : ` On the intelligence index it scores ${sn}, below ${esc(old.display_name)}'s ${so}.`;

  // the weights are a fixed size and the cache is not, so a model can be larger on disk
  // and still ask less of the machine at a working context. Both halves are printed
  // rather than the difference, so nothing asks the reader to subtract two figures.
  const memory = (() => {
    if (needOld == null || needNow == null || old.weights_gb == null || now.weights_gb == null) return '';
    const cache = (m: Model, n: number) => fmtGb(n - m.weights_gb!);
    const same = fmtGb(needOld) === fmtGb(needNow);
    const lead = same
      ? `Both ask the same of the machine: ${fmtGb(needNow)} at ${ctxK}k of context`
      : needNow < needOld
        ? `It asks less of the machine: ${fmtGb(needNow)} at ${ctxK}k of context against ${fmtGb(needOld)}`
        : `It asks more of the machine: ${fmtGb(needNow)} at ${ctxK}k of context against ${fmtGb(needOld)}`;
    const split = same
      ? `, the same weights and the same key-value cache.`
      : `. The weights are ${fmtGb(now.weights_gb)} against ${fmtGb(old.weights_gb)}, and the cache at that window is ${cache(now, needNow)} against ${cache(old, needOld)}.`;
    return ` ${lead}${split}`;
  })();

  const machines = (() => {
    if (!ro.length || !rn.length) return '';
    const [co, cn] = [ro[0].hw, rn[0].hw];
    const at = (hw: Hardware) => `the <a href="/hardware/${esc(hw.id)}/">${esc(shortHardwareLabel(hw))}</a> at ${priceWithScopeText(hw)}`;
    // three ways the same fact reads: one machine holds both, every machine does, or
    // the swap changes the list, and only the last of them is a sentence about numbers
    if (ro.length === rn.length && co.id === cn.id)
      return rn.length === 1
        ? ` One of the ${considered} machines priced here runs either of them, and it is the same one: ${at(cn)}.`
        : rn.length === considered
          ? ` Every one of the ${considered} machines priced here runs both, from ${at(cn)}.`
          : ` The same ${rn.length} of the ${considered} machines priced here run both, from ${at(cn)}.`;
    const counts = `${rn.length} of the ${considered} machines priced here run it, against ${ro.length} for ${esc(old.display_name)}`;
    return ` ${counts}${co.id === cn.id ? `, and the cheapest is the same either way: ${at(cn)}.` : `. The cheapest that runs it is ${at(cn)}, where ${esc(old.display_name)} starts at ${at(co)}.`}`;
  })();

  const window =
    old.max_context_tokens && now.max_context_tokens && old.max_context_tokens !== now.max_context_tokens
      ? `${esc(now.display_name)} ${now.max_context_tokens > old.max_context_tokens ? 'takes' : 'stops at'} ${ctxLabel(now.max_context_tokens)} of context where ${esc(old.display_name)} ${now.max_context_tokens > old.max_context_tokens ? `stops at ${ctxLabel(old.max_context_tokens)}` : `takes ${ctxLabel(old.max_context_tokens)}`}, which is a ceiling rather than a setting: what you actually get is whatever the machine has room for.`
      : '';
  // What the pairing rule holds equal, said in the words the rest of the site uses for
  // it. Without the qualifier the sentence would be false rather than merely vague: the
  // current Qwen nearest Qwen3 32B in size is a mixture of experts, and a page that
  // called it the nearest current Qwen would be naming the wrong model.
  const shape =
    now.active_params_b != null && now.active_params_b < now.params_b
      ? `the current ${esc(now.family)} mixture of experts`
      : `the current dense ${esc(now.family)} model`;

  // where the two are the same size to a decimal place, "31.3B against 27.4B" becomes
  // "24B against 24B", which reads as a mistake rather than as the point
  const sizes = params(now) === params(old) ? `of the same size, ${params(now)}` : `nearest it in size, ${params(now)} against ${params(old)}`;

  return `<h2>What the newer model changes</h2>
<p>${esc(old.display_name)} is last generation. ${esc(now.display_name)} is ${shape} ${sizes}.${score}${memory}${machines}</p>
${window ? `<p>${window}</p>\n` : ''}`;
}

/**
 * What is left to choose between two models of one family that need the same memory,
 * for the pairs where the answer is nothing the arithmetic can see.
 *
 * Every other section of a model head-to-head leans on a figure that separates the two
 * sides. The rule that cuts these pairs holds the family, the quantisation and the memory
 * still, and on two of the four it reaches the weights are the same file size to the byte,
 * nobody rents either model so both are priced against the same hosted one, and the same
 * machine pays for itself in the same time on either. A reader owed twelve rows of one
 * figure printed twice is owed the sentence that says so.
 *
 * So the section is written only where that is true, and every part of it is checked
 * rather than assumed. Two models the same size can still pay a machine back at different
 * speeds, one measured and the other worked out from bandwidth; where any of it differs
 * the page says which figure it is in the sections it already has, and this one stays off.
 */
export function modelFamilySection(a: Model, b: Model, data: Dataset): string {
  const st = defaultState(data);
  const ctxK = Math.round(data.defaults.context.default_tokens / 1024);
  const need = (m: Model) => {
    const v = computeView({ ...st, model: m.id }, data);
    return v.rows.find((r) => r.model.id === m.id)?.fit.needGb ?? null;
  };
  const [needA, needB] = [need(a), need(b)];
  const shared = cheapestRunsBoth(a, b, runnersFor(a, data), runnersFor(b, data));
  const ca = a.cloud_equivalent;
  const cb = b.cloud_equivalent;
  // the two models' own rows on that machine, the same views the like-for-like table
  // below prints its pay-back from, so nothing here can disagree with that table
  const [payA, payB] = shared
    ? [shared.a.view.calc?.breakevenDays ?? null, shared.b.view.calc?.breakevenDays ?? null]
    : [null, null];

  const level =
    needA != null &&
    needB != null &&
    fmtGb(needA) === fmtGb(needB) &&
    ca.name === cb.name &&
    ca.input_price_per_mtok === cb.input_price_per_mtok &&
    ca.output_price_per_mtok === cb.output_price_per_mtok &&
    (payA === null ? payB === null : payB !== null && fmtDuration(payA) === fmtDuration(payB)) &&
    a.max_context_tokens === b.max_context_tokens &&
    (a.frontier_equivalent?.score ?? null) === (b.frontier_equivalent?.score ?? null);
  if (!level) return '';

  const family = a.family ?? b.family ?? '';
  const sameWeights =
    a.weights_gb != null && b.weights_gb != null && fmtGb(a.weights_gb) === fmtGb(b.weights_gb);
  const size = sameWeights
    ? `they are the same size: ${fmtGb(a.weights_gb!)} of weights either way, and ${fmtGb(needA!)} at ${ctxK}k of context`
    : `they ask a machine for the same ${fmtGb(needA!)} at ${ctxK}k of context, off weights of ${fmtGb(a.weights_gb)} and ${fmtGb(b.weights_gb)}`;
  const price =
    !ca.is_exact_match && !cb.is_exact_match
      ? ` Nobody rents either of them by the token, so both are priced here against ${esc(ca.name)}: the API bill above is one figure printed twice.`
      : ` Both are priced here against ${esc(ca.name)}, so the API bill above is one figure printed twice.`;

  return `<h2>What is left to choose between them</h2>
<p>${esc(a.display_name)} and ${esc(b.display_name)} are two ${esc(family)} models this site prices at ${esc(a.quantisation)}, neither of them superseded, and ${size}.${price} So nothing in what it costs to own or to rent separates them. <a href="/models/${esc(a.id)}/">${esc(a.display_name)}'s own page</a> and <a href="/models/${esc(b.id)}/">${esc(b.display_name)}'s</a> say what each one was trained for.</p>
`;
}

/* ------------------------------ phone tables ------------------------------ */

/**
 * Turns a wide table into one a phone reads down instead of across.
 *
 * Five columns do not fit in 358px, so a phone put the last of them past the
 * right edge: on 147 of these tables that was the pay-back, which is the figure
 * the whole site is for, and on 59 it was the link into the calculator. Rather
 * than cut columns, each row is marked up so the narrow layout can set it as a
 * line — the name, the figure that answers the page, and the rest underneath
 * with its column heading in front of it. Nothing is dropped and nothing moves
 * on a wide screen, where the table stays a table.
 *
 * `fig` is the column that earns the right-hand side of the first line. Headings
 * too long to sit inside a row can be shortened per column with `labels`.
 *
 * `pair` names two columns narrow enough to sit on one line together instead of
 * taking one each. It is chosen for the whole table, never per row: a table
 * where some rows pair and some do not reads worse than one where none do. So
 * both columns have to say something in every row, and a table where either
 * comes back blank or as a dash is refused rather than shipped half-paired.
 */
export function stack(html: string, opts: { fig: number; labels?: Record<number, string>; pair?: [number, number] }): string {
  const marked = html.replace('<table class="board">', '<table class="board stack">');
  if (marked === html) throw new Error('stack() expects a <table class="board">');

  const head = marked.match(/<thead>([\s\S]*?)<\/thead>/);
  const heads = [...(head?.[1] ?? '').matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) =>
    m[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(),
  );
  const width = heads.length;
  if (!width) throw new Error('stack() expects the table to name its columns');
  if (opts.fig < 1 || opts.fig >= width) throw new Error(`stack(): no column ${opts.fig} to lead with`);

  // the two paired columns have to land on the same line of the grid, and the
  // grid fills them in the order the row writes them, so they have to be
  // neighbours once the name and the figure are taken out of the count
  const pair = opts.pair;
  if (pair) {
    const rest = Array.from({ length: width }, (_, i) => i).filter((i) => i !== 0 && i !== opts.fig);
    for (const c of pair) {
      if (!rest.includes(c)) throw new Error(`stack(): column ${c} cannot be paired, it is the name or the figure`);
    }
    if (pair[0] >= pair[1]) throw new Error('stack(): a pair reads left to right, so name the earlier column first');
    if (rest.indexOf(pair[1]) - rest.indexOf(pair[0]) !== 1) {
      throw new Error(`stack(): columns ${pair[0]} and ${pair[1]} are not next to each other, so they cannot share a line`);
    }
  }

  const stacked = marked.replace(/<tbody>([\s\S]*?)<\/tbody>/g, (_all, body: string) =>
    `<tbody>${body.replace(/<tr([^>]*)>([\s\S]*?)<\/tr>/g, (_row, trAttrs: string, cells: string) => {
      let col = 0;
      const out = cells.replace(/<(td|th)([^>]*)>([\s\S]*?)<\/\1>/g, (_cell, tag: string, attrs: string, inner: string) => {
        const span = Number(attrs.match(/colspan="(\d+)"/)?.[1] ?? 1);
        const at = col;
        col += span;
        // a cell reaching across the row is a heading or an aside, not a column
        let role = span >= width ? 'k-wide' : at === 0 ? 'k-name' : at === opts.fig ? 'k-fig' : 'k-sub';
        const sub = role === 'k-sub';
        const said = sub ? inner.replace(/<[^>]*>/g, '').trim() : '';
        // a column holding nothing but a dash has nothing to say on a line of its
        // own, so the narrow layout leaves it to the wide one. A cell can be
        // wordless and still carry its answer — the capability dots are drawn on
        // empty spans — so this turns on the dash itself, never on the absence
        // of text.
        const bare = /^[—-]$/.test(said);
        if (sub && span === 1 && pair?.includes(at)) {
          // a paired column that goes quiet in one row would leave its partner
          // alone on a half-width line, which is the ragged table this is for
          // avoiding, so the build stops instead of shipping it
          if (!inner.trim() || bare) {
            throw new Error(`stack(): column ${at} is paired but says nothing in one row, so the pair would break`);
          }
          role = at === pair[0] ? 'k-sub k-pair' : 'k-sub k-pair k-pair-end';
        } else if (sub && bare) {
          role = 'k-sub k-none';
        }
        const label = sub && !bare && span === 1 ? (opts.labels?.[at] ?? heads[at] ?? '') : '';
        const extra = label ? ` data-label="${label.replace(/"/g, '&quot;')}"` : '';
        const withClass = /class="/.test(attrs)
          ? attrs.replace(/class="/, `class="${role} `)
          : `${attrs} class="${role}"`;
        return `<${tag}${withClass}${extra}>${inner}</${tag}>`;
      });
      return `<tr${trAttrs}>${out}</tr>`;
    })}</tbody>`,
  );
  // a table asked to pair and given nothing to pair is a rule that has quietly
  // stopped applying, which no page would show and no reader would report
  if (pair && !stacked.includes('k-pair')) {
    throw new Error(`stack(): columns ${pair[0]} and ${pair[1]} were asked to share a line and no row gave them one`);
  }
  return stacked;
}

/* ------------------------ what a token costs either way ------------------------ */

/** The unit both sides of this site are priced in: a million tokens, input and output together. */
export const MTOK = 1_000_000;

export interface TokenCost {
  /** what a million tokens of this mix costs from the hosted API */
  rented: number;
  /** the electricity the same million costs to generate */
  generated: number;
  /** what each million saves once the machine is bought */
  gap: number;
  /** how many tokens that gap has to cover before the machine is paid for; null where it never is */
  breakevenTokens: number | null;
  /** input tokens per output token these figures are priced at */
  inputRatio: number;
  tokensPerSec: number;
}

/**
 * A million tokens, rented and generated, on one machine and one model.
 *
 * It is the same `calculate()` the calculator runs, with a day's use set to a
 * million tokens: the day's cost it hands back is then the price of a million,
 * on both sides, and the page cannot drift away from what the calculator says.
 */
export function tokenCost(m: Model, hw: Hardware, tokensPerSec: number, data: Dataset, inputRatio?: number): TokenCost | null {
  const ce = m.cloud_equivalent;
  if (hw.price_usd == null || hw.load_watts == null) return null;
  if (ce.input_price_per_mtok == null || ce.output_price_per_mtok == null) return null;
  const st = defaultState(data);
  const ratio = inputRatio ?? st.ratio;
  const c = calculate({
    devicePriceUsd: hw.price_usd,
    dailyTokens: MTOK,
    inputRatio: ratio,
    inputPricePerMtok: ce.input_price_per_mtok,
    outputPricePerMtok: ce.output_price_per_mtok,
    localTokensPerSec: tokensPerSec,
    cloudTokensPerSec: st.cloudTps,
    loadWatts: hw.load_watts,
    pricePerKwh: st.kwh,
    typicalTaskOutputTokens: data.defaults.typical_task_output_tokens,
    apiDeclinePerYear: st.decline,
  });
  return {
    rented: c.cloudCostPerDay,
    generated: c.localCostPerDay,
    gap: c.dailySaving,
    breakevenTokens: c.breakevenTokens,
    inputRatio: ratio,
    tokensPerSec,
  };
}

/** The machine the calculator opens on, which is the one the token prices are quoted against. */
export function costMachine(data: Dataset): Hardware {
  const id = defaultState(data).hw;
  return data.hardware.find((h) => h.id === id) ?? data.hardware[0];
}

export interface ModelCost {
  row: ModelRow;
  cost: TokenCost;
}

/**
 * Every model a machine holds at the default context, priced both ways, cheapest
 * to pay the machine back first. The page and its share card are both cut from
 * this, so the two cannot disagree about the order or the figures.
 */
export function tokenCosts(hw: Hardware, data: Dataset): ModelCost[] {
  const view = computeView({ ...defaultState(data), hw: hw.id }, data);
  const out: ModelCost[] = [];
  for (const row of view.rows) {
    if (row.fit.status !== 'fits' || (row.model.generation ?? 'current') === 'legacy') continue;
    if (row.throughput.tokensPerSec == null) continue;
    const cost = tokenCost(row.model, hw, row.throughput.tokensPerSec, data);
    if (cost) out.push({ row, cost });
  }
  return out.sort(
    (a, b) =>
      (a.cost.breakevenTokens ?? Infinity) - (b.cost.breakevenTokens ?? Infinity) ||
      a.row.model.display_name.localeCompare(b.row.model.display_name),
  );
}

/**
 * A price for a million tokens. These run from a fifth of a cent to a couple of
 * dollars, and `fmtUsd` rounds the small end to $0.00, so anything under a dollar
 * is set in cents — which is how the verdict line already writes a daily saving.
 */
export function fmtPerMtok(v: number | null | undefined): string {
  if (v == null || !Number.isFinite(v)) return '—';
  if (v >= 1) return fmtUsd(v);
  const cents = v * 100;
  if (cents === 0) return 'nothing';
  return `${cents >= 1 ? cents.toFixed(1) : cents.toFixed(2)}c`;
}

/* ------------------------ what a month of it costs ------------------------ */

/**
 * The spans a machine's price is spread over on the page that asks what a local
 * model costs a month. A monthly figure for a thing you buy once is the price
 * divided by the months you keep it, so the only honest way to print one is to
 * say how many months the division used and to offer more than one of them.
 */
export const SPREAD_MONTHS = [12, 24, 36];

export interface MonthlyCost {
  /** the electricity the machine draws generating a month of this work */
  electricity: number;
  /** what the same month's work costs to rent from the hosted API */
  rented: number;
  /** what is left of the rental bill once the electricity is paid */
  gap: number;
  /** hours a day the machine spends generating, which is what the electricity is */
  hoursPerDay: number;
  /** days until the gap has covered the machine; null where it never does */
  breakevenDays: number | null;
  /** the day's tokens these figures price */
  usage: number;
  tokensPerSec: number;
  /** true where the day's tokens are more than the machine can generate in a day */
  capped: boolean;
}

/**
 * A month on one machine and one model, both ways.
 *
 * Like `tokenCost` it is the calculator's own `computeView`, read at the month
 * rather than at the day, so the page cannot drift from what the calculator
 * shows anybody who opens the same pairing: `cloudCostPerMonth` and
 * `localCostPerMonth` are the two figures its own figures panel prints.
 */
export function monthlyCost(m: Model, hw: Hardware, data: Dataset, usage?: number): MonthlyCost | null {
  if (hw.price_usd == null || hw.load_watts == null) return null;
  const st = defaultState(data);
  const view = computeView({ ...st, hw: hw.id, model: m.id, usage: usage ?? st.usage }, data);
  const row = view.model?.id === m.id ? view.rows.find((r) => r.model.id === m.id) : null;
  if (!view.calc || !row || row.throughput.tokensPerSec == null) return null;
  const c = view.calc;
  return {
    electricity: c.localCostPerMonth,
    rented: c.cloudCostPerMonth,
    gap: c.cloudCostPerMonth - c.localCostPerMonth,
    hoursPerDay: c.localGenerationHoursPerDay,
    breakevenDays: c.breakevenDays,
    usage: view.capacity.effective,
    tokensPerSec: row.throughput.tokensPerSec,
    capped: view.capacity.capped,
  };
}

/** The machine's price over `months`, plus the power it draws: what owning it costs a month. */
export function monthlyOwned(hw: Hardware, months: number, electricity: number): number | null {
  if (hw.price_usd == null) return null;
  return hw.price_usd / months + electricity;
}

/**
 * The day's use at which the rental bill for the same work passes what the
 * machine costs a month. Below it renting is the cheaper month; above it the
 * machine is, and the page's whole answer is which side of that line a reader
 * is on.
 *
 * The rental bill rises with use and the machine's own monthly cost barely
 * does, so there is one crossing and a bisection finds it. It is refused where
 * the crossing needs more tokens in a day than the machine can generate in one,
 * because a line the machine cannot reach is not a line a reader can cross.
 */
export function monthlyCrossing(m: Model, hw: Hardware, data: Dataset, months: number): number | null {
  const u = data.defaults.usage;
  const net = (usage: number) => {
    const c = monthlyCost(m, hw, data, usage);
    if (!c) return null;
    const owned = monthlyOwned(hw, months, c.electricity);
    return owned == null ? null : { diff: c.rented - owned, capped: c.capped };
  };
  const top = net(u.max_tokens_per_day);
  const bottom = net(u.min_tokens_per_day);
  if (!top || !bottom || top.diff <= 0 || bottom.diff >= 0) return null;
  let lo = u.min_tokens_per_day;
  let hi = u.max_tokens_per_day;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const at = net(mid);
    if (!at) return null;
    if (at.diff < 0) lo = mid;
    else hi = mid;
  }
  const crossing = (lo + hi) / 2;
  return net(crossing)?.capped ? null : crossing;
}

/* ----------- the other match-ups the two on a head-to-head are in ----------- */

/**
 * A head-to-head is the one page type here that answers its question and then
 * sends the reader to an index. Every machine and model page names the match-ups
 * it is in; a match-up named none, so the 143 of them were the deepest pages on
 * the site and the only route between two of them was back through `/compare/`.
 * The reader who has just read one is the likeliest person on the site to want
 * another: picking between two machines is rarely picking between only two.
 *
 * The links are the ones the two sides' own pages already carry, grouped the same
 * way and cut by the same rules, so this adds a route rather than a claim.
 */
export interface MatchUpGroup {
  /** the noun after "head to head with", e.g. "another card" */
  lead: string;
  links: { href: string; label: string }[];
}

const matchUpLinks = (links: MatchUpGroup['links']): string =>
  links.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join(' · ');

/**
 * One machine's other match-ups, as a sentence about that machine. Written in the
 * same words its own page uses for the same list, because it is the same list.
 */
export function machineMatchUpsLine(self: string, groups: MatchUpGroup[]): string {
  if (!groups.length) return '';
  return groups
    .map((g, i) =>
      i === 0
        ? `The ${esc(self)} is also head to head with ${g.lead}: ${matchUpLinks(g.links)}.`
        : `With ${g.lead}: ${matchUpLinks(g.links)}.`,
    )
    .join(' ');
}

/**
 * Which of the rules put a model in a match-up, from the point of view of the
 * model being written about: a rung of the leaderboard above or below it, the
 * model of its own family a generation away, a model from another family that needs
 * the same memory, or one of its own family that does.
 */
export type ModelMatchUpSide = 'above' | 'below' | 'is-older' | 'is-current' | 'same-memory' | 'same-family';

export interface ModelMatchUp {
  href: string;
  /** the other model in that match-up */
  name: string;
  /**
   * where the other model sits, or — for a generation pair, where neither is above
   * the other on anything a reader can see — which side of it this model is. A
   * memory neighbour is the third case and symmetrical: the two need the same
   * memory, so both sides say the same thing about each other.
   */
  side: ModelMatchUpSide;
  /** the family both sides share, which the generation and same-family pairs name */
  family?: string;
}

/**
 * One model's other match-ups, as a sentence about that model. Each arrives with
 * the reason it exists, because "vs" on its own says nothing about why these two
 * are on a page together.
 *
 * The memory neighbours go in a sentence of their own. A model can have three of
 * them, and they all carry the same reason, so strung through the first sentence
 * they would say "which needs much the same memory" three times.
 */
export function modelMatchUpsLine(self: string, items: ModelMatchUp[]): string {
  if (!items.length) return '';
  const order: ModelMatchUpSide[] = ['above', 'below', 'is-older', 'is-current', 'same-family'];
  const memory = items.filter((i) => i.side === 'same-memory');
  const sorted = items.filter((i) => i.side !== 'same-memory').sort((x, y) => order.indexOf(x.side) - order.indexOf(y.side));
  const hasAbove = sorted.some((i) => i.side === 'above');
  const phrases = sorted.map((i) => {
    const link = `<a href="${esc(i.href)}">${esc(i.name)}</a>`;
    if (i.side === 'above') return `${link} above it on the leaderboard`;
    // "on the leaderboard" is said once: with the rung above already named, the
    // rung below is the same list and the second mention only lengthens the line
    if (i.side === 'below') return `${link}${hasAbove ? ' below it' : ' below it on the leaderboard'}`;
    if (i.side === 'same-family')
      // the one reason that is about the family and the memory at once, so it says
      // both: without the family the sentence reads as the rule above it, which is
      // the cross-family pair, and without the memory it reads as the generation rule
      return i.family
        ? `${link}, the other ${esc(i.family)} model that needs much the same memory`
        : `${link}, the model of its own family that needs much the same memory`;
    const which = i.side === 'is-older' ? 'current' : 'last-generation';
    // every generation pair is two models of one family, and the family is the
    // shortest way to say what the other model is; without one, the sentence says
    // the same thing the long way rather than leaving a gap where a name goes
    return i.family
      ? `${link}, the ${which} ${esc(i.family)} nearest it in size`
      : `${link}, the ${which} model of its family nearest it in size`;
  });
  const join = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const memLinks = memory.map((i) => `<a href="${esc(i.href)}">${esc(i.name)}</a>`);
  const needs = memory.length === 1 ? 'needs' : 'need';
  if (!phrases.length) return `${esc(self)} is also head to head with ${join(memLinks)}, which ${needs} much the same memory.`;
  const first = `${esc(self)} is also head to head with ${join(phrases)}.`;
  if (!memory.length) return first;
  const more = memory.length === 1 ? 'One more model needs' : `${numberWord(memory.length)} more models need`;
  return `${first} ${more[0].toUpperCase()}${more.slice(1)} much the same memory: ${join(memLinks)}.`;
}
