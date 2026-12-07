"use client";

import { useState } from "react";

interface Entry {
  id: string;
  name: string;
  email: string;
  company: string;
  project_type: "new" | "existing";
  description: string;
  language: string;
  created_at: string;
}

export default function AdminClient() {
  const [token, setToken] = useState("");
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        headers: { authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setError("Token inválido. Confira o ADMIN_TOKEN e tente de novo.");
        setEntries(null);
        return;
      }
      if (!res.ok) {
        setError(`Falha ao carregar (${res.status}). Tente de novo.`);
        setEntries(null);
        return;
      }
      const data = (await res.json()) as { entries?: unknown };
      setEntries(Array.isArray(data.entries) ? (data.entries as Entry[]) : []);
    } catch {
      setError("Não consegui falar com o servidor. Tente de novo.");
      setEntries(null);
    } finally {
      setLoading(false);
    }
  }

  function downloadCsv() {
    if (!entries) return;
    const header = "name,email,company,project_type,description,language,created_at";
    const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = entries.map((e) =>
      [
        esc(e.name),
        esc(e.email),
        esc(e.company),
        esc(e.project_type),
        esc(e.description),
        esc(e.language),
        esc(e.created_at),
      ].join(","),
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nyzio-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="admin-wrap">
      <h1>Lista de espera — Nyzio</h1>
      <p>
        Inscrições guardadas no banco D1. O token é o mesmo ADMIN_TOKEN configurado
        como secret no Worker. Ele não é guardado no navegador.
      </p>
      <div className="field-row" style={{ alignItems: "end" }}>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="admin-token">Token de admin</label>
          <input
            id="admin-token"
            type="password"
            autoComplete="off"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") load();
            }}
            placeholder="Cole o ADMIN_TOKEN aqui"
          />
        </div>
        <div>
          <button className="btn" type="button" onClick={load} disabled={loading || !token}>
            {loading ? "Carregando…" : "Ver inscrições"}
          </button>
        </div>
      </div>
      {error && (
        <div className="form-msg show wl-error" role="alert" style={{ marginTop: 16 }}>
          {error}
        </div>
      )}
      {entries && (
        <>
          <p style={{ marginTop: 20 }}>
            <strong>{entries.length}</strong>{" "}
            {entries.length === 1 ? "inscrição" : "inscrições"} ·{" "}
            {entries.filter((e) => e.project_type === "new").length} projeto novo ·{" "}
            {entries.filter((e) => e.project_type === "existing").length} projeto
            existente
          </p>
          <button className="btn" type="button" onClick={downloadCsv}>
            Baixar CSV
          </button>
          <div style={{ overflowX: "auto" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Empresa</th>
                  <th>Projeto</th>
                  <th>Idioma</th>
                  <th>Data</th>
                  <th>Descrição</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id}>
                    <td>{e.name}</td>
                    <td>{e.email}</td>
                    <td>{e.company}</td>
                    <td>{e.project_type === "new" ? "Novo" : "Existente"}</td>
                    <td>{e.language}</td>
                    <td>{new Date(e.created_at).toLocaleString("pt-BR")}</td>
                    <td>{e.description || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {entries.length === 0 && <p>Nenhuma inscrição ainda.</p>}
        </>
      )}
    </div>
  );
}
