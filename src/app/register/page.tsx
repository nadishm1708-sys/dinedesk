"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      password: form.get("password"),
    };
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setLoading(false);
      setError(data.error);
      return;
    }
    await signIn("credentials", { email: payload.email, password: payload.password, callbackUrl: "/" });
  }

  return (
    <div className="mx-auto flex min-h-[650px] max-w-md items-center px-6 py-12">
      <form onSubmit={submit} className="w-full rounded-[2rem] border border-[#e9dfd0] bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Join DineDesk</p>
        <h1 className="mt-2 text-3xl font-black">Create account</h1>
        {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
        <label className="mt-6 block text-sm font-bold">
          Full name
          <input name="name" required minLength={2} className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 outline-none focus:border-orange-500" />
        </label>
        <label className="mt-4 block text-sm font-bold">
          Email
          <input name="email" type="email" required className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 outline-none focus:border-orange-500" />
        </label>
        <label className="mt-4 block text-sm font-bold">
          Phone
          <input name="phone" type="tel" className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 outline-none focus:border-orange-500" />
        </label>
        <label className="mt-4 block text-sm font-bold">
          Password
          <input name="password" type="password" required minLength={8} className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 outline-none focus:border-orange-500" />
        </label>
        <button disabled={loading} className="mt-6 w-full rounded-full bg-orange-500 py-4 font-black text-white hover:bg-orange-600 disabled:opacity-50">
          {loading ? "Creating account..." : "Create account"}
        </button>
        <p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link href="/login" className="font-bold text-orange-600">Sign in</Link></p>
      </form>
    </div>
  );
}
