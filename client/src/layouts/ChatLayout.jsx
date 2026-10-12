import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

export default function ChatLayout({ children }) {
  return (
    <div className="
      flex
      h-dvh
      min-h-0
      flex-col
      overflow-hidden
    ">
      {/* Шапка остаётся сверху */}
      <div className="z-30 flex-none">
        <Header />
      </div>

      {/* Контент занимает оставшуюся высоту окна */}
      <div className="
        relative
        flex
        min-h-0
        w-full
        flex-1
        flex-col
        overflow-hidden
      ">
        {children}
      </div>
    </div>
  );
}
