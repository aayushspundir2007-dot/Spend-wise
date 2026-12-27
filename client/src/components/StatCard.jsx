export default function StatCard({ label, value, hint, icon: Icon, tone="violet" }) {
  const tones={violet:"bg-violet-500/15 text-violet-300",green:"bg-emerald-500/15 text-emerald-300",rose:"bg-rose-500/15 text-rose-300",blue:"bg-blue-500/15 text-blue-300"};
  return <div className="rounded-2xl border border-white/[.07] bg-panel/80 p-5"><div className="flex items-start justify-between"><span className="text-sm text-slate-400">{label}</span><div className={`rounded-xl p-2.5 ${tones[tone]}`}><Icon size={18}/></div></div><div className="mt-4 text-2xl font-semibold tracking-tight">{value}</div><div className="mt-1 text-xs text-slate-500">{hint}</div></div>;
}
