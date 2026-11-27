/** BurgerPlay: demo frontend, without checkout backend. */
(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = value => '$' + value.toFixed(2);
const ingredients = [
{id:'top',name:'Pan superior',emoji:'🥯',required:true},
{id:'onion',name:'Cebolla',emoji:'🧅'},
{id:'lettuce',name:'Lechuga',emoji:'🥬'},
{id:'tomato',name:'Tomate',emoji:'🍅'},
{id:'cheese',name:'Queso',emoji:'🧀'},
{id:'patty',name:'Carne de res',emoji:'🥩',required:true},
{id:'sauce',name:'Salsa especial',emoji:'🥫'},
{id:'bottom',name:'Pan inferior',emoji:'🍞',required:true}
];
const products = [
{id:'classic',name:'Hamburguesa Clásica',description:'Carne de res, queso, vegetales y salsa.',price:7.90,emoji:'🍔',category:'Hamburguesas'},
{id:'double',name:'Hamburguesa Doble',description:'Doble carne y doble queso.',price:10.90,emoji:'🍔',category:'Hamburguesas'},
{id:'combo',name:'Combo Especial',description:'Hamburguesa, papas y bebida.',price:12.90,emoji:'🍔🍟',category:'Combos'},
{id:'fries',name:'Papas Crujientes',description:'Papas doradas con sal.',price:3.90,emoji:'🍟',category:'Acompañamientos'},
{id:'chicken',name:'Pollo Crispy',description:'Pollo crujiente y delicioso.',price:8.50,emoji:'🍗',category:'Acompañamientos'},
{id:'drink',name:'Refresco Grande',description:'Bebida refrescante de 700 ml.',price:2.50,emoji:'🥤',category:'Bebidas'}
];
const categories=['Todos','Hamburguesas','Combos','Acompañamientos','Bebidas'];
const icons={Todos:'✨',Hamburguesas:'🍔',Combos:'🥤',Acompañamientos:'🍟',Bebidas:'🥤'};
let category='Todos',query='';
let cart=[{lineId:1,productId:'classic',quantity:1,removed:[]}], nextId=2, editId=null, draft=new Set(), noticeTimer;
const productFor=id=>products.find(p=>p.id===id);
const lineFor=id=>cart.find(l=>l.lineId===id);
const isBurger=p=>p.category==='Hamburguesas';
function notify(message){const t=$('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>t.classList.remove('visible'),2400)}
function renderCategories(){
$('#chips').innerHTML=categories.map(c=>`<button class="chip ${category===c?'active':''}" data-category="${c}">${icons[c]} ${c}</button>`).join('');
$$('.sidebar [data-category]').forEach(el=>el.classList.toggle('active',el.dataset.category===category));
}
function renderProducts(){
const view=products.filter(p=>(category==='Todos'||p.category===category)&&(p.name+' '+p.description).toLocaleLowerCase('es').includes(query));
$('#product-count').textContent=view.length+' productos';
$('#products').innerHTML=view.length?view.map(p=>`<article class="product"><div class="product-visual"><span>${p.emoji}</span></div><div class="product-info"><h3>${p.name}</h3><p>${p.description}</p><div class="product-price">${money(p.price)}</div><button data-add="${p.id}">${isBurger(p)?'🎮 Pedir y personalizar':'+ Añadir al pedido'}</button></div></article>`).join(''):'<p>No se encontraron productos.</p>';
}
function renderCart(){
$('#cart-items').innerHTML=cart.length?cart.map(l=>{const p=productFor(l.productId);const names=l.removed.map(id=>ingredients.find(i=>i.id===id)?.name.toLowerCase()).filter(Boolean);
return `<div class="cart-item"><div class="ci-emoji">${p.emoji}</div><div class="ci-info"><strong>${p.name}</strong><small>${names.length?'Sin '+names.join(', '):'Preparación original'}</small><b>${money(p.price*l.quantity)}</b><div class="quantity"><button data-qty="${l.lineId}" data-change="-1" aria-label="Reducir cantidad">−</button><span>${l.quantity}</span><button data-qty="${l.lineId}" data-change="1" aria-label="Aumentar cantidad">+</button></div></div><div class="ci-controls">${isBurger(p)?`<button class="small-btn" data-edit="${l.lineId}" title="Modificar" aria-label="Modificar ${p.name}">✎</button>`:''}<button class="small-btn" data-remove="${l.lineId}" title="Eliminar" aria-label="Eliminar ${p.name}">✕</button></div></div>`;}).join(''):'<p>Tu carrito está vacío.</p>';
const count=cart.reduce((a,l)=>a+l.quantity,0);$('#cart-count').textContent=count;$('#mobile-count').textContent=count;$('#cart-total').textContent=money(cart.reduce((a,l)=>a+productFor(l.productId).price*l.quantity,0));
}
function addProduct(id){const p=productFor(id);if(!p)return;if(isBurger(p)){const l={lineId:nextId++,productId:id,quantity:1,removed:[]};cart.push(l);renderCart();openEditor(l.lineId);return}
const old=cart.find(l=>l.productId===id);if(old)old.quantity++;else cart.push({lineId:nextId++,productId:id,quantity:1,removed:[]});renderCart();notify('✓ '+p.name+' agregado al pedido');
}
function renderIngredients(){
$('#ingredients').innerHTML=ingredients.map(i=>{const off=draft.has(i.id);return `<button class="ingredient ${off?'off':''}" data-ingredient="${i.id}" ${i.required?'disabled':''} aria-pressed="${off}"><span class="ingredient-emoji">${i.emoji}</span><span class="ingredient-name">${i.name}</span><span class="ingredient-status">${i.required?'Fijo':off?'✕ Quitado':'✓ Incluir'}</span></button>`;}).join('');
$$('#burger-art [data-layer],#preview-burger [data-layer]').forEach(el=>el.classList.toggle('removed',draft.has(el.dataset.layer)));
const names=[...draft].map(id=>ingredients.find(i=>i.id===id)?.name.toLowerCase()).filter(Boolean);$('#removed-count').textContent=names.length;$('#preview-label').textContent=names.length?'🍔 Sin '+names.join(', '):'🍔 Hamburguesa original';
}
function openEditor(id){const l=lineFor(id);if(!l)return;editId=id;draft=new Set(l.removed);const price=money(productFor(l.productId).price);$('#editor-price').textContent=price;$('#editor-total').textContent=price;$('#editor-title').textContent='🍔 Modificar '+productFor(l.productId).name;$('#editor-backdrop').classList.remove('hidden');renderIngredients();$('#editor-close').focus();}
function closeEditor(){$('#editor-backdrop').classList.add('hidden');editId=null;}
function changeQty(id,delta){const l=lineFor(id);if(!l)return;l.quantity+=delta;if(l.quantity<=0)cart=cart.filter(x=>x.lineId!==id);renderCart();}
document.addEventListener('click',e=>{
const add=e.target.closest('[data-add]');if(add)return addProduct(add.dataset.add);
const cat=e.target.closest('[data-category]');if(cat){category=cat.dataset.category;renderCategories();renderProducts();return}
const edit=e.target.closest('[data-edit]');if(edit)return openEditor(Number(edit.dataset.edit));
const qty=e.target.closest('[data-qty]');if(qty)return changeQty(Number(qty.dataset.qty),Number(qty.dataset.change));
const remove=e.target.closest('[data-remove]');if(remove){cart=cart.filter(l=>l.lineId!==Number(remove.dataset.remove));renderCart();return}
const item=e.target.closest('[data-ingredient]');if(item&&!item.disabled){const id=item.dataset.ingredient;draft.has(id)?draft.delete(id):draft.add(id);renderIngredients();}
});
$('#search').addEventListener('input',e=>{query=e.target.value.trim().toLocaleLowerCase('es');renderProducts()});
$('#editor-close').addEventListener('click',closeEditor);
$('#editor-backdrop').addEventListener('click',e=>{if(e.target.id==='editor-backdrop')closeEditor()});
$('#reset').addEventListener('click',()=>{draft.clear();renderIngredients();notify('Hamburguesa restablecida')});
$('#save').addEventListener('click',()=>{const line=lineFor(editId);if(line)line.removed=[...draft];renderCart();closeEditor();notify('✓ Cambios guardados en el carrito')});
$('#hero-customize').addEventListener('click',()=>{const line=cart.find(l=>isBurger(productFor(l.productId)));line?openEditor(line.lineId):addProduct('classic')});
$('#checkout').addEventListener('click',()=>{if(!cart.length)return notify('Añade productos para continuar');$('#success-backdrop').classList.remove('hidden')});
$('#success-close').addEventListener('click',()=>$('#success-backdrop').classList.add('hidden'));
$('#mobile-cart').addEventListener('click',()=>$('#cart-panel').classList.add('open'));
$('#cart-close').addEventListener('click',()=>$('#cart-panel').classList.remove('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#success-backdrop').classList.contains('hidden'))$('#success-backdrop').classList.add('hidden');else if(!$('#editor-backdrop').classList.contains('hidden'))closeEditor();else $('#cart-panel').classList.remove('open')}});
renderCategories();renderProducts();renderCart();openEditor(1);
})();