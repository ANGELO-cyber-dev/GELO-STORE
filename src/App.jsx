import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, ShoppingBag, Menu, X, Headphones, Watch, Cable, Laptop, Gamepad2, Camera, Truck, ShieldCheck, Globe2, ChevronDown, Plus, Minus, Trash2, Heart, Zap, SlidersHorizontal } from "lucide-react";

const demoProducts = [
  { id: 1, name: "Studio Pro Wireless Headphones", category: "Audio", price: 89500, old: 112000, tag: "BESTSELLER", rating: "4.9", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85", description: "Immersive sound, soft-touch comfort and all-day battery life." },
  { id: 2, name: "MagSafe Power Bank 20K", category: "Power", price: 48500, old: 56000, tag: "NEW", rating: "4.8", image: "https://images.unsplash.com/photo-1609592424845-3a1b4b7b4b4a?auto=format&fit=crop&w=900&q=85", description: "Fast, dependable power in a compact travel-ready design." },
  { id: 3, name: "Aero Smart Watch", category: "Wearables", price: 128000, old: null, tag: "FEATURED", rating: "4.9", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85", description: "A refined everyday wearable with fitness and wellness tools." },
  { id: 4, name: "USB-C 8-in-1 Hub", category: "Computer", price: 39500, old: null, tag: null, rating: "4.7", image: "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=85", description: "Connect your complete workspace through one compact hub." },
  { id: 5, name: "Portable Bluetooth Speaker", category: "Audio", price: 67500, old: null, tag: null, rating: "4.8", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85", description: "Room-filling sound, wherever the day takes you." },
  { id: 6, name: "Mechanical Gaming Keyboard", category: "Gaming", price: 92000, old: 105000, tag: "SALE", rating: "4.9", image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=85", description: "Tactile precision and a clean, considered desk aesthetic." },
  { id: 7, name: "Everyday Fast-Charge Kit", category: "Power", price: 28500, old: null, tag: null, rating: "4.7", image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85", description: "A reliable charging essential for home, work and travel." },
  { id: 8, name: "Creator Mini Camera", category: "Cameras", price: 245000, old: null, tag: "LIMITED", rating: "4.8", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85", description: "Capture sharp, beautiful moments in a compact body." }
];
const categories = [
  { name: "All products", icon: SlidersHorizontal },
  { name: "Audio", icon: Headphones },
  { name: "Wearables", icon: Watch },
  { name: "Power", icon: Zap },
  { name: "Computer", icon: Laptop },
  { name: "Gaming", icon: Gamepad2 },
  { name: "Cameras", icon: Camera }
];
const money = n => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

function App() {
  const [products, setProducts] = useState(demoProducts);
  const [catalogueStatus, setCatalogueStatus] = useState("preview");
  const [checkoutMessage, setCheckoutMessage] = useState("Checkout is not active yet. No payment will be taken.");
  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then(response => { if (!response.ok) throw new Error("Catalogue unavailable"); return response.json(); })
      .then(data => {
        if (!active || !Array.isArray(data.products)) return;
        if (data.products.length) {
          setProducts(data.products.map((p, index) => ({
            id: p.id || index, name: p.name, category: p.category || "Accessories",
            price: Math.round(Number(p.price_minor || 0) / 100),
            old: p.compare_at_minor == null ? null : Math.round(Number(p.compare_at_minor) / 100),
            tag: null, rating: "New", image: p.image_url || demoProducts[index % demoProducts.length].image,
            description: p.description || "A GELO everyday essential."
          })));
          setCatalogueStatus("live");
        } else {
          setCatalogueStatus("preview");
        }
      })
      .catch(() => { if (active) setCatalogueStatus("preview"); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    fetch("/api/checkout/config")
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (active && data?.message) setCheckoutMessage(data.message); })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  const [category, setCategory] = useState("All products");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [drawer, setDrawer] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => products.filter(p =>
    (category === "All products" || p.category === category) &&
    (p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase()))
  ), [category, query]);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const add = product => {
    setCart(old => old.some(i => i.id === product.id)
      ? old.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      : [...old, { ...product, qty: 1 }]);
    setNotice(product.name + " added to your bag");
    setTimeout(() => setNotice(""), 2400);
  };
  const changeQty = (id, delta) => setCart(old => old.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0));

  return <div className="site-shell">
    <div className="announcement"><span>WELCOME TO GELO</span><span>Premium tech. Thoughtful prices. Worldwide delivery.</span><a href="#products">Shop the collection <ArrowUpRight size={12}/></a></div>
    <header className="header">
      <button className="icon-btn mobile-only" aria-label="Open menu" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X/> : <Menu/>}</button>
      <a className="wordmark" href="#"><span className="logo-mark">G.</span><span>GELO<span className="wordmark-light">ACCESSORIES</span></span></a>
      <nav className={mobileMenu ? "nav nav-open" : "nav"}>
        <a href="#products" onClick={() => setMobileMenu(false)}>Shop</a><a href="#categories" onClick={() => setMobileMenu(false)}>Categories</a><a href="#story" onClick={() => setMobileMenu(false)}>Our story</a><a href="#support" onClick={() => setMobileMenu(false)}>Support</a>
      </nav>
      <div className="header-actions">
        <span className="currency-select"><Globe2 size={15}/> NGN · GLOBAL DELIVERY</span>
        <button className="bag-button" onClick={() => setDrawer(true)} aria-label="Open shopping bag"><ShoppingBag size={19}/><span>Bag</span><b>{count}</b></button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"></span> THE NEXT GENERATION OF EVERYDAY TECH</div>
          <h1>Good tech.<br/><em>Better living.</em></h1>
          <p>Discover accessories that make every day smarter. Carefully selected essentials, made to move with you.</p>
          <div className="hero-actions"><a className="primary-btn" href="#products">Explore collection <ArrowRight size={17}/></a><a className="text-link" href="#story">Discover GELO <ArrowUpRight size={15}/></a></div>
          <div className="hero-proof"><div className="proof-item"><ShieldCheck size={17}/><span>Quality checked</span></div><div className="proof-item"><Truck size={17}/><span>Worldwide delivery</span></div></div>
        </div>
        <div className="hero-visual"><div className="hero-image"></div><div className="hero-stamp"><span>GELO</span><small>TECHNOLOGY<br/>DELIVERED.</small></div><div className="hero-caption"><span>01 / THE EVERYDAY EDIT</span><span>DESIGNED FOR YOUR WORLD</span></div></div>
      </section>

      <section className="ticker"><div>DESIGNED FOR EVERY DAY <span>✳</span> BUILT FOR WHAT'S NEXT <span>✳</span> TECH THAT MOVES WITH YOU <span>✳</span> DESIGNED FOR EVERY DAY <span>✳</span> BUILT FOR WHAT'S NEXT <span>✳</span></div></section>

      <section className="category-section" id="categories"><div className="section-top"><div><div className="eyebrow">FIND YOUR EVERYDAY ESSENTIAL</div><h2>Shop by <em>category.</em></h2></div><p>Useful upgrades. Thoughtful details.<br/>Everything in its right place.</p></div>
        <div className="category-list">{categories.slice(1).map(({name, icon: Icon}) => <button key={name} onClick={() => {setCategory(name);document.getElementById("products")?.scrollIntoView({behavior:"smooth"});}} className={"category-chip " + (category === name ? "active" : "")}><Icon size={19}/><span>{name}</span><ArrowUpRight size={14}/></button>)}</div>
      </section>

      <section className="products-section" id="products"><div className="section-top product-heading"><div><div className="eyebrow">THE GELO EDIT</div><h2>Selected for <em>you.</em></h2></div><div className="search-wrap"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search the collection..." aria-label="Search products"/></div></div>
        <div className="catalogue-note">{catalogueStatus === "live" ? "LIVE CATALOGUE" : "PREVIEW CATALOGUE · Product examples only; availability and prices are not confirmed."}</div><div className="filter-row"><div className="filter-tabs">{categories.map(c=><button key={c.name} onClick={()=>setCategory(c.name)} className={category===c.name?"selected":""}>{c.name}</button>)}</div><span className="result-count">{filtered.length} ITEMS</span></div>
        {filtered.length ? <div className="product-grid">{filtered.map(p=><article className="product-card" key={p.id}><div className="product-image-wrap"><img src={p.image} alt={p.name} loading="lazy"/>{p.tag && <span className="product-tag">{p.tag}</span>}<button className="quick-add" onClick={()=>add(p)}><Plus size={16}/> Quick add</button></div><div className="product-meta"><span>{p.category}</span><span>★ {p.rating}</span></div><h3>{p.name}</h3><p className="product-desc">{p.description}</p><div className="price-line"><strong>{money(p.price)}</strong>{p.old && <del>{money(p.old)}</del>}</div></article>)}</div> : <div className="empty-results">No products match that search. Try another category or keyword.</div>}
      </section>

      <section className="feature-band" id="story"><div className="feature-image"></div><div className="feature-copy"><div className="eyebrow">A LITTLE MORE THOUGHT, IN EVERY DETAIL</div><h2>Technology should fit <em>your life.</em></h2><p>GELO is built around a simple idea: the right technology makes everyday life feel easier. We bring together useful accessories, considered design and a shopping experience that puts people first.</p><a className="text-link light-link" href="#products">Find your next essential <ArrowUpRight size={15}/></a></div></section>

      <section className="service-row" id="support"><div><Truck/><h3>Delivery that travels</h3><p>Shipping options for customers near and far.</p></div><div><ShieldCheck/><h3>Carefully selected</h3><p>Products chosen with quality in mind.</p></div><div><Globe2/><h3>Made for the world</h3><p>A store designed for international customers.</p></div><div><Heart/><h3>Here to help</h3><p>Friendly support before and after your order.</p></div></section>
    </main>
    <footer><div className="footer-main"><a className="wordmark footer-logo" href="#"><span className="logo-mark">G.</span><span>GELO<span className="wordmark-light">ACCESSORIES</span></span></a><p>Technology. Delivered.<br/>Good tech for better everyday living.</p><div className="footer-links"><a href="#products">Shop</a><a href="#story">Our story</a><a href="#support">Customer care</a><a href="mailto:hello@geloaccessories.com">Contact</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} GELO Accessories. All rights reserved.</span><span>NG · USD · GBP · EUR</span><span>Designed for everywhere.</span></div></footer>

    {notice && <div className="toast">{notice}</div>}
    {drawer && <div className="drawer-backdrop" onClick={()=>setDrawer(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your bag <span>({count})</span></h2></div><button className="icon-btn" onClick={()=>setDrawer(false)} aria-label="Close bag"><X/></button></div>
      {cart.length ? <><div className="cart-items">{cart.map(i=><div className="cart-item" key={i.id}><img src={i.image} alt=""/><div className="cart-item-info"><b>{i.name}</b><span>{money(i.price)}</span><div className="qty-control"><button onClick={()=>changeQty(i.id,-1)} aria-label="Decrease quantity"><Minus size={13}/></button><span>{i.qty}</span><button onClick={()=>changeQty(i.id,1)} aria-label="Increase quantity"><Plus size={13}/></button><button className="remove-item" onClick={()=>setCart(old=>old.filter(x=>x.id!==i.id))} aria-label="Remove item"><Trash2 size={13}/></button></div></div></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><p>{checkoutMessage} Shipping, taxes and duties will be confirmed before payment is enabled.</p><button className="primary-btn checkout-btn" onClick={async()=>{ try { const r=await fetch("/api/checkout/session",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({items:cart.map(i=>({productId:i.id,quantity:i.qty}))})}); const data=await r.json(); setNotice(data.message || "Checkout is not available yet. No payment has been taken."); } catch { setNotice("Checkout is unavailable. No payment has been taken."); } }}>Checkout unavailable <ArrowRight size={16}/></button></div></> : <div className="empty-cart"><ShoppingBag size={32}/><h3>Your bag is waiting.</h3><p>Find something that makes your everyday better.</p><button className="primary-btn" onClick={()=>setDrawer(false)}>Continue shopping <ArrowRight size={16}/></button></div>}
    </aside></div>}
  </div>;
}
export default App;