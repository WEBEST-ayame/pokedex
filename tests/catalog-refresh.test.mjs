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

test("日本語名がない間は識別子を使い、登録後は日本語名を取り込む", async t => {
  const tables = {
    ...records,
    pokemon: records.pokemon + "\n25,25,pikachu,1\n10158,25,pikachu-starter,0",
    pokemon_species: records.pokemon_species + "\n25,pikachu",
    pokemon_species_names: "pokemon_species_id,local_language_id,name\n1,11,フシギダネ\n25,11,ピカチュウ",
    pokemon_forms: records.pokemon_forms + "\n40,10158,1,starter",
  };
  mockRevision(t, tables);
  const names = async () => new Map((await fetchLatestCatalog()).map(({ id, name }) => [id, name]));
  const before = await names();
  assert.equal(before.get(2000), "new-mon");
  assert.equal(before.get(10158), "ピカチュウ（starter）");

  tables.pokemon_species_names += "\n2000,11,テストモン";
  tables.pokemon_form_names += "\n40,11,相棒,";
  const after = await names();
  assert.equal(after.get(2000), "テストモン");
  assert.equal(after.get(10158), "ピカチュウ（相棒）");
});
