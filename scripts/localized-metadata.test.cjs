const { test } = require("node:test");
const assert = require("node:assert/strict");
require("./i18n-source.cjs").registerSourceLoader();
const { localizedMetadataText } = require("../lib/i18n/localized-metadata.ts");
const { generateMetadata } = require("../app/[locale]/[...path]/page.tsx");

const source = "Skardu travel guide | Katpana Desert Tour";
const translated = (value) => ({ locale: "fr", paths: [], dictionary: { [source]: value } });

test("localized metadata preserves the brand in an ordinary translated title", () => {
  assert.equal(
    localizedMetadataText(source, translated("Guide de Skardu | Visite du désert de Katpana"), "title"),
    "Guide de Skardu | Katpana Desert Tour"
  );
  assert.equal(localizedMetadataText(source, translated("Guide de Skardu | Katpana Desert Tour"), "title"), "Guide de Skardu | Katpana Desert Tour");
  assert.equal(localizedMetadataText(source, translated("Guide de Skardu | Visite du désert de Katpana"), "description"), "Guide de Skardu | Visite du désert de Katpana");
  assert.equal(localizedMetadataText("Another title", { locale: "fr", paths: [], dictionary: { "Another title": "Un autre titre" } }, "title"), "Un autre titre");
});

test("unusual translations retain every original character for editorial review", () => {
  for (const value of ["芭蕉渓谷カトパナ砂漠ツアー", "Guide | translated brand\n[21]\nextra text", "Guide | detail | brand"]) {
    assert.equal(localizedMetadataText(source, translated(value), "title"), `${value} | Katpana Desert Tour`);
  }
});

test("real localized metadata keeps a translated page title and consistent brand across search and social", async () => {
  for (const locale of ["es", "pt", "fr", "ur", "ja"]) {
    const metadata = await generateMetadata({ params: Promise.resolve({ locale, path: ["skardu-travel-guide"] }) });
    assert.match(metadata.title, /\| Katpana Desert Tour$/);
    assert.notEqual(metadata.title, source, `${locale}: page title should be localized`);
    assert.equal(metadata.openGraph.title, metadata.title);
    assert.equal(metadata.twitter.title, metadata.title);
  }
});

const { default: BlogPage } = require("../app/(english)/blog/[slug]/page.tsx");
const { getSeoPageBySlug } = require("../data/seo.ts");
const { loadTranslation } = require("../lib/i18n/server-localization.tsx");

test("English best-time guidance keeps seasonal access conditional without replacing localized source content", async () => {
  const slug = "best-time-to-visit-skardu";
  const english = await BlogPage({ params: Promise.resolve({ slug }) });
  const localized = await BlogPage({ params: Promise.resolve({ slug, locale: "pt" }) });
  assert.match(english.props.page.sections[0].body, /access still depends on road and weather conditions/);
  assert.doesNotMatch(english.props.page.sections[2].body, /Skardu is safe/);
  assert.deepEqual(localized.props.page.sections, getSeoPageBySlug(slug, "blog").sections);
});

test("Portuguese and Turkish Baltoro weather guidance translates guide decisions without inventing a patient", async () => {
  const page = getSeoPageBySlug("baltoro-glacier", "trek");
  const english = page.sections[2].body;
  for (const [locale, wrong] of [["pt", "paciente"], ["tr", "hasta rehberi"]]) {
    const translation = loadTranslation(locale, []);
    const weather = translation.dictionary[english];
    assert.ok(weather && !weather.toLowerCase().includes(wrong));
    const metadata = await generateMetadata({ params: Promise.resolve({ locale, path: ["treks", "baltoro-glacier"] }) });
    assert.equal(metadata.description, translation.dictionary[page.metaDescription]);
    assert.match(metadata.title, /\| Katpana Desert Tour$/);
  }
});
