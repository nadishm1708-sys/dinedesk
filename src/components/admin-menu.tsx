"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number | string;
  imageUrl: string | null;
  available: boolean;
  popular: boolean;
  featured: boolean;
  categoryId: string;
};
type Category = { id: string; name: string };

export function AdminMenu({ initialItems, categories }: { initialItems: MenuItem[]; categories: Category[] }) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [open, setOpen] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"),
      description: form.get("description"),
      price: Number(form.get("price")),
      imageUrl: form.get("imageUrl"),
      categoryId: form.get("categoryId"),
      available: form.get("available") === "on",
      popular: form.get("popular") === "on",
      featured: form.get("featured") === "on",
    };
    const response = await fetch(editing ? `/api/admin/menu/${editing.id}` : "/api/admin/menu", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (response.ok) window.location.reload();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this menu item?")) return;
    const response = await fetch(`/api/admin/menu/${id}`, { method: "DELETE" });
    if (response.ok) setItems((current) => current.filter((item) => item.id !== id));
  }

  function startCreate() {
    setEditing(null);
    setOpen(true);
  }

  function startEdit(item: MenuItem) {
    setEditing(item);
    setOpen(true);
  }

  return (
    <>
      <button onClick={startCreate} className="mt-5 inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white"><Plus size={18} /> Add menu item</button>
      <div className="mt-5 overflow-hidden rounded-3xl border border-[#e9dfd0] bg-white">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 border-b border-[#f1eadf] p-4 last:border-0">
            <img src={item.imageUrl ?? "https://images.unsplash.com/photo-1547592180-85f173990554"} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1"><p className="truncate font-bold">{item.name}</p><p className="text-sm text-slate-500">${Number(item.price).toFixed(2)} · {item.available ? "Available" : "Unavailable"}</p></div>
            <button onClick={() => startEdit(item)} aria-label={`Edit ${item.name}`} className="rounded-full p-2 hover:bg-[#f5ede1]"><Pencil size={18} /></button>
            <button onClick={() => remove(item.id)} aria-label={`Delete ${item.name}`} className="rounded-full p-2 text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-[#fbf7ef] p-6">
            <div className="flex items-center justify-between"><h3 className="text-2xl font-black">{editing ? "Edit item" : "Add item"}</h3><button type="button" onClick={() => setOpen(false)} className="text-2xl">×</button></div>
            <label className="mt-5 block text-sm font-bold">Name<input name="name" defaultValue={editing?.name} required className="mt-2 w-full rounded-xl border border-[#d9cbb6] bg-white px-4 py-3" /></label>
            <label className="mt-4 block text-sm font-bold">Description<textarea name="description" defaultValue={editing?.description} rows={3} className="mt-2 w-full rounded-xl border border-[#d9cbb6] bg-white px-4 py-3" /></label>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <label className="text-sm font-bold">Price<input name="price" type="number" min="0" step="0.01" defaultValue={editing ? Number(editing.price) : ""} required className="mt-2 w-full rounded-xl border border-[#d9cbb6] bg-white px-4 py-3" /></label>
              <label className="text-sm font-bold">Category<select name="categoryId" defaultValue={editing?.categoryId} required className="mt-2 w-full rounded-xl border border-[#d9cbb6] bg-white px-4 py-3">{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            </div>
            <label className="mt-4 block text-sm font-bold">Image URL<input name="imageUrl" defaultValue={editing?.imageUrl ?? ""} className="mt-2 w-full rounded-xl border border-[#d9cbb6] bg-white px-4 py-3" /></label>
            <div className="mt-5 flex flex-wrap gap-5 text-sm font-bold">
              <label><input type="checkbox" name="available" defaultChecked={editing?.available ?? true} className="mr-2" />Available</label>
              <label><input type="checkbox" name="popular" defaultChecked={editing?.popular} className="mr-2" />Popular</label>
              <label><input type="checkbox" name="featured" defaultChecked={editing?.featured} className="mr-2" />Featured</label>
            </div>
            <button className="mt-6 w-full rounded-full bg-[#101827] py-4 font-black text-white">Save menu item</button>
          </form>
        </div>
      )}
    </>
  );
}
