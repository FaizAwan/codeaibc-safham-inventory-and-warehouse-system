const moduleMap = {
  'Items':'items',
  'Categories':'categories',
  'Units':'units',
  'Warehouses':'warehouses',
  'Bins':'bins',
  'Suppliers':'suppliers',
  'Customers':'customers',
  'Purchase Requests':'purchase-requests',
  'Purchase Orders':'purchase-orders',
  'Goods Received':'goods-received',
  'Sales Orders':'sales-orders',
  'Dispatches':'dispatches',
  'Transfers':'transfers',
  'Stock Adjustments':'stock-adjustments',
  'Returns':'returns',
  'Batches':'batches',
  'Stock Counts':'stock-counts',
  'Reorder Rules':'reorder-rules',
  'Users':'users',
  'Branches':'branches',
  'Settings':'settings',
  'Notifications':'notifications',
  'Audit Log':'audit-log',
  'Contact Messages':'contact-messages',
  'Tenants':'tenants',
  'Plans':'plans',
  'Subscriptions':'subscriptions',
  'Subscription Payments':'subscription-payments'
};

function seedModule(id){
  const key = 'waresys_'+id;
  if (!localStorage.getItem(key)){
    const samples = Array.from({length:3}, (_,i)=>({id:i+1, name:`Sample ${i+1}`, code:`CODE${i+1}`, status:'active', quantity:10*(i+1), notes:''}));
    localStorage.setItem(key, JSON.stringify(samples));
  }
}

function renderFallback(id){
  const title = Object.keys(moduleMap).find(k=>moduleMap[k]===id) || id;
  const container = document.getElementById('main-content');
  if(!container) return;
  const data = JSON.parse(localStorage.getItem('waresys_'+id)||'[]');
  let html = `<h2>${title}</h2>`;
  if(data.length){
    html += `<table><thead><tr><th>Name</th><th>Code</th><th>Status</th><th>Qty</th></tr></thead><tbody>`;
    data.forEach(r=>{html+=`<tr><td>${r.name}</td><td>${r.code}</td><td>${r.status}</td><td>${r.quantity}</td></tr>`});
    html += `</tbody></table>`;
  }else{
    html += `<p>No records.</p>`;
  }
  container.innerHTML = html;
}

window.showModule = window.showModule || function(id){renderFallback(id);};

document.addEventListener('click', function(e){
  const target = e.target.closest('a');
  if(!target) return;
  const label = target.textContent.trim();
  const id = moduleMap[label];
  if(!id) return;
  e.preventDefault();
  seedModule(id);
  window.showModule(id);
});