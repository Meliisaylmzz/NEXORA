"use client";

import { useEffect, useState, type FormEvent } from "react";

type Workflow = {
  id: string;
  name: string;
  description: string;
  trigger: string;
  action: string;
  active: boolean;
  runCount: number;
};

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [trigger, setTrigger] = useState("Yeni görev oluşturulduğunda");
  const [action, setAction] = useState("Ekip bildirimini hazırla");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchWorkflows() {
      try {
        const response = await fetch("/api/workflows");
        if (!response.ok) {
          throw new Error("İş akışları yüklenemedi.");
        }

        const data = await response.json();

        if (!cancelled) {
          setWorkflows(data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError("İş akışları yüklenemedi. Lütfen sayfayı yenile.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchWorkflows();

    return () => {
      cancelled = true;
    };
  }, []);

  async function addWorkflow(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) return;

    try {
      setError("");
      const response = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          trigger,
          action,
          active: false,
        }),
      });

      if (!response.ok) throw new Error("İş akışı kaydedilemedi.");

      const newWorkflow = await response.json();
      setWorkflows((current) => [newWorkflow, ...current]);

      setName("");
      setDescription("");
      setTrigger("Yeni görev oluşturulduğunda");
      setAction("Ekip bildirimini hazırla");
      setShowForm(false);
    } catch {
      setError("İş akışı kaydedilemedi. Tekrar deneyebilirsin.");
    }
  }

  async function toggleWorkflow(workflow: Workflow) {
    try {
      setError("");
      const response = await fetch("/api/workflows", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: workflow.id,
          active: !workflow.active,
        }),
      });

      if (!response.ok) throw new Error("Durum güncellenemedi.");

      const updated = await response.json();
      setWorkflows((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch {
      setError("İş akışı durumu güncellenemedi.");
    }
  }

  async function deleteWorkflow(id: string) {
    if (!window.confirm("Bu iş akışını silmek istediğine emin misin?")) return;

    try {
      setError("");
      const response = await fetch("/api/workflows", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) throw new Error("İş akışı silinemedi.");

      setWorkflows((current) => current.filter((item) => item.id !== id));
    } catch {
      setError("İş akışı silinemedi. Tekrar deneyebilirsin.");
    }
  }

  const activeCount = workflows.filter((workflow) => workflow.active).length;
  const totalRuns = workflows.reduce(
    (sum, workflow) => sum + workflow.runCount,
    0
  );

  return (
    <main className="min-h-screen bg-[#080b16] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-400">
              NEXORA / OTOMASYON
            </p>
            <h1 className="text-3xl font-bold md:text-4xl">İş Akışları</h1>
            <p className="mt-2 text-sm text-slate-400">
              Tekrarlayan işlerini otomasyonlarla kolaylaştır.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
          >
            + Yeni İş Akışı
          </button>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Toplam İş Akışı", value: workflows.length },
            { label: "Aktif Otomasyon", value: activeCount },
            { label: "Toplam Çalıştırma", value: totalRuns },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-[#111729] p-6"
            >
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-3 text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </section>

        {error && (
          <p className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={addWorkflow}
            className="mb-8 rounded-2xl border border-violet-500/30 bg-[#111729] p-6"
          >
            <h2 className="mb-5 text-lg font-semibold">
              Yeni iş akışı oluştur
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="İş akışı adı"
                className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 outline-none focus:border-violet-500"
              />

              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kısa açıklama"
                className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 outline-none focus:border-violet-500"
              />

              <div>
                <label className="mb-2 block text-xs text-slate-400">
                  Tetikleyici
                </label>
                <select
                  value={trigger}
                  onChange={(e) => setTrigger(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 outline-none"
                >
                  <option>Yeni görev oluşturulduğunda</option>
                  <option>Görev tamamlandığında</option>
                  <option>Yeni proje oluşturulduğunda</option>
                  <option>Proje tamamlandığında</option>
                  <option>Her pazartesi</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs text-slate-400">
                  Yapılacak işlem
                </label>
                <select
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 outline-none"
                >
                  <option>Ekip bildirimini hazırla</option>
                  <option>Görev durumunu güncelle</option>
                  <option>Rapor taslağı oluştur</option>
                  <option>Proje durumunu güncelle</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="submit"
                className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
              >
                İş Akışını Kaydet
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5"
              >
                Vazgeç
              </button>
            </div>
          </form>
        )}

        <section className="mb-8 rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-950/40 to-[#111729] p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-2xl">
              ⚙️
            </div>
            <div>
              <h2 className="font-semibold">Akıllı Otomasyon Merkezi</h2>
              <p className="mt-1 text-sm text-slate-400">
                İş süreçlerini tanımla, tetikleyicileri seç ve otomasyonlarını
                yönet.
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-violet-300">
            İş akışları veritabanına kaydedilir. Gerçek tetikleyici ve aksiyon
            altyapısı henüz geliştirme aşamasındadır.
          </p>
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111729]">
          <div className="border-b border-white/10 p-6">
            <h2 className="text-lg font-semibold">Otomasyonların</h2>
            <p className="mt-1 text-sm text-slate-400">
              İş akışlarını buradan kontrol edebilirsin.
            </p>
          </div>

          <div className="divide-y divide-white/5">
            {loading ? (
              <p className="p-10 text-center text-sm text-slate-400">
                İş akışları yükleniyor...
              </p>
            ) : (
              workflows.map((workflow) => (
                <div key={workflow.id} className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold">{workflow.name}</h3>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            workflow.active
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-slate-500/10 text-slate-400"
                          }`}
                        >
                          {workflow.active ? "Aktif" : "Pasif"}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-400">
                        {workflow.description || "Açıklama eklenmedi."}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleWorkflow(workflow)}
                        className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 transition hover:border-violet-500/50 hover:text-violet-300"
                      >
                        {workflow.active ? "Devre Dışı Bırak" : "Etkinleştir"}
                      </button>
                      <button
                        onClick={() => deleteWorkflow(workflow.id)}
                        className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 transition hover:border-red-500/40 hover:text-red-400"
                      >
                        Sil
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    <div className="rounded-xl bg-[#080b16] p-4">
                      <p className="text-xs text-slate-500">TETİKLEYİCİ</p>
                      <p className="mt-2 text-sm text-slate-200">
                        {workflow.trigger}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#080b16] p-4">
                      <p className="text-xs text-slate-500">AKSİYON</p>
                      <p className="mt-2 text-sm text-slate-200">
                        {workflow.action}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#080b16] p-4">
                      <p className="text-xs text-slate-500">ÇALIŞTIRMA</p>
                      <p className="mt-2 text-sm text-slate-200">
                        {workflow.runCount} kez
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}

            {!loading && workflows.length === 0 && (
              <p className="p-10 text-center text-sm text-slate-400">
                Henüz iş akışı bulunmuyor. Yeni bir otomasyon oluşturabilirsin.
              </p>
            )}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          NEXORA · İş Akışları
        </p>
      </div>
    </main>
  );
}
