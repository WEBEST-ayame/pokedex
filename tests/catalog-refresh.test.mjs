import assert from "node:assert/strict";
import test from "node:test";
import { bundledCatalog, fetchLatestCatalog, snapshotRevision } from "../src/app/lib/catalog-source.ts";
import { searchPokemon } from "../src/app/lib/catalog.ts";

const revision = "a".repeat(40);
const records = {
  pokemon: "id,species_id,identifier,is_default\n2000,2000,new-mon,1\n1,1,bulbasaur,1\n20001,2000,new-mon-blue,0",
  pokemon_species: "id,identifier\n1,bulbasaur\n2000,new-mon",
  pokemon_species_names: "pokemon_species_id,local_language_id,name\n1,11,新しい名前\n2000,11,テストモン",
  pokemon_forms: "id,pokemon_id,is_default,form_identifier\n30000,20001,1,blue",
  pokemon_form_names: "pokemon_form_id,local_language_id,form_name,pokemon_name\n30000,11,あおのすがた,",
};

function mockRevision(t, tables) {
  return t.mock.method(globalThis, "fetch", async url => {
    if (url === "https://api.github.com/repos/PokeAPI/pokeapi/commits/master") {
      return Response.json({ sha: revision });
    }
    const base = "https://raw.githubusercontent.com/PokeAPI/pokeapi/" + revision + "/data/v2/csv/";
    assert.ok(url.startsWith(base));
    const key = url.slice(base.length).replace(/\.csv$/, "");
    return tables[key] ? new Response(tables[key]) : new Response(null, { status: 503 });
  });
}

test("新しい個体・フォルム・改名を同じリビジョンのデータから取り込む", async t => {
  const requests = mockRevision(t, records);
  const latest = await fetchLatestCatalog();
  assert.deepEqual(latest, [
    { id: 1, name: "新しい名前" }, { id: 2000, name: "テストモン" },
    { id: 20001, name: "テストモン（あおのすがた）" },
  ]);
  assert.deepEqual(searchPokemon(latest, "てすともん").map(row => row.id), [2000, 20001]);
  assert.equal(requests.mock.callCount(), 6);
});

test("同梱版と同じリビジョンならCSVを取り直さない", async t => {
  const requests = t.mock.method(globalThis, "fetch", async () => Response.json({ sha: snapshotRevision }));
  assert.equal(await fetchLatestCatalog(), bundledCatalog);
  assert.equal(requests.mock.callCount(), 1);
});

test("一部の取得失敗や不完全な索引はキャッシュに渡さない", async t => {
  const tables = { ...records, pokemon_forms: "" };
  mockRevision(t, tables);
  await assert.rejects(fetchLatestCatalog(), /503/);
  tables.pokemon_forms = records.pokemon_forms;
  tables.pokemon = records.pokemon + "\n5000,5000,missing-species,1";
  await assert.rejects(fetchLatestCatalog(), /Invalid Pokémon record/);
});

test("同梱の図鑑に英語の識別子を表示しない", () => {
  for (const { name } of bundledCatalog) assert.doesNotMatch(name, /[a-z]|[A-Z]{2,}/);
  assert.deepEqual(searchPokemon(bundledCatalog, "相棒"), [
    { id: 10158, name: "ピカチュウ（相棒）" },
    { id: 10159, name: "イーブイ（相棒）" },
  ]);
});

test("更新時も未翻訳と同名のフォルムを日本語で区別する", async t => {
  mockRevision(t, {
    ...records,
    pokemon: records.pokemon + "\n10158,25,pikachu-starter,0\n10250,128,tauros-paldea-combat-breed,0\n10251,128,tauros-paldea-blaze-breed,0\n20002,25,pikachu-new,0",
    pokemon_species: records.pokemon_species + "\n25,pikachu\n128,tauros",
    pokemon_species_names: records.pokemon_species_names + "\n25,11,ピカチュウ\n128,11,ケンタロス",
    pokemon_forms: records.pokemon_forms + "\n40,10158,1,starter\n41,10250,1,combat\n42,10251,1,blaze",
    pokemon_form_names: records.pokemon_form_names + "\n41,11,パルデアのすがた,\n42,11,パルデアのすがた,",
  });
  const latest = await fetchLatestCatalog();
  assert.deepEqual(searchPokemon(latest, "ぴかちゅう").map(row => row.name),
    ["ピカチュウ（相棒）", "ピカチュウ（別フォルム・20002）"]);
  assert.deepEqual(searchPokemon(latest, "ケンタロス").map(row => row.name),
    ["ケンタロス（パルデアのすがた・コンバット種）", "ケンタロス（パルデアのすがた・ブレイズ種）"]);
});
