"use client";

import { useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Loading from "@/components/Loading/Loading";
import { listHref } from "../lib/catalog";
import style from "./page.module.css";

export default function SearchForm({ q }: { q: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    startTransition(() => router.push(listHref("/search", query, 1)));
  }

  return (
    <>
      <form action="/search" method="get" onSubmit={submit} className={style.inputWrap} role="search">
        <label htmlFor="pokemon-name" className="sr-only">ポケモンの名前</label>
        <input id="pokemon-name" name="q" type="search" defaultValue={q}
          className={style.input} placeholder="ポケモンを検索" />
        <button type="submit" className={style.searchButton}>検索</button>
      </form>
      {pending && <Loading />}
    </>
  );
}
