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
