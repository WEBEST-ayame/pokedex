import { getCatalog } from "../../lib/get-catalog";
import Link from "@/components/Loading/NavigationLink";
import { notFound } from "next/navigation";
import { artwork, detailHref, listHref, readQuery, type Query } from "../../lib/catalog";
import { getDetails } from "../../lib/pokeapi";
import PokemonImage from "@/components/Card/PokemonImage";
import Container from "@/components/container/Container";
import style from "./page.module.css";
import footerStyle from "@/components/Footer/Footer.module.css";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export default async function PokemonDetail({ params, searchParams }: Props) {
  const { id } = await params;
  const catalog = await getCatalog();
  const index = catalog.findIndex(entry => String(entry.id) === id);
  if (index < 0) notFound();
  const paramsForReturn = await searchParams;
  const path = paramsForReturn.from === "search" ? "/search" : "/pokemon";
  const { page, q } = readQuery(paramsForReturn);
  const pokemon = catalog[index];
  const details = await getDetails(pokemon.id);
  const prev = catalog[index - 1];
  const next = catalog[index + 1];

  return (
    <Container>
      <div className={style.wrapper}>
        <div className={style.mainContent}>
          <div className={style.imageWrap}>
            <PokemonImage key={id} src={artwork(pokemon.id)} alt={pokemon.name} size={475} />
          </div>
          <div className={style.textContent}>
            <div className={style.number}>No.{id.padStart(5, "0")}</div>
            <h2>{pokemon.name}</h2>
            <p>分類：{details.genus}</p>
            <p>タイプ：{details.types}</p>
            <p>高さ：{details.height}m</p>
            <p>重さ：{details.weight}kg</p>
            <p>特性：{details.ability}<br />{details.abilityDescription}</p>
          </div>
          {prev && <Link href={detailHref(prev.id, path, q, page)} prefetch={false}
            aria-label={"前のポケモン：" + prev.name}
            className={style.pageTransitionButton + " " + style.prevButton}>←</Link>}
          {next && <Link href={detailHref(next.id, path, q, page)} prefetch={false}
            aria-label={"次のポケモン：" + next.name}
            className={style.pageTransitionButton + " " + style.nextButton}>→</Link>}
        </div>
      </div>
      <Link className={footerStyle.footerButton} href={listHref(path, q, page)}>
        {path === "/search" ? "検索結果へ" : "一覧へ"}
      </Link>
    </Container>
  );
}
