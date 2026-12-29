const MODULES=[
  {id:"items",label:"Items",group:"Inventory"},
  {id:"categories",label:"Categories",group:"Inventory"},
  {id:"units",label:"Units",group:"Inventory"},
  {id:"warehouses",label:"Warehouses",group:"Storage"},
  {id:"bins",label:"Bins",group:"Storage"},
  {id:"suppliers",label:"Suppliers",group:"Suppliers"},
  {id:"customers",label:"Customers",group:"Customers"},
  {id:"purchase-requests",label:"Purchase Requests",group:"Purchases"},
  {id:"purchase-orders",label:"Purchase Orders",group:"Purchases"},
  {id:"goods-received",label:"Goods Received",group:"Purchases"},
  {id:"sales-orders",label:"Sales Orders",group:"Sales"},
  {id:"dispatches",label:"Dispatches",group:"Sales"},
  {id:"transfers",label:"Transfers",group:"Transfers"},
  {id:"stock-adjustments",label:"Stock Adjustments",group:"Adjustments"},
  {id:"returns",label:"Returns",group:"Returns"},
  {id:"batches",label:"Batches",group:"Batch"},
  {id:"stock-counts",label:"Stock Counts",group:"Counting"},
  {id:"reorder-rules",label:"Reorder Rules",group:"Reorder"},
  {id:"users",label:"Users",group:"Administration"},
  {id:"branches",label:"Branches",group:"Administration"},
  {id:"settings",label:"Settings",group:"Administration"},
  {id:"notifications",label:"Notifications",group:"Administration"},
  {id:"audit-log",label:"Audit Log",group:"Administration"},
  {id:"contact-messages",label:"Contact Messages",group:"Support"},
  {id:"tenants",label:"Tenants",group:"Tenants"},
  {id:"plans",label:"Plans",group:"Subscriptions"},
  {id:"subscriptions",label:"Subscriptions",group:"Subscriptions"},
  {id:"subscription-payments",label:"Subscription Payments",group:"Subscriptions"}
];
function buildSidebar(){
  const list=document.getElementById("module-list");
  list.innerHTML="";
  const groups={};
  MODULES.forEach(m=>{groups[m.group]=groups[m.group]||[];groups[m.group].push(m);});
  Object.keys(groups).forEach(g=>{
    const header=document.createElement("li");
    header.textContent=g;
    header.style.fontWeight="600";
    list.appendChild(header);
    groups[g].forEach(m=>{
      const btn=document.createElement("li");
      const a=document.createElement("a");
      a.href="javascript:void(0)";
      a.textContent=m.label;
      a.onclick=()=>showModule(m.id);
      btn.appendChild(a);
      list.appendChild(btn);
    });
  });
}
function showDashboard(){
  const c=document.getElementById("main-content");
  c.innerHTML="";
  const h=document.createElement("h1");
  h.textContent="Inventory and Warehouse System";
  c.appendChild(h);
  const banner=document.createElement("button");
  banner.textContent="Do you want to make this DYNAMIC?";
  banner.onclick=showDynamic;
  c.appendChild(banner);
  const stats=["items","warehouses","suppliers","customers","sales-orders","purchase-orders"];
  stats.forEach(id=>{
    const val=DB&&DB.list&&DB.list(id)?DB.list(id).length:0;
    const card=document.createElement("div");
    card.textContent=MODULES.find(m=>m.id===id).label+":"+val;
    card.style.margin="0.5rem 0";
    c.appendChild(card);
  });
}
function showDynamic(){
  const c=document.getElementById("main-content");
  c.innerHTML="";
  const p=document.createElement("p");
  p.textContent="Data lives only in this browser. Next step: Python + PostgreSQL with real logins, many users, live server. Upgrade steps: 1) Deploy backend 2) Add authentication 3) Migrate data 4) Enable real-time sync.";
  c.appendChild(p);
}
function showModule(id){
  const module=MODULES.find(m=>m.id===id);
  const c=document.getElementById("main-content");
  c.innerHTML="";
  const h=document.createElement("h2");
  h.textContent=module.label;
  c.appendChild(h);
  const table=document.createElement("table");
  const records=DB&&DB.list&&DB.list(id)?DB.list(id):[];
  if(records.length){
    const cols=Object.keys(records[0]);
    const tr=document.createElement("tr");
    cols.forEach(k=>{const th=document.createElement("th");th.textContent=k;tr.appendChild(th);});
    table.appendChild(tr);
    records.forEach(r=>{
      const tr=document.createElement("tr");
      cols.forEach(k=>{const td=document.createElement("td");td.textContent=r[k];tr.appendChild(td);});
      table.appendChild(tr);
    });
  }else{
    const empty=document.createElement("p");
    empty.textContent="No records yet";
    c.appendChild(empty);
  }
  c.appendChild(table);
  const back=document.createElement("button");
  back.textContent="Back to Dashboard";
  back.onclick=showDashboard;
  c.appendChild(back);
}
document.getElementById("export-btn").onclick=()=>{const data=JSON.stringify(DB);const a=document.createElement("a");a.href="data:text/json;charset=utf-8,"+encodeURIComponent(data);a.download="data.json";a.click();};
document.getElementById("import-btn").onclick=()=>{const input=document.createElement("input");input.type="file";input.accept=".json";input.onchange=e=>{const file=e.target.files[0];const r=new FileReader();r.onload=ev=>{DB=JSON.parse(ev.target.result);showDashboard();};r.readAsText(file);};input.click();};
document.getElementById("print-btn").onclick=()=>window.print();
document.getElementById("user-switch").onclick=()=>{const role=prompt("Enter role (manager/storekeeper)");if(role){alert("Role set to "+role);}};
buildSidebar();
showDashboard();