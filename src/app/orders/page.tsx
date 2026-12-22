"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function OrdersPage() {
  type OrderItem = { name: string; quantity: number };
  type Order = { id: string; orderNumber: string; createdAt: string; status: string; items: OrderItem[]; total: number | string };
  type Reservation = { id: string; status: string; guests: number; startTime: string; table: { name: string } };
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/reservations").then((r) => r.json()),
    ]).then(([orderData, reservationData]) => {
      setOrders(orderData.orders ?? []);
      setReservations(reservationData.reservations ?? []);
      if (orderData.error) setError(orderData.error);
    });
  }, []);

  async function cancelReservation(id: string) {
    const response = await fetch(`/api/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (response.ok) setReservations((current) => current.map((r) => r.id === id ? { ...r, status: "CANCELLED" } : r));
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 lg:px-8">
      <h1 className="text-4xl font-black">My DineDesk</h1>
      {error && <div className="mt-6 rounded-2xl bg-amber-50 p-5 text-sm font-bold"><p>{error}</p><Link href="/login" className="mt-2 inline-block text-orange-600 underline">Sign in</Link></div>}

      <section className="mt-10">
        <h2 className="text-2xl font-black">Order history</h2>
        {orders.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-[#d9cbb6] p-8 text-center text-slate-500">No orders yet. <Link href="/menu" className="font-bold text-orange-600">Browse the menu</Link></div>
        ) : (
          <div className="mt-4 space-y-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-[#e9dfd0] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="font-black">{order.orderNumber}</p><p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString()}</p></div>
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-black text-orange-700">{order.status}</span>
                </div>
                <p className="mt-4 text-sm text-slate-600">{order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}</p>
                <p className="mt-3 font-black">${Number(order.total).toFixed(2)}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-black">Reservations</h2>
        {reservations.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-[#d9cbb6] p-8 text-center text-slate-500">No reservations yet. <Link href="/reservations" className="font-bold text-orange-600">Reserve a table</Link></div>
        ) : (
          <div className="mt-4 space-y-4">
            {reservations.map((reservation) => (
              <article key={reservation.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e9dfd0] bg-white p-5">
                <div><p className="font-black">{reservation.table.name} · {reservation.guests} guests</p><p className="mt-1 text-sm text-slate-500">{new Date(reservation.startTime).toLocaleString()}</p></div>
                {reservation.status !== "CANCELLED" && <button onClick={() => cancelReservation(reservation.id)} className="rounded-full border border-red-200 px-4 py-2 text-sm font-bold text-red-700">Cancel</button>}
                {reservation.status === "CANCELLED" && <span className="text-sm font-bold text-slate-400">Cancelled</span>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
