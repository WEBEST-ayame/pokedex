import Link from "@/components/Loading/NavigationLink";
import { artwork, detailHref, type Entry, type ListPath } from "@/app/lib/catalog";
import PokemonImage from "./PokemonImage";
import style from "./Card.module.css";

type Props = { data: Entry[]; path: ListPath; query: string; page: number };

export default function Card({ data, path, query, page }: Props) {
  return (
    <ul className={style.listWrap}>
      {data.map(pokemon => (
        <li key={pokemon.id}>
          <Link href={detailHref(pokemon.id, path, query, page)} prefetch={false}>
            <PokemonImage src={artwork(pokemon.id)} alt="" size={160} />
            <span className={style.pokeName}>{pokemon.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
