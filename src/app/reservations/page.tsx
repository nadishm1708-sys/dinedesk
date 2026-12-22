"use client";

import { useEffect, useState } from "react";

type Table = { id: string; name: string; capacity: number; location: string | null };

export default function ReservationsPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/tables").then((r) => r.json()).then((data) => setTables(data.tables ?? [])).catch(() => {});
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: form.get("customerName"),
        email: form.get("email"),
        phone: form.get("phone"),
        date: form.get("date"),
        time: form.get("time"),
        guests: Number(form.get("guests")),
        tableId: form.get("tableId"),
        durationMinutes: 90,
        specialRequests: form.get("specialRequests"),
      }),
    });
    const data = await response.json();
    setLoading(false);
    setMessage(response.ok ? `Table reserved successfully for ${data.reservation.guests} guests.` : data.error);
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 lg:px-8">
      <div className="rounded-[2rem] bg-[#101827] px-6 py-10 text-white sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-400">Reservations</p>
        <h1 className="mt-2 text-4xl font-black">Reserve your table</h1>
        <p className="mt-3 max-w-xl text-slate-300">Choose a table and let us prepare a warm welcome.</p>
      </div>
      <form onSubmit={submit} className="mt-8 grid gap-5 rounded-[2rem] border border-[#e9dfd0] bg-white p-6 sm:grid-cols-2 sm:p-8">
        {[
          ["customerName", "Full name", "text"],
          ["email", "Email", "email"],
          ["phone", "Phone number", "tel"],
        ].map(([name, label, type]) => (
          <label key={name} className="text-sm font-bold">
            {label}
            <input name={name} type={type} required className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 font-normal outline-none focus:border-orange-500" />
          </label>
        ))}
        <label className="text-sm font-bold">
          Date
          <input name="date" type="date" min={today} required className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 font-normal outline-none focus:border-orange-500" />
        </label>
        <label className="text-sm font-bold">
          Time
          <input name="time" type="time" required className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 font-normal outline-none focus:border-orange-500" />
        </label>
        <label className="text-sm font-bold">
          Guests
          <select name="guests" required defaultValue="2" className="mt-2 w-full rounded-xl border border-[#d9cbb6] bg-white px-4 py-3 font-normal outline-none focus:border-orange-500">
            {[1,2,3,4,5,6,7,8,9,10,11,12].map((n) => <option key={n} value={n}>{n} guest{n > 1 ? "s" : ""}</option>)}
          </select>
        </label>
        <label className="text-sm font-bold">
          Table
          <select name="tableId" required className="mt-2 w-full rounded-xl border border-[#d9cbb6] bg-white px-4 py-3 font-normal outline-none focus:border-orange-500">
            <option value="">Select an available table</option>
            {tables.map((table) => <option key={table.id} value={table.id}>{table.name} · up to {table.capacity} · {table.location}</option>)}
          </select>
        </label>
        <label className="text-sm font-bold sm:col-span-2">
          Special requests
          <textarea name="specialRequests" maxLength={500} rows={4} className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 font-normal outline-none focus:border-orange-500" />
        </label>
        {message && <p className={`sm:col-span-2 rounded-xl px-4 py-3 text-sm font-bold ${message.includes("successfully") ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{message}</p>}
        <button disabled={loading} className="sm:col-span-2 rounded-full bg-orange-500 py-4 font-black text-white hover:bg-orange-600 disabled:opacity-50">
          {loading ? "Confirming..." : "Confirm reservation"}
        </button>
      </form>
    </div>
  );
}
