export default function Loading() {
  return (
    <div className="page-loading" role="status">
      <span aria-hidden="true" className="page-spinner" />
      <span className="sr-only">読み込み中です。</span>
    </div>
  );
}
