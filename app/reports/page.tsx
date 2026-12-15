"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Report = {
  id: string;
  title: string;
  category: string;
  period: string;
  content: string;
  createdAt: string;
};

type Project = {
  id: string;
  name: string;
  status: string;
  progress: number;
  client: string;
  deadline: string;
  createdAt?: string;
};

type Task = {
  id: string;
  title: string;
  project: string;
  priority: string;
  completed: boolean;
  createdAt?: string;
};

type TeamMember = {
  id: string;
  name: string;
  role: string;
  department: string;
  status: string;
};

type ReportData = {
  projects: Project[];
  tasks: Task[];
  team: TeamMember[];
  summary: {
    totalProjects: number;
    completedProjects: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    totalTeam: number;
    activeTeam: number;
    averageProgress: number;
    completionRate: number;
  };
};

const categories = [
  "Genel Rapor",
  "Proje Raporu",
  "Görev Raporu",
  "Ekip Raporu",
];

const periods = [
  "Tüm Zamanlar",
  "Son 30 Gün",
  "Son 90 Gün",
  "Bu Yıl",
];

function calculateReportData(
  projects: Project[],
  tasks: Task[],
  team: TeamMember[]
): ReportData {
  const completedTasks = tasks.filter((task) => task.completed).length;
  const completedProjects = projects.filter((project) =>
    String(project.status ?? "Planlandı")
      .toLocaleLowerCase("tr")
      .includes("tamam")
  ).length;

  const activeTeam = team.filter(
    (member) =>
      String(member.status ?? "Aktif").toLocaleLowerCase("tr") === "aktif"
  ).length;

  const averageProgress =
    projects.length > 0
      ? Math.round(
          projects.reduce(
            (total, project) => total + (Number(project.progress) || 0),
            0
          ) / projects.length
        )
      : 0;

  return {
    projects,
    tasks,
    team,
    summary: {
      totalProjects: projects.length,
      completedProjects,
      totalTasks: tasks.length,
      completedTasks,
      pendingTasks: tasks.length - completedTasks,
      totalTeam: team.length,
      activeTeam,
      averageProgress,
      completionRate:
        tasks.length > 0
          ? Math.round((completedTasks / tasks.length) * 100)
          : 0,
    },
  };
}

function filterByPeriod<T extends { createdAt?: string }>(
  items: T[],
  period: string
): T[] {
  if (period === "Tüm Zamanlar") return items;

  const now = new Date();
  let start: Date;

  if (period === "Son 30 Gün") {
    start = new Date();
    start.setDate(now.getDate() - 30);
  } else if (period === "Son 90 Gün") {
    start = new Date();
    start.setDate(now.getDate() - 90);
  } else if (period === "Bu Yıl") {
    start = new Date(now.getFullYear(), 0, 1);
  } else {
    return items;
  }

  return items.filter((item) => {
    if (!item.createdAt) return true;
    const createdAt = new Date(item.createdAt);
    return !Number.isNaN(createdAt.getTime()) && createdAt >= start;
  });
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Genel Rapor");
  const [period, setPeriod] = useState("Tüm Zamanlar");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [reportsRes, projectsRes, tasksRes, teamRes] = await Promise.all([
        fetch("/api/reports"),
        fetch("/api/projects"),
        fetch("/api/tasks"),
        fetch("/api/team"),
      ]);

      if (!reportsRes.ok || !projectsRes.ok || !tasksRes.ok || !teamRes.ok) {
        throw new Error("Veriler yüklenirken bir sorun oluştu.");
      }

      const [reportsData, projectsData, tasksData, teamData] =
        await Promise.all([
          reportsRes.json(),
          projectsRes.json(),
          tasksRes.json(),
          teamRes.json(),
        ]);

      setReports(Array.isArray(reportsData) ? reportsData : []);
      setProjects(Array.isArray(projectsData) ? projectsData : []);
      setTasks(Array.isArray(tasksData) ? tasksData : []);
      setTeam(Array.isArray(teamData) ? teamData : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Veriler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  // İlk yükleme doğrudan effect içinde yapılır; lint kuralına takılan
  // loadData() çağrısı effect içinden kaldırılmıştır.
  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      try {
        const [reportsRes, projectsRes, tasksRes, teamRes] = await Promise.all([
          fetch("/api/reports"),
          fetch("/api/projects"),
          fetch("/api/tasks"),
          fetch("/api/team"),
        ]);

        if (!reportsRes.ok || !projectsRes.ok || !tasksRes.ok || !teamRes.ok) {
          throw new Error("Veriler yüklenirken bir sorun oluştu.");
        }

        const [reportsData, projectsData, tasksData, teamData] =
          await Promise.all([
            reportsRes.json(),
            projectsRes.json(),
            tasksRes.json(),
            teamRes.json(),
          ]);

        if (cancelled) return;

        setReports(Array.isArray(reportsData) ? reportsData : []);
        setProjects(Array.isArray(projectsData) ? projectsData : []);
        setTasks(Array.isArray(tasksData) ? tasksData : []);
        setTeam(Array.isArray(teamData) ? teamData : []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Veriler yüklenemedi."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  const summary = useMemo(
    () => calculateReportData(projects, tasks, team).summary,
    [projects, tasks, team]
  );

  async function createReport() {
    if (!title.trim()) {
      setError("Lütfen rapor için bir başlık yaz.");
      return;
    }

    setCreating(true);
    setError("");
    setSuccess("");

    try {
      const filteredProjects = filterByPeriod(projects, period);
      const filteredTasks = filterByPeriod(tasks, period);
      const data = calculateReportData(filteredProjects, filteredTasks, team);

      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category,
          period,
          content: JSON.stringify(data),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Rapor kaydedilemedi.");
      }

      setReports((current) => [result, ...current]);
      setTitle("");
      setSelectedReport(result);
      setSuccess("Rapor başarıyla oluşturuldu ve kaydedildi.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rapor oluşturulamadı.");
    } finally {
      setCreating(false);
    }
  }

  async function deleteReport(id: string) {
    if (!window.confirm("Bu raporu silmek istediğine emin misin?")) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/reports?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Rapor silinemedi.");
      }

      setReports((current) => current.filter((report) => report.id !== id));

      if (selectedReport?.id === id) {
        setSelectedReport(null);
      }

      setSuccess("Rapor başarıyla silindi.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rapor silinemedi.");
    }
  }

  function downloadPDF(report: Report) {
    setSelectedReport(report);
    window.setTimeout(() => window.print(), 150);
  }

  const selectedData: ReportData | null = useMemo(() => {
    if (!selectedReport?.content) return null;

    try {
      return JSON.parse(selectedReport.content) as ReportData;
    } catch {
      return null;
    }
  }, [selectedReport]);

  return (
    <div className="min-h-screen bg-[#09090f] p-5 text-white md:p-8">
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            color: #111827 !important;
          }
          body * {
            visibility: hidden;
          }
          #report-print-area,
          #report-print-area * {
            visibility: visible;
          }
          #report-print-area {
            position: absolute;
            inset: 0;
            width: 100%;
            padding: 30px;
            background: white !important;
            color: #111827 !important;
          }
          .no-print {
            display: none !important;
          }
          .print-card {
            border: 1px solid #ddd !important;
            background: white !important;
            color: #111827 !important;
            break-inside: avoid;
          }
        }
      `}</style>

      <div className="mx-auto max-w-7xl">
        <div className="no-print mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-2 text-sm font-medium text-violet-400">
              NEXORA / YÖNETİM
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Rapor Merkezi</h1>
            <p className="mt-2 text-sm text-gray-400">
              İşletmenin verilerini analiz et, rapor oluştur ve dışa aktar.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition hover:bg-white/10 disabled:opacity-50"
          >
            ↻ Yenile
          </button>
        </div>

        {error && (
          <div className="no-print mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="no-print mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <div className="no-print mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Toplam Proje", value: summary.totalProjects, icon: "▦", color: "text-violet-400" },
            { label: "Toplam Görev", value: summary.totalTasks, icon: "✓", color: "text-cyan-400" },
            { label: "Tamamlanan Görev", value: summary.completedTasks, icon: "◉", color: "text-emerald-400" },
            { label: "Aktif Ekip Üyesi", value: summary.activeTeam, icon: "♙", color: "text-amber-400" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-[#11111b] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">{item.label}</span>
                <span className={`text-xl ${item.color}`}>{item.icon}</span>
              </div>
              <div className="mt-4 text-3xl font-bold">
                {loading ? "..." : item.value}
              </div>
            </div>
          ))}
        </div>

        <div className="no-print mb-8 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1.2fr]">
          <section className="rounded-2xl border border-white/10 bg-[#11111b] p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Yeni Rapor Oluştur</h2>
              <p className="mt-1 text-sm text-gray-400">
                Güncel verilerinden yeni bir rapor hazırla.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Rapor Başlığı
                </label>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Örn. Aralık 2026 Genel Raporu"
                  className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Rapor Kategorisi
                </label>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm outline-none focus:border-violet-500"
                >
                  {categories.map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Rapor Dönemi
                </label>
                <select
                  value={period}
                  onChange={(event) => setPeriod(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm outline-none focus:border-violet-500"
                >
                  {periods.map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>

              <button
                onClick={createReport}
                disabled={creating || loading}
                className="w-full rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? "Rapor hazırlanıyor..." : "+ Rapor Oluştur"}
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#11111b] p-6">
            <h2 className="text-lg font-semibold">Veri Özeti</h2>
            <p className="mt-1 text-sm text-gray-400">
              NEXORA veritabanındaki güncel durum.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-gray-400">Görev Tamamlanma Oranı</span>
                  <span className="font-semibold">{summary.completionRate}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all"
                    style={{ width: `${summary.completionRate}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-gray-400">Ortalama Proje İlerlemesi</span>
                  <span className="font-semibold">{summary.averageProgress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-cyan-500 transition-all"
                    style={{ width: `${summary.averageProgress}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl bg-white/5 p-4">
                  <div className="text-xs text-gray-400">Bekleyen Görev</div>
                  <div className="mt-2 text-2xl font-bold">{summary.pendingTasks}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-4">
                  <div className="text-xs text-gray-400">Tamamlanan Proje</div>
                  <div className="mt-2 text-2xl font-bold">{summary.completedProjects}</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="no-print rounded-2xl border border-white/10 bg-[#11111b] p-6">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold">Kaydedilen Raporlar</h2>
              <p className="mt-1 text-sm text-gray-400">
                Oluşturduğun raporlar burada saklanır.
              </p>
            </div>
            <span className="w-fit rounded-lg bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
              {reports.length} rapor
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-400">Raporlar yükleniyor...</div>
          ) : reports.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
              <div className="text-3xl">▤</div>
              <h3 className="mt-3 font-medium">Henüz rapor oluşturulmadı</h3>
              <p className="mt-1 text-sm text-gray-500">
                İlk raporunu yukarıdaki formdan oluşturabilirsin.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 md:flex-row md:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="truncate font-medium">{report.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-400">
                      <span className="rounded-md bg-violet-500/10 px-2 py-1 text-violet-300">{report.category}</span>
                      <span className="rounded-md bg-white/5 px-2 py-1">{report.period}</span>
                      <span className="px-1 py-1">
                        {new Date(report.createdAt).toLocaleDateString("tr-TR")}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedReport(report)}
                      className="rounded-lg border border-white/10 px-3 py-2 text-xs transition hover:bg-white/10"
                    >
                      Görüntüle
                    </button>
                    <button
                      onClick={() => downloadPDF(report)}
                      className="rounded-lg bg-violet-600/20 px-3 py-2 text-xs text-violet-300 transition hover:bg-violet-600/30"
                    >
                      PDF İndir
                    </button>
                    <button
                      onClick={() => deleteReport(report.id)}
                      className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/20"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {selectedReport && (
          <section
            id="report-print-area"
            className="mt-8 rounded-2xl border border-white/10 bg-[#11111b] p-6 md:p-8"
          >
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-violet-400">NEXORA RAPORU</div>
                <h2 className="mt-2 text-2xl font-bold">{selectedReport.title}</h2>
                <p className="mt-2 text-sm text-gray-400">
                  {selectedReport.category} · {selectedReport.period} ·{" "}
                  {new Date(selectedReport.createdAt).toLocaleDateString("tr-TR")}
                </p>
              </div>
              <div className="no-print flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500"
                >
                  PDF Olarak Kaydet
                </button>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/10"
                >
                  Kapat
                </button>
              </div>
            </div>

            {selectedData ? (
              <>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {[
                    ["Toplam Proje", selectedData.summary.totalProjects],
                    ["Toplam Görev", selectedData.summary.totalTasks],
                    ["Tamamlanan Görev", selectedData.summary.completedTasks],
                    ["Aktif Ekip", selectedData.summary.activeTeam],
                  ].map(([label, value]) => (
                    <div
                      key={String(label)}
                      className="print-card rounded-xl border border-white/10 bg-white/5 p-4"
                    >
                      <div className="text-sm text-gray-400">{label}</div>
                      <div className="mt-2 text-2xl font-bold">{value}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="print-card rounded-xl border border-white/10 bg-white/5 p-5">
                    <div className="text-sm text-gray-400">Görev Tamamlanma Oranı</div>
                    <div className="mt-2 text-3xl font-bold">{selectedData.summary.completionRate}%</div>
                  </div>
                  <div className="print-card rounded-xl border border-white/10 bg-white/5 p-5">
                    <div className="text-sm text-gray-400">Ortalama Proje İlerlemesi</div>
                    <div className="mt-2 text-3xl font-bold">{selectedData.summary.averageProgress}%</div>
                  </div>
                </div>

                <div className="mt-8">
                  <h3 className="mb-3 text-lg font-semibold">Proje Listesi</h3>
                  {selectedData.projects.length === 0 ? (
                    <p className="text-sm text-gray-400">Bu raporda proje bulunmuyor.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="text-gray-400">
                          <tr>
                            <th className="border-b border-white/10 py-3">Proje</th>
                            <th className="border-b border-white/10 py-3">Müşteri</th>
                            <th className="border-b border-white/10 py-3">Durum</th>
                            <th className="border-b border-white/10 py-3">İlerleme</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedData.projects.map((project) => (
                            <tr key={project.id}>
                              <td className="border-b border-white/5 py-3">{project.name}</td>
                              <td className="border-b border-white/5 py-3">{project.client}</td>
                              <td className="border-b border-white/5 py-3">{project.status}</td>
                              <td className="border-b border-white/5 py-3">%{project.progress}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="mt-8">
                  <h3 className="mb-3 text-lg font-semibold">Görev Listesi</h3>
                  {selectedData.tasks.length === 0 ? (
                    <p className="text-sm text-gray-400">Bu raporda görev bulunmuyor.</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedData.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="print-card flex flex-wrap justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm"
                        >
                          <span>{task.title}</span>
                          <span className="text-gray-400">
                            {task.project} · {task.completed ? "Tamamlandı" : "Bekliyor"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-8">
                  <h3 className="mb-3 text-lg font-semibold">Ekip Listesi</h3>
                  {selectedData.team.length === 0 ? (
                    <p className="text-sm text-gray-400">Bu raporda ekip üyesi bulunmuyor.</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedData.team.map((member) => (
                        <div
                          key={member.id}
                          className="print-card flex flex-wrap justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm"
                        >
                          <span>{member.name}</span>
                          <span className="text-gray-400">
                            {member.role} · {member.department} · {member.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-400">Bu raporun içerik verisi okunamadı.</p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
