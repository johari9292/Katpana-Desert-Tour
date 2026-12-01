# International SEO: workflow 1 audit

Audit date: 1 December 2026. Site: https://www.katpanadesert.com/. Evidence comprises the repository, historical Search Console exports and a dated live sample; it is not a complete crawl or ranking study. Country, language and device affect rankings. No top-one or top-three counts can be calculated from the available aggregate exports.

## Scope and evidence

- The repository configures 20 languages, with English at unprefixed URLs and the other languages at language-prefixed URLs. A language switcher and matching routes alone do not establish the quality or completeness of translation.
- Local static export inspection sampled 80 priority HTML documents: homepage, tour, destination and guide templates for all 20 locales. The sample had the expected canonical targets, 21 alternate links, sitemap membership, no `noindex` directives and content present in HTML. Local evidence is not proof of the currently deployed site or Google index status.
- The generated sitemap contains 5,940 URLs and is 16,324,823 bytes. It is below Google's documented limits of 50,000 URLs and 50 MB uncompressed per sitemap. This is a size and count check, not proof Google has accepted or indexed every URL.
- On 1 December at 14:27 UTC, a live raw-HTML sample followed redirects for the same 80 priority locale/template URLs. All final responses were HTTP 200, with expected canonicals, 21 language alternates per document and no `noindex` found. The live sitemap and robots.txt returned HTTP 200; the sitemap listed 5,940 URLs and contained all 80 sample URLs. A historical legacy article URL reached its intended current article. See `live-seo-sample-2026-12-01.json` and `live-seo-infrastructure-2026-12-01.json` for the recorded checks. These findings describe the existing deployment, not the pending local edits; the sample is not a complete crawl and does not establish Google index status.
- The PageSpeed Insights mobile request returned HTTP 429, so no PageSpeed score or field metrics were obtained. Separate simulated mobile Chrome lab samples are recorded in `mobile-lab-2026-12-01.md`; they are not real-user data. Full redirect chains, raw-versus-browser content parity, cookie/browser-language behavior, current Search Console URL inspection, and the new changes on production remain unverified.
- The historical Search Console coverage export reported 715 `noindex` exclusions, 45 redirect exclusions and seven crawled-but-currently-not-indexed URLs. Drilldown examples comprised 668 article URLs, 21 image credits, 14 search pages and 12 trending pages in the `noindex` group; the seven crawled-but-not-indexed examples included five font URLs, a manifest and one legacy article URL. These are historical reports, not evidence of current exclusions after deployment. Redirects and font/manifest resources should not be counted as missing indexable pages without checking their intended purpose.
- The owner asked for pages to be indexable and for work to proceed now. The brief requires explicit approval for deployment. Google controls indexing and ranking; availability and sitemap inclusion are not guarantees.

## Search Console baseline

The provided Search Console Performance export has the filters **Web** and **Last 3 months**, with daily rows dated 30 August–29 November 2026. It records **45 clicks** and **25,309 impressions**, a calculated CTR of **0.18%**. The query `katpana desert` has 17,386 impressions, four clicks and average position 7.09; the destination URL separately has 7,992 impressions, ten clicks and average position 9.79. These are separate aggregates, so the query cannot be attributed to that page from this export.

Mobile: 32 clicks / 5,898 impressions; desktop: 12 / 19,331; tablet: 1 / 80. Country aggregates include Pakistan 19 / 2,683, United States 4 / 660, United Kingdom 2 / 611, Spain 2 / 725, Brazil 0 / 3,689 and India 1 / 1,848. A page-path grouping shows English/unprefixed pages with 14,978 page-level impressions, Portuguese 4,507, Spanish 3,858, French 1,483, Hindi 1,113 and Indonesian 905. Page-level impressions can count the same search more than once when multiple URLs appear, so these cannot be added to calculate site-wide shares. Path locale is not necessarily the actual language of the body.

The latest 28 days in the export, 2–29 November, show 22 clicks and 19,236 impressions; the preceding 28 days show 15 and 4,295. The cause of the large impression increase is unknown. The export does not include country × query × page × device cross-tabs, season-matched year-over-year data, conversion data or a representative SERP sample. Individual page/query tables may omit anonymized or unexported rows. No query-country-device ranking claims or country-language attribution should be inferred from these independent aggregates.

## Locale inventory

| Code | Language | URL pattern | Sample |
| --- | --- | --- | --- |
| en | English | `/` | Homepage, tour, destination, guide |
| ur | Urdu | `/ur/` | Homepage, tour, destination, guide |
| ar | Arabic | `/ar/` | Homepage, tour, destination, guide |
| hi | Hindi | `/hi/` | Homepage, tour, destination, guide |
| zh | Chinese | `/zh/` | Homepage, tour, destination, guide |
| es | Spanish | `/es/` | Homepage, tour, destination, guide |
| fr | French | `/fr/` | Homepage, tour, destination, guide |
| de | German | `/de/` | Homepage, tour, destination, guide |
| it | Italian | `/it/` | Homepage, tour, destination, guide |
| pt | Portuguese | `/pt/` | Homepage, tour, destination, guide |
| ru | Russian | `/ru/` | Homepage, tour, destination, guide |
| ja | Japanese | `/ja/` | Homepage, tour, destination, guide |
| ko | Korean | `/ko/` | Homepage, tour, destination, guide |
| tr | Turkish | `/tr/` | Homepage, tour, destination, guide |
| fa | Persian | `/fa/` | Homepage, tour, destination, guide |
| bn | Bengali | `/bn/` | Homepage, tour, destination, guide |
| id | Indonesian | `/id/` | Homepage, tour, destination, guide |
| ms | Malay | `/ms/` | Homepage, tour, destination, guide |
| th | Thai | `/th/` | Homepage, tour, destination, guide |
| vi | Vietnamese | `/vi/` | Homepage, tour, destination, guide |

All 80 priority template/locale combinations were present in the local export and returned a final HTTP 200 in the live raw-HTML sample. This is a sample, not a full inventory of every route combination; no untested combination should be described as present, missing or translated. Full redirect chains, reciprocal links, browser/cookie behavior and rendered output still need independent validation.

## Prioritized findings

Effort estimates are directional. Affected URL counts are sample counts or explicitly identified historical examples, not a full-site crawl. `Unknown` means not verified.

| Priority | Issue | Evidence | Template | Locales | Affected URLs | Example URL | Fix strategy | Effort | Acceptance check |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P0 | Search Console index status and new production changes unverified | 80 current live raw-HTML samples passed; current Search Console inspection and local edits on production unavailable | All | All 20 | Unknown | `/` | Confirm deployed revision and recheck representative final URLs after publication; check Search Console recrawl and validation | M | Fresh dated post-publication checks and Search Console results recorded; no assumption that eligible means indexed |
| P1 | Repeat-generated draft articles contain unreviewed factual claims | Repository content inspection | Articles | Affected translations unknown | Unknown | `/articles/katpana-desert-skardu-travel-guide/` | Review and substantively improve high-value content with verified local evidence and native review; preserve requested indexability | L | Each prioritized article answers a distinct question, has verifiable claims and a documented reviewer |
| P1 | Japanese `Karakoram` mistranslated as a river in four strings | Localized content inspection; correction made locally | Shared translated content | ja | Unknown | `/ja/` | Correct the four strings and verify contextual Japanese text | S | Build and inspect affected Japanese pages; native speaker reviews terminology |
| P1 | Guide copy incorrectly claimed guides were available only in English | Shared homepage copy inspection; corrections made locally | Homepage | All 20 | Up to 20 homepages | `/` | Update each locale's shared copy to avoid the false claim | M | Build and inspect each homepage's rendered guide copy; independently review language quality |
| P1 | German pillar-guide phrase is unnatural | Localized content inspection; correction made locally | Guide | de | Unknown | `/de/skardu-travel-guide/` | Correct the phrase and review its context | S | Build, inspect German guide output and obtain native review |
| P1 | Historical exclusions need current Search Console validation | Historical report shows 715 `noindex` exclusions; the 80-page live sample is limited to four priority templates | Article, credits, search, trending | Multiple; exact distribution unknown | 715 historical examples | `/articles/katpana-desert-skardu-travel-guide/` | Verify intended index directives on deployed examples and use Search Console Validate fix; assess page usefulness separately | M | Live HTML and current GSC validation recorded for representative URLs |
| P1 | Homepage mobile lab LCP is slow in a limited sample | Simulated Chrome homepage LCP was 11.15 s and 9.50 s in two runs; the hero was the LCP element. PageSpeed returned HTTP 429; field data is unavailable | Homepage | English sample only | One URL tested | `/` | Profile image priority, dimensions and competing resources; repeat tests and obtain real-user field data | M | Record repeatable setup and LCP, CLS and available field metrics; compare before and after |
| P2 | Localized alternate targets need continued validation | All 80 sampled live documents had the expected 21 alternate targets and each sampled target returned 200 at the expected final URL; broader coverage remains untested | Four priority templates | All 20 | 80 sampled live documents | `/` | Expand live checks, including matching intent and redirects outside the sample | M | Each additional sampled alternate resolves directly to the intended final indexable equivalent and reciprocal sets agree |
| P2 | High impressions but little demand evidence at the destination | Query aggregate: 17,386 impressions / four clicks; destination page aggregate: 7,992 / ten, not linked dimensions | Destination | en; language unknown for query | One high-priority URL | `/destinations/katpana-desert-skardu/` | Obtain filtered query/page/country/device data and sample local SERPs; improve useful visitor information without assuming a CTR cause | M | Dated filtered baseline plus verified route, access, season and photo information |
| P2 | Destination access information needs ongoing review | Prior template inspection showed sparse information; added sourced and qualified visit planning locally | Destination | Translations need review | Unknown | `/destinations/katpana-desert-skardu/` | Publish changes and maintain local access, season and route information with appropriate dates and sources | M | Local operator verifies claims; translations match the reviewed source |
| P2 | Homepage H1 is generic | Local template inspection; impact on ranking unproven | Homepage | All 20 require contextual review | Up to 20 | `/` | Test a clear locally natural heading aligned with private Skardu and northern Pakistan tours; avoid keyword stuffing | M | One meaningful H1 per sampled locale and no mismatch with visible content |
| P2 | Locale copy needs native editorial review | Language routes and translations exist; independent native review unavailable | Shared and priority templates | All 20 | Unknown | `/ja/` | Prioritize pages and locales using filtered demand and inquiry data; review meaningful body, metadata and anchors | L | Reviewer, date and resolved errors recorded for each priority page/locale |
| P2 | Open Graph locale differs from locale configuration | English destination and tour output uses `en_US`; English homepage and configuration use `en_GB` | Inner-page metadata | en; others unverified | Unknown | `/destinations/katpana-desert-skardu/` | Confirm intended audience and generate consistent social metadata | S | Local HTML contains the agreed locale and correct alternate metadata; no claim that this fixes rankings |
| P2 | Full redirect chains and exclusions need checking | Historical report lists 45 redirect exclusions; the sampled legacy article reached the intended current article after redirects | Redirects | Unknown | 45 historical exclusions plus legacy example; overlap unknown | `/` | Check representative chains and current intended final targets; keep legitimate redirects | M | Single intended final destination, valid canonical and no stale internal/sitemap references |
| P2 | Qualified inquiries and performance cannot be linked | No analytics or inquiry conversion data provided | Booking and inquiry | All | Unknown | `/` | Agree a privacy-respecting inquiry event and reporting source; treat WhatsApp clicks as a proxy, not qualified leads | M | Baseline includes date range, event definition, data source and known limitations |

## Patch record and rollback

The local editorial patch corrects four Japanese strings that treated the Karakoram as a river, adjusts an unnatural German pillar-guide phrase, and replaces the incorrect English-only guide copy across 20 homepage locales. The root cause is inconsistent or inaccurate shared translation copy. Before: the problematic strings were present in repository translation sources and sampled generated HTML. After: corrected strings appear in generated local HTML; the guide copy and footer label were checked in all 20 homepage exports, and the specific Japanese and German errors are absent from the sampled guide exports. The original production build, static export, multilingual and focused dictionary checks passed for that patch. Native review, independent browser rendering and deployment of these changes remain pending. No observed ranking or indexing improvement can be attributed to these edits.

Rollback: restore only these translation changes from their prior Git revision, rebuild and verify the same representative pages. Do not reset unrelated user changes. Deployment or rollback on production requires the applicable owner approval.

## Provisional country × language research matrix

This is a research queue, not an inferred country-to-language performance report. The source has independent country and URL-path aggregates, not their intersection. All local SERPs, native phrasing, demand, conversion potential and translation quality remain to be verified.

| Research priority | Candidate country | Supported locale to research | Available independent signal | Next validation |
| --- | --- | --- | --- | --- |
| 1 | Pakistan | en, ur | Pakistan: 19 clicks / 2,683 impressions | Filter GSC by country, page, query and device; validate Urdu and English intent locally |
| 1 | United Kingdom | en | UK: 2 / 611 | Sample local SERPs for destination versus tour intent and verify inquiry potential |
| 1 | United States | en | US: 4 / 660 | Same, with US device and location recorded |
| 2 | Brazil | pt | Brazil: 0 / 3,689; pt-path page impressions: 4,507 separately | Verify actual country × page/query data and Brazilian Portuguese phrasing |
| 2 | Spain | es | Spain: 2 / 725; es-path page impressions: 3,858 separately | Verify actual cross-tabs and Spanish intent |
| 2 | India | hi, en | India: 1 / 1,848; hi-path page impressions: 1,113 separately | Verify local queries, travel intent and Hindi copy |
| 2 | France | fr | France: 1 / 706; fr-path impressions: 1,483 separately | Filter the actual combinations and native-review top URLs |
| 2 | Indonesia | id | Indonesia: 0 / 928; id-path impressions: 905 separately | Check whether recorded impressions represent qualified intent |
| 3 | Germany | de | Germany: 1 / 501 | Validate German searches and inquiry potential |
| 3 | Canada | en, fr | Canada: 1 / 291 | Separate language and province in a reproducible SERP sample |
| 3 | Gulf markets | ar, en | Country-level data requires targeted review; no cross-tab available | Prioritize individual countries using filtered data, then validate local Arabic phrasing |
| 3 | East Asian markets | zh, ja, ko | South Korea: 0 / 667; other country and language intersections unverified | Check markets individually; validate native phrasing and practical travel demand |

## Measurement and next steps

1. Verify the deployed revision after publication and repeat the sample, including raw and rendered content, redirect chains, all alternate links and mobile PageSpeed. Record date, device and geography.
2. Request current Search Console exports filtered by query, page, country and device, plus season-matched year-over-year periods where available. Include qualified inquiry counts; label WhatsApp clicks as a proxy if used.
3. Sample local SERPs, document competitors and assign each validated intent to an existing page. Prioritize native review of destination and booking content; do not assume a translation or query is commercially effective from impressions alone.
4. Establish tracked queries and indexed priority URLs by locale. Report baseline and current values, observation date, source, country and device; top-one/top-three counts require a defined tracked set and actual measurements.

Sources: [Google localized versions and hreflang guidance](https://developers.google.com/search/docs/specialty/international/localized-versions), [Google multi-regional site guidance](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites), [Google sitemap size and submission guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Google redirects guidance](https://developers.google.com/search/docs/crawling-indexing/301-redirects), and supplied Search Console exports dated 1 December 2026.
