import Header from "../components/layout/Header";

export default function ChatLayout({ children }) {
  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden">
      {/* Резервируем полную высоту фиксированной шапки */}
      <div className="h-21 min-h-21 shrink-0 min-[750px]:h-16 min-[750px]:min-h-16">
        <Header />
      </div>

      {/* Контент начинается под шапкой */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
}