"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { clearAuth, getStoredUser } from "@/lib/auth";


const items = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/upload", label: "Upload" },
  { href: "/analysis", label: "Analysis" },
  { href: "/history", label: "History" },
  { href: "/admin", label: "Admin" }
];


export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = getStoredUser();

  return (
    <aside className="panel sticky top-6 h-fit p-5">
      <p className="text-xs uppercase tracking-[0.3em] text-tide">AI Resume Analyzer</p>
      <div className="mt-4 rounded-2xl bg-mist p-4">
        <p className="font-semibold">{user?.full_name || "User"}</p>
        <p className="text-sm text-slate-600">{user?.email || "Signed in"}</p>
      </div>
      <nav className="mt-6 space-y-2">
        {items
          .filter((item) => (item.href === "/admin" ? user?.role === "admin" : true))
          .map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                pathname === item.href ? "bg-ink text-white" : "bg-white text-slate-600 hover:text-tide"
              }`}
            >
              {item.label}
            </Link>
          ))}
      </nav>
      <button
        className="button-secondary mt-6 w-full"
        onClick={() => {
          clearAuth();
          router.push("/login");
        }}
      >
        Log out
      </button>
    </aside>
  );
}

