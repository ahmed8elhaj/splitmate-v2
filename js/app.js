import * as M from './model.js';
const app=document.querySelector('#app'), dialog=document.querySelector('#dialog'), editor=document.querySelector('#editor'), fields=document.querySelector('#fields'), error=document.querySelector('#error');
let state; let storageError='';
try { state=M.loadState(localStorage); } catch(e) { state=M.createState();storageError='Saved data could not be loaded. No changes will be written until storage is restored.'; }
let selected='', mode='', editing='', paymentPair=null;
let gf={query:'',status:'all',sort:'recent'}, ef={query:'',category:'',payer:'',sort:'recent'};
const categories=['Food','Transport','Accommodation','Shopping','Entertainment','Utilities','Other'];
const inputClass='w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100';
const panel='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm';
const primary='rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800';
const secondary='rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50';
const danger='rounded-lg px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50';
function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function button(label,action,id='',kind='secondary',extra=''){return `<button type="button" data-action="${escapeHTML(action)}" data-id="${escapeHTML(id)}" ${extra} class="${kind==='primary'?primary:kind==='danger'?danger:secondary}">${escapeHTML(label)}</button>`;}
function option(value,label,current){return `<option value="${escapeHTML(value)}" ${value===current?'selected':''}>${escapeHTML(label)}</option>`;}
function field(label,name,value='',type='text',extra=''){return `<label class="block text-sm font-medium">${escapeHTML(label)}<input class="${inputClass} mt-1" name="${escapeHTML(name)}" type="${type}" value="${escapeHTML(value)}" ${extra}></label>`;}
function selectField(label,name,options){return `<label class="block text-sm font-medium">${escapeHTML(label)}<select name="${escapeHTML(name)}" class="${inputClass} mt-1">${options}</select></label>`;}
function empty(title,description){return `<div class="rounded-2xl border border-dashed border-slate-300 p-10 text-center"><p class="font-semibold">${escapeHTML(title)}</p><p class="mt-2 text-sm text-slate-500">${escapeHTML(description)}</p></div>`;}
function memberName(id){return state.members.find(m=>m.id===id)?.name??'Unknown';}
function groupName(id){return state.groups.find(g=>g.id===id)?.name??'Unknown';}
function groupTotal(id){return M.getExpenses(state,id).reduce((sum,e)=>sum+e.cents,0);}
function heading(title,description,action=''){return `<div class="mb-6 flex flex-wrap items-center justify-between gap-4"><div><p class="mb-2 text-xs font-bold uppercase tracking-widest text-teal-700">Workspace / SplitMate</p><h1 class="text-3xl font-bold tracking-tight sm:text-4xl">${escapeHTML(title)}</h1><p class="mt-2 text-sm text-slate-500">${escapeHTML(description)}</p></div>${action}</div>`;}
function groupCard(g){return `<article class="${panel}"><div class="flex items-start justify-between gap-3"><div class="grid h-12 w-12 place-items-center rounded-xl bg-teal-50 text-lg font-bold text-teal-800">${escapeHTML(g.name.slice(0,2).toUpperCase())}</div><span class="rounded-full px-3 py-1 text-xs font-semibold ${g.closed?'bg-slate-100 text-slate-600':'bg-emerald-50 text-emerald-800'}">${g.closed?'Closed':'Active'}</span></div><h2 class="mt-4 text-xl font-bold">${escapeHTML(g.name)}</h2><p class="mt-1 min-h-5 text-sm text-slate-500 break-words">${escapeHTML(g.description||'No description')}</p><div class="my-5 flex justify-between gap-2 border-y border-slate-100 py-4 text-sm"><span class="text-slate-500">${M.getMembers(state,g.id).length} members<br>${escapeHTML(g.date)}</span><strong class="text-right">${M.formatMoney(groupTotal(g.id),g.currency)}<span class="block text-xs font-normal text-slate-500">Total spent</span></strong></div>${button('Open group','open-group',g.id,'primary')}</article>`;}
