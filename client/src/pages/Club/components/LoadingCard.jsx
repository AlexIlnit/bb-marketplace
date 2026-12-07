
export default function LoadingCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-slate-200" />

        <div className="space-y-2">
          <div className="h-3 w-28 rounded bg-slate-200" />
          <div className="h-2 w-36 rounded bg-slate-100" />
        </div>
      </div>

      <div className="mb-3 h-4 w-24 rounded bg-slate-100" />
      <div className="mb-3 h-5 w-3/4 rounded bg-slate-200" />
      <div className="h-3 w-full rounded bg-slate-100" />
      <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
    </div>
  );
}
