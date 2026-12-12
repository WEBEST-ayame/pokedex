"""Rebuild the Japanese search index from a pinned PokéAPI dataset."""
from collections import Counter
import csv
import io
import json
from pathlib import Path
from urllib.request import urlopen

REVISION = "5787c890a4d0650e4c624bf1d17e5e7286b4500c"
BASE = f"https://raw.githubusercontent.com/PokeAPI/pokeapi/{REVISION}/data/v2/csv/"
TARGET = Path(__file__).resolve().parents[1] / "src/data/pokemon.json"


def rows(table):
    with urlopen(BASE + table + ".csv", timeout=60) as response:
        return list(csv.DictReader(io.StringIO(response.read().decode("utf-8"))))


def build_index():
    species = {s["id"]: s["identifier"] for s in rows("pokemon_species")}
    species.update({r["pokemon_species_id"]: r["name"] for r in rows("pokemon_species_names")
                    if r["local_language_id"] == "11"})
    forms = {r["pokemon_id"]: r for r in rows("pokemon_forms") if r["is_default"] == "1"}
    names = {r["pokemon_form_id"]: r for r in rows("pokemon_form_names")
             if r["local_language_id"] == "11"}
    entries = []
    identifiers = {}
    for pokemon in sorted(rows("pokemon"), key=lambda r: int(r["id"])):
        name = species[pokemon["species_id"]]
        if pokemon["is_default"] == "0":
            form = forms.get(pokemon["id"], {})
            localized = names.get(form.get("id"), {})
            label = (localized.get("pokemon_name") or localized.get("form_name")
                     or form.get("form_identifier") or pokemon["identifier"])
            name = label if name in label and label != name else f"{name}（{label}）"
        identifiers[int(pokemon["id"])] = pokemon["identifier"]
        entries.append({"id": int(pokemon["id"]), "name": name})
    counts = Counter(row["name"] for row in entries)
    for row in entries:
        if counts[row["name"]] > 1:
            row["name"] += f'（{identifiers[row["id"]]}）'
    return entries


if __name__ == "__main__":
    entries = build_index()
    content = ",\n".join(json.dumps(row, ensure_ascii=False) for row in entries)
    TARGET.write_text("[\n" + content + "\n]\n", encoding="utf-8")
    print(f"{len(entries)} entries")
