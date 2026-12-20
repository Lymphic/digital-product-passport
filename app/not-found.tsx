import Link from "next/link";

import { BrandMark } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <main className="not-found">
      <BrandMark size={48} />
      <p className="section-label">Ошибка 404</p>
      <h1>Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь к паспорту программного продукта.</p>
      <Link className="button button--primary" href="/">
        Открыть паспорт
      </Link>
    </main>
  );
}
