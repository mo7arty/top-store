(() => {
 const cfg=window.TOP_STORE_CONFIG||{}, ready=cfg.supabaseUrl?.startsWith("https://")&&cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.startsWith("PUT_");
 const db=ready?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
 const grid=document.getElementById("products-grid"), count=document.getElementById("product-count"), modal=document.getElementById("order-modal");
 let selected=null;
 document.getElementById("year").textContent=new Date().getFullYear();
 function card(p){return `<article class="product"><div class="product-image">${p.image_url?`<img src="${esc(p.image_url)}" alt="">`:'<span>TOP<br>STORE</span>'}</div><div class="product-info"><h3>${esc(p.name)}</h3><p>${esc(p.description||"")}</p><div class="product-bottom"><b>${Number(p.price).toLocaleString("ar-SA")} ر.س</b><button class="button small" data-order="${p.id}">اطلب الآن</button></div></div></article>`}
 function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
 async function load(){if(!db){grid.innerHTML='<div class="empty">المتجر جاهز للتجربة، لكن يلزم ربط قاعدة بيانات Supabase لإظهار المنتجات. افتح README واتبع الخطوات.</div>';return}
 const {data,error}=await db.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false});
 if(error){grid.innerHTML='<div class="empty">تعذر تحميل المنتجات. تحقق من إعداد Supabase.</div>';return}
 count.textContent=`${data.length} منتج`;grid.innerHTML=data.length?data.map(card).join(""):'<div class="empty">لا توجد منتجات حالياً. ترقبوا الجديد!</div>'}
 grid.addEventListener("click",e=>{const b=e.target.closest("[data-order]");if(!b)return;selected=b.dataset.order;const pName=b.closest(".product").querySelector("h3").textContent;document.getElementById("chosen-product").textContent=pName;document.getElementById("order-message").textContent="";modal.classList.remove("hidden")});
 document.getElementById("close-modal").onclick=()=>modal.classList.add("hidden");
 document.getElementById("order-form").addEventListener("submit",async e=>{e.preventDefault();const msg=document.getElementById("order-message");if(!db){msg.textContent="اربط Supabase أولاً لإرسال الطلبات.";return}
 const {error}=await db.from("orders").insert({product_id:selected,customer_name:document.getElementById("customer-name").value,customer_phone:document.getElementById("customer-phone").value,customer_note:document.getElementById("customer-note").value});
 msg.textContent=error?"تعذر إرسال الطلب. حاول مرة أخرى.":"تم استلام طلبك بنجاح!";if(!error)e.target.reset()});
 load();
})();