const STATUS = ['Building','QA','Deployed','Live'];
const rowsEl = document.getElementById('rows');
const kpisEl = document.getElementById('kpis');
const statusFilter = document.getElementById('statusFilter');
const searchFilter = document.getElementById('searchFilter');
let data = [];

const fmt = n => `$${Number(n||0).toLocaleString()}`;

function renderKPIs(items){
  const total = items.length;
  const mrr = items.reduce((s,x)=>s+Number(x.monthlyRevenue||0),0);
  const tickets = items.reduce((s,x)=>s+Number(x.supportTicketsOpen||0),0);
  const atRisk = items.filter(x=>Number(x.supportTicketsOpen||0)>=2).length;
  const k = [
    ['Active Clients', total],
    ['Total MRR', fmt(mrr)],
    ['Open Support Tickets', tickets],
    ['At-Risk Accounts', atRisk],
  ];
  kpisEl.innerHTML = k.map(([a,b])=>`<article class="kpi"><div class="k">${a}</div><div class="v">${b}</div></article>`).join('');
}

function renderRows(items){
  rowsEl.innerHTML = items.map(r=>`<tr>
    <td><strong>${r.client}</strong></td>
    <td><span class="badge">${r.siteStatus}</span></td>
    <td>${fmt(r.monthlyRevenue)}</td>
    <td>${r.supportTicketsOpen}</td>
    <td>${r.nextAction}</td>
    <td>${r.owner}</td>
    <td>${r.dueDate}</td>
  </tr>`).join('');
}

function applyFilters(){
  const s = statusFilter.value;
  const q = searchFilter.value.trim().toLowerCase();
  const items = data.filter(r=>{
    const okS = !s || r.siteStatus === s;
    const blob = `${r.client} ${r.owner} ${r.nextAction}`.toLowerCase();
    const okQ = !q || blob.includes(q);
    return okS && okQ;
  });
  renderKPIs(items);
  renderRows(items);
}

async function init(){
  const res = await fetch('data.json');
  data = await res.json();
  statusFilter.innerHTML = '<option value="">All</option>' + STATUS.map(s=>`<option>${s}</option>`).join('');
  statusFilter.addEventListener('change', applyFilters);
  searchFilter.addEventListener('input', applyFilters);
  applyFilters();
}

init();
