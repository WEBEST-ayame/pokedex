import { catalog, paginate, readQuery, type Query } from "../lib/catalog";
import Card from "@/components/Card/Card";
import Pagination from "@/components/Pagination/Pagination";
import Container from "@/components/container/Container";

export default async function PokemonList({ searchParams }: { searchParams: Promise<Query> }) {
  const { page, totalPages, items } = paginate(catalog, readQuery(await searchParams).page, 20);
  return (
    <Container>
      <Card data={items} path="/pokemon" query="" page={page} />
      <Pagination path="/pokemon" query="" page={page} totalPages={totalPages} />
    </Container>
  );
}
