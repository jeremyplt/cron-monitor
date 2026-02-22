"use client";
import { useState, useEffect } from "react";

interface CronJob {
  id: string;
  name: string;
  schedule: string;
  description: string;
  lastRun: string | null;
  lastStatus: "success" | "failed" | "running" | "never";
  lastDuration: number; // ms
  history: { timestamp: string; status: "success" | "failed"; duration: number }[];
}

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = "cron-monitor-data";

const statusColors: Record<string, string> = {
  success: "bg-green-500",
  failed: "bg-red-500",
  running: "bg-yellow-500",
  never: "bg-gray-600",
};

const statusText: Record<string, string> = {
  success: "✅ Success",
  failed: "❌ Failed",
  running: "⏳ Running",
  never: "⬜ Never run",
};

export default function Home() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", schedule: "0 * * * *", description: "" });
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => { const s = localStorage.getItem(KEY); if (s) setJobs(JSON.parse(s)); }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(jobs)); }, [jobs]);

  const add = () => {
    if (!form.name) return;
    setJobs([...jobs, { id: uid(), ...form, lastRun: null, lastStatus: "never", lastDuration: 0, history: [] }]);
    setForm({ name: "", schedule: "0 * * * *", description: "" });
    setShowForm(false);
  };

  const simulate = (id: string, status: "success" | "failed") => {
    const duration = Math.floor(Math.random() * 5000) + 100;
    const entry = { timestamp: new Date().toISOString(), status, duration };
    setJobs(jobs.map((j) => j.id === id ? { ...j, lastRun: entry.timestamp, lastStatus: status, lastDuration: duration, history: [entry, ...j.history].slice(0, 50) } : j));
  };

  const remove = (id: string) => { setJobs(jobs.filter((j) => j.id !== id)); setSelected(null); };

  const successRate = (j: CronJob) => {
    if (j.history.length === 0) return 0;
    return Math.round((j.history.filter((h) => h.status === "success").length / j.history.length) * 100);
  };

  const selectedJob = jobs.find((j) => j.id === selected);

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">⏰ Cron Monitor</h1>
          <p className="text-gray-400">{jobs.filter((j) => j.lastStatus === "success").length}/{jobs.length} jobs healthy</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm">+ Add Job</button>
      </div>

      {showForm && (
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input placeholder="Job name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-gray-800 rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Cron schedule" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} className="bg-gray-800 rounded-lg px-3 py-2 text-sm font-mono" />
          </div>
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full bg-gray-800 rounded-lg px-3 py-2 text-sm" />
          <button onClick={add} className="bg-blue-600 px-4 py-2 rounded-lg text-sm">Create</button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {jobs.map((j) => (
          <div key={j.id} onClick={() => setSelected(j.id)} className={`bg-gray-900 rounded-xl p-5 border cursor-pointer transition ${selected === j.id ? "border-blue-500" : "border-gray-800 hover:border-gray-700"}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${statusColors[j.lastStatus]}`} />
                <span className="font-medium">{j.name}</span>
              </div>
              <code className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">{j.schedule}</code>
            </div>
            {j.description && <p className="text-sm text-gray-400 mb-2">{j.description}</p>}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{statusText[j.lastStatus]}</span>
              <span>{j.lastRun ? new Date(j.lastRun).toLocaleString() : "Never"}</span>
            </div>
            {/* Mini history bar */}
            <div className="flex gap-0.5 mt-2">
              {j.history.slice(0, 20).map((h, i) => (
                <div key={i} className={`flex-1 h-2 rounded-sm ${h.status === "success" ? "bg-green-500" : "bg-red-500"}`} />
              ))}
              {j.history.length === 0 && <div className="flex-1 h-2 rounded-sm bg-gray-800" />}
            </div>
          </div>
        ))}
      </div>

      {selectedJob && (
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">{selectedJob.name} - History</h2>
            <div className="flex gap-2">
              <button onClick={() => simulate(selectedJob.id, "success")} className="bg-green-600/20 text-green-400 px-3 py-1 rounded text-sm">Simulate ✅</button>
              <button onClick={() => simulate(selectedJob.id, "failed")} className="bg-red-600/20 text-red-400 px-3 py-1 rounded text-sm">Simulate ❌</button>
              <button onClick={() => remove(selectedJob.id)} className="bg-red-600/20 text-red-400 px-3 py-1 rounded text-sm">Delete</button>
            </div>
          </div>
          <div className="text-sm text-gray-400 mb-4">Success rate: {successRate(selectedJob)}% | Avg duration: {selectedJob.history.length > 0 ? Math.round(selectedJob.history.reduce((s, h) => s + h.duration, 0) / selectedJob.history.length) : 0}ms</div>
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {selectedJob.history.map((h, i) => (
              <div key={i} className="flex items-center justify-between text-sm py-1 border-b border-gray-800/50">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${h.status === "success" ? "bg-green-500" : "bg-red-500"}`} />
                  <span>{h.status}</span>
                </div>
                <span className="text-gray-500">{h.duration}ms</span>
                <span className="text-gray-500">{new Date(h.timestamp).toLocaleString()}</span>
              </div>
            ))}
            {selectedJob.history.length === 0 && <div className="text-center text-gray-500 py-4">No history yet</div>}
          </div>
        </div>
      )}

      {jobs.length === 0 && <div className="text-center py-12 text-gray-500">No cron jobs configured. Add one to start monitoring.</div>}
    </main>
  );
}
