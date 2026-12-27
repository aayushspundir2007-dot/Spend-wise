import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, ArrowLeftRight, Wallet, Target, Sparkles, LogOut, CircleDollarSign, Menu, X, FileText } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
const links = [
  ["Dashboard", "/", LayoutDashboard], ["Transactions", "/transactions", ArrowLeftRight],
  ["Budgets", "/budgets", Wallet], ["Savings goals", "/goals", Target], ["AI insights", "/ai", Sparkles], ["Reports", "/reports", FileText]
];
export default function Layout() {
  const { user, logout } = useAuth(); const navigate = useNavigate(); const [open,setOpen] = useState(false);
  const signOut = () => { logout(); navigate("/login"); };
  return <div className="min-h-screen md:flex">
    <aside className={`${open ? "block" : "hidden"} md:flex fixed md:sticky top-0 z-30 h-screen w-64 flex-col border-r border-white/5 bg-[#0c1220] p-5`}>
      <div className="mb-10 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/20 text-violet-300"><CircleDollarSign/></div><div><div className="text-lg font-bold tracking-tight">SpendWise</div><div className="text-xs text-slate-500">Personal finance</div></div></div>
      <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Workspace</div>
      <nav className="space-y-1">{links.map(([label,path,Icon])=><NavLink key={path} to={path} onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${isActive?"bg-violet-500/15 text-violet-200":"text-slate-400 hover:bg-white/5 hover:text-white"}`}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="mt-auto rounded-2xl border border-white/5 bg-white/[.03] p-3"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 font-semibold">{user?.name?.[0]?.toUpperCase()}</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{user?.name}</div><div className="truncate text-xs text-slate-500">{user?.email}</div></div></div><button onClick={signOut} className="mt-4 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs text-slate-400 hover:bg-white/5 hover:text-white"><LogOut size={15}/> Sign out</button></div>
    </aside>
    <main className="min-h-screen min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-white/5 bg-[#090e1a]/85 px-5 backdrop-blur-xl md:px-9">
        <button className="text-slate-400 md:hidden" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
        <div className="hidden text-sm text-slate-500 md:block">Your financial overview</div>
        <div className="flex items-center gap-3"><span className="hidden text-xs text-slate-500 sm:block">INR · India</span><div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"/><span className="text-xs text-slate-400">Account active</span></div>
      </header>
      <div className="mx-auto max-w-7xl p-5 md:p-9"><Outlet/></div>
    </main>
  </div>;
}
