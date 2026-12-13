import { parse } from "csv-parse/sync";
import snapshot from "../../data/pokemon.json" with { type: "json" };

export const snapshotRevision = "5787c890a4d0650e4c624bf1d17e5e7286b4500c";
export const bundledCatalog = snapshot;
const bundledNames = new Map(snapshot.map(({ id, name }) => [id, name]));
const repository = "PokeAPI/pokeapi";

async function request(url: string) {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("PokéAPI dataset returned HTTP " + response.status);
  return response;
}

type Row = Record<string, string>;

async function table(revision: string, name: string, columns: string[]): Promise<Row[]> {
  const url = "https://raw.githubusercontent.com/" + repository + "/" + revision + "/data/v2/csv/" + name + ".csv";
  const csv = await (await request(url)).text();
  const rows: Row[] = parse(csv, { columns: true, skip_empty_lines: true, bom: true });
  if (!rows.length || columns.some(column => !(column in rows[0]))) {
    throw new Error("Unexpected data in " + name);
  }
  return rows;
}

export async function fetchLatestCatalog() {
  const response = await request("https://api.github.com/repos/" + repository + "/commits/master");
  const { sha } = await response.json();
  if (typeof sha !== "string" || !/^[0-9a-f]{40}$/.test(sha)) throw new Error("Missing dataset revision");
  if (sha === snapshotRevision) return bundledCatalog;

  // Read one revision so a change during the refresh cannot mix old and new tables.
  const [pokemon, species, speciesNames, forms, formNames] = await Promise.all([
    table(sha, "pokemon", ["id", "species_id", "identifier", "is_default"]),
    table(sha, "pokemon_species", ["id", "identifier"]),
    table(sha, "pokemon_species_names", ["pokemon_species_id", "local_language_id", "name"]),
    table(sha, "pokemon_forms", ["id", "pokemon_id", "is_default", "form_identifier"]),
    table(sha, "pokemon_form_names", ["pokemon_form_id", "local_language_id", "form_name", "pokemon_name"]),
  ]);

  const names = new Map(species.map(row => [row.id, ""]));
  for (const row of speciesNames) {
    if (row.local_language_id === "11" && row.name) names.set(row.pokemon_species_id, row.name);
  }
  const defaultForms = new Map(forms.filter(row => row.is_default === "1").map(row => [row.pokemon_id, row]));
  const labels = new Map(formNames.filter(row => row.local_language_id === "11")
    .map(row => [row.pokemon_form_id, row.pokemon_name || row.form_name]));

  const nameCounts = new Map<string, number>();
  const ids = new Set<number>();
  const entries = pokemon.map(row => {
    const id = Number(row.id);
    let name = names.get(row.species_id);
    if (name === undefined || !Number.isSafeInteger(id) || id <= 0 || ids.has(id) || !row.identifier) {
      throw new Error("Invalid Pokémon record " + row.id);
    }
    ids.add(id);
    if (name && row.is_default === "0") {
      const form = defaultForms.get(row.id);
      const label = form && labels.get(form.id);
      if (!label || label === name) {
        name = bundledNames.get(id) ?? name + "（別フォルム・" + id + "）";
      } else {
        name = label.includes(name) ? label : name + "（" + label + "）";
      }
    }
    if (!name || /[a-zA-Z]{2,}/.test(name)) {
      name = bundledNames.get(id) ?? "名称未登録（" + id + "）";
    }
    nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
    return { id, name };
  });
  // 同じ日本語名を持つフォルムは同梱の表記で区別する。
  return entries.sort((a, b) => a.id - b.id).map(({ id, name }) => {
    if (nameCounts.get(name)! > 1) name = bundledNames.get(id) ?? name + "（" + id + "）";
    return { id, name };
  });
}
