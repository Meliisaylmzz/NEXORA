
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const menu = [
  { icon: "◫", name: "Genel Bakış", href: "/" },
  { icon: "▦", name: "Projeler", href: "/projects" },
  { icon: "✓", name: "Görevler", href: "/tasks" },
  { icon: "⟳", name: "İş Akışları", href: "/workflows" },
  { icon: "▥", name: "Analizler", href: "/analytics" },
  { icon: "▤", name: "Raporlar", href: "/reports" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Çıkış yapılamadı.");
      }

      router.replace("/login");
      router.refresh();
    } catch {
      alert("Çıkış yapılırken bir hata oluştu. Tekrar dene.");
      setLoading(false);
    }
  }

       return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-white/10 bg-[#11111f] p-5 text-white">
      <div className="mb-10">
        <h1 className="text-2xl font-bold tracking-wide">
          NEXORA<span className="text-violet-400">.</span>
        </h1>
        <p className="mt-1 text-xs text-gray-500">
          Business Management Platform
        </p>
      </div>

      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
        Menü
      </p>

      <nav className="space-y-2">
        {menu.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                active
                  ? "bg-violet-500/15 text-violet-300"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-10 border-t border-white/10 pt-5">
        <Link
          href="/team"
          className={`mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${
            pathname === "/team"
              ? "bg-violet-500/15 text-violet-300"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <span>♙</span>
          Ekip
        </Link>

        <Link
          href="/settings"
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${
            pathname === "/settings"
              ? "bg-violet-500/15 text-violet-300"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <span>⚙</span>
          Ayarlar
        </Link>
      </div>

      <div className="mt-auto border-t border-white/10 pt-5">
        <button
          onClick={handleLogout}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
        >
          <span>↪</span>
          {loading ? "Çıkış yapılıyor..." : "Çıkış Yap"}
        </button>
      </div>
    </aside>
  );
}
