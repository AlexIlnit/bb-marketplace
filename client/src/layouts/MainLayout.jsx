import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

import CookieBanner from "../components/cookies/CookieBanner";
import CookieSettingsModal from "../components/cookies/CookieSettingsModal";
import CookieFloatingButton from "../components/cookies/CookieFloatingButton";
import SupportWidget from "../components/support/SupportWidget";
import ConsentUpdateModal from "../components/consent/ConsentUpdateModal";
import BottomNavigation from "../components/navigation/BottomNavigation";
import UserPointsSync from "../components/UserPointsSync";
// import BottomHeader from "../components/layout/BottomHeader";

export default function MainLayout({ children }) {
  return (
    <div className="w-full min-w-0">
      <Header />
      <UserPointsSync />

      <main
        className="
          w-full
          max-w-7xl
          min-w-0
          mx-auto
          px-3
          sm:px-4
        "
      >
        {children}
      </main>

      <Footer />
      <BottomNavigation />

      <CookieBanner />
      <CookieSettingsModal />
      {/* <CookieFloatingButton /> */}
      <ConsentUpdateModal />
      {/* <BottomHeader /> */}
      <SupportWidget />
    </div>
  );
}