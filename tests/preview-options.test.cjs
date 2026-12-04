"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const pages = ["a", "b", "c"].map((id) => ({
  id,
  html: fs.readFileSync(path.join(root, "preview", id, "index.html"), "utf8"),
}));
const live = fs.readFileSync(path.join(root, "index.html"), "utf8");

const banned = [
  /alexandra/i,
  /wagner/i,
  /asombro/i,
  /interpol/i,
  /\bfbi\b/i,
  /copes/i,
  /epstein/i,
  /\btrump\b/i,
  /forklift/i,
  /cannes/i,
  /\bsap\b/i,
  /low-?code/i,
  /tel:/i,
  /\bphone\b/i,
  /whatsapp/i,
  /bolivia/i,
  /\bfactory\b/i,
  /grandfather/i,
  /childhood/i,
];

describe("homepage design options", () => {
  it("leaves the live root homepage in place", () => {
    assert.match(live, /Quietly building/);
    assert.doesNotMatch(live, /preview\/a\//);
  });

  it("publishes the preview directory from the approved-file build", () => {
    const build = fs.readFileSync(path.join(root, "scripts/build.cjs"), "utf8");
    assert.match(build, /"preview"/);
  });

  for (const page of pages) {
    it(`option ${page.id} is a self-contained homepage draft`, () => {
      const text = page.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      assert.match(text, /I solve problems and design artificial brains since 1996/);
      assert.match(page.html, /frank@inkua\.eu/);
      assert.match(
        page.html,
        /Sources, references and further information available on request — ideally face-to-face\./,
      );
      assert.match(page.html, /InkuA/);
      assert.match(page.html, /Frankfurt am Main/);
      assert.match(page.html, /noindex/);
      assert.match(page.html, /<html lang="en">/);
      assert.doesNotMatch(page.html, /<script/i);
      assert.doesNotMatch(page.html, /https?:\/\/(?!inkua\.eu|setoff-project\.eu)/);
      assert.equal((page.html.match(/<h1[\s>]/g) || []).length, 1);
    });

    it(`option ${page.id} has no phone number and no excluded material`, () => {
      for (const pattern of banned) {
        assert.doesNotMatch(page.html, pattern, pattern.toString());
      }
      assert.doesNotMatch(page.html, /\d{7,}/);
      assert.doesNotMatch(page.html, /\+\d{2}/);
    });
  }
});
