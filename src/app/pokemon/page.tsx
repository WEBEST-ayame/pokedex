import { getCatalog } from "../lib/get-catalog";
import { paginate, readQuery, type Query } from "../lib/catalog";
import Card from "@/components/Card/Card";
import Pagination from "@/components/Pagination/Pagination";
import Container from "@/components/container/Container";

export default async function PokemonList({ searchParams }: { searchParams: Promise<Query> }) {
  const { page: requested } = readQuery(await searchParams);
  const { page, totalPages, items } = paginate(await getCatalog(), requested, 20);
  return (
    <Container>
      <Card data={items} path="/pokemon" query="" page={page} />
      <Pagination path="/pokemon" query="" page={page} totalPages={totalPages} />
    </Container>
  );
}
