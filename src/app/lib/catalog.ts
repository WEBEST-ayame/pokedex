import entries from "../../data/pokemon.json" with { type: "json" };

export type Entry = { id: number; name: string };
export type Query = Record<string, string | string[] | undefined>;
export const catalog: readonly Entry[] = entries;

function normalize(text: string) {
  return text.trim().normalize("NFKC").toLowerCase().replace(/[ぁ-ゖ]/g, char =>
    String.fromCharCode(char.charCodeAt(0) + 0x60)
  );
}

export function searchPokemon(query: string) {
  const term = normalize(query);
  return term ? catalog.filter(entry => normalize(entry.name).includes(term)) : [];
}

export function readQuery(params: Query) {
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const page = Number(params.page);
  return { q, page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}

export function paginate<T>(items: readonly T[], requested: number, size: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(requested, totalPages);
  return { items: items.slice((page - 1) * size, page * size), page, totalPages };
}

export type ListPath = "/search" | "/pokemon";

export function listHref(path: ListPath, q: string, page: number) {
  const params = new URLSearchParams();
  if (path === "/search" && q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  return params.size ? path + "?" + params.toString() : path;
}

export function detailHref(id: number, path: ListPath, q: string, page: number) {
  const params = new URLSearchParams();
  if (path === "/search") params.set("from", "search");
  if (path === "/search" && q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  return "/pokemon/" + id + (params.size ? "?" + params.toString() : "");
}

export function artwork(id: number) {
  return "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/" + id + ".png";
}
