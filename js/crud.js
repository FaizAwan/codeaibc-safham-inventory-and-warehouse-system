const CRUD_MODULES=new Set(["items","categories","units","warehouses","bins","suppliers","customers","purchase-requests","purchase-orders","goods-received","sales-orders","dispatches","transfers","stock-adjustments","returns","batches","stock-counts","reorder-rules","users","branches","settings","notifications","audit-log","contact-messages","tenants","plans","subscriptions","subscription-payments"]);
const SPECIAL_DELETE=["goods-received","dispatches","transfers","stock-adjustments","returns","subscriptions","subscription-payments"];
function getStorageKey(id){return "waresys_"+id;}
function loadData(id){let arr=JSON.parse(localStorage.getItem(getStorageKey(id))||"[]"); if(!arr.length){arr=seedData(id);localStorage.setItem(getStorageKey(id),JSON.stringify(arr));}return arr;}
function seedData(id){const samples=[{id:1,name:"Sample "+id+" A",code:"S"+id.toUpperCase()+"A",status:"Active",quantity:10,notes:"First sample"},{id:2,name:"Sample "+id+" B",code:"S"+id.toUpperCase()+"B",status:"Inactive",quantity:5,notes:"Second sample"},{id:3,name:"Sample "+id+" C",code:"S"+id.toUpperCase()+"C",status:"Active",quantity:20,notes:"Third sample"}];return samples;}
function saveData(id,arr){localStorage.setItem(getStorageKey(id),JSON.stringify(arr));}
window.showModule=function(id){
  if(!CRUD_MODULES.has(id)){showDashboard();return;}
  const data=loadData(id);
  const container=document.getElementById("main-content");
  container.innerHTML="";
  const title=document.createElement("h2");title.textContent=MODULES.find(m=>m.id===id).label;container.appendChild(title);
  if(id!=="audit-log"){const addBtn=document.createElement("button");addBtn.textContent="Add "+MODULES.find(m=>m.id===id).label;addBtn.onclick=()=>showForm(id);container.appendChild(addBtn);}
  const search=document.createElement("input");search.placeholder="Search";search.style.margin="0.5rem 0";search.oninput=()=>renderTable();container.appendChild(search);
  const sortBtn=document.createElement("button");sortBtn.textContent="Sort by Name";sortBtn.onclick=()=>{data.sort((a,b)=>a.name.localeCompare(b.name));renderTable();};container.appendChild(sortBtn);
  const table=document.createElement("table");table.id="data-table";table.style.width="100%";container.appendChild(table);
  const pagination=document.createElement("div");pagination.id="pagination";pagination.style.marginTop="0.5rem";container.appendChild(pagination);
  let currentPage=1;const pageSize=5;
  function renderTable(){
    const term=search.value.toLowerCase();
    const filtered=data.filter(r=>r.name.toLowerCase().includes(term)||r.code.toLowerCase().includes(term));
    const totalPages=Math.ceil(filtered.length/pageSize)||1;
    if(currentPage>totalPages)currentPage=totalPages;
    const pageData=filtered.slice((currentPage-1)*pageSize,currentPage*pageSize);
    table.innerHTML="<thead><tr><th>Name</th><th>Code</th><th>Status</th><th>Qty</th><th>Actions</th></tr></thead><tbody>";
    if(!pageData.length){table.innerHTML+="<tbody><tr><td colspan='5' style='text-align:center;'>No records found.</td></tr>";}
    else{pageData.forEach(r=>{
      const tr=document.createElement("tr");
      tr.innerHTML=`<td>${r.name}</td><td>${r.code}</td><td>${r.status}</td><td>${r.quantity}</td><td><button data-id="${r.id}" data-op="view">View</button> <button data-id="${r.id}" data-op="edit">Edit</button> <button data-id="${r.id}" data-op="del">Delete</button></td>`;
      tr.querySelectorAll("button").forEach(btn=>{
        btn.onclick=e=>handleAction(e.target.getAttribute("data-op"),r.id);
      });tr.appendChild(tr.firstChild);table.appendChild(tr);
    });}
    table.innerHTML+=`</tbody>`;
    renderPagination(totalPages);
  }
  function renderPagination(total){pagination.innerHTML="";if(total>1){const prev=document.createElement("button");prev.textContent="Prev";prev.disabled=currentPage===1;prev.onclick=()=>{currentPage--;renderTable();};pagination.appendChild(prev);const next=document.createElement("button");next.textContent="Next";next.disabled=currentPage===total;next.onclick=()=>{currentPage++;renderTable();};pagination.appendChild(next);}
  }
  function handleAction(op,recordId){
    const rec=data.find(r=>r.id===recordId);
    if(op==="view"){showDetail(rec);}
    else if(op==="edit"){showForm(id,rec);}
    else if(op==="del"){
      if(SPECIAL_DELETE.includes(id)){
        const reason=prompt("Please provide reason for cancellation:");
        if(!reason){alert("Action cancelled.");return;}
        rec.status="Cancelled";
        rec.notes=reason;
        saveData(id,data);
        renderTable();
        alert("Record cancelled.");
      }else{
        if(confirm("Confirm delete?")){
          const index=data.indexOf(rec);
          if(index>-1){data.splice(index,1);saveData(id,data);renderTable();alert("Record deleted.");}
        }
      }
    }
  }
  function showDetail(rec){alert(`Detail: ${JSON.stringify(rec, null, 2)}`);}
  function showForm(moduleId,record){const formContainer=document.createElement("div");formContainer.style.margin="1rem 0";
    const form=document.createElement("form");
    form.onsubmit=e=>{
      e.preventDefault();
      const nameField=form.querySelector("[name=name]");
      if(!nameField.value.trim()){alert("Name required.");return;}
      const newRec={id:record?record.id:Date.now(),name:nameField.value.trim(),code:form.querySelector("[name=code]").value.trim(),status:form.querySelector("[name=status]").value,quantity:parseInt(form.querySelector("[name=quantity]").value)||0,notes:form.querySelector("[name=notes]").value.trim()};
      if(record){const idx=data.findIndex(r=>r.id===record.id);data[idx]=newRec;}else{data.push(newRec);}
      saveData(moduleId,data);
      formContainer.remove();
      renderTable();
      alert("Saved successfully.");
    };
    form.innerHTML=`<label>Name: <input type="text" name="name" required></label><br>
      <label>Code: <input type="text" name="code"></label><br>
      <label>Status: <select name="status"><option>Active</option><option>Inactive</option><option>Cancelled</option></select></label><br>
      <label>Quantity: <input type="number" name="quantity" min="0"></label><br>
      <label>Notes: <textarea name="notes"></textarea></label><br>
      <button type="submit">Save</button> <button type="button" onclick="this.parentElement.parentElement.remove()">Cancel</button>`;
    if(record){form.querySelector("[name=name]").value=record.name;form.querySelector("[name=code]").value=record.code;form.querySelector("[name=status]").value=record.status;form.querySelector("[name=quantity]").value=record.quantity;form.querySelector("[name=notes]").value=record.notes;}
    formContainer.appendChild(form);
    container.appendChild(formContainer);
  }
  renderTable();
};