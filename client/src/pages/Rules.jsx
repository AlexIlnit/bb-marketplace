import { Helmet } from "react-helmet-async";
import MainLayout from "../layouts/MainLayout";
import { useSiteSettingsStore } from "../store/siteSettingsStore";

export default function Rules() {
  const settings = useSiteSettingsStore(
      (state) => state.settings
    );
   const siteName =
    settings?.siteName?.trim() || "ZEO";

  const domain =
    settings?.domain?.trim()?.replace(/\/+$/, "") ||
    "https://zeo.by";
  return (
    <MainLayout>
    <>
      <Helmet>
        <title>{`Правила размещения объявлений | ${siteName}`}</title>
        <meta
          name="description"
          content={`Правила публикации объявлений на ${siteName}.`}
        />
      </Helmet>

      <div className="max-w-5xl mx-auto px-4 py-10">

        <h1 className="text-3xl font-bold mb-8">
          Правила размещения объявлений
        </h1>

        <div className="bg-white rounded-2xl shadow-sm border p-8 space-y-8 text-gray-700 leading-7">

          <section>
            <h2 className="text-xl font-semibold mb-3">
              1. Общие требования
            </h2>

            <p>
              Размещая объявление на {domain}, пользователь подтверждает,
              что обладает правом распоряжаться товаром или услугой и несёт
              ответственность за достоверность всей опубликованной информации.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              2. Требования к объявлениям
            </h2>

            <ul className="list-disc pl-6 space-y-2">
              <li>Указывайте правдивое название товара или услуги.</li>
              <li>Добавляйте подробное описание без ложной информации.</li>
              <li>Используйте реальные фотографии товара.</li>
              <li>Указывайте актуальную стоимость.</li>
              <li>Выбирайте правильную категорию.</li>
              <li>Не размещайте одинаковые объявления несколько раз.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              3. Запрещается размещать
            </h2>

            <ul className="list-disc pl-6 space-y-2">
              <li>товары и услуги, запрещённые законодательством;</li>
              <li>оружие, боеприпасы и взрывчатые вещества;</li>
              <li>наркотические и психотропные вещества;</li>
              <li>поддельные документы и денежные знаки;</li>
              <li>контрафактную продукцию;</li>
              <li>объявления мошеннического характера;</li>
              <li>материалы, нарушающие авторские права;</li>
              <li>контент с оскорблениями, угрозами или ненормативной лексикой.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              4. Модерация объявлений
            </h2>

            <p>
              Все объявления могут проходить проверку модератора.
              Администрация вправе отклонить, скрыть или удалить объявление,
              если оно нарушает настоящие правила или требования
              законодательства.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              5. Ответственность пользователя
            </h2>

            <p>
              Пользователь самостоятельно несёт ответственность за содержание
              объявления, фотографии, цену, описание и последствия размещения
              информации на сервисе.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              6. Блокировка аккаунта
            </h2>

            <p>
              За систематические нарушения правил администрация вправе
              временно ограничить функциональность аккаунта либо полностью
              заблокировать пользователя без предварительного уведомления.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              7. Изменение правил
            </h2>

            <p>
              {domain} оставляет за собой право изменять настоящие правила.
              Новая редакция вступает в силу с момента публикации на сайте.
            </p>
          </section>

        </div>

      </div>
    </>
    </MainLayout>
  );
}