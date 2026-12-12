import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../src/data/pokemon.json" with { type: "json" };
import { detailHref, listHref, paginate, readQuery, searchPokemon } from "../src/app/lib/catalog.ts";

test("かな・半角・空白を正規化し、該当なしと空検索を区別できる", () => {
  for (const q of [" とげぴー ", "トゲピー", "ﾄｹﾞﾋﾟｰ"]) {
    assert.deepEqual(searchPokemon(catalog, q).map(row => row.id), [175]);
  }
  assert.deepEqual(searchPokemon(catalog, "あいうえおかきくけこ"), []);
  assert.deepEqual(searchPokemon(catalog, " "), []);
});

test("別フォルムが個別の名前と個体IDで検索できる", () => {
  const results = searchPokemon(catalog, "りざーどん");
  for (const [id, name] of [[6, "リザードン"], [10034, "メガリザードンＸ"], [10035, "メガリザードンＹ"]]) {
    assert.equal(results.find(row => row.id === id)?.name, name);
  }
  assert.equal(new Set(catalog.map(row => row.id)).size, catalog.length);
  assert.equal(new Set(catalog.map(row => row.name)).size, catalog.length);
});

test("詳細から同じ検索語とページ番号に戻れる", () => {
  const href = detailHref(6, "/search", "りざーどん", 2);
  const details = new URL(href, "https://example.test");
  const { page, q } = readQuery(Object.fromEntries(details.searchParams));
  assert.equal(details.pathname, "/pokemon/6");
  assert.equal(details.searchParams.get("from"), "search");
  assert.equal(listHref("/search", q, page), "/search?q=" + encodeURIComponent("りざーどん") + "&page=2");
  assert.equal(detailHref(175, "/pokemon", "", 9), "/pokemon/175?page=9");
});

test("不正なページは先頭、最終ページを超えた場合は末尾を表示する", () => {
  for (const page of ["bad", "-1", "1.5", "0"]) assert.equal(readQuery({ page }).page, 1);
  assert.deepEqual(paginate([1, 2, 3], 99, 2), { page: 2, totalPages: 2, items: [3] });
  assert.deepEqual(paginate([], 2, 10), { page: 1, totalPages: 1, items: [] });
});
