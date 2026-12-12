import assert from "node:assert/strict";
import test from "node:test";
import { getDetails } from "../src/app/lib/pokeapi.ts";

test("上流の一時障害を該当なしにせず、再試行で同じ個体を表示する", async t => {
  const base = "https://pokeapi.co/api/v2/";
  const pokemon = base + "pokemon/10034";
  const species = base + "pokemon-species/6/";
  const type = base + "type/10/";
  const ability = base + "ability/181/";
  const ja = { language: { name: "ja" } };
  const responses = {
    [pokemon]: { height: 17, weight: 1105, species: { url: species },
      types: [{ type: { name: "fire", url: type } }], abilities: [{ ability: { name: "tough-claws", url: ability } }] },
    [species]: { genera: [{ ...ja, genus: "かえんポケモン" }] },
    [type]: { names: [{ ...ja, name: "ほのお" }] },
    [ability]: { names: [{ ...ja, name: "かたいツメ" }], flavor_text_entries: [] },
  };
  let attempts = 0;
  const request = t.mock.method(globalThis, "fetch", async url => {
    if (url === pokemon && ++attempts === 1) return new Response(null, { status: 503 });
    return Response.json(responses[url]);
  });
  await assert.rejects(getDetails(10034), /503/);
  const result = await getDetails(10034);
  assert.equal(result.weight, 110.5);
  assert.equal(result.ability, "かたいツメ");
  assert.equal(result.types, "ほのお");
  assert.equal(request.mock.callCount(), 5);
});
