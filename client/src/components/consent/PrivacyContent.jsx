
import { useSiteSettingsStore } from "../../store/siteSettingsStore";
import {
  CURRENT_CONSENT_VERSION,
  CURRENT_CONSENT_DATE,
} from "../../config/consent";

export default function PrivacyContent() {
  const settings = useSiteSettingsStore((state) => state.settings);

  const domain =
    settings?.domain?.trim()?.replace(/\/+$/, "") ||
    "https://zeo.by";

  return (
    <article className="w-full max-w-4xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
        Политика обработки персональных данных
      </h1>

      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <div>
          <div className="text-sm font-semibold text-gray-800">
            Редакция политики № {CURRENT_CONSENT_VERSION}
          </div>

          <div className="mt-1 text-xs text-gray-500">
            Дата редакции: {CURRENT_CONSENT_DATE}
          </div>
        </div>
      </div>

      <div className="space-y-4 text-sm sm:text-base leading-relaxed text-gray-700">
        <p>
          Настоящая политика обработки персональных данных регулирует
          порядок сбора, хранения и использования персональных данных
          пользователей сервиса {domain}.
        </p>

        <h2 className="pt-3 text-lg font-semibold text-gray-900">
          1. Общие положения
        </h2>

        <p>
          Используя сайт {domain}, пользователь подтверждает свое
          согласие с условиями настоящей политики.
        </p>

        <h2 className="pt-3 text-lg font-semibold text-gray-900">
          2. Какие данные мы собираем
        </h2>

        <p>Мы можем обрабатывать следующие данные:</p>

        <ul className="list-disc space-y-1 pl-6">
          <li>имя пользователя;</li>
          <li>адрес электронной почты;</li>
          <li>номер телефона;</li>
          <li>информацию об объявлениях;</li>
          <li>данные, необходимые для работы сервиса.</li>
        </ul>

        <h2 className="pt-3 text-lg font-semibold text-gray-900">
          3. Использование данных
        </h2>

        <p>
          Персональные данные используются для регистрации,
          связи пользователей, размещения объявлений и улучшения
          работы сервиса.
        </p>

        <h2 className="pt-3 text-lg font-semibold text-gray-900">
          4. Защита данных
        </h2>

        <p>
          {domain} принимает необходимые меры для защиты
          персональной информации пользователей.
        </p>
      </div>
    </article>
  );
}
