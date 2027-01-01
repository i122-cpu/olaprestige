import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const menu = read("../menu.html");
const worker = read("../worker.js");
const manifest = JSON.parse(read("../manifest.json"));
const staticServiceWorker = read("../sw.js");

const catalogMatch = worker.match(/const CATALOG = \[([\s\S]*?)\n\];/);
assert.ok(catalogMatch, "Worker CATALOG array must exist.");
const catalogEntries = [...catalogMatch[1].matchAll(/\{id:"([^"]+)",nameFr:"[^"]+",nameEn:"[^"]+",price:(\d+),img:/g)];
const catalog = new Map(catalogEntries.map((entry) => [entry[1], Number(entry[2])]));
assert.equal(catalog.size, catalogEntries.length, "Worker catalogue contains duplicate product IDs.");

const checked = [];
const cards = [...menu.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
for (const card of cards) {
  const id = card.match(/\bdata-id=["']([^"']+)["']/)?.[1];
  if (!id) continue;

  if (/onclick=["']addToCart\(this\)["']/.test(card)) {
    const price = Number(card.match(/\bdata-price=["'](\d+)["']/)?.[1]);
    assert.ok(catalog.has(id), `Menu product "${id}" is missing from the server order catalogue.`);
    assert.equal(catalog.get(id), price, `Menu/catalogue price mismatch for "${id}".`);
    checked.push(id);
    continue;
  }

  if (/onclick=["']addDrinkToCart\(this\)["']/.test(card)) {
    const select = card.match(/<select\b[^>]*class=["'][^"']*drink-price-select[^"']*["'][\s\S]*?<\/select>/)?.[0] || "";
    const prices = [...select.matchAll(/<option\b[^>]*value=["'](\d+)["']/g)].map((match) => Number(match[1]));
    assert.ok(prices.length, `Drink "${id}" must expose at least one selectable price.`);
    for (const price of prices) {
      const variantId = `${id}-${price}`;
      assert.ok(catalog.has(variantId), `Drink variant "${variantId}" is missing from the server order catalogue.`);
      assert.equal(catalog.get(variantId), price, `Drink price mismatch for "${variantId}".`);
      checked.push(variantId);
    }
    continue;
  }

  if (/onclick=["']addFishToCart\(this\)["']/.test(card)) {
    const select = card.match(/<select\b[^>]*class=["'][^"']*fish-select[^"']*["'][\s\S]*?<\/select>/)?.[0] || "";
    const sides = new Map([["Akassa","akassa"],["Couscous","couscous"],["Riz","riz"],["Pâte rouge","pterouge"],["Piron","piron"]]);
    const values = [...select.matchAll(/<option\b[^>]*value=["']([^"']+)["']/g)].map((match) => match[1]);
    assert.ok(values.length, `Fish product "${id}" must require an accompaniment.`);
    const price = Number(card.match(/\bdata-price=["'](\d+)["']/)?.[1]);
    for (const side of values) {
      const suffix = sides.get(side);
      assert.ok(suffix, `Unknown fish accompaniment "${side}".`);
      const variantId = `${id}-${suffix}`;
      assert.ok(catalog.has(variantId), `Fish variant "${variantId}" is missing from the server order catalogue.`);
      assert.equal(catalog.get(variantId), price, `Fish price mismatch for "${variantId}".`);
      checked.push(variantId);
    }
  }
}

function embeddedString(name) {
  const expression = new RegExp(`const ${name}\\s*=\\s*("(?:\\\\.|[^"\\\\])*");`);
  const match = worker.match(expression);
  assert.ok(match, `Worker constant ${name} must exist as a string literal.`);
  return JSON.parse(match[1]);
}

const embeddedManifest = JSON.parse(embeddedString("PWA_MANIFEST_JSON"));
assert.deepEqual(embeddedManifest, manifest, "manifest.json and the Worker-served PWA manifest must stay identical.");

const embeddedServiceWorker = embeddedString("PWA_SERVICE_WORKER");
const cacheName = (source, label) => {
  const match = source.match(/CACHE_NAME\s*=\s*["']([^"']+)["']/);
  assert.ok(match, `${label} must define CACHE_NAME.`);
  return match[1];
};
assert.equal(
  cacheName(staticServiceWorker, "sw.js"),
  cacheName(embeddedServiceWorker, "Worker PWA service worker"),
  "sw.js and the Worker-served service worker must use the same cache revision."
);

assert.equal(manifest.background_color, "#11110F");
assert.equal(manifest.theme_color, "#11110F");
console.log(`OlaPrestige checks passed: ${checked.length} orderable menu variants, manifest sync and service-worker cache sync.`);
