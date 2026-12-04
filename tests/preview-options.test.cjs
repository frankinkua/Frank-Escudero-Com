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

  const variations = ["a1", "a2", "a3"].map((id) => ({
    id,
    html: fs.readFileSync(path.join(root, "preview", id, "index.html"), "utf8"),
  }));

  const profileBanned = [
    /frankfurt/i,
    /relocat/i,
    /willing to move/i,
    /\bhiring\b/i,
    /\bhire\b/i,
    /job-seek/i,
    /open to relocation/i,
    /\bcto\b/i,
    /beir[aä]t/i,
  ];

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

  for (const page of variations) {
    it(`variation ${page.id} is a story profile without a location pitch`, () => {
      const text = page.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      assert.match(text, /I solve problems and design artificial brains since 1996/);
      assert.match(text, /Santa/);
      assert.match(text, /17 countries|seventeen countries/i);
      assert.match(text, /Ukraine/);
      assert.match(text, /InkuA/);
      assert.match(text, /2019/);
      assert.match(text, /Placeholder/);
      assert.match(page.html, /id="films"/);
      assert.match(page.html, /frank@inkua\.eu/);
      assert.match(
        page.html,
        /Sources, references and further information available on request — ideally face-to-face\./,
      );
      assert.doesNotMatch(page.html, /<script/i);
      assert.doesNotMatch(page.html, /<iframe/i);
      assert.doesNotMatch(page.html, /autoplay/i);
      assert.equal((page.html.match(/<h1[\s>]/g) || []).length, 1);
      for (const pattern of [...banned, ...profileBanned]) {
        assert.doesNotMatch(page.html, pattern, pattern.toString());
      }
      assert.doesNotMatch(page.html, /\d{7,}/);
    });
  }

  const voices = ["a3-1", "a3-2", "a3-3"].map((id) => ({
    id,
    html: fs.readFileSync(path.join(root, "preview", id, "index.html"), "utf8"),
  }));

  for (const page of voices) {
    it(`voice ${page.id} inspires without a sales pitch`, () => {
      const text = page.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      assert.match(text, /I solve problems and design artificial brains since 1996/);
      assert.match(text, /Ukraine/);
      assert.match(text, /InkuA/);
      assert.match(text, /Placeholder/);
      assert.match(text, /Write to me/);
      assert.match(page.html, /id="films"/);
      assert.match(page.html, /frank@inkua\.eu/);
      assert.doesNotMatch(page.html, /Sources, references/);
      assert.doesNotMatch(text, /180M|Santander|Forbes|hire me|consulting/i);
      assert.doesNotMatch(page.html, /<script/i);
      assert.doesNotMatch(page.html, /autoplay/i);
      assert.equal((page.html.match(/<h1[\s>]/g) || []).length, 1);
      for (const pattern of [...banned, ...profileBanned]) {
        assert.doesNotMatch(page.html, pattern, pattern.toString());
      }
    });
  }
});
