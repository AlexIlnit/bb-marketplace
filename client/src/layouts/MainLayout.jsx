import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

import CookieBanner from "../components/cookies/CookieBanner";
import CookieSettingsModal from "../components/cookies/CookieSettingsModal";
import CookieFloatingButton from "../components/cookies/CookieFloatingButton";
import SupportWidget from "../components/support/SupportWidget";

export default function MainLayout({ children }) {
  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden">
      <Header />

      <main
        className="
          w-full
          max-w-7xl
          min-w-0
          mx-auto
          px-3
          sm:px-4
          overflow-x-hidden
        "
      >
        {children}
      </main>

      <Footer />

      <CookieBanner />
      <CookieSettingsModal />
      <CookieFloatingButton />
      <SupportWidget />
    </div>
  );
}