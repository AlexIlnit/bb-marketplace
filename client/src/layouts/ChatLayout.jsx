
import Header from "../components/layout/Header";

export default function ChatLayout({ children }) {
  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden">
      {/* Резервируем место под фиксированную шапку */}
      <div className="h-16 shrink-0 min-[750px]:h-16">
        {/* Header остаётся fixed и отображается поверх контента */}
        <Header />
      </div>

      {/* Контент начинается строго под шапкой */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
}
