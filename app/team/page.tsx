"use client";

import { useEffect, useState } from "react";

type Employee = {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: string;
};

export default function TeamPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Yazılım");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("Aktif");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchEmployees() {
      try {
        const response = await fetch("/api/team");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Çalışanlar yüklenemedi.");
        }

        if (!cancelled) {
          setEmployees(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Çalışanlar yüklenemedi. Sayfayı yenilemeyi dene."
          );
        }
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    fetchEmployees();

    return () => {
      cancelled = true;
    };
  }, []);

  async function addEmployee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !position.trim()) return;

    try {
      setError("");

      const response = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          department,
          role: position.trim(),
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Çalışan eklenemedi.");
      }

      setEmployees((previous) => [data, ...previous]);
      setName("");
      setEmail("");
      setPosition("");
      setStatus("Aktif");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Çalışan eklenemedi."
      );
    }
  }

  async function deleteEmployee(id: string) {
    if (!confirm("Bu ekip üyesini silmek istediğine emin misin?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch("/api/team", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Çalışan silinemedi.");
      }

      setEmployees((previous) =>
        previous.filter((employee) => employee.id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Çalışan silinemedi."
      );
    }
  }

  const filteredEmployees = employees.filter((employee) =>
    `${employee.name} ${employee.email} ${employee.department} ${employee.role}`
      .toLocaleLowerCase("tr-TR")
      .includes(search.toLocaleLowerCase("tr-TR"))
  );

  const activeCount = employees.filter(
    (employee) => employee.status === "Aktif"
  ).length;

  const departmentCount = new Set(
    employees.map((employee) => employee.department)
  ).size;

  return (
    <main className="min-h-screen bg-[#080b16] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-violet-400">
            NEXORA / ORGANİZASYON
          </p>
          <h1 className="text-3xl font-bold">Ekip Yönetimi</h1>
          <p className="mt-2 text-gray-400">
            Ekibini yönet, çalışanlarını takip et ve organizasyonunu düzenle.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/5 bg-[#111729] p-6">
            <p className="text-sm text-gray-400">Toplam Çalışan</p>
            <p className="mt-3 text-3xl font-bold">{employees.length}</p>
          </div>

          <div className="rounded-2xl border border-white/5 bg-[#111729] p-6">
            <p className="text-sm text-gray-400">Aktif Çalışan</p>
            <p className="mt-3 text-3xl font-bold text-emerald-400">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-white/5 bg-[#111729] p-6">
            <p className="text-sm text-gray-400">Departman Sayısı</p>
            <p className="mt-3 text-3xl font-bold text-violet-400">
              {departmentCount}
            </p>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-white/5 bg-[#111729] p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Yeni Ekip Üyesi Ekle
          </h2>

          <form onSubmit={addEmployee} className="grid gap-4 md:grid-cols-2">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ad Soyad"
              className="rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none focus:border-violet-500"
            />

            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta"
              className="rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none focus:border-violet-500"
            />

            <input
              required
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Pozisyon"
              className="rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none focus:border-violet-500"
            />

            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none"
            >
              <option>Yazılım</option>
              <option>Tasarım</option>
              <option>Pazarlama</option>
              <option>İnsan Kaynakları</option>
              <option>Finans</option>
              <option>Operasyon</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none"
            >
              <option>Aktif</option>
              <option>İzinli</option>
            </select>

            <button
              type="submit"
              className="rounded-xl bg-violet-600 p-3 font-semibold transition hover:bg-violet-500"
            >
              + Ekip Üyesi Ekle
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-white/5 bg-[#111729] p-6">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold">Ekip Üyeleri</h2>
              <p className="mt-1 text-sm text-gray-400">
                Organizasyonundaki çalışanları görüntüle.
              </p>
            </div>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Çalışan ara..."
              className="rounded-xl border border-white/10 bg-[#080b16] p-3 outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-3">
            {!isLoaded ? (
              <p className="py-8 text-center text-gray-400">
                Çalışanlar yükleniyor...
              </p>
            ) : (
              <>
                {filteredEmployees.map((employee) => (
                  <div
                    key={employee.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-white/5 bg-[#080b16] p-4 md:flex-row md:items-center"
                  >
                    <div>
                      <h3 className="font-semibold">{employee.name}</h3>
                      <p className="mt-1 text-sm text-gray-400">
                        {employee.email}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium">{employee.role}</p>
                      <p className="mt-1 text-sm text-gray-400">
                        {employee.department}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          employee.status === "Aktif"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {employee.status}
                      </span>

                      <button
                        onClick={() => deleteEmployee(employee.id)}
                        className="text-sm text-red-400 transition hover:text-red-300"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}

                {filteredEmployees.length === 0 && (
                  <p className="py-8 text-center text-gray-400">
                    {search
                      ? "Çalışan bulunamadı."
                      : "Henüz ekip üyesi eklenmemiş."}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          NEXORA · Ekip Yönetimi
        </p>
      </div>
    </main>
  );
}
