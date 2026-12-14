
"use client";

import { useEffect, useState } from "react";

type Project = {
  id: string;
  name: string;
  status?: string;
  progress?: number;
  client?: string;
  createdAt?: string;
};

type Task = {
  id: string;
  title?: string;
  project?: string;
  priority?: string;
  completed?: boolean;
  createdAt?: string;
};

type TeamMember = {
  id: string;
  name?: string;
  role?: string;
  department?: string;
  status?: string;
};

type Report = {
  id: string;
  title: string;
  category: string;
  period: string;
  content: string;
  createdAt: string;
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

function calculateReportData(
  projects: Project[],
  tasks: Task[],
  team: TeamMember[]
): ReportData {
  const safeProjects = projects.map((project) => ({
    ...project,
    status: String(project.status ?? "Planlandı"),
    progress: Number(project.progress ?? 0),
    client: String(project.client ?? "Belirtilmedi"),
  }));

  const safeTasks = tasks.map((task) => ({
    ...task,
    title: String(task.title ?? "İsimsiz görev"),
    project: String(task.project ?? "Genel"),
    priority: String(task.priority ?? "Orta"),
    completed: Boolean(task.completed),
  }));

  const safeTeam = team.map((member) => ({
    ...member,
    name: String(member.name ?? "İsimsiz"),
    role: String(member.role ?? "Belirtilmedi"),
    department: String(member.department ?? "Genel"),
    status: String(member.status ?? "Aktif"),
  }));

  const completedTasks = safeTasks.filter((task) => task.completed).length;

  const completedProjects = safeProjects.filter((project) =>
    project.status.toLocaleLowerCase("tr").includes("tamam")
  ).length;

  const activeTeam = safeTeam.filter(
    (member) => member.status.toLocaleLowerCase("tr") === "aktif"
  ).length;

  const averageProgress =
    safeProjects.length > 0
      ? Math.round(
          safeProjects.reduce((total, project) => total + project.progress, 0) /
            safeProjects.length
        )
      : 0;

  return {
    projects: safeProjects,
    tasks: safeTasks,
    team: safeTeam,
    summary: {
      totalProjects: safeProjects.length,
      completedProjects,
      totalTasks: safeTasks.length,
      completedTasks,
      pendingTasks: safeTasks.length - completedTasks,
      totalTeam: safeTeam.length,
      activeTeam,
      averageProgress,
      completionRate:
        safeTasks.length > 0
          ? Math.round((completedTasks / safeTasks.length) * 100)
          : 0,
    },
  };
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [data, setData] = useState<ReportData | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Genel");
  const [period, setPeriod] = useState("Son 30 gün");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [reportsRes, projectsRes, tasksRes, teamRes] = await Promise.all([
        fetch("/api/reports"),
        fetch("/api/projects"),
        fetch("/api/tasks"),
        fetch("/api/team"),
      ]);

      const [reportsJson, projectsJson, tasksJson, teamJson] =
        await Promise.all([
          reportsRes.json(),
          projectsRes.json(),
          tasksRes.json(),
          teamRes.json(),
        ]);

      const projects = Array.isArray(projectsJson) ? projectsJson : [];
      const tasks = Array.isArray(tasksJson) ? tasksJson : [];
      const team = Array.isArray(teamJson) ? teamJson : [];

      setReports(Array.isArray(reportsJson) ? reportsJson : []);
      setData(calculateReportData(projects, tasks, team));
    } catch {
      setMessage("Veriler yüklenemedi. Sunucuyu kontrol et.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createReport() {
    if (!title.trim() || !data) {
      setMessage("Lütfen rapor başlığını yaz.");
      return;
    }

    const content = JSON.stringify(data, null, 2);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          period,
          content,
        }),
      });

      if (!response.ok) {
        setMessage("Rapor oluşturulamadı.");
        return;
      }

      setTitle("");
      setMessage("Rapor başarıyla oluşturuldu.");
      await loadData();
    } catch {
      setMessage("Rapor kaydedilirken hata oluştu.");
    }
  }

  async function deleteReport(id: string) {
    if (!window.confirm("Bu raporu silmek istediğine emin misin?")) return;

    try {
      const response = await fetch(`/api/reports?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setMessage("Rapor silinemedi.");
        return;
      }

      setReports((previous) => previous.filter((report) => report.id !== id));
      if (selectedReport?.id === id) setSelectedReport(null);
      setMessage("Rapor silindi.");
    } catch {
      setMessage("Silme işlemi başarısız.");
    }
  }

  if (loading) {
    return <main className="min-h-screen bg-slate-950 p-10 text-white">Raporlar yükleniyor...</main>;
  }

  if (!data) {
    return <main className="min-h-screen bg-slate-950 p-10 text-white">Rapor verileri yüklenemedi.</main>;
  }

  const stats = [
    ["Toplam Proje", data.summary.totalProjects],
    ["Tamamlanan Proje", data.summary.completedProjects],
    ["Toplam Görev", data.summary.totalTasks],
    ["Tamamlanan Görev", data.summary.completedTasks],
    ["Bekleyen Görev", data.summary.pendingTasks],
    ["Ekip Üyesi", data.summary.totalTeam],
    ["Aktif Ekip", data.summary.activeTeam],
    ["Ortalama İlerleme", `%${data.summary.averageProgress}`],
  ];

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-400">NEXORA / ANALİZ</p>
          <h1 className="mt-3 text-4xl font-bold">Raporlar</h1>
          <p className="mt-2 text-slate-400">Projelerini, görevlerini ve ekibini tek ekrandan takip et.</p>
        </header>

        {message && (
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-indigo-200">
            {message}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-3 text-3xl font-bold">{value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-bold">Yeni Rapor Oluştur</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Rapor başlığı"
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
            />
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
              <option>Genel</option>
              <option>Projeler</option>
              <option>Görevler</option>
              <option>Ekip</option>
              <option>Performans</option>
            </select>
            <select value={period} onChange={(event) => setPeriod(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
              <option>Son 30 gün</option>
              <option>Son 90 gün</option>
              <option>Bu yıl</option>
              <option>Tüm zamanlar</option>
            </select>
          </div>
          <button onClick={createReport} className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-semibold hover:bg-indigo-500">
            Raporu Oluştur ve Kaydet
          </button>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-bold">Kayıtlı Raporlar</h2>
          {reports.length === 0 ? (
            <p className="mt-5 text-slate-400">Henüz kayıtlı rapor bulunmuyor.</p>
          ) : (
            <div className="mt-5 space-y-3">
              {reports.map((report) => (
                <div key={report.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div>
                    <h3 className="font-semibold">{report.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{report.category} · {report.period} · {new Date(report.createdAt).toLocaleDateString("tr-TR")}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setSelectedReport(report)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm">Görüntüle</button>
                    <button onClick={() => deleteReport(report.id)} className="rounded-lg bg-red-600/20 px-4 py-2 text-sm text-red-300">Sil</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {selectedReport && (
          <section id="report-print-area" className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold">{selectedReport.title}</h2>
                <p className="mt-1 text-sm text-slate-400">{selectedReport.category} · {selectedReport.period}</p>
              </div>
              <button onClick={() => window.print()} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold print:hidden">PDF İndir / Yazdır</button>
            </div>
            <pre className="mt-5 max-h-[500px] overflow-auto whitespace-pre-wrap rounded-xl bg-slate-950 p-5 text-sm text-slate-300">
              {(() => {
                try {
                  return JSON.stringify(JSON.parse(selectedReport.content), null, 2);
                } catch {
                  return selectedReport.content || "Rapor içeriği bulunamadı.";
                }
              })()}
            </pre>
          </section>
        )}
      </div>

      <style jsx global>{`
        @media print {
          body * { visibility: hidden !important; }
          #report-print-area, #report-print-area * { visibility: visible !important; }
          #report-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            color: black !important;
            background: white !important;
            border: none !important;
          }
          #report-print-area pre {
            color: black !important;
            background: white !important;
            max-height: none !important;
          }
        }
      `}</style>
    </main>
  );
}
