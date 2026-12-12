type Resource = { name: string; url: string };
type LocalName = { language: Resource; name: string };
type Pokemon = {
  height: number;
  weight: number;
  species: Resource;
  types: { type: Resource }[];
  abilities: { ability: Resource }[];
};
type Species = { genera: { language: Resource; genus: string }[] };
type Ability = {
  names: LocalName[];
  flavor_text_entries: { language: Resource; flavor_text: string }[];
};

async function fetchData<T>(url: string): Promise<T> {
  const response = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("PokéAPI returned HTTP " + response.status);
  return response.json() as Promise<T>;
}

function nameInJapanese(names: LocalName[], fallback: string) {
  return names.find(item => item.language.name === "ja")?.name ?? fallback;
}

export async function getDetails(id: number) {
  const pokemon = await fetchData<Pokemon>("https://pokeapi.co/api/v2/pokemon/" + id);
  const firstAbility = pokemon.abilities[0]?.ability;
  const [species, types, ability] = await Promise.all([
    fetchData<Species>(pokemon.species.url),
    Promise.all(pokemon.types.map(async ({ type }) => {
      const data = await fetchData<{ names: LocalName[] }>(type.url);
      return nameInJapanese(data.names, type.name);
    })),
    firstAbility ? fetchData<Ability>(firstAbility.url) : undefined,
  ]);
  return {
    height: pokemon.height / 10,
    weight: pokemon.weight / 10,
    genus: species.genera.find(item => item.language.name === "ja")?.genus ?? "分類なし",
    types: types.join("、"),
    ability: ability ? nameInJapanese(ability.names, firstAbility.name) : "特性なし",
    abilityDescription: ability?.flavor_text_entries.find(item => item.language.name === "ja")?.flavor_text,
  };
}
