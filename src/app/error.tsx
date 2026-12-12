"use client";

import { useState } from "react";
import Loading from "@/components/Loading/Loading";

export default function ErrorPage() {
  const [retrying, setRetrying] = useState(false);
  return (
    <section className="feedback" role="alert">
      <h2>データを取得できませんでした。</h2>
      <p>通信状況を確認して、もう一度お試しください。</p>
      <button type="button" disabled={retrying} onClick={() => {
        setRetrying(true);
        window.location.reload();
      }}>再試行</button>
      {retrying && <Loading />}
    </section>
  );
}
