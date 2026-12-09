(() => {
 const cfg=window.TOP_STORE_CONFIG||{}, ready=cfg.supabaseUrl?.startsWith("https://")&&cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.startsWith("PUT_");
 const db=ready?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
 const $=id=>document.getElementById(id), login=$("login-panel"), dash=$("dashboard");
 function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
 $("login-form").addEventListener("submit",async e=>{e.preventDefault();if(!db){$("login-message").textContent="أكمل إعداد Supabase في ملف config.js أولاً.";return}
 const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});$("login-message").textContent=error?"تعذر تسجيل الدخول. تحقق من البيانات وصلاحية حساب الإدارة.":"";if(!error)await showDashboard()});
 $("logout").onclick=async()=>{await db.auth.signOut();dash.classList.add("hidden");login.classList.remove("hidden")};
 $("product-form").addEventListener("submit",async e=>{e.preventDefault();const {error}=await db.from("products").insert({name:$("p-name").value,price:Number($("p-price").value),image_url:$("p-image").value||null,description:$("p-description").value,is_active:true});$("product-message").textContent=error?"لم تتم إضافة المنتج. تأكد من أن حسابك مدير.":"تمت إضافة المنتج.";if(!error){e.target.reset();await refresh()}});
 async function refresh(){const [{data:ps},{data:os}]=await Promise.all([db.from("products").select("*").order("created_at",{ascending:false}),db.from("orders").select("*").order("created_at",{ascending:false})]);$("stat-products").textContent=ps?.length||0;$("stat-orders").textContent=os?.length||0;
 $("admin-products").innerHTML=(ps||[]).map(p=>`<div class="list-row"><span><b>${esc(p.name)}</b><small>${Number(p.price).toLocaleString("ar-SA")} ر.س</small></span><button class="danger" data-delete="${p.id}">حذف</button></div>`).join("")||'<p class="muted">لا توجد منتجات.</p>';
 $("admin-orders").innerHTML=(os||[]).map(o=>`<div class="list-row"><span><b>${esc(o.customer_name)}</b><small>${esc(o.customer_phone)} · ${esc(o.customer_note||"بدون ملاحظات")}</small><small>المنتج: ${esc(o.product_id)}</small></span><span class="badge">${esc(o.status||"جديد")}</span></div>`).join("")||'<p class="muted">لا توجد طلبات.</p>'}
 $("admin-products").addEventListener("click",async e=>{const b=e.target.closest("[data-delete]");if(!b||!confirm("تأكيد حذف المنتج؟"))return;await db.from("products").delete().eq("id",b.dataset.delete);await refresh()});
 async function showDashboard(){login.classList.add("hidden");dash.classList.remove("hidden");await refresh()}
 if(db)db.auth.getSession().then(({data})=>{if(data.session)showDashboard()});
})();