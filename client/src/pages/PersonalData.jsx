import { Helmet } from "react-helmet-async";
import MainLayout from "../layouts/MainLayout";
import { useSiteSettingsStore } from "../store/siteSettingsStore";

export default function PersonalData() {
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
        <title>{`Согласие на обработку персональных данных | ${siteName}`}</title>
        <meta
          name="description"
          content={`Согласие пользователя на обработку персональных данных сервиса ${siteName}.`}
        />
      </Helmet>

      <div className="max-w-5xl mx-auto px-4 py-10">

        <h1 className="text-3xl font-bold mb-8">
          Согласие на обработку персональных данных
        </h1>

        <div className="bg-white rounded-2xl shadow-sm border p-8 space-y-6 text-gray-700 leading-7">

          <section>
            <h2 className="text-xl font-semibold mb-3">
              1. Общие положения
            </h2>

            <p>
              Настоящим пользователь свободно, своей волей и в своем
              интересе выражает согласие администрации сервиса
              <strong> {domain}</strong> на обработку своих персональных
              данных, предоставленных при регистрации, размещении
              объявлений и использовании функционала сайта.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              2. Какие данные обрабатываются
            </h2>

            <ul className="list-disc pl-6 space-y-2">
              <li>имя пользователя;</li>
              <li>адрес электронной почты;</li>
              <li>номер телефона;</li>
              <li>фотография профиля (при наличии);</li>
              <li>сведения из размещённых объявлений;</li>
              <li>IP-адрес и технические данные устройства;</li>
              <li>история обращений в службу поддержки.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              3. Цели обработки данных
            </h2>

            <ul className="list-disc pl-6 space-y-2">
              <li>регистрация и авторизация пользователя;</li>
              <li>размещение и публикация объявлений;</li>
              <li>обеспечение работы личного кабинета;</li>
              <li>обмен сообщениями между пользователями;</li>
              <li>повышение безопасности сервиса;</li>
              <li>рассмотрение обращений пользователей;</li>
              <li>исполнение требований законодательства.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              4. Срок действия согласия
            </h2>

            <p>
              Согласие действует в течение всего периода использования
              сервиса пользователем, а также до момента его отзыва,
              если иное не предусмотрено законодательством.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              5. Отзыв согласия
            </h2>

            <p>
              Пользователь вправе в любое время отозвать настоящее
              согласие, обратившись в службу поддержки {domain}.
              Отзыв согласия может повлечь невозможность дальнейшего
              использования отдельных функций сервиса.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              6. Подтверждение согласия
            </h2>

            <p>
              Устанавливая отметку при регистрации и нажимая кнопку
              «Зарегистрироваться», пользователь подтверждает, что
              ознакомился с настоящим документом, понимает его содержание
              и добровольно соглашается на обработку своих персональных
              данных.
            </p>
          </section>

        </div>

      </div>
    </>
    </MainLayout>
  );
}