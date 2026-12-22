"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <div className="mx-auto flex min-h-[650px] max-w-md items-center px-6 py-12">
      <form onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError("");
        const form = new FormData(event.currentTarget);
        const result = await signIn("credentials", {
          email: String(form.get("email")),
          password: String(form.get("password")),
          redirect: false,
        });
        setLoading(false);
        if (result?.error) setError("Invalid email or password.");
        else router.push("/");
      }} className="w-full rounded-[2rem] border border-[#e9dfd0] bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Welcome back</p>
        <h1 className="mt-2 text-3xl font-black">Sign in</h1>
        {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
        <label className="mt-6 block text-sm font-bold">
          Email
          <input name="email" type="email" required className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 outline-none focus:border-orange-500" />
        </label>
        <label className="mt-5 block text-sm font-bold">
          Password
          <input name="password" type="password" required className="mt-2 w-full rounded-xl border border-[#d9cbb6] px-4 py-3 outline-none focus:border-orange-500" />
        </label>
        <button disabled={loading} className="mt-6 w-full rounded-full bg-[#101827] py-4 font-black text-white hover:bg-orange-600 disabled:opacity-50">
          {loading ? "Signing in..." : "Sign in"}
        </button>
        <p className="mt-5 text-center text-sm text-slate-500">New here? <Link href="/register" className="font-bold text-orange-600">Create account</Link></p>
      </form>
    </div>
  );
}
