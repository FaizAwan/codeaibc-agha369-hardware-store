const KEY='app_hardware-store';
const today=()=>new Date().toISOString().slice(0,10);
const seed=()=>({customers:[{name:'Demo Customer',phone:'0300-0000000',extra:'Sample'}],items:[{name:'Cement Bag 50kg',category:'Building Material',sku:'CEM-50',barcode:'896100100001',unit:'bag',price:1450,stock:120,reorder:20},{name:'Steel Rod 12mm',category:'Steel',sku:'STL-12',barcode:'896100100002',unit:'kg',price:285,stock:850,reorder:100},{name:'PVC Pipe 4 inch',category:'Plumbing',sku:'PVC-4',barcode:'896100100003',unit:'feet',price:180,stock:300,reorder:50},{name:'Wall Paint 4L',category:'Paint',sku:'PNT-4L',barcode:'896100100004',unit:'piece',price:4200,stock:18,reorder:5}],sales:[{name:'Demo Customer',item:'Cement Bag 50kg',qty:2,amount:2900,date:today()}],expenses:[{name:'Demo Expense',amount:200,date:today()}],records:{bulk:[]}});
let db;try{db=JSON.parse(localStorage.getItem(KEY))||seed()}catch(e){db=seed()}
db.customers=db.customers||[];db.items=db.items||[];db.sales=db.sales||[];db.expenses=db.expenses||[];db.records=db.records||{};db.records.bulk=db.records.bulk||[];
db.items.forEach((i,n)=>{i.category=i.category||'General';i.sku=i.sku||('HW-'+(1001+n));i.barcode=i.barcode||('89610010'+String(1000+n));i.unit=i.unit||((i.extra&&/bag|kg|feet|piece|litre|box/i.test(i.extra))?i.extra.toLowerCase():'piece');i.price=+i.price||0;i.stock=+i.stock||0;i.reorder=i.reorder==null?5:+i.reorder});
let tab='Dashboard',query='',notice='';
const tabs=['Dashboard','Customers','Inventory','Sales','Expenses','Reports','Products','Units','Bulk Stock','Barcode'];
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'Rs '+Number(n||0).toLocaleString('en-PK');
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const totals=()=>({sales:db.sales.reduce((a,s)=>a+(+s.amount||0),0),exp:db.expenses.reduce((a,s)=>a+(+s.amount||0),0)});
const low=()=>db.items.filter(i=>i.stock<=i.reorder);
function table(head,rows){return '<div class="tablewrap"><table><thead><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.join(''):'<tr><td colspan="'+head.length+'" class="muted">No records yet.</td></tr>')+'</tbody></table></div>'}
function del(kind,i){return '<button class="del" data-del="'+kind+':'+i+'">Delete</button>'}
function searchBox(ph){return '<p class="no-print"><input class="search" id="q" placeholder="'+esc(ph)+'" value="'+esc(query)+'"></p>'}
function itemRows(list){return list.map(i=>{const n=db.items.indexOf(i);return '<tr><td><strong>'+esc(i.name)+'</strong><br><span class="muted">'+esc(i.category)+'</span></td><td>'+esc(i.sku)+'<br>'+esc(i.barcode)+'</td><td>'+money(i.price)+' / '+esc(i.unit)+'</td><td class="'+(i.stock<=i.reorder?'low':'ok')+'">'+i.stock+' '+esc(i.unit)+(i.stock<=i.reorder?' (low)':'')+'</td><td>'+money(i.price*i.stock)+'</td><td>'+del('items',n)+'</td></tr>'})}
function render(){
 $('nav').innerHTML=tabs.map(t=>'<button class="'+(t===tab?'':'alt')+'" data-tab="'+esc(t)+'">'+esc(t)+'</button>').join('');
 const t=totals();let h=notice?'<div class="notice">'+esc(notice)+'</div>':'';
 if(tab==='Dashboard'){
  h+='<div class="cards">'+[['Total Sales',money(t.sales)],['Expenses',money(t.exp)],['Profit',money(t.sales-t.exp)],['Customers',db.customers.length],['Products',db.items.length],['Stock Value',money(db.items.reduce((a,i)=>a+i.price*i.stock,0))],['Low Stock',low().length]].map(c=>'<div class="card">'+c[0]+'<div class="big">'+c[1]+'</div></div>').join('')+'</div>';
  if(low().length)h+='<div class="card"><h3>Low-stock alert</h3>'+low().map(i=>'<p class="low">'+esc(i.name)+': '+i.stock+' '+esc(i.unit)+' left (reorder at '+i.reorder+')</p>').join('')+'</div>';
  h+='<h3>Recent Sales</h3>'+table(['Customer','Item','Qty','Amount','Date'],db.sales.slice(-8).reverse().map(s=>'<tr><td>'+esc(s.name)+'</td><td>'+esc(s.item)+'</td><td>'+esc(s.qty||1)+'</td><td>'+money(s.amount)+'</td><td>'+esc(s.date)+'</td></tr>'));
 }else if(tab==='Customers'){
  h+='<form class="card form no-print" id="f"><label>Customer Name<input name="name" required></label><label>Phone<input name="phone" inputmode="tel"></label><label>Note / Area<input name="extra"></label><button>Add Customer</button></form>'+searchBox('Search customers...');
  const list=db.customers.filter(c=>(c.name+' '+c.phone+' '+(c.extra||'')).toLowerCase().includes(query.toLowerCase()));
  h+=table(['Name','Phone','Note',''],list.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+esc(c.phone)+'</td><td>'+esc(c.extra)+'</td><td>'+del('customers',db.customers.indexOf(c))+'</td></tr>'));
 }else if(tab==='Inventory'||tab==='Products'){
  h+='<form class="card form no-print" id="f"><label>Product Name<input name="name" required placeholder="e.g. Cement Bag 50kg"></label><label>Category<input name="category" placeholder="Building Material"></label><label>SKU<input name="sku"></label><label>Barcode<input name="barcode"></label><label>Unit<select name="unit"><option>bag</option><option>kg</option><option>feet</option><option>piece</option><option>litre</option><option>box</option><option>meter</option></select></label><label>Price (Rs)<input name="price" type="number" min="0" step="any" required></label><label>Stock<input name="stock" type="number" min="0" step="any" required></label><label>Reorder at<input name="reorder" type="number" min="0" step="any" value="5"></label><button>Add Product</button></form>'+searchBox('Search by name, category, SKU or barcode...');
  const list=db.items.filter(i=>(i.name+' '+i.category+' '+i.sku+' '+i.barcode).toLowerCase().includes(query.toLowerCase()));
  h+=table(['Product','SKU / Barcode','Price','Stock','Stock Value',''],itemRows(list));
 }else if(tab==='Sales'){
  h+='<form class="card form no-print" id="f"><label>Customer<input name="name" required list="cust"><datalist id="cust">'+db.customers.map(c=>'<option value="'+esc(c.name)+'">').join('')+'</datalist></label><label>Product<select name="item" required>'+db.items.map((i,n)=>'<option value="'+n+'">'+esc(i.name)+' — '+money(i.price)+'/'+esc(i.unit)+' ('+i.stock+' in stock)</option>').join('')+'</select></label><label>Quantity<input name="qty" type="number" min="0.01" step="any" value="1" required></label><label>Date<input name="date" type="date" value="'+today()+'" required></label><button>Record Sale</button></form><p class="muted">Amount is calculated from the product price, and stock is reduced automatically.</p>';
  h+=table(['Customer','Item','Qty','Amount','Date',''],db.sales.map((s,n)=>'<tr><td>'+esc(s.name)+'</td><td>'+esc(s.item)+'</td><td>'+esc(s.qty||1)+'</td><td>'+money(s.amount)+'</td><td>'+esc(s.date)+'</td><td>'+del('sales',n)+'</td></tr>').reverse());
  h+='<p class="no-print"><button onclick="window.print()">Print Invoice / Report</button></p>';
 }else if(tab==='Expenses'){
  h+='<form class="card form no-print" id="f"><label>Expense<input name="name" required></label><label>Amount (Rs)<input name="amount" type="number" min="0" step="any" required></label><label>Date<input name="date" type="date" value="'+today()+'" required></label><button>Add Expense</button></form>';
  h+=table(['Expense','Amount','Date',''],db.expenses.map((s,n)=>'<tr><td>'+esc(s.name)+'</td><td>'+money(s.amount)+'</td><td>'+esc(s.date)+'</td><td>'+del('expenses',n)+'</td></tr>').reverse());
 }else if(tab==='Reports'){
  h+='<div class="card"><h3>Report</h3><p>Sales: '+money(t.sales)+'<br>Expenses: '+money(t.exp)+'<br>Profit: '+money(t.sales-t.exp)+'<br>Customers: '+db.customers.length+'<br>Products: '+db.items.length+'<br>Stock value: '+money(db.items.reduce((a,i)=>a+i.price*i.stock,0))+'<br>Low stock items: '+(low().length?esc(low().map(i=>i.name+' ('+i.stock+' '+i.unit+')').join(', ')):'None')+'</p><canvas id="chart" width="520" height="240" aria-label="Sales and expenses chart"></canvas><p class="no-print"><button onclick="window.print()">Print Report</button></p></div>';
 }else if(tab==='Units'){
  const counts={};db.items.forEach(i=>counts[i.unit]=(counts[i.unit]||0)+1);
  h+='<div class="grid"><div class="card"><h3>Units in use</h3>'+(Object.keys(counts).length?Object.entries(counts).map(e=>'<p><strong>'+esc(e[0])+'</strong>: '+e[1]+' product(s)</p>').join(''):'<p class="muted">No products yet.</p>')+'</div>';
  h+='<form class="card form" id="conv"><h3 style="width:100%">Unit converter</h3><label>Value<input name="v" type="number" step="any" value="1" required></label><label>From<select name="from"><option>kg</option><option>gram</option><option>feet</option><option>inch</option><option>meter</option><option>litre</option><option>ml</option></select></label><label>To<select name="to"><option>gram</option><option>kg</option><option>inch</option><option>feet</option><option>meter</option><option>ml</option><option>litre</option></select></label><button>Convert</button><p id="convOut" style="width:100%"></p></form></div>';
 }else if(tab==='Bulk Stock'){
  h+='<form class="card form no-print" id="f"><label>Product<select name="item" required>'+db.items.map((i,n)=>'<option value="'+n+'">'+esc(i.name)+' ('+i.stock+' '+esc(i.unit)+')</option>').join('')+'</select></label><label>Action<select name="action"><option value="add">Add stock (purchase / delivery)</option><option value="remove">Remove stock (damage / return)</option></select></label><label>Quantity<input name="qty" type="number" min="0.01" step="any" required></label><label>Note<input name="note" placeholder="Supplier / reason"></label><button>Update Stock</button></form>';
  h+='<h3>Bulk stock history</h3>'+table(['Date','Product','Change','New Stock','Note'],db.records.bulk.slice().reverse().map(r=>'<tr><td>'+esc(r.date)+'</td><td>'+esc(r.item)+'</td><td>'+esc(r.change)+'</td><td>'+esc(r.stock)+'</td><td>'+esc(r.note)+'</td></tr>'));
 }else if(tab==='Barcode'){
  h+='<form class="card form no-print" id="lookup"><label>Scan / type barcode or SKU<input name="code" required placeholder="e.g. 896100100001"></label><button>Find Product</button></form><div id="bcOut"></div>';
  h+='<h3>Product labels</h3><div class="grid">'+db.items.map(i=>'<div class="label"><strong>'+esc(i.name)+'</strong><br>'+money(i.price)+' / '+esc(i.unit)+barcodeHtml(i.barcode)+'<div>'+esc(i.barcode)+'</div><span class="muted">SKU '+esc(i.sku)+'</span></div>').join('')+'</div><p class="no-print"><button onclick="window.print()">Print Labels</button></p>';
 }
 $('main').innerHTML=h;bind();
 if(tab==='Reports')drawChart(t.sales,t.exp);
}
function barcodeHtml(code){let bars='';const s=String(code||'0');for(let k=0;k<s.length;k++){const d=s.charCodeAt(k)%4+1;bars+='<i style="width:'+d+'px;margin-right:'+(d+1)+'px"></i>'}return '<div class="barcode" aria-hidden="true">'+bars+'</div>'}
function drawChart(sales,exp){const c=$('chart');if(!c)return;const x=c.getContext('2d'),max=Math.max(sales,exp,1);x.clearRect(0,0,520,240);x.fillStyle='#7c3aed';x.fillRect(80,200-(sales/max*170),90,sales/max*170);x.fillStyle='#dc2626';x.fillRect(280,200-(exp/max*170),90,exp/max*170);x.fillStyle='#17203a';x.font='14px Arial';x.fillText('Sales '+money(sales),65,222);x.fillText('Expenses '+money(exp),255,222)}
function bind(){
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;query='';notice='';render()});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const p=b.dataset.del.split(':');if(confirm('Delete this record?')){db[p[0]].splice(+p[1],1);save();notice='Record deleted.';render()}});
 const q=$('q');if(q)q.oninput=()=>{query=q.value;const pos=q.selectionStart;render();const nq=$('q');nq.focus();nq.setSelectionRange(pos,pos)};
 const f=$('f');if(f)f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));notice='';
  if(tab==='Customers'){db.customers.push({name:d.name.trim(),phone:d.phone.trim(),extra:d.extra.trim()});notice='Customer added.'}
  else if(tab==='Inventory'||tab==='Products'){if(db.items.some(i=>(d.barcode&&i.barcode===d.barcode.trim())||(d.sku&&i.sku.toLowerCase()===d.sku.trim().toLowerCase()))){notice='A product with that SKU or barcode already exists.';render();return}db.items.push({name:d.name.trim(),category:d.category.trim()||'General',sku:d.sku.trim()||('HW-'+Date.now().toString().slice(-6)),barcode:d.barcode.trim()||('8961'+Date.now().toString().slice(-8)),unit:d.unit,price:+d.price,stock:+d.stock,reorder:+d.reorder});notice='Product added.'}
  else if(tab==='Sales'){const i=db.items[+d.item];if(!i){notice='Add a product first.';render();return}const qty=+d.qty;if(qty>i.stock){notice='Not enough stock: only '+i.stock+' '+i.unit+' of '+i.name+' available.';render();return}i.stock=+(i.stock-qty).toFixed(3);db.sales.push({name:d.name.trim(),item:i.name,qty:qty,amount:Math.round(i.price*qty),date:d.date});notice='Sale recorded: '+money(i.price*qty)+'. Stock updated.'}
  else if(tab==='Expenses'){db.expenses.push({name:d.name.trim(),amount:+d.amount,date:d.date});notice='Expense added.'}
  else if(tab==='Bulk Stock'){const i=db.items[+d.item];if(!i){notice='Add a product first.';render();return}const qty=+d.qty;if(d.action==='remove'&&qty>i.stock){notice='Cannot remove more than the '+i.stock+' '+i.unit+' in stock.';render();return}i.stock=+((d.action==='add'?i.stock+qty:i.stock-qty)).toFixed(3);db.records.bulk.push({date:today(),item:i.name,change:(d.action==='add'?'+':'-')+qty+' '+i.unit,stock:i.stock+' '+i.unit,note:d.note.trim()});notice='Stock updated for '+i.name+'.'}
  save();render()};
 const conv=$('conv');if(conv)conv.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(conv));const base={kg:1000,gram:1,feet:0.3048,inch:0.0254,meter:1,litre:1000,ml:1};const fam=u=>['kg','gram'].includes(u)?'w':['feet','inch','meter'].includes(u)?'l':'v';$('convOut').textContent=fam(d.from)!==fam(d.to)?'Those units cannot be converted into each other.':(d.v+' '+d.from+' = '+((+d.v*base[d.from]/base[d.to]).toLocaleString('en-PK',{maximumFractionDigits:4}))+' '+d.to)};
 const lk=$('lookup');if(lk)lk.onsubmit=e=>{e.preventDefault();const code=new FormData(lk).get('code').trim().toLowerCase();const i=db.items.find(x=>x.barcode.toLowerCase()===code||x.sku.toLowerCase()===code);$('bcOut').innerHTML=i?'<div class="card"><h3>'+esc(i.name)+'</h3><p>'+money(i.price)+' / '+esc(i.unit)+' • Stock: '+i.stock+' '+esc(i.unit)+'<br>Category: '+esc(i.category)+' • SKU: '+esc(i.sku)+'</p></div>':'<div class="notice">No product found for that barcode or SKU.</div>'};
}
save();render();
