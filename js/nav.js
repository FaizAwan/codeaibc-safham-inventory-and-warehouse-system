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

function initNav(){
  const list = document.getElementById('module-list');
  if(!list) return;
  Object.entries(moduleMap).forEach(([label,id])=>{
    const li=document.createElement('li');
    const a=document.createElement('a');
    a.href='#';
    a.textContent=label;
    a.addEventListener('click',e=>{
      e.preventDefault();
      seedModule(id);
      window.showModule(id);
    });
    li.appendChild(a);
    list.appendChild(li);
  });
  // seed all modules to avoid zero totals
  Object.values(moduleMap).forEach(id=>seedModule(id));
  if(typeof window.showDashboard==='function') window.showDashboard();
}
document.addEventListener('DOMContentLoaded',initNav);