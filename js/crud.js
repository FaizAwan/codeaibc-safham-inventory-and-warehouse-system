const CRUD_MODULES=new Set(["items","categories","units","warehouses","bins","suppliers","customers","purchase-requests","purchase-orders","goods-received","sales-orders","dispatches","transfers","stock-adjustments","returns","batches","stock-counts","reorder-rules","users","branches","settings","notifications","audit-log","contact-messages","tenants","plans","subscriptions","subscription-payments"]);
const SPECIAL_DELETE=["goods-received","dispatches","transfers","stock-adjustments","returns","subscriptions","subscription-payments"];
function getStorageKey(id){return "waresys_"+id;}
function loadData(id){let arr=JSON.parse(localStorage.getItem(getStorageKey(id))||"[]"); if(!arr.length){arr=seedData(id);localStorage.setItem(getStorageKey(id),JSON.stringify(arr));}return arr;}
function seedData(id){const samples=[{name:"Sample "+id+" A",code:"S"+id.toUpperCase()+"A",status:"Active",quantity:10,notes:"First sample"}, {name:"Sample "+id+" B",code:"S"+id.toUpperCase()+"B",status:"Inactive",quantity:5,notes:"Second sample"}, {name:"Sample "+id+" C",code:"S"+id.toUpperCase()+"C",status:"Active",quantity:20,notes:"Third sample"}];return samples;}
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
        rec.status="Cancelled";rec.notes=(rec.notes||"")+` | Cancelled: ${reason}`;
        alert("Record cancelled.");
      }else{
        if(!confirm("Are you sure you want to delete this record?"))return;
        const idx=data.indexOf(rec);data.splice(idx,1);alert("Record deleted.");
      }
      saveData(id,data);
      renderTable();
      showDashboard();
    }
  }
  function showDetail(rec){
    container.innerHTML="";
    const h=document.createElement("h3");h.textContent="Detail View";container.appendChild(h);
    const list=document.createElement("ul");
    Object.entries(rec).forEach(([k,v])=>{const li=document.createElement("li");li.textContent=`${k}: ${v}`;list.appendChild(li);});
    container.appendChild(list);
    const back=document.createElement("button");back.textContent="Back";back.onclick=()=>showModule(id);container.appendChild(back);
  }
  function showForm(moduleId,rec=null){
    container.innerHTML="";
    const h=document.createElement("h3");h.textContent=rec?"Edit":"Add";container.appendChild(h);
    const form=document.createElement("form");
    const fields=[{label:"Name",name:"name",required:true},{label:"Code",name:"code"},{label:"Status",name:"status"},{label:"Quantity",name:"quantity",type:"number"},{label:"Notes",name:"notes"}];
    fields.forEach(f=>{
      const div=document.createElement("div");
      const label=document.createElement("label");label.textContent=f.label;label.setAttribute("for",f.name);div.appendChild(label);
      const input=document.createElement("input");input.name=f.name;input.id=f.name;if(f.type)input.type=f.type;if(f.required)input.required=true;
      if(rec)input.value=rec[f.name]||"";
      div.appendChild(input);
      form.appendChild(div);
    });
    const error=document.createElement("div");error.style.color="red";form.appendChild(error);
    const saveBtn=document.createElement("button");saveBtn.textContent="Save";saveBtn.type="submit";form.appendChild(saveBtn);
    const cancelBtn=document.createElement("button");cancelBtn.textContent="Cancel";cancelBtn.type="button";cancelBtn.onclick=()=>showModule(moduleId);form.appendChild(cancelBtn);
    form.onsubmit=e=>{
      e.preventDefault();
      const fd=new FormData(form);
      const obj={};
      let valid=true;
      fields.forEach(f=>{
        const val=fd.get(f.name).trim();
        if(f.required&&val===""){error.textContent=`${f.label} is required.`;valid=false;return;}
        obj[f.name]=val;
      });
      if(!valid)return;
      if(rec){rec.name=obj.name;rec.code=obj.code;rec.status=obj.status;rec.quantity=obj.quantity;rec.notes=obj.notes;alert("Record updated.");}
      else{obj.id=Date.now().toString();data.push(obj);alert("Record added.");}
      saveData(moduleId,data);
      renderTable();
      showDashboard();
    };
    container.appendChild(form);
  }
  renderTable();
  showDashboard();
};