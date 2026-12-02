
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  UsersRound,
  MessageCircle,
  Heart,
  Plus,
  Search,
  TrendingUp,
  Clock,
  Car,
  Home,
  Smartphone,
  ShoppingBag,
  MapPin,
  Sparkles,
  ThumbsUp,
  MessageSquare,
  ChevronRight,
  Flame,
} from "lucide-react";

const categories = [
  { name: "Все обсуждения", icon: UsersRound, color: "text-blue-500" },
  { name: "Авто", icon: Car, color: "text-cyan-500" },
  { name: "Недвижимость", icon: Home, color: "text-emerald-500" },
  { name: "Технологии", icon: Smartphone, color: "text-violet-500" },
  { name: "Покупки", icon: ShoppingBag, color: "text-amber-500" },
  { name: "Жизнь в Беларуси", icon: MapPin, color: "text-rose-500" },
];

const posts = [
  {
    id: 1,
    author: "Александр",
    initials: "А",
    category: "Авто",
    title: "На что обратить внимание при покупке автомобиля с пробегом?",
    description:
      "Собрал небольшой список важных моментов, которые стоит проверить перед покупкой. Особенно если выбираете машину самостоятельно.",
    time: "15 минут назад",
    city: "Минск",
    likes: 24,
    comments: 12,
    color: "bg-blue-100 text-blue-700",
    popular: true,
  },
  {
    id: 2,
    author: "Мария",
    initials: "М",
    category: "Покупки",
    title: "Делимся находками: интересные вещи по хорошим ценам",
    description:
      "Предлагаю делиться интересными находками на ZEO. Иногда можно обнаружить действительно хорошие предложения!",
    time: "42 минуты назад",
    city: "Гродно",
    likes: 18,
    comments: 8,
    color: "bg-pink-100 text-pink-700",
  },
  {
    id: 3,
    author: "Дмитрий",
    initials: "Д",
    category: "Технологии",
    title: "Какой смартфон сегодня лучше выбрать до 1000 рублей?",
    description:
      "Интересно узнать ваше мнение. Что сейчас действительно стоит своих денег?",
    time: "1 час назад",
    city: "Брест",
    likes: 31,
    comments: 19,
    color: "bg-violet-100 text-violet-700",
    popular: true,
  },
  {
    id: 4,
    author: "Екатерина",
    initials: "Е",
    category: "Недвижимость",
    title: "Советы тем, кто впервые снимает квартиру",
    description:
      "Какие вопросы обязательно задать собственнику и что проверить перед подписанием договора?",
    time: "2 часа назад",
    city: "Гомель",
    likes: 15,
    comments: 6,
    color: "bg-emerald-100 text-emerald-700",
  },
];

const members = [
  { name: "Александр", points: 1250, initials: "А" },
  { name: "Мария", points: 980, initials: "М" },
  { name: "Дмитрий", points: 845, initials: "Д" },
];

export default function Club() {
  const [activeCategory, setActiveCategory] = useState("Все обсуждения");
  const [search, setSearch] = useState("");
  const [likedPosts, setLikedPosts] = useState([]);

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      activeCategory === "Все обсуждения" ||
      post.category === activeCategory;

    const matchesSearch =
      `${post.title} ${post.description} ${post.author}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const toggleLike = (id) => {
    setLikedPosts((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  return (
    <main className="min-h-screen bg-slate-50 pb-20">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* HERO */}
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
                onClick={() =>
                  document.getElementById("club-posts")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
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

        {/* STATS */}
        <section className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Участники клуба", value: "1 240+", icon: UsersRound },
            { label: "Обсуждения", value: "3 850+", icon: MessageCircle },
            { label: "Ответы", value: "8 420+", icon: MessageSquare },
            { label: "Новые идеи", value: "Каждый день", icon: Sparkles },
          ].map(({ label, value, icon: Icon }) => (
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
              <div className="mt-1 text-xs text-slate-500">{label}</div>
            </div>
          ))}
        </section>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_300px]">

          {/* POSTS */}
          <section id="club-posts" className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-slate-900">
                  Обсуждения
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Интересные темы от участников ZEO
                </p>
              </div>

              <button
                onClick={() =>
                  alert("Создание публикаций подключим следующим этапом.")
                }
                className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#142e61] to-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5"
              >
                <Plus size={18} />
                Создать тему
              </button>
            </div>

            {/* SEARCH */}
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <Search size={19} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по обсуждениям..."
                className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </div>

            {/* CATEGORIES */}
            <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
              {categories.map(({ name, icon: Icon, color }) => (
                <button
                  key={name}
                  onClick={() => setActiveCategory(name)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    activeCategory === name
                      ? "border-blue-600 bg-blue-600 text-white shadow-md"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                  }`}
                >
                  <Icon
                    size={17}
                    className={activeCategory === name ? "text-white" : color}
                  />
                  {name}
                </button>
              ))}
            </div>

            {/* POST LIST */}
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const liked = likedPosts.includes(post.id);

                return (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-6"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-black ${post.color}`}
                        >
                          {post.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900">
                            {post.author}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span>{post.time}</span>
                            <span>·</span>
                            <span>{post.city}</span>
                          </div>
                        </div>
                      </div>

                      {post.popular && (
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600">
                          <Flame size={14} />
                          Популярное
                        </span>
                      )}
                    </div>

                    <div className="mb-3">
                      <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                        {post.category}
                      </span>
                    </div>

                    <h3 className="mb-2 text-lg font-bold leading-snug text-slate-900">
                      {post.title}
                    </h3>

                    <p className="text-sm leading-6 text-slate-500">
                      {post.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => toggleLike(post.id)}
                          className={`flex items-center gap-2 text-sm font-semibold transition ${
                            liked
                              ? "text-rose-500"
                              : "text-slate-500 hover:text-rose-500"
                          }`}
                        >
                          <Heart
                            size={18}
                            fill={liked ? "currentColor" : "none"}
                          />
                          {post.likes + (liked ? 1 : 0)}
                        </button>

                        <span className="flex items-center gap-2 text-sm text-slate-500">
                          <MessageCircle size={18} />
                          {post.comments}
                        </span>
                      </div>

                      <button
                        onClick={() =>
                          alert("Обсуждения подключим к базе данных следующим этапом.")
                        }
                        className="flex items-center gap-1 text-sm font-bold text-blue-600 transition hover:text-blue-800"
                      >
                        Читать обсуждение
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  </article>
                );
              })}

              {filteredPosts.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <Search className="mx-auto mb-3 text-slate-300" size={35} />
                  <p className="font-bold text-slate-700">
                    Ничего не найдено
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Попробуй изменить запрос или категорию.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* SIDEBAR */}
          <aside className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <TrendingUp className="text-blue-600" size={20} />
                <h3 className="font-black text-slate-900">
                  Активные участники
                </h3>
              </div>

              <div className="space-y-4">
                {members.map((member, index) => (
                  <div key={member.name} className="flex items-center gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-black text-slate-500">
                      {index + 1}
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                      {member.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-slate-800">
                        {member.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {member.points} баллов
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-linear-to-br from-[#101d3b] to-[#1764d8] p-5 text-white shadow-lg">
              <Sparkles className="mb-3 text-cyan-300" size={25} />
              <h3 className="mb-2 text-lg font-black">
                Есть чем поделиться?
              </h3>
              <p className="mb-4 text-sm leading-6 text-blue-100">
                Твой опыт может помочь другим участникам сообщества.
              </p>
              <button
                onClick={() =>
                  alert("Форму публикации добавим следующим этапом.")
                }
                className="w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#142e61] transition hover:bg-blue-50"
              >
                Поделиться идеей
              </button>
            </div>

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
          </aside>
        </div>
      </div>
    </main>
  );
}
