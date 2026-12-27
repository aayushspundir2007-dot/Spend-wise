import { useState } from "react";
const categories = ["Food","Transport","Shopping","Bills","Entertainment","Health","Education","Salary","Freelance","Other"];
export default function TransactionForm({ initial, onSubmit, onCancel }) {
  const [form,setForm]=useState(initial || {type:"expense",title:"",category:"Food",amount:"",date:new Date().toISOString().slice(0,10),note:""});
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  const submit=e=>{e.preventDefault();onSubmit({...form,amount:Number(form.amount)});};
  return <form onSubmit={submit} className="space-y-4">
    <div className="grid grid-cols-2 gap-2">{["expense","income"].map(t=><button type="button" key={t} onClick={()=>setForm({...form,type:t,category:t==="income"?"Salary":"Food"})} className={`rounded-xl border py-2.5 text-sm capitalize ${form.type===t?(t==="expense"?"border-rose-400/40 bg-rose-400/10 text-rose-300":"border-emerald-400/40 bg-emerald-400/10 text-emerald-300"):"border-white/10 text-slate-400"}`}>{t}</button>)}</div>
    <div><label className="mb-1.5 block text-xs text-slate-400">Description</label><input required name="title" data-testid="transaction-title" value={form.title} onChange={change} placeholder="e.g. Grocery shopping" className="field"/></div>
    <div className="grid grid-cols-2 gap-3"><div><label className="mb-1.5 block text-xs text-slate-400">Amount (₹)</label><input required min="0.01" step="0.01" type="number" name="amount" data-testid="transaction-amount" value={form.amount} onChange={change} placeholder="0.00" className="field"/></div><div><label className="mb-1.5 block text-xs text-slate-400">Category</label><select name="category" data-testid="transaction-category" value={form.category} onChange={change} className="field">{categories.map(c=><option key={c}>{c}</option>)}</select></div></div>
    <div><label className="mb-1.5 block text-xs text-slate-400">Date</label><input required type="date" name="date" value={form.date?.slice(0,10)} onChange={change} className="field"/></div>
    <div><label className="mb-1.5 block text-xs text-slate-400">Note (optional)</label><input name="note" value={form.note||""} onChange={change} placeholder="Add a note..." className="field"/></div>
    <div className="flex gap-2 pt-2"><button data-testid="save-transaction" className="btn-primary flex-1">Save transaction</button><button type="button" onClick={onCancel} className="btn-secondary">Cancel</button></div>
  </form>;
}
