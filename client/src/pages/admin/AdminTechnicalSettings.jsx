import { useEffect, useState } from "react";
import axios from "../../api/axios";
import { ShieldCheck, Smartphone, Mail, Save, LoaderCircle } from "lucide-react";

export default function AdminTechnicalSettings() {
  const [smsLoginEnabled, setSmsLoginEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await axios.get("/settings");

        setSmsLoginEnabled(data.smsLoginEnabled !== false);
      } catch (err) {
        console.error("Ошибка загрузки технических настроек:", err);

        setError(
          err.response?.data?.message ||
            "Не удалось загрузить технические настройки"
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const { data } = await axios.put("/settings", {
        smsLoginEnabled,
      });

      setSmsLoginEnabled(data.smsLoginEnabled !== false);
      setSuccess("Технические настройки успешно сохранены");
    } catch (err) {
      console.error("Ошибка сохранения технических настроек:", err);

      setError(
        err.response?.data?.message ||
          "Не удалось сохранить настройки. Проверьте права администратора."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-10 text-gray-500">
        <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
        Загрузка технических настроек...
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Технические настройки сайта
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Управление способом авторизации пользователей.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ShieldCheck size={25} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold text-gray-900">
              Подтверждение входа по SMS
            </h3>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Если функция включена, после ввода email и пароля
              пользователь должен подтвердить вход кодом из SMS.
              Если выключена, вход выполняется по email и паролю.
            </p>

            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-gray-50 p-4">
              <div className="flex items-center gap-3">
                <Smartphone
                  size={21}
                  className={
                    smsLoginEnabled
                      ? "text-green-600"
                      : "text-gray-400"
                  }
                />

                <div>
                  <p className="font-medium text-gray-900">
                    Вход по SMS
                  </p>

                  <p className="text-sm text-gray-500">
                    {smsLoginEnabled ? "Включён" : "Отключён"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={smsLoginEnabled}
                aria-label="Включить или отключить вход по SMS"
                onClick={() => {
                  setSmsLoginEnabled((current) => !current);
                  setSuccess("");
                  setError("");
                }}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  smsLoginEnabled ? "bg-green-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    smsLoginEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <Mail className="mt-0.5 shrink-0 text-blue-600" size={20} />

              <div className="text-sm text-blue-900">
                <p className="font-semibold">
                  Подтверждение email остаётся обязательным
                </p>

                <p className="mt-1">
                  Переключатель управляет только дополнительным SMS-кодом.
                  Проверка подтверждения email при входе не отключается.
                </p>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Сохранение..." : "Сохранить настройки"}
          </button>
        </div>
      </div>
    </section>
  );
}