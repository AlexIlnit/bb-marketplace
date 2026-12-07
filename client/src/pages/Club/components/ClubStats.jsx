
import { MessageCircle, Sparkles, UsersRound } from "lucide-react";

export default function ClubStats({ totalPosts = "0" }) {
  const stats = [
    {
      label: "Публикации",
      value: totalPosts,
      icon: MessageCircle,
    },
    {
      label: "Обсуждения",
      value: "Открыты для всех",
      icon: UsersRound,
    },
    {
      label: "Новые идеи",
      value: "Каждый день",
      icon: Sparkles,
    },
  ];

  return (
    <section className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
      {stats.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Icon size={20} />
          </div>

          <div className="text-xl font-black text-slate-900">
            {value}
          </div>

          <div className="mt-1 text-xs text-slate-500">
            {label}
          </div>
        </div>
      ))}
    </section>
  );
}
