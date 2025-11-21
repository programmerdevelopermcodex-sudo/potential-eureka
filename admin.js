
/* admin.js - manages admin auth + local product store + optional server sync */
const ADMIN_USER = "admin";
const ADMIN_PASS = "123456";

if(document.getElementById("loginForm")){
  document.getElementById("loginForm").addEventListener("submit", function(e){
    e.preventDefault();
    const u = document.getElementById("username").value;
    const p = document.getElementById("password").value;
    if(u===ADMIN_USER && p===ADMIN_PASS){ localStorage.setItem("admin_logged","yes"); window.location.href = "index.html"; }
    else alert('اسم مستخدم أو كلمة مرور خاطئة');
  });
}

function checkLogin(){ if(!localStorage.getItem("admin_logged")) window.location.href='login.html'; }
if(document.getElementById("logoutBtn")) document.getElementById("logoutBtn").addEventListener("click", ()=>{ localStorage.removeItem("admin_logged"); window.location.href='login.html'; });

// products storage (local)
let products = JSON.parse(localStorage.getItem("products") || "[]");

// helper save
function saveProducts(){ localStorage.setItem("products", JSON.stringify(products)); }

// Add product from add-product page (if fields exist)
function addProductFromForm(){
  const name = document.getElementById('pName')?.value;
  const price = parseFloat(document.getElementById('pPrice')?.value || 0);
  const category = document.getElementById('pCategory')?.value || 'أخرى';
  const image = document.getElementById('pImage')?.value || '';
  if(!name || !price){ alert('يرجى تعبئة الاسم والسعر'); return; }
  const newP = { id: 'p'+Date.now(), name, price, category, image };
  products.push(newP); saveProducts(); alert('تم إضافة المنتج'); window.location.href='products.html';
}

// expose to global for forms
window.addProduct = function(){
  // If server available, try to POST to /api/products
  const name = document.getElementById('pName')?.value;
  const price = parseFloat(document.getElementById('pPrice')?.value || 0);
  const category = document.getElementById('pCategory')?.value || 'أخرى';
  const image = document.getElementById('pImage')?.value || '';
  if(!name || !price){ alert('يرجى تعبئة الاسم والسعر'); return; }
  const newP = { id: 'p'+Date.now(), name, price, category, image };
  // try server
  fetch('/api/products', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(newP) })
    .then(r=>{ if(r.ok){ alert('تم إضافة المنتج عبر API'); window.location.href='products.html'; } else throw new Error('server'); })
    .catch(_=>{
      products.push(newP); saveProducts(); alert('تم إضافة المنتج محلياً'); window.location.href='products.html';
    });
};

// load products for admin pages
function loadProductsForAdmin(){
  // try server then local
  fetch('/api/products').then(r=>r.json()).then(data=>{ products = data; localStorage.setItem('products', JSON.stringify(products)); })
  .catch(_=>{ products = JSON.parse(localStorage.getItem('products')||'[]'); });
}

// delete product (tries server then local)
window.deleteProduct = function(id){
  if(!confirm('تأكيد حذف المنتج؟')) return;
  fetch('/api/products/'+id, { method:'DELETE' }).then(r=>{ if(r.ok) location.reload(); else throw new Error('no'); })
    .catch(_=>{ products = products.filter(p=>p.id !== id); saveProducts(); location.reload(); });
};
