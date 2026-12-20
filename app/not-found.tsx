import Link from "next/link";

import { BrandMark } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <main className="not-found">
      <BrandMark size={48} />
      <span className="eyebrow">Ошибка 404</span>
      <h1>Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь к паспорту программного продукта.</p>
      <Link className="button button--dark" href="/">
        Открыть паспорт
      </Link>
    </main>
  );
}
