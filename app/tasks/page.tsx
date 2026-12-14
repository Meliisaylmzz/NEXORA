
"use client";

import { useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  project: string;
  priority: "Düşük" | "Orta" | "Yüksek";
  completed: boolean;
  dueDate: string | null;
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [project, setProject] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("Orta");
  const [dueDate, setDueDate] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("Tümü");

  useEffect(() => {
    async function loadTasks() {
      try {
        const response = await fetch("/api/tasks");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Görevler yüklenemedi.");
        }

        setTasks(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Bir hata oluştu.");
      } finally {
        setIsLoaded(true);
      }
    }

    loadTasks();
  }, []);

  async function addTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSaving(true);
    setError("");

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          project: project.trim() || "Genel",
          priority,
          dueDate: dueDate || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Görev kaydedilemedi.");
      }

      setTasks((previous) => [data, ...previous]);
      setTitle("");
      setProject("");
      setPriority("Orta");
      setDueDate("");
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleTask(id: string) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    setError("");

    try {
      const response = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, completed: !task.completed }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Görev güncellenemedi.");
      }

      setTasks((previous) =>
        previous.map((item) => (item.id === id ? data : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    }
  }

  async function deleteTask(id: string) {
    if (!window.confirm("Bu görevi silmek istediğine emin misin?")) return;

    setError("");

    try {
      const response = await fetch("/api/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Görev silinemedi.");
      }

      setTasks((previous) => previous.filter((task) => task.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    }
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "Tamamlananlar") return task.completed;
    if (filter === "Bekleyenler") return !task.completed;
    return true;
  });

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;

  function priorityStyle(priority: Task["priority"]) {
    if (priority === "Yüksek") return "bg-red-500/10 text-red-400";
    if (priority === "Orta") return "bg-amber-500/10 text-amber-400";
    return "bg-blue-500/10 text-blue-400";
  }

  function formatDate(date: string | null) {
    if (!date) return "Belirtilmedi";

    return new Date(date).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
    });
  }

  return (
    <main className="min-h-screen bg-[#080b16] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-400">
              NEXORA / YÖNETİM
            </p>
            <h1 className="text-3xl font-bold md:text-4xl">
              Görev Yönetimi
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Günlük işlerini planla, önceliklendir ve tamamla.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
          >
            + Yeni Görev
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Toplam Görev", value: tasks.length },
            { label: "Bekleyen Görev", value: pendingCount },
            { label: "Tamamlanan", value: completedCount },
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

        {showForm && (
          <form
            onSubmit={addTask}
            className="mb-8 rounded-2xl border border-violet-500/30 bg-[#111729] p-6"
          >
            <h2 className="mb-5 text-lg font-semibold">
              Yeni görev oluştur
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Görev başlığı"
                className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 outline-none focus:border-violet-500"
              />

              <input
                value={project}
                onChange={(e) => setProject(e.target.value)}
                placeholder="Bağlı proje (isteğe bağlı)"
                className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 outline-none focus:border-violet-500"
              />

              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as Task["priority"])
                }
                className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 outline-none focus:border-violet-500"
              >
                <option value="Düşük">Düşük Öncelik</option>
                <option value="Orta">Orta Öncelik</option>
                <option value="Yüksek">Yüksek Öncelik</option>
              </select>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 text-slate-300 outline-none focus:border-violet-500"
              />
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50"
              >
                {isSaving ? "Kaydediliyor..." : "Görevi Kaydet"}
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

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111729]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-6">
            <div>
              <h2 className="text-lg font-semibold">Görevlerim</h2>
              <p className="mt-1 text-sm text-slate-400">
                İşlerini buradan takip edebilirsin.
              </p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#080b16] px-4 py-2 text-sm outline-none"
            >
              <option value="Tümü">Tüm Görevler</option>
              <option value="Bekleyenler">Bekleyenler</option>
              <option value="Tamamlananlar">Tamamlananlar</option>
            </select>
          </div>

          <div className="divide-y divide-white/5">
            {!isLoaded && (
              <p className="p-10 text-center text-sm text-slate-400">
                Görevler yükleniyor...
              </p>
            )}

            {isLoaded && filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-wrap items-center gap-4 p-6 transition hover:bg-white/[0.02]"
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  className="h-5 w-5 cursor-pointer accent-violet-500"
                  aria-label="Görevi tamamlandı olarak işaretle"
                />

                <div className="min-w-0 flex-1">
                  <h3
                    className={`font-medium ${
                      task.completed
                        ? "text-slate-500 line-through"
                        : "text-white"
                    }`}
                  >
                    {task.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {task.project} · Son tarih: {formatDate(task.dueDate)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${priorityStyle(
                    task.priority
                  )}`}
                >
                  {task.priority}
                </span>

                <button
                  onClick={() => deleteTask(task.id)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 hover:border-red-500/40 hover:text-red-400"
                >
                  Sil
                </button>
              </div>
            ))}

            {isLoaded && filteredTasks.length === 0 && (
              <p className="p-10 text-center text-sm text-slate-400">
                Bu kategoride görev bulunmuyor.
              </p>
            )}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          NEXORA · Görev Yönetimi · SQLite
        </p>
      </div>
    </main>
  );
}
