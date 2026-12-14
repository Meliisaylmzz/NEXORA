
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const activities = [
  { icon: "✓", color: "text-emerald-400", title: "Proje güncellendi", detail: "Website Redesign · Ayşe Demir", time: "5 dk önce" },
  { icon: "↗", color: "text-blue-400", title: "Yeni rapor oluşturuldu", detail: "Aylık performans raporu", time: "18 dk önce" },
  { icon: "＋", color: "text-violet-400", title: "Yeni görev atandı", detail: "Mobil uygulama geliştirme · Mehmet", time: "42 dk önce" },
  { icon: "✦", color: "text-amber-400", title: "AI analizi tamamlandı", detail: "Operasyonel verimlilik analizi", time: "1 saat önce" },
];

const bars = [38, 55, 43, 70, 53, 78, 61, 88, 66, 95, 73, 84];

export default function Home() {
  const router = useRouter();
  const [active, setActive] = useState("Genel Bakış");
  const [question, setQuestion] = useState("");

  return (
    <div className="min-h-screen bg-[#090d18] text-white font-sans">
      <section className="min-w-0">

        {/* TOPBAR */}
        <header className="h-[76px] border-b border-white/[0.07] flex items-center justify-between px-5 md:px-9">
          <div>
            <p className="text-xs text-slate-500">Workspace / {active}</p>
            <p className="font-semibold text-sm mt-1">{active}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 border border-white/10 bg-white/[0.03] rounded-lg px-3 py-2 text-xs text-slate-400">
              <span>⌕</span> Ara...
              <span className="text-slate-600 ml-5">Ctrl K</span>
            </div>

            <button aria-label="Bildirimler" className="relative w-9 h-9 rounded-xl border border-white/10 text-slate-400 hover:bg-white/5">
              ♧
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-violet-400 rounded-full" />
            </button>

            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-blue-500 flex items-center justify-center text-xs font-bold">
              M
            </div>
          </div>
        </header>

        <div className="p-5 md:p-9 max-w-[1500px] mx-auto">

          {/* WELCOME */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-sm text-violet-300 mb-2">SATURDAY, DECEMBER 12</p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
                Hoş geldin, Melisa <span>✦</span>
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                İşletmenin bugünkü performansına genel bir bakış.
              </p>
            </div>

            <button
              onClick={() => router.push("/projects")}
              className="bg-violet-600 hover:bg-violet-500 transition-colors px-5 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-violet-600/20"
            >
              + Yeni Proje Oluştur
            </button>
          </div>

          {/* AI INSIGHT */}
          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/10 via-[#17172d] to-blue-500/10 p-5 md:p-6 mb-7 flex flex-col md:flex-row md:items-center gap-5">
            <div className="w-12 h-12 shrink-0 rounded-xl bg-violet-500/20 flex items-center justify-center text-2xl text-violet-300">
              ✦
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-violet-300 mb-2 tracking-wider">NEXORA INTELLIGENCE</p>
              <h3 className="font-semibold text-base">İş zekânız tek bir merkezde.</h3>
              <p className="text-sm text-slate-400 mt-1">
                Verilerinizi analiz edin, operasyonlarınızı takip edin ve daha akıllı kararlar alın.
              </p>
            </div>
            <button
              onClick={() => setActive("AI Asistan")}
              className="text-sm font-semibold text-violet-300 hover:text-white whitespace-nowrap"
            >
              AI Asistanı Keşfet ↗
            </button>
          </div>

          {/* KPI CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
            {[
              { title: "Toplam Gelir", value: "₺284.500", change: "+12.8%", color: "text-emerald-400", symbol: "₺" },
              { title: "Aktif Projeler", value: "24", change: "+4 yeni", color: "text-blue-400", symbol: "◫" },
              { title: "Tamamlanan Görevler", value: "186", change: "+18.2%", color: "text-violet-400", symbol: "✓" },
              { title: "Ekip Verimliliği", value: "%94.6", change: "+5.4%", color: "text-amber-400", symbol: "◎" },
            ].map((stat) => (
              <div key={stat.title} className="rounded-2xl border border-white/[0.07] bg-[#101727] p-5 hover:border-violet-500/30 transition-colors">
                <div className="flex items-center justify-between mb-5">
                  <p className="text-xs text-slate-400">{stat.title}</p>
                  <span className={`w-9 h-9 rounded-xl bg-white/[0.04] flex items-center justify-center ${stat.color}`}>
                    {stat.symbol}
                  </span>
                </div>
                <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-xs mt-3">
                  <span className={stat.color}>{stat.change}</span>
                  <span className="text-slate-500 ml-2">önceki döneme göre</span>
                </p>
              </div>
            ))}
          </div>

          {/* CHART AND ACTIVITY */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-7">

            <div className="xl:col-span-2 rounded-2xl border border-white/[0.07] bg-[#101727] p-5 md:p-6">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="font-semibold">Performans Analizi</h3>
                  <p className="text-xs text-slate-500 mt-1">Aylık iş performansı görünümü</p>
                </div>
                <button className="text-xs text-slate-400 border border-white/10 rounded-lg px-3 py-2">
                  Son 12 ay⌄
                </button>
              </div>

              <div className="flex items-end justify-between gap-2 h-[190px] border-b border-white/[0.08] pb-2">
                {bars.map((height, index) => (
                  <div key={index} className="flex-1 flex flex-col justify-end items-center h-full gap-2">
                    <div
                      className="w-full max-w-[35px] rounded-t-md bg-gradient-to-t from-violet-700 to-violet-400 hover:from-blue-600 hover:to-blue-400 transition-all"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-between text-[10px] text-slate-500 mt-3">
                {["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"].map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#101727] p-5 md:p-6">
              <h3 className="font-semibold">Görev Dağılımı</h3>
              <p className="text-xs text-slate-500 mt-1">Mevcut görevlerin durumu</p>

              <div className="flex justify-center py-7">
                <div
                  className="w-36 h-36 rounded-full flex items-center justify-center"
                  style={{ background: "conic-gradient(#8b5cf6 0% 62%, #3b82f6 62% 82%, #10b981 82% 94%, #334155 94% 100%)" }}
                >
                  <div className="w-28 h-28 rounded-full bg-[#101727] flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold">248</span>
                    <span className="text-[10px] text-slate-500">Toplam görev</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                {[
                  ["Devam Ediyor", "62%", "bg-violet-500"],
                  ["İncelemede", "20%", "bg-blue-500"],
                  ["Tamamlandı", "12%", "bg-emerald-500"],
                  ["Beklemede", "6%", "bg-slate-600"],
                ].map(([name, value, color]) => (
                  <div key={name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                      <span className={`w-2 h-2 rounded-full ${color}`} />
                      {name}
                    </div>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* LOWER SECTION */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

            <div className="rounded-2xl border border-white/[0.07] bg-[#101727] p-5 md:p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-semibold">Son Aktiviteler</h3>
                  <p className="text-xs text-slate-500 mt-1">Workspace üzerindeki son hareketler</p>
                </div>
                <button className="text-xs text-violet-300">Tümünü Gör →</button>
              </div>

              <div className="space-y-5">
                {activities.map((activity) => (
                  <div key={activity.title} className="flex items-center gap-3">
                    <div className={`w-10 h-10 shrink-0 rounded-xl bg-white/[0.04] flex items-center justify-center text-lg ${activity.color}`}>
                      {activity.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-slate-500 mt-1 truncate">{activity.detail}</p>
                    </div>
                    <span className="text-[10px] text-slate-500 whitespace-nowrap">{activity.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI ASSISTANT */}
            <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#17172d] to-[#101727] p-5 md:p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center text-xl text-violet-300">
                  ✦
                </div>
                <div>
                  <h3 className="font-semibold">NEXORA AI Assistant</h3>
                  <p className="text-[10px] text-emerald-400 mt-1">● Arayüz hazır · AI bağlantısı sonraki aşamada</p>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/[0.06] p-4 mb-4">
                <p className="text-sm leading-6 text-slate-300">
                  Merhaba! Ben NEXORA AI. İş süreçlerinizi analiz etmenize ve operasyonlarınızı yönetmenize yardımcı olmak için buradayım.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {["Performansı analiz et", "Görevleri özetle", "Rapor oluştur"].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuestion(suggestion)}
                    className="text-[10px] text-violet-300 border border-violet-500/20 bg-violet-500/5 rounded-lg px-3 py-2 hover:bg-violet-500/15 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (question.trim()) {
                    setQuestion("");
                    setActive("AI Asistan");
                  }
                }}
                className="flex gap-2"
              >
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Bir şey sorun..."
                  className="min-w-0 flex-1 bg-[#0b1020] border border-white/10 rounded-xl px-4 py-3 text-xs outline-none focus:border-violet-500/50"
                />
                <button type="submit" className="bg-violet-600 hover:bg-violet-500 rounded-xl px-4 text-sm transition-colors">
                  ↑
                </button>
              </form>
            </div>
          </div>

          <footer className="flex flex-col sm:flex-row justify-between gap-2 text-[10px] text-slate-600 mt-10 pt-5 border-t border-white/[0.06]">
            <span>© 2026 NEXORA. All rights reserved.</span>
            <span>AI-POWERED BUSINESS OPERATIONS PLATFORM</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
