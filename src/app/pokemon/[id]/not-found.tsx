import Link from "next/link";

export default function NotFound() {
  return (
    <section className="feedback">
      <h2>この番号のポケモンは見つかりませんでした。</h2>
      <Link href="/search">名前で検索する</Link>
    </section>
  );
}
