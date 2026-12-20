import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, Plus, Minus, X, Clock3, Star, MapPin, Utensils, LogIn, UserRound, PackageCheck } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const fallback = [
 { _id:"demo-0", name:"Classic Veg Burger", description:"Crispy patty, fresh lettuce and house sauce.", price:149, category:"Burgers", image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900", rating:4.7 },
 { _id:"demo-1", name:"Margherita Pizza", description:"Italian tomatoes, mozzarella and fresh basil.", price:249, category:"Pizza", image:"https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900", rating:4.8 },
 { _id:"demo-2", name:"Paneer Tikka Bowl", description:"Smoky paneer, rice, salad and mint chutney.", price:199, category:"Indian", image:"https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=900", rating:4.6 },
 { _id:"demo-3", name:"Masala Dosa", description:"Golden dosa served with sambar and chutneys.", price:129, category:"Indian", image:"https://images.unsplash.com/photo-1589301760014-d929f3979a?auto=format&fit=crop&w=900&q=80", rating:4.5 },
 { _id:"demo-4", name:"Chocolate Brownie", description:"Warm fudgy brownie with rich chocolate.", price:99, category:"Desserts", image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900", rating:4.9 },
 { _id:"demo-5", name:"Cold Coffee", description:"Chilled creamy coffee, freshly blended.", price:119, category:"Drinks", image:"https://images.unsplash.com/photo-1461988625982-7e46a099bf4f?w=900", rating:4.4 }
];

export default function App() {
 const [foods,setFoods]=useState(fallback), [category,setCategory]=useState("All"), [search,setSearch]=useState("");
 const [cart,setCart]=useState([]), [drawer,setDrawer]=useState(false), [authOpen,setAuthOpen]=useState(false);
 const [mode,setMode]=useState("login"), [name,setName]=useState(""), [email,setEmail]=useState(""), [password,setPassword]=useState("");
 const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem("sfd_user")||"null"));
 const [token,setToken]=useState(()=>localStorage.getItem("sfd_token")||"");
 const [address,setAddress]=useState(""), [orders,setOrders]=useState([]), [notice,setNotice]=useState("");
 const [showOrders,setShowOrders]=useState(false);

 useEffect(()=>{ fetch(`${API}/api/foods`).then(r=>r.json()).then(d=>{if(Array.isArray(d)&&d.length)setFoods(d)}).catch(()=>{}); },[]);
 const categories=["All","Burgers","Pizza","Indian","Desserts","Drinks"];
 const visible=useMemo(()=>foods.filter(f=>(category==="All"||f.category===category)&&f.name.toLowerCase().includes(search.toLowerCase())),[foods,category,search]);
 const count=cart.reduce((s,i)=>s+i.quantity,0), subtotal=cart.reduce((s,i)=>s+i.price*i.quantity,0);
 const flash=(m)=>{setNotice(m);setTimeout(()=>setNotice(""),3200)};
 const add=(food)=>setCart(old=>{const found=old.find(i=>i.id===food._id);return found?old.map(i=>i.id===food._id?{...i,quantity:i.quantity+1}:i):[...old,{id:food._id,name:food.name,price:food.price,image:food.image,quantity:1}]});
 const change=(id,delta)=>setCart(old=>old.map(i=>i.id===id?{...i,quantity:i.quantity+delta}:i).filter(i=>i.quantity>0));
 async function submitAuth(e){
  e.preventDefault();
  try{
   const res=await fetch(`${API}/api/auth/${mode}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,password})});
   const data=await res.json(); if(!res.ok)throw new Error(data.message||"Authentication failed");
   setToken(data.token);setUser(data.user);localStorage.setItem("sfd_token",data.token);localStorage.setItem("sfd_user",JSON.stringify(data.user));setAuthOpen(false);flash(`Welcome, ${data.user.name}!`);
  }catch(err){flash(err.message)}
 }
 async function checkout(){
  if(!token){setDrawer(false);setAuthOpen(true);flash("Please log in to place your order.");return}
  if(!address.trim()){flash("Please enter your delivery address.");return}
  try{
   const res=await fetch(`${API}/api/orders`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({items:cart,address})});
   const data=await res.json();if(!res.ok)throw new Error(data.message||"Order failed");
   setCart([]);setAddress("");setDrawer(false);flash("Order placed successfully!");loadOrders();
  }catch(err){flash(err.message)}
 }
 async function loadOrders(){
  if(!token)return;
  try{const r=await fetch(`${API}/api/orders/my`,{headers:{Authorization:`Bearer ${token}`}});const d=await r.json();if(r.ok)setOrders(d)}catch{}
 }
 function logout(){setUser(null);setToken("");localStorage.removeItem("sfd_user");localStorage.removeItem("sfd_token");setShowOrders(false);flash("You have logged out.");}
 return <div className="app">
  <header className="topbar"><a className="brand" href="#"><span className="brand-icon">c</span> crave<span className="dot">.</span></a><nav><a href="#menu">Explore</a><a href="#why">Why Crave?</a></nav><div className="top-actions"><button className="location"><MapPin size={16}/> Deliver to <b>your location</b></button>{user?<button className="user-btn" onClick={()=>{setShowOrders(!showOrders);loadOrders()}}><UserRound size={17}/>{user.name.split(" ")[0]}</button>:<button className="login-btn" onClick={()=>setAuthOpen(true)}><LogIn size={17}/> Log in</button>}<button className="cart-btn" onClick={()=>setDrawer(true)}><ShoppingBag size={18}/><span>Cart</span><b>{count}</b></button></div></header>
  <main>
   <section className="hero"><div className="hero-copy"><span className="eyebrow">GOOD FOOD. GOOD MOOD.</span><h1>Big cravings.<br/><em>Zero waiting.</em></h1><p>Your favourite flavours, freshly made and delivered right to your door.</p><div className="hero-search"><Search size={20}/><input value={search} onChange={e=>{setSearch(e.target.value);document.getElementById("menu")?.scrollIntoView({behavior:"smooth"})}} placeholder="Search for pizza, burgers, dosa..."/><button onClick={()=>document.getElementById("menu").scrollIntoView({behavior:"smooth"})}>Find food</button></div><div className="hero-meta"><span><Clock3 size={16}/> 30 min delivery</span><span><Star size={16} fill="currentColor"/> 4.8 customer rating</span></div></div><div className="hero-art"><div className="hero-image"><img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1000" alt="Freshly baked pizza"/></div><div className="floating-tag"><span>🔥</span><div><b>Fresh & tasty</b><small>Made just for you</small></div></div><div className="round-stamp">MADE WITH<br/>LOVE ✳</div></div></section>
   <section className="trust"><div><b>🍅</b><span>Fresh ingredients</span></div><div><b>⚡</b><span>Quick delivery</span></div><div><b>♡</b><span>Made with care</span></div><div><b>✦</b><span>Great taste, always</span></div></section>
   <section id="menu" className="menu-section"><div className="section-heading"><div><span className="eyebrow">THE GOOD STUFF</span><h2>Find your <em>favourite.</em></h2></div><p>Something delicious is just a few clicks away.</p></div><div className="filters">{categories.map(c=><button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="food-grid">{visible.map(food=><article className="food-card" key={food._id}><div className="food-photo"><img src={food.image} alt={food.name} onError={e=>e.currentTarget.src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900"}/><span className="rating"><Star size={13} fill="currentColor"/>{food.rating||"4.6"}</span></div><div className="food-info"><div className="food-category">{food.category}</div><h3>{food.name}</h3><p>{food.description}</p><div className="food-bottom"><b>₹{food.price}</b><button onClick={()=>{add(food);flash(`${food.name} added to cart`)}}><Plus size={16}/> Add</button></div></div></article>)}</div>{visible.length===0&&<div className="empty">No dishes found. Try another search.</div>}</section>
   <section id="why" className="why"><div><span className="eyebrow">A LITTLE EXTRA LOVE</span><h2>Good food should<br/>feel <em>effortless.</em></h2></div><p>From the first bite to the last, we make every meal worth looking forward to. Browse, add to cart, and let the good times roll.</p><div className="why-badge">GOOD<br/>FOOD<br/>CLUB ✳</div></section>
  </main>
  <footer><a className="brand" href="#"><span className="brand-icon">c</span> crave<span className="dot">.</span></a><span>© 2026 Crave Food Delivery · Built as a MERN college project</span><span>Freshly made. Happily delivered.</span></footer>
  {notice&&<div className="toast">{notice}</div>}
  {showOrders&&<div className="orders-panel"><button className="close" onClick={()=>setShowOrders(false)}><X/></button><h3><PackageCheck/> Your orders</h3>{orders.length?orders.map(o=><div className="order-row" key={o._id}><b>₹{o.total}</b><span>{o.status} · {new Date(o.createdAt).toLocaleDateString()}</span><small>{o.items.map(i=>`${i.name} × ${i.quantity}`).join(", ")}</small></div>):<p>No orders yet.</p>}<button className="text-btn" onClick={logout}>Log out</button></div>}
  {drawer&&<div className="overlay" onClick={()=>setDrawer(false)}><aside className="drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><h2>Your cart <span>({count})</span></h2><button className="icon-btn" onClick={()=>setDrawer(false)}><X/></button></div>{cart.length? <><div className="cart-items">{cart.map(i=><div className="cart-item" key={i.id}><img src={i.image} alt=""/><div className="cart-detail"><b>{i.name}</b><span>₹{i.price}</span><div className="qty"><button onClick={()=>change(i.id,-1)}><Minus size={13}/></button>{i.quantity}<button onClick={()=>change(i.id,1)}><Plus size={13}/></button></div></div><b>₹{i.price*i.quantity}</b></div>)}</div><label className="address-label">Delivery address<textarea value={address} onChange={e=>setAddress(e.target.value)} placeholder="House no., street, area, city..." rows="3"/></label><div className="bill"><span>Subtotal</span><b>₹{subtotal}</b><span>Delivery fee</span><b>{subtotal>=299?"FREE":"₹25"}</b><strong>Total</strong><strong>₹{subtotal+(subtotal>=299?0:25)}</strong></div><button className="checkout" onClick={checkout}>Place order · ₹{subtotal+(subtotal>=299?0:25)}</button><small className="secure-note">Cash on delivery · Demo checkout</small></>:<div className="cart-empty"><ShoppingBag size={40}/><h3>Your cart is hungry.</h3><p>Add something delicious to get started.</p><button onClick={()=>setDrawer(false)}>Explore menu</button></div>}</aside></div>}
  {authOpen&&<div className="overlay" onClick={()=>setAuthOpen(false)}><div className="auth-modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setAuthOpen(false)}><X/></button><span className="eyebrow">WELCOME TO CRAVE</span><h2>{mode==="login"?"Good to see you.":"Join the good food club."}</h2><p>{mode==="login"?"Log in to continue your order.":"Create an account to start ordering."}</p><form onSubmit={submitAuth}>{mode==="register"&&<input required placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}/>}<input required type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/><input required minLength="6" type="password" placeholder="Password (min. 6 characters)" value={password} onChange={e=>setPassword(e.target.value)}/><button className="checkout">{mode==="login"?"Log in":"Create account"}</button></form><button className="switch-mode" onClick={()=>setMode(mode==="login"?"register":"login")}>{mode==="login"?"New here? Create an account":"Already have an account? Log in"}</button></div></div>}
 </div>;
}
