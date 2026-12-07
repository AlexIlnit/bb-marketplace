
import { NavLink } from "react-router-dom";
import {
  Sparkles,
  UsersRound,
  ThumbsUp,
  ChevronRight,
} from "lucide-react";

export default function ClubSidebar({
  totalPosts = "0",
  onCreatePost,
}) {
  return (
    <aside className="space-y-5">
      {/* Создание публикации */}
      <div className="rounded-2xl bg-linear-to-br from-[#101d3b] to-[#1764d8] p-5 text-white shadow-lg">
        <Sparkles className="mb-3 text-cyan-300" size={25} />

        <h3 className="mb-2 text-lg font-black">
          Есть чем поделиться?
        </h3>

        <p className="mb-4 text-sm leading-6 text-blue-100">
          Твой опыт может помочь другим участникам сообщества.
        </p>

        <button
          type="button"
          onClick={onCreatePost}
          className="w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#142e61] transition hover:bg-blue-50"
        >
          Поделиться идеей
        </button>
      </div>

      {/* Информация о клубе */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <UsersRound className="text-blue-600" size={20} />
          <h3 className="font-black text-slate-900">
            Сообщество ZEO
          </h3>
        </div>

        <p className="text-sm leading-6 text-slate-500">
          Здесь можно задавать вопросы, делиться опытом,
          обсуждать покупки, автомобили, недвижимость,
          технологии.
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
          <span className="text-slate-500">
            Публикаций в клубе
          </span>

          <span className="font-black text-slate-900">
            {totalPosts}
          </span>
        </div>
      </div>

      {/* Правила */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <ThumbsUp className="text-emerald-500" size={20} />

          <h3 className="font-black text-slate-900">
            Правила клуба
          </h3>
        </div>

        <ul className="space-y-3 text-sm leading-5 text-slate-500">
          <li>• Уважай других участников.</li>
          <li>• Делись полезной и достоверной информацией.</li>
          <li>• Не размещай спам и мошеннические предложения.</li>
          <li>• Соблюдай правила ZEO.</li>
        </ul>
      </div>

      {/* Навигация */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 font-black text-slate-900">
          Другие разделы ZEO
        </h3>

        <div className="space-y-3 text-sm">
          <NavLink
            to="/trust"
            className="flex items-center justify-between text-slate-600 transition hover:text-blue-600"
          >
            Доверие и безопасность
            <ChevronRight size={16} />
          </NavLink>

          <NavLink
            to="/"
            className="flex items-center justify-between text-slate-600 transition hover:text-blue-600"
          >
            Доска объявлений
            <ChevronRight size={16} />
          </NavLink>
        </div>
      </div>
    </aside>
  );
}
