import { Flag } from "lucide-react";

export default function ProfileTabs({
  activeTab,
  setActiveTab,
  listingsCount,
  ratingsCount,
  reportsCount,
}) {
  const tabs = [
    {
      id: "listings",
      icon: "▦",
      label: "Объявления",
      shortLabel: "Объявл.",
      count: listingsCount,
    },
    {
      id: "ratings",
      icon: "★",
      label: "Отзывы",
      shortLabel: "Отзывы",
      count: ratingsCount,
    },
    {
      id: "reports",
      icon: <Flag size={16} />,
      label: "Жалобы",
      shortLabel: "Жалобы",
      count: reportsCount,
    },
  ];

  return (
    <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
      <div className="grid grid-cols-3 gap-1.5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-13 items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-bold transition ${
                isActive
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span>{tab.icon}</span>

              <span className="hidden sm:inline">
                {tab.label}
              </span>

              <span className="sm:hidden">
                {tab.shortLabel}
              </span>

              <span
                className={`rounded-lg px-2 py-0.5 text-xs ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}