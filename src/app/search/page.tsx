import { getCatalog } from "../lib/get-catalog";
import Form from "next/form";
import { paginate, readQuery, searchPokemon, type Query } from "../lib/catalog";
import Card from "@/components/Card/Card";
import Container from "@/components/container/Container";
import Pagination from "@/components/Pagination/Pagination";
import style from "./page.module.css";

export default async function PokemonSearch({ searchParams }: { searchParams: Promise<Query> }) {
  const { q, page: requested } = readQuery(await searchParams);
  const results = q ? searchPokemon(await getCatalog(), q) : [];
  const { items, page, totalPages } = paginate(results, requested, 10);
  return (
    <Container>
      <Form action="/search" className={style.inputWrap} role="search">
        <label htmlFor="pokemon-name" className="sr-only">ポケモンの名前</label>
        <input key={q} id="pokemon-name" name="q" type="search" defaultValue={q}
          className={style.input} placeholder="ポケモンを検索" />
        <button type="submit" className={style.searchButton}>検索</button>
      </Form>
      <p className={style.note}>ひらがな・カタカナで名前の一部を入力できます。</p>
      {q && (items.length ? (
        <div className={style.resultBox}>
          <p role="status">{results.length}件見つかりました。</p>
          <Card data={items} path="/search" query={q} page={page} />
          <Pagination path="/search" query={q} page={page} totalPages={totalPages} />
        </div>
      ) : <p className={style.noData} role="status">結果が見つかりませんでした。</p>)}
    </Container>
  );
}
