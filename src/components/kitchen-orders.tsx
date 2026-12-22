"use client";

import { useState } from "react";

type KitchenOrder = {
  id: string;
  orderNumber: string;
  status: string;
  specialInstructions: string | null;
  items: { name: string; quantity: number }[];
};

const nextStatus: Record<string, string> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PREPARING",
  PREPARING: "READY",
  READY: "COMPLETED",
};

export function KitchenOrders({ initialOrders }: { initialOrders: KitchenOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);

  async function updateStatus(order: KitchenOrder) {
    const status = nextStatus[order.status];
    if (!status) return;
    const response = await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      setOrders((current) => status === "COMPLETED" ? current.filter((item) => item.id !== order.id) : current.map((item) => item.id === order.id ? { ...item, status } : item));
    }
  }

  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {orders.map((order) => (
        <article key={order.id} className="rounded-3xl border border-[#e9dfd0] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black">{order.orderNumber}</h2>
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-black text-orange-700">{order.status}</span>
          </div>
          <div className="mt-5 space-y-2">
            {order.items.map((item, index) => <p key={index} className="font-bold"><span className="mr-2 rounded bg-[#f5ede1] px-2 py-1">{item.quantity}×</span>{item.name}</p>)}
          </div>
          {order.specialInstructions && <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm"><strong>Instruction:</strong> {order.specialInstructions}</p>}
          {nextStatus[order.status] && (
            <button onClick={() => updateStatus(order)} className="mt-5 w-full rounded-full bg-[#101827] py-3 text-sm font-black text-white hover:bg-orange-600">
              {order.status === "PENDING" ? "Accept order" : `Mark ${nextStatus[order.status].toLowerCase()}`}
            </button>
          )}
        </article>
      ))}
      {orders.length === 0 && <div className="col-span-full rounded-3xl border border-dashed border-[#d9cbb6] p-12 text-center text-slate-500">No active orders.</div>}
    </div>
  );
}
