
import { MessageCircle, Sparkles, UsersRound } from "lucide-react";

export default function ClubHero() {
  const scrollToPosts = () => {
    document.getElementById("club-posts")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <section className="relative mb-8 overflow-hidden rounded-[28px] bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8] p-6 text-white shadow-xl sm:p-10">
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />

      <div className="relative z-10 max-w-2xl">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-100">
          <Sparkles size={16} />
          Сообщество ZEO
        </div>

        <h1 className="mb-4 text-3xl font-black tracking-tight sm:text-5xl">
          Клуб ZEO —
          <br />
          <span className="text-cyan-300">
            территория общения
          </span>
        </h1>

        <p className="mb-7 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
          Общайся, делись опытом, задавай вопросы и находи
          единомышленников. Здесь каждый может поделиться
          своей историей.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={scrollToPosts}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-[#142e61] shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            <MessageCircle size={18} />
            Смотреть обсуждения
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white">
            <UsersRound size={18} />
            Сообщество Беларуси
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-8 right-10 hidden opacity-20 lg:block">
        <UsersRound size={190} strokeWidth={0.8} />
      </div>
    </section>
  );
}
