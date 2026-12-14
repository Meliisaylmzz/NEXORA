
"use client";

import { useState } from "react";

export default function SettingsPage() {
  const [company, setCompany] = useState("NEXORA Teknoloji");
  const [email, setEmail] = useState("admin@nexora.com");
  const [language, setLanguage] = useState("Türkçe");
  const [timezone, setTimezone] = useState("Europe/Istanbul");
  const [notifications, setNotifications] = useState(true);
  const [taskAlerts, setTaskAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <main className="min-h-screen bg-[#080b16] p-6 text-white md:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-violet-400">
            NEXORA / YÖNETİM
          </p>
          <h1 className="text-3xl font-bold">Ayarlar</h1>
          <p className="mt-2 text-gray-400">
            Çalışma alanını ve hesap tercihlerini düzenle.
          </p>
        </div>

        <form onSubmit={saveSettings} className="space-y-6">
          <section className="rounded-2xl border border-white/5 bg-[#111729] p-6">
            <h2 className="mb-1 text-xl font-semibold">Şirket Bilgileri</h2>
            <p className="mb-6 text-sm text-gray-400">
              Çalışma alanının temel bilgilerini düzenle.
            </p>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Şirket Adı
                </label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Yönetici E-postası
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none focus:border-violet-500"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/5 bg-[#111729] p-6">
            <h2 className="mb-1 text-xl font-semibold">Bölge ve Dil</h2>
            <p className="mb-6 text-sm text-gray-400">
              Uygulamanın dil ve saat dilimi tercihlerini belirle.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Uygulama Dili
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none"
                >
                  <option>Türkçe</option>
                  <option>English</option>
                  <option>Deutsch</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Saat Dilimi
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none"
                >
                  <option value="Europe/Istanbul">İstanbul (UTC+3)</option>
                  <option value="Europe/London">Londra</option>
                  <option value="Europe/Berlin">Berlin</option>
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/5 bg-[#111729] p-6">
            <h2 className="mb-1 text-xl font-semibold">Bildirim Tercihleri</h2>
            <p className="mb-6 text-sm text-gray-400">
              Hangi bildirimleri görmek istediğini seç.
            </p>

            <div className="space-y-5">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="font-medium">Genel Bildirimler</p>
                  <p className="mt-1 text-sm text-gray-400">
                    Sistem duyuruları ve güncellemeler.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                  className="h-5 w-5 accent-violet-500"
                />
              </label>

              <div className="border-t border-white/5" />

              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="font-medium">Görev Hatırlatmaları</p>
                  <p className="mt-1 text-sm text-gray-400">
                    Görevler ve teslim tarihleri hakkında bildirimler.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={taskAlerts}
                  onChange={(e) => setTaskAlerts(e.target.checked)}
                  className="h-5 w-5 accent-violet-500"
                />
              </label>
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500"
            >
              Ayarları Kaydet
            </button>

            {saved && (
              <span className="text-sm text-emerald-400">
                ✓ Ayarlar başarıyla kaydedildi!
              </span>
            )}
          </div>
        </form>

        <p className="mt-8 text-center text-xs text-gray-500">
          NEXORA · Ayarlar
        </p>
      </div>
    </main>
  );
}
