import { Helmet } from "react-helmet-async";
import MainLayout from "../layouts/MainLayout";
import { useSiteSettingsStore } from "../store/siteSettingsStore";

export default function Offer() {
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
        {/* =====================================================
            SEO
        ===================================================== */}

        <Helmet>
          <title>
            Публичная оферта | {siteName}
          </title>

          <meta
            name="description"
            content={`Публичная оферта сервиса ${siteName}.`}
          />

          <link
            rel="canonical"
            href={`${domain}/offer`}
          />

          <meta
            property="og:title"
            content={`Публичная оферта | ${siteName}`}
          />

          <meta
            property="og:description"
            content={`Публичная оферта сервиса ${siteName}.`}
          />

          <meta
            property="og:url"
            content={`${domain}/offer`}
          />

          <meta
            property="og:site_name"
            content={siteName}
          />
        </Helmet>


        <div className="mx-auto max-w-5xl px-4 py-10">

          <h1 className="mb-8 text-3xl font-bold">
            Публичная оферта
          </h1>


          <div className="space-y-6 rounded-2xl border bg-white p-8 leading-7 text-gray-700 shadow-sm">

            {/* 1 */}

            <section>
              <h2 className="mb-3 text-xl font-semibold">
                1. Общие положения
              </h2>

              <p>
                Настоящая публичная оферта определяет условия
                использования интернет-площадки{" "}
                <strong>{domain}</strong>.
                Используя сервис, пользователь подтверждает
                своё согласие с настоящей офертой.
              </p>
            </section>


            {/* 2 */}

            <section>
              <h2 className="mb-3 text-xl font-semibold">
                2. Предмет оферты
              </h2>

              <p>
                <strong>{domain}</strong> предоставляет
                пользователям техническую возможность размещать
                объявления о продаже товаров, недвижимости,
                транспортных средств и услуг, а также
                взаимодействовать с другими пользователями
                посредством встроенных инструментов сервиса.
              </p>
            </section>


            {/* 3 */}

            <section>
              <h2 className="mb-3 text-xl font-semibold">
                3. Статус сервиса
              </h2>

              <p>
                <strong>{domain}</strong> не является продавцом,
                покупателем, производителем либо посредником
                при заключении сделок.
                Все договорённости, расчёты и передача товара
                осуществляются непосредственно между пользователями.
              </p>
            </section>


            {/* 4 */}

            <section>
              <h2 className="mb-3 text-xl font-semibold">
                4. Права и обязанности пользователей
              </h2>

              <ul className="list-disc space-y-2 pl-6">
                <li>
                  указывать достоверную информацию;
                </li>

                <li>
                  не нарушать законодательство;
                </li>

                <li>
                  не размещать запрещённые товары и услуги;
                </li>

                <li>
                  уважительно общаться с другими пользователями;
                </li>

                <li>
                  соблюдать правила сервиса.
                </li>
              </ul>
            </section>


            {/* 5 */}

            <section>
              <h2 className="mb-3 text-xl font-semibold">
                5. Ограничение ответственности
              </h2>

              <p>
                Администрация{" "}
                <strong>{domain}</strong>{" "}
                не несёт ответственности за качество,
                безопасность, законность товаров и услуг,
                достоверность объявлений, а также за исполнение
                обязательств между пользователями.
              </p>
            </section>


            {/* 6 */}

            <section>
              <h2 className="mb-3 text-xl font-semibold">
                6. Модерация
              </h2>

              <p>
                Администрация вправе проверять объявления,
                отклонять, редактировать либо удалять материалы,
                нарушающие правила сервиса или требования
                законодательства.
              </p>
            </section>


            {/* 7 */}

            <section>
              <h2 className="mb-3 text-xl font-semibold">
                7. Изменение условий оферты
              </h2>

              <p>
                Администрация вправе в любое время изменять
                настоящую оферту.
                Новая редакция вступает в силу с момента её
                публикации на сайте{" "}
                <strong>{domain}</strong>,
                если иное не указано в документе.
              </p>
            </section>


            {/* 8 */}

            <section>
              <h2 className="mb-3 text-xl font-semibold">
                8. Контактная информация
              </h2>

              <p>
                По вопросам, связанным с настоящей офертой,
                пользователь может обратиться в службу поддержки{" "}
                <strong>{domain}</strong>{" "}
                через форму обратной связи или по адресу
                электронной почты, указанному в разделе
                «Контакты».
              </p>
            </section>

          </div>
        </div>
      </>
    </MainLayout>
  );
}