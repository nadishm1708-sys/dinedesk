"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-full border border-[#d9cbb6] px-4 py-2 hover:border-orange-500"
    >
      Sign out
    </button>
  );
}
