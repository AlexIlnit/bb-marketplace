import MainLayout from "../layouts/MainLayout";
import { Helmet } from "react-helmet-async";
import { useSiteSettingsStore } from "../store/siteSettingsStore";
export default function Terms() {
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
            <Helmet>
              <title>{`Пользовательское соглашение | ${siteName}`}</title>
              <meta
                name="description"
                content={`Согласие пользователя на обработку персональных данных сервиса ${siteName}.`}
              />
            </Helmet>
    <div className="max-w-4xl mx-auto px-4 py-10">

      <h1 className="text-3xl font-bold mb-6">
        Пользовательское соглашение
      </h1>


      <div className="space-y-4 text-gray-700">

        <p>
          Настоящее Пользовательское соглашение определяет правила
          использования сервиса {domain}.
        </p>


        <h2 className="text-xl font-semibold">
          1. Регистрация пользователя
        </h2>

        <p>
          Пользователь обязан предоставлять достоверную информацию
          при создании учетной записи.
        </p>


        <h2 className="text-xl font-semibold">
          2. Размещение объявлений
        </h2>

        <p>
          Пользователь самостоятельно несет ответственность за
          содержание размещенных объявлений.
        </p>


        <h2 className="text-xl font-semibold">
          3. Запрещенные действия
        </h2>

        <ul className="list-disc ml-6">
          <li>
            размещение запрещенных товаров;
          </li>

          <li>
            мошеннические действия;
          </li>

          <li>
            использование сервиса для нарушения законодательства.
          </li>
        </ul>


        <h2 className="text-xl font-semibold">
          4. Ответственность
        </h2>

        <p>
          Администрация {domain} оставляет за собой право
          удалять объявления, нарушающие правила сервиса.
        </p>


      </div>

    </div>
    </MainLayout>
  );
}