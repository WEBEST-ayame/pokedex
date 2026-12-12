"use client";

export default function ErrorPage() {
  return (
    <section className="feedback" role="alert">
      <h2>データを取得できませんでした。</h2>
      <p>通信状況を確認して、もう一度お試しください。</p>
      <button type="button" onClick={() => window.location.reload()}>再試行</button>
    </section>
  );
}
