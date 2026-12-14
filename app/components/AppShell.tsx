"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const isAuthPage =
    pathname === "/login" || pathname === "/register";

  const [status, setStatus] = useState<
    "checking" | "authenticated" | "error"
  >("checking");

  useEffect(() => {
    if (isAuthPage) return;

    let active = true;

    async function checkSession() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (!active) return;

        if (response.ok) {
          setStatus("authenticated");
        } else {
          router.replace("/login");
        }
      } catch {
        if (active) {
          setStatus("error");
        }
      }
    }

    setStatus("checking");
    checkSession();

    return () => {
      active = false;
    };
  }, [isAuthPage, pathname, router]);

  if (isAuthPage) {
    return <main className="min-w-0 flex-1">{children}</main>;
  }

  if (status === "checking") {
    return (
      <main className="min-h-screen flex flex-1 items-center justify-center bg-[#0b0b14]">
        <p className="text-gray-400">NEXORA kontrol ediliyor...</p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="min-h-screen flex flex-1 flex-col items-center justify-center gap-4 bg-[#0b0b14]">
        <p className="text-gray-300">
          Sunucuya bağlanılamadı.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-xl bg-violet-600 px-5 py-3"
        >
          Tekrar Dene
        </button>
      </main>
    );
  }

  return (
    <>
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </>
  );
}