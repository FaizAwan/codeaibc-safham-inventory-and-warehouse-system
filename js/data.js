/* Simple data layer – all data lives in localStorage.
   Structure: { moduleName: [{ id, ...record }, ...] }
   Exported helpers: list, get, create, update, remove, importData, exportData
*/

const DB = {
  items: [
    { id: 1, name: "Steel Rod", sku: "SR-001", unit: "pcs", category: "Metals", price: 120 },
    { id: 2, name: "Wooden Plank", sku: "WP-010", unit: "pcs", category: "Lumber", price: 45 }
  ],
  // placeholder for other modules – they start empty
};

function _load() {
  const raw = localStorage.getItem('invware-db');
  if (raw) {
    try {
      Object.assign(DB, JSON.parse(raw));
    } catch (e) {
      console.error('Failed to parse stored DB', e);
    }
  }
}
function _save() {
  localStorage.setItem('invware-db', JSON.stringify(DB));
}
_load();

function list(module, filter = {}) {
  const records = DB[module] || [];
  // simple filtering (exact match)
  return records.filter(rec => {
    return Object.entries(filter).every(([k, v]) => String(rec[k]).toLowerCase().includes(String(v).toLowerCase()));
  });
}
function get(module, id) {
  return (DB[module] || []).find(r => r.id === Number(id)) || null;
}
function create(module, data) {
  const arr = DB[module] || [];
  const id = arr.length ? Math.max(...arr.map(r => r.id)) + 1 : 1;
  const record = { id, ...data };
  arr.push(record);
  DB[module] = arr;
  _save();
  return record;
}
function update(module, id, data) {
  const arr = DB[module] || [];
  const idx = arr.findIndex(r => r.id === Number(id));
  if (idx === -1) return null;
  arr[idx] = { ...arr[idx], ...data };
  _save();
  return arr[idx];
}
function remove(module, id) {
  const arr = DB[module] || [];
  const idx = arr.findIndex(r => r.id === Number(id));
  if (idx === -1) return false;
  arr.splice(idx, 1);
  _save();
  return true;
}
function exportData() {
  return JSON.stringify(DB, null, 2);
}
function importData(json) {
  try {
    const obj = JSON.parse(json);
    Object.assign(DB, obj);
    _save();
    return true;
  } catch (e) {
    console.error('Import failed', e);
    return false;
  }
}

// expose globally for app.js
window.DataStore = { list, get, create, update, remove, exportData, importData };