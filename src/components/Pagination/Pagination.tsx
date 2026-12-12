import Link from "@/components/Loading/NavigationLink";
import { listHref, type ListPath } from "@/app/lib/catalog";
import style from "./Pagination.module.css";

type Props = { path: ListPath; query: string; page: number; totalPages: number };

export default function Pagination({ path, query, page, totalPages }: Props) {
  if (totalPages < 2) return null;
  const controls = [
    { label: "最初", target: 1, disabled: page === 1 },
    { label: "前へ", target: page - 1, disabled: page === 1 },
    { label: "次へ", target: page + 1, disabled: page === totalPages },
    { label: "最後", target: totalPages, disabled: page === totalPages },
  ];
  function control({ label, target, disabled }: typeof controls[number]) {
    return disabled ? <span aria-disabled="true">{label}</span> :
      <Link href={listHref(path, query, target)} prefetch={false}>{label}</Link>;
  }
  return (
    <nav className={style.pagination} aria-label="ページ切り替え">
      {control(controls[0])}{control(controls[1])}
      <span>{page} / {totalPages}</span>
      {control(controls[2])}{control(controls[3])}
    </nav>
  );
}
