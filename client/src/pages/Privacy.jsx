
import MainLayout from "../layouts/MainLayout";
import { Helmet } from "react-helmet-async";
import { useSiteSettingsStore } from "../store/siteSettingsStore";
import PrivacyContent from "../components/consent/PrivacyContent";

export default function Privacy() {
  const settings = useSiteSettingsStore((state) => state.settings);
  const siteName = settings?.siteName?.trim() || "ZEO";

  return (
    <MainLayout>
      <Helmet>
        <title>{`Политика обработки персональных данных | ${siteName}`}</title>
        <meta
          name="description"
          content={`Согласие пользователя на обработку персональных данных сервиса ${siteName}.`}
        />
      </Helmet>

      <div className="mx-auto max-w-4xl px-4 py-10">
        <PrivacyContent />
      </div>
    </MainLayout>
  );
}
