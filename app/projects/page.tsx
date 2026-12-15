"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Project = {
  id: string;
  name: string;
  description: string;
  client: string;
  deadline: string;
  status: string;
  progress: number;
  color: string;
  createdAt: string;
  updatedAt: string;
};

type ProjectForm = {
  name: string;
  description: string;
  client: string;
  deadline: string;
  status: string;
  progress: number;
  color: string;
};

const emptyForm: ProjectForm = {
  name: "",
  description: "",
  client: "",
  deadline: "",
  status: "Planlandı",
  progress: 0,
  color: "#8b5cf6",
};

const statusOptions = ["Planlandı", "Devam Ediyor", "Tamamlandı", "Beklemede"];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-500";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Tümü");

  const loadProjects = useCallback(async () => {
    const response = await fetch("/api/projects");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Projeler yüklenemedi.");
    }

    setProjects(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialProjects() {
      try {
        const response = await fetch("/api/projects");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Projeler yüklenemedi.");
        }

        if (!cancelled) {
          setProjects(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Bir hata oluştu.");
        }
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    loadInitialProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleProjects = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("tr-TR");

    return projects.filter((project) => {
      const matchesSearch =
        !normalizedSearch ||
        project.name.toLocaleLowerCase("tr-TR").includes(normalizedSearch) ||
        project.client.toLocaleLowerCase("tr-TR").includes(normalizedSearch);

      const matchesFilter =
        filter === "Tümü" ||
        (filter === "Aktif" &&
          project.status !== "Tamamlandı" &&
          project.status !== "Beklemede") ||
        project.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, filter]);

  const completedCount = projects.filter(
    (project) => project.status === "Tamamlandı"
  ).length;
  const activeCount = projects.filter(
    (project) =>
      project.status === "Devam Ediyor" || project.status === "Planlandı"
  ).length;
  const averageProgress =
    projects.length > 0
      ? Math.round(
          projects.reduce(
            (total, project) => total + Number(project.progress || 0),
            0
          ) / projects.length
        )
      : 0;

  function updateForm<K extends keyof ProjectForm>(
    key: K,
    value: ProjectForm[K]
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  }

  function openEditForm(project: Project) {
    setEditingId(project.id);
    setForm({
      name: project.name,
      description: project.description || "",
      client: project.client || "",
      deadline:
        project.deadline && project.deadline !== "Belirtilmedi"
          ? project.deadline
          : "",
      status: project.status || "Planlandı",
      progress: Number(project.progress || 0),
      color: project.color || "#8b5cf6",
    });
    setShowForm(true);
    setError("");
  }

  async function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Proje adı zorunludur.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        client: form.client.trim() || "Belirtilmedi",
        deadline: form.deadline || "Belirtilmedi",
        progress: Math.min(100, Math.max(0, Number(form.progress) || 0)),
      };

      const response = await fetch(
        editingId ? `/api/projects/${editingId}` : "/api/projects",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Proje kaydedilemedi.");
      }

      if (editingId) {
        setProjects((previous) =>
          previous.map((project) => (project.id === editingId ? data : project))
        );
      } else {
        setProjects((previous) => [data, ...previous]);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `"${project.name}" projesini silmek istediğine emin misin?`
    );
    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Proje silinemedi.");
      }

      setProjects((previous) =>
        previous.filter((item) => item.id !== project.id)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    }
  }

  async function refreshProjects() {
    setError("");
    try {
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Projeler yenilenemedi.");
    }
  }

  function statusStyle(status: string) {
    switch (status) {
      case "Tamamlandı":
        return "bg-emerald-500/10 text-emerald-400";
      case "Devam Ediyor":
        return "bg-blue-500/10 text-blue-400";
      case "Beklemede":
        return "bg-amber-500/10 text-amber-400";
      default:
        return "bg-violet-500/10 text-violet-300";
    }
  }

  function formatDeadline(value: string) {
    if (!value || value === "Belirtilmedi") return "Tarih belirtilmedi";

    const parsed = new Date(`${value}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return value;

    return parsed.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#080b16] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-400">
              NEXORA / YÖNETİM
            </p>
            <h1 className="text-3xl font-bold md:text-4xl">Proje Yönetimi</h1>
            <p className="mt-2 text-sm text-slate-400">
              Projelerini tek merkezden planla, takip et ve yönet.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={refreshProjects}
              className="rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
            >
              Yenile
            </button>
            <button
              onClick={openCreateForm}
              className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
            >
              + Yeni Proje
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="text-red-200 hover:text-white"
              aria-label="Hata mesajını kapat"
            >
              ×
            </button>
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Toplam Proje", value: projects.length, detail: "Tüm kayıtlar" },
            { label: "Aktif Proje", value: activeCount, detail: "Planlanan ve devam eden" },
            { label: "Tamamlanan", value: completedCount, detail: "Başarıyla bitirilen" },
            { label: "Ortalama İlerleme", value: `%${averageProgress}`, detail: "Tüm projelerin ortalaması" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-[#111729] p-6"
            >
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-3 text-3xl font-bold">{item.value}</p>
              <p className="mt-2 text-xs text-slate-500">{item.detail}</p>
            </div>
          ))}
        </section>

        {showForm && (
          <form
            onSubmit={saveProject}
            className="mb-8 rounded-2xl border border-violet-500/30 bg-[#111729] p-6"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">
                  {editingId ? "Projeyi düzenle" : "Yeni proje oluştur"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Proje bilgilerini aşağıdan doldurabilirsin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg px-3 py-2 text-slate-400 hover:bg-white/5 hover:text-white"
                aria-label="Formu kapat"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-slate-300">
                Proje adı *
                <input
                  required
                  value={form.name}
                  onChange={(event) => updateForm("name", event.target.value)}
                  placeholder="Örn. Kurumsal web sitesi"
                  className={inputClass}
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Müşteri / Firma
                <input
                  value={form.client}
                  onChange={(event) => updateForm("client", event.target.value)}
                  placeholder="Müşteri adı"
                  className={inputClass}
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300 md:col-span-2">
                Açıklama
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    updateForm("description", event.target.value)
                  }
                  placeholder="Projenin kısa açıklaması..."
                  className={inputClass}
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Teslim tarihi
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(event) => updateForm("deadline", event.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Durum
                <select
                  value={form.status}
                  onChange={(event) => updateForm("status", event.target.value)}
                  className={inputClass}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Tamamlanma oranı: %{form.progress}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.progress}
                  onChange={(event) =>
                    updateForm("progress", Number(event.target.value))
                  }
                  className="mt-3 w-full accent-violet-500"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Proje rengi
                <div className="flex h-12 items-center gap-3 rounded-xl border border-white/10 bg-[#080b16] px-3">
                  <input
                    type="color"
                    value={form.color}
                    onChange={(event) => updateForm("color", event.target.value)}
                    className="h-8 w-10 cursor-pointer rounded bg-transparent"
                  />
                  <span className="text-sm text-slate-400">{form.color}</span>
                </div>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500 disabled:opacity-50"
              >
                {isSaving
                  ? "Kaydediliyor..."
                  : editingId
                    ? "Değişiklikleri Kaydet"
                    : "Projeyi Oluştur"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 transition hover:bg-white/5"
              >
                Vazgeç
              </button>
            </div>
          </form>
        )}

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111729]">
          <div className="flex flex-col gap-4 border-b border-white/10 p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Projelerim</h2>
              <p className="mt-1 text-sm text-slate-400">
                Kayıtlı projelerini görüntüle ve yönet.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Proje veya müşteri ara..."
                className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-2.5 text-sm outline-none placeholder:text-slate-500 focus:border-violet-500"
              />
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                <option value="Tümü">Tüm projeler</option>
                <option value="Aktif">Aktif projeler</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!isLoaded && (
            <div className="p-12 text-center text-sm text-slate-400">
              Projeler yükleniyor...
            </div>
          )}

          {isLoaded && visibleProjects.length > 0 && (
            <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
              {visibleProjects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl border border-white/10 bg-[#0c1222] p-5 transition hover:border-violet-500/30"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-10 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: project.color || "#8b5cf6" }}
                      />
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-white">
                          {project.name}
                        </h3>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {project.client || "Müşteri belirtilmedi"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${statusStyle(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </span>
                  </div>

                  <p className="mb-5 min-h-10 text-sm leading-5 text-slate-400">
                    {project.description || "Bu proje için henüz açıklama eklenmemiş."}
                  </p>

                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="text-slate-400">İlerleme</span>
                    <span className="font-semibold text-white">
                      %{Math.min(100, Math.max(0, Number(project.progress) || 0))}
                    </span>
                  </div>
                  <div className="mb-5 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, Number(project.progress) || 0)
                        )}%`,
                        backgroundColor: project.color || "#8b5cf6",
                      }}
                    />
                  </div>

                  <div className="mb-5 flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span>Teslim tarihi</span>
                    <span className="text-slate-300">
                      {formatDeadline(project.deadline)}
                    </span>
                  </div>

                  <div className="flex gap-2 border-t border-white/10 pt-4">
                    <button
                      onClick={() => openEditForm(project)}
                      className="flex-1 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-violet-500/40 hover:text-violet-300"
                    >
                      Düzenle
                    </button>
                    <button
                      onClick={() => deleteProject(project)}
                      className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-red-500/40 hover:text-red-400"
                    >
                      Sil
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {isLoaded && visibleProjects.length === 0 && (
            <div className="p-12 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-2xl text-violet-300">
                ◇
              </div>
              <h3 className="font-semibold text-white">
                {projects.length === 0
                  ? "Henüz proje eklenmemiş"
                  : "Aramana uygun proje bulunamadı"}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {projects.length === 0
                  ? "İlk projenizi oluşturarak başlayabilirsin."
                  : "Arama kelimesini veya filtreyi değiştirmeyi dene."}
              </p>
              {projects.length === 0 && (
                <button
                  onClick={openCreateForm}
                  className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
                >
                  + İlk Projeni Oluştur
                </button>
              )}
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          NEXORA · Proje Yönetimi · Kişisel çalışma alanın
        </p>
      </div>
    </main>
  );
}
