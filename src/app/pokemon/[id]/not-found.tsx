import Link from "@/components/Loading/NavigationLink";

export default function NotFound() {
  return (
    <section className="feedback">
      <h2>この番号のポケモンは見つかりませんでした。</h2>
      <Link href="/search">名前で検索する</Link>
    </section>
  );
}
