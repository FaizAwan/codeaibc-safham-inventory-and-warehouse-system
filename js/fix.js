/* Inventory and Warehouse System – Self‑contained module loader and dashboard */
const FIX_MODULES = [
  {id:'items',label:'Items'},
  {id:'categories',label:'Categories'},
  {id:'units',label:'Units'},
  {id:'warehouses',label:'Warehouses'},
  {id:'bins',label:'Bins'},
  {id:'suppliers',label:'Suppliers'},
  {id:'customers',label:'Customers'},
  {id:'purchase-requests',label:'Purchase Requests'},
  {id:'purchase-orders',label:'Purchase Orders'},
  {id:'goods-received',label:'Goods Received'},
  {id:'sales-orders',label:'Sales Orders'},
  {id:'dispatches',label:'Dispatches'},
  {id:'transfers',label:'Transfers'},
  {id:'stock-adjustments',label:'Stock Adjustments'},
  {id:'returns',label:'Returns'},
  {id:'batches',label:'Batches'},
  {id:'stock-counts',label:'Stock Counts'},
  {id:'reorder-rules',label:'Reorder Rules'},
  {id:'users',label:'Users'},
  {id:'branches',label:'Branches'},
  {id:'settings',label:'Settings'},
  {id:'notifications',label:'Notifications'},
  {id:'audit-log',label:'Audit Log'},
  {id:'contact-messages',label:'Contact Messages'},
  {id:'tenants',label:'Tenants'},
  {id:'plans',label:'Plans'},
  {id:'subscriptions',label:'Subscriptions'},
  {id:'subscription-payments',label:'Subscription Payments'}
];

function seedAll(){
  FIX_MODULES.forEach(m=>{
    const key='waresys_'+m.id;
    if(!localStorage.getItem(key)){
      const data=[];
      for(let i=1;i<=3;i++){
        data.push({id:i,name:`${m.label} ${i}`,code:`CODE${i}`,status:'active',quantity:10*i,notes:''});
      }
      localStorage.setItem(key,JSON.stringify(data));
    }
  });
}
seedAll();

function getData(id){return JSON.parse(localStorage.getItem('waresys_'+id)||'[]');}
function saveData(id,arr){localStorage.setItem('waresys_'+id,JSON.stringify(arr));}

function renderDashboard(){
  const container=document.getElementById('main-content');
  if(!container)return;
  const stats=['items','warehouses','suppliers','customers','purchase-orders','sales-orders'];
  const cards=stats.map(id=>`<div class="card"><h4>${FIX_MODULES.find(m=>m.id===id).label}</h4><p>${getData(id).length}</p></div>`).join('');
  container.innerHTML=`<h1>Inventory and Warehouse System</h1>
  <button id="make-dynamic">Do you want to make this DYNAMIC?</button>
  <div class="stats">${cards}</div>`;
}

function renderModule(id){
  const module=FIX_MODULES.find(m=>m.id===id);
  const data=getData(id);
  const container=document.getElementById('main-content');
  if(!container)return;
  const searchInput=`<input type="text" id="search-${id}" placeholder="Search ${module.label}" style="margin-bottom:8px;">`;
  const addBtn=`<button id="add-${id}" style="margin-left:8px;">Add</button>`;
  const tableHeader=`<tr><th>Name</th><th>Code</th><th>Status</th><th>Qty</th><th>Actions</th></tr>`;
  const rows=data.map(r=>`<tr data-id="${r.id}">
    <td>${r.name}</td><td>${r.code}</td><td>${r.status}</td><td>${r.quantity}</td>
    <td><button class="view" data-id="${r.id}">View</button>
        <button class="edit" data-id="${r.id}">Edit</button>
        <button class="delete" data-id="${r.id}">Delete</button></td></tr>`).join('');
  const table=`<table><thead>${tableHeader}</thead><tbody id="tbody-${id}">${rows}</tbody></table>`;
  container.innerHTML=`<h2>${module.label}</h2>${searchInput}${addBtn}${table}`;
  bindTableEvents(id);
  bindSearch(id);
  bindAdd(id);
}

function bindTableEvents(id){
  const tbody=document.getElementById('tbody-'+id);
  tbody.addEventListener('click',e=>{
    const btn=e.target;
    if(btn.classList.contains('view')){
      const rec=getData(id).find(r=>r.id==btn.dataset.id);
      alert(JSON.stringify(rec, null,2));
    }
    if(btn.classList.contains('edit')){
      editRecord(id,btn.dataset.id);
    }
    if(btn.classList.contains('delete')){
      const rec=getData(id).find(r=>r.id==btn.dataset.id);
      if(confirm(`Delete ${rec.name}?`)){
        const arr=getData(id).filter(r=>r.id!=rec.id);
        saveData(id,arr);
        renderModule(id);
      }
    }
  });
}
function bindSearch(id){
  document.getElementById('search-'+id).addEventListener('input',e=>{
    const term=e.target.value.toLowerCase();
    const rows=document.querySelectorAll('#tbody-'+id+' tr');
    rows.forEach(r=>{
      const txt=r.textContent.toLowerCase();
      r.style.display=txt.includes(term)?'':'none';
    });
  });
}
function bindAdd(id){
  document.getElementById('add-'+id).addEventListener('click',()=>addRecord(id));
}
function addRecord(id){
  const name=prompt('Name:');
  if(!name){alert('Name required');return;}
  const code=prompt('Code:')||'';
  const status='active';
  const quantity=parseInt(prompt('Quantity:'))||0;
  const notes=prompt('Notes:')||'';
  const arr=getData(id);
  const newRec={id:arr.length?Math.max(...arr.map(r=>r.id))+1:1,name,code,status,quantity,notes};
  arr.push(newRec);
  saveData(id,arr);
  renderModule(id);
}
function editRecord(id,recId){
  const rec=getData(id).find(r=>r.id==recId);
  const name=prompt('Name:',rec.name);
  if(!name){alert('Name required');return;}
  const code=prompt('Code:',rec.code)||'';
  const quantity=parseInt(prompt('Quantity:',rec.quantity))||0;
  const notes=prompt('Notes:',rec.notes)||'';
  rec.name=name;rec.code=code;rec.quantity=quantity;rec.notes=notes;
  saveData(id,getData(id));
  renderModule(id);
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(!a)return;
  const label=a.textContent.trim();
  const mod=FIX_MODULES.find(m=>m.label===label);
  if(!mod)return;
  e.preventDefault();
  renderModule(mod.id);
});
renderDashboard();