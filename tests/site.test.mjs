import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

// Runs Code.gs with small stand-ins for the Google services.
function backend({ secret = "test-secret", human = true } = {}) {
  const rows = [];
  const cache = new Map();
  const sheet = {
    getLastRow: () => rows.length,
    setFrozenRows() {},
    getRange: (row) => {
      const range = {
        setValues(values) { rows[row - 1] = values[0]; return range; },
        setFontWeight: () => range
      };
      return range;
    }
  };
  const context = vm.createContext({
    console: { error() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => secret }) },
    UrlFetchApp: { fetch: (url, { payload }) => ({
      getContentText: () => JSON.stringify({ success: human && payload.secret === secret && payload.response === "token" })
    }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v) }) },
    Utilities: { getUuid: () => "id" },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }), flush() {} },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }) }
  });
  vm.runInContext(read("apps-script/Code.gs"), context);
  return { rows, post: (parameter) => context.doPost({ parameter }) };
}

const good = {
  name: "Test Person", email: "test@example.com", company: "Example",
  jobTitle: "", task: "Search", message: "We would like to search our policies.",
  "cf-turnstile-response": "token"
};

test("saves a valid enquiry under a header row", () => {
  const { rows, post } = backend();
  assert.equal(post(good).ok, true);
  assert.equal(rows.length, 2);
  assert.equal(rows[0][2], "Name");
  assert.equal(rows[1][3], "'test@example.com");
});

test("rejects missing, invalid and oversized values", () => {
  const { rows, post } = backend();
  for (const change of [{ name: "" }, { email: "nope" }, { company: " " }, { task: "" }, { task: "x".repeat(51) },
    { message: "short" }, { message: "x".repeat(3001) }]) {
    assert.equal(post({ ...good, ...change }).ok, false, JSON.stringify(change).slice(0, 40));
  }
  assert.equal(rows.length, 0);
});

test("accepts every task offered in the form", () => {
  const list = read("site/index.html").match(/<select id="task".*?<\/select>/s)[0];
  const tasks = [...list.matchAll(/<option>([^<]+)/g)].map((match) => match[1]);
  assert.ok(tasks.length >= 5);
  const { post } = backend();
  for (const task of tasks) assert.equal(post({ ...good, task }).ok, true, task);
});

test("spam trap saves nothing", () => {
  const { rows, post } = backend();
  post({ ...good, website: "http://spam.example" });
  assert.equal(rows.length, 0);
});

test("saves nothing unless the human check passes", () => {
  for (const [options, change, error] of [
    [{ human: false }, {}, "human"],
    [{}, { "cf-turnstile-response": "" }, "human"],
    [{ secret: null }, {}, "failed"]
  ]) {
    const { rows, post } = backend(options);
    assert.equal(post({ ...good, ...change }).error, error);
    assert.equal(rows.length, 0);
  }
});

test("formulas are stored as text", () => {
  const { rows, post } = backend();
  post({ ...good, name: "=1+1" });
  assert.equal(rows[1][2], "'=1+1");
});

test("stops after the hourly limit", () => {
  const { rows, post } = backend();
  for (let i = 0; i < 35; i++) post(good);
  assert.equal(rows.length, 31);
});

test("every local link and file on the site exists", () => {
  for (const page of readdirSync(new URL("site/", root)).filter((f) => f.endsWith(".html"))) {
    for (const [, link] of read(`site/${page}`).matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:)/.test(link)) continue;
      const [path, id] = link.replace("/private-ai-models/", "").replace(/^\.\//, "").split("#");
      const file = path || (link.startsWith("#") ? page : "index.html");
      assert.ok(existsSync(new URL(`site/${file}`, root)), `${page}: ${link}`);
      if (id) assert.ok(read(`site/${file}`).includes(`id="${id}"`), `${page}: ${link}`);
    }
  }
});
