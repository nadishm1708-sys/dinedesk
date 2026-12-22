"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: string | number;
  imageUrl: string | null;
  category: { id: string; name: string };
};

type Category = { id: string; name: string };
type Cart = Record<string, number>;

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Cart>(() => {
    if (typeof window === "undefined") return {};
    const saved = window.localStorage.getItem("dinedesk-cart");
    return saved ? (JSON.parse(saved) as Cart) : {};
  });
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/menu").then((r) => r.json()).then((data) => {
      setItems(data.items ?? []);
      setCategories(data.categories ?? []);
    });
  }, []);

  useEffect(() => {
    localStorage.setItem("dinedesk-cart", JSON.stringify(cart));
  }, [cart]);

  const filtered = useMemo(() => items.filter((item) => {
    const matchesCategory = category === "all" || item.category.id === category;
    const matchesSearch = `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  }), [items, category, search]);

  const cartItems = items.filter((item) => cart[item.id]).map((item) => ({
    ...item,
    quantity: cart[item.id],
  }));
  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  function setQuantity(id: string, quantity: number) {
    setCart((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }

  async function checkout() {
    setMessage("");
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cartItems.map((item) => ({ menuItemId: item.id, quantity: item.quantity })),
        paymentMethod: "CASH",
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error === "Authentication required." ? "Please sign in before placing your order." : data.error);
      return;
    }
    setCart({});
    setCheckoutOpen(false);
    setMessage(`Order ${data.order.orderNumber} placed successfully.`);
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Dine in or take away</p>
          <h1 className="mt-2 text-4xl font-black text-[#101827]">Our menu</h1>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dishes" className="w-full rounded-full border border-[#d9cbb6] bg-white py-3 pl-11 pr-4 outline-none focus:border-orange-500" />
        </div>
      </div>

      {message && <div className="mt-6 rounded-2xl bg-emerald-50 px-5 py-4 text-sm font-bold text-emerald-800">{message}</div>}

      <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
        <button onClick={() => setCategory("all")} className={`shrink-0 rounded-full px-5 py-2 text-sm font-bold ${category === "all" ? "bg-[#101827] text-white" : "border border-[#d9cbb6] bg-white"}`}>All</button>
        {categories.map((cat) => (
          <button key={cat.id} onClick={() => setCategory(cat.id)} className={`shrink-0 rounded-full px-5 py-2 text-sm font-bold ${category === cat.id ? "bg-[#101827] text-white" : "border border-[#d9cbb6] bg-white"}`}>{cat.name}</button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-3xl border border-[#e9dfd0] bg-white">
            <img src={item.imageUrl ?? "https://images.unsplash.com/photo-1547592180-85f173990554"} alt={item.name} className="h-52 w-full object-cover" />
            <div className="p-5">
              <div className="flex justify-between gap-3">
                <h2 className="text-lg font-bold">{item.name}</h2>
                <span className="font-black text-orange-600">${Number(item.price).toFixed(2)}</span>
              </div>
              <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{item.description}</p>
              {cart[item.id] ? (
                <div className="mt-4 flex items-center justify-between rounded-full bg-[#f5ede1] p-1">
                  <button aria-label={`Decrease ${item.name}`} onClick={() => setQuantity(item.id, cart[item.id] - 1)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white"><Minus size={16} /></button>
                  <span className="font-bold">{cart[item.id]}</span>
                  <button aria-label={`Increase ${item.name}`} onClick={() => setQuantity(item.id, cart[item.id] + 1)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#101827] text-white"><Plus size={16} /></button>
                </div>
              ) : (
                <button onClick={() => setQuantity(item.id, 1)} className="mt-4 w-full rounded-full bg-[#101827] py-3 text-sm font-bold text-white hover:bg-orange-600">Add to order</button>
              )}
            </div>
          </article>
        ))}
      </div>

      {cartItems.length > 0 && (
        <button onClick={() => setCheckoutOpen(true)} className="fixed bottom-5 right-5 flex items-center gap-3 rounded-full bg-orange-500 px-5 py-4 font-black text-white shadow-2xl">
          <ShoppingBag size={20} /> Cart · ${total.toFixed(2)}
        </button>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true">
          <aside className="h-full w-full max-w-md overflow-y-auto bg-[#fbf7ef] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black">Your order</h2>
              <button onClick={() => setCheckoutOpen(false)} className="text-2xl" aria-label="Close cart">×</button>
            </div>
            <div className="mt-6 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-white p-3">
                  <img src={item.imageUrl ?? "https://images.unsplash.com/photo-1547592180-85f173990554"} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="font-bold">{item.name}</p>
                    <p className="text-sm text-slate-500">${(Number(item.price) * item.quantity).toFixed(2)}</p>
                  </div>
                  <button onClick={() => setQuantity(item.id, 0)} aria-label={`Remove ${item.name}`}><Trash2 size={18} /></button>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2 border-t border-[#e9dfd0] pt-5 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
              <div className="flex justify-between text-lg font-black"><span>Total</span><span>${total.toFixed(2)}</span></div>
              <p className="pt-2 text-xs text-slate-500">Payment at restaurant / cash on delivery</p>
            </div>
            <button onClick={checkout} disabled={!cartItems.length} className="mt-6 w-full rounded-full bg-orange-500 py-4 font-black text-white hover:bg-orange-600 disabled:opacity-50">Place order</button>
          </aside>
        </div>
      )}
    </div>
  );
}
