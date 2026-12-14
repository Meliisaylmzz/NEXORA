
"use client";

import { useEffect, useMemo, useState } from "react";

type Project = {
  id: string;
  name: string;
  status: string;
  progress: number;
  createdAt: string;
};

type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

type TeamMember = {
  id: string;
  name: string;
  status: string;
};

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("6 Ay");
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setError("");

        const [projectsRes, tasksRes, teamRes] = await Promise.all([
          fetch("/api/projects"),
          fetch("/api/tasks"),
          fetch("/api/team"),
        ]);

        if (!projectsRes.ok || !tasksRes.ok || !teamRes.ok) {
          throw new Error("Veriler yüklenemedi.");
        }

        const [projectsData, tasksData, teamData] = await Promise.all([
          projectsRes.json(),
          tasksRes.json(),
          teamRes.json(),
        ]);

        setProjects(projectsData);
        setTasks(tasksData);
        setTeam(teamData);
      } catch {
        setError("Analitik verileri yüklenemedi. Lütfen sayfayı yenile.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredData = useMemo(() => {
    const months = period === "1 Ay" ? 1 : period === "3 Ay" ? 3 : 6;
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - months);

    return {
      projects: projects.filter(
        (item) => new Date(item.createdAt) >= cutoff
      ),
      tasks: tasks.filter(
        (item) => new Date(item.createdAt) >= cutoff
      ),
    };
  }, [projects, tasks, period]);

  const totalProjects = filteredData.projects.length;
  const totalTasks = filteredData.tasks.length;
  const completedTasks = filteredData.tasks.filter(
    (task) => task.completed
  ).length;
  const pendingTasks = totalTasks - completedTasks;

  const successRate =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const activeMembers = team.filter(
    (member) => member.status === "Aktif"
  ).length;

  const stats = [
    {
      label: "Toplam Proje",
      value: totalProjects,
      change: "Gerçek proje kayıtları",
      icon: "◈",
    },
    {
      label: "Tamamlanan Görev",
      value: completedTasks,
      change: `${totalTasks} toplam görev`,
      icon: "✓",
    },
    {
      label: "Görev Başarı Oranı",
      value: `%${successRate}`,
      change: "Tamamlanan görev oranı",
      icon: "↗",
    },
    {
      label: "Aktif Ekip Üyesi",
      value: activeMembers,
      change: `${team.length} toplam ekip üyesi`,
      icon: "✦",
    },
  ];

  const completedPercent =
    totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const projectAverage =
    totalProjects > 0
      ? Math.round(
          filteredData.projects.reduce(
            (sum, project) => sum + project.progress,
            0
          ) / totalProjects
        )
      : 0;

  return (
    <main className="min-h-screen bg-[#080b16] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-400">
              NEXORA / VERİ ANALİZİ
            </p>
            <h1 className="text-3xl font-bold md:text-4xl">
              Analitik ve Performans
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              İş süreçlerini analiz et, gerçek performansını takip et.
            </p>
          </div>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#111729] px-4 py-3 text-sm outline-none"
          >
            <option>6 Ay</option>
            <option>3 Ay</option>
            <option>1 Ay</option>
          </select>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#111729] p-10 text-center text-slate-400">
            Analitik verileri yükleniyor...
          </div>
        ) : (
          <>
            <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-[#111729] p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">{stat.label}</p>
                    <span className="text-xl text-violet-400">
                      {stat.icon}
                    </span>
                  </div>
                  <p className="mt-5 text-3xl font-bold">{stat.value}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    {stat.change}
                  </p>
                </div>
              ))}
            </section>

            <section className="mb-8 grid gap-6 xl:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#111729] p-6 xl:col-span-2">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">Proje İlerleme Analizi</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Projelerin gerçek tamamlanma oranları
                    </p>
                  </div>
                  <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs text-violet-300">
                    {period}
                  </span>
                </div>

                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">
                      Ortalama proje ilerlemesi
                    </p>
                    <p className="mt-2 text-3xl font-bold">
                      %{projectAverage}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">
                      Analiz edilen proje
                    </p>
                    <p className="mt-2 text-2xl font-bold">
                      {totalProjects}
                    </p>
                  </div>
                </div>

                <div className="h-4 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-400 transition-all"
                    style={{ width: `${projectAverage}%` }}
                  />
                </div>

                <div className="mt-5 flex justify-between text-xs text-slate-500">
                  <span>%0</span>
                  <span>%100</span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111729] p-6">
                <h2 className="font-semibold">Görev Dağılımı</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Gerçek görev durumları
                </p>

                <div className="my-8 flex justify-center">
                  <div
                    className="flex h-44 w-44 items-center justify-center rounded-full"
                    style={{
                      background:
                        totalTasks > 0
                          ? `conic-gradient(#8b5cf6 0% ${completedPercent}%, #06b6d4 ${completedPercent}% 100%)`
                          : "#293244",
                    }}
                  >
                    <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#111729]">
                      <span className="text-3xl font-bold">{totalTasks}</span>
                      <span className="text-xs text-slate-400">
                        Toplam görev
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                      Tamamlanan
                    </span>
                    <span className="font-semibold">{completedTasks}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
                      Bekleyen
                    </span>
                    <span className="font-semibold">{pendingTasks}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#111729] p-6">
              <div className="mb-6">
                <h2 className="font-semibold">Proje Performansları</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Veritabanındaki projelerin ilerleme durumları
                </p>
              </div>

              {filteredData.projects.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  Bu dönemde henüz proje kaydı bulunmuyor.
                </p>
              ) : (
                <div className="space-y-6">
                  {filteredData.projects.map((project) => (
                    <div key={project.id}>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium">
                          {project.name}
                        </span>
                        <span className="text-xs text-slate-400">
                          {project.progress}% · {project.status}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-400"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, project.progress)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <div className="mt-6 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
          <p className="text-xs leading-6 text-violet-200/80">
            Analitik göstergeleri NEXORA veritabanındaki proje, görev ve ekip
            kayıtlarından hesaplanır. Tarih filtresi kayıt oluşturulma
            tarihine göre çalışır.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          NEXORA · Analitik ve Performans
        </p>
      </div>
    </main>
  );
}
