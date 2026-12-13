"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <div className="mx-auto w-full max-w-[1120px] px-5 py-12">
      <h1 className="font-display text-[28px] font-semibold tracking-tight">Lista de espera — Nyzio</h1>
      <p className="mt-2 max-w-[62ch] text-muted-foreground">
        Inscrições guardadas no banco D1. O token é o mesmo ADMIN_TOKEN configurado
        como secret no Worker. Ele não é guardado no navegador.
      </p>

      <Card className="mt-6 shadow-none">
        <CardContent className="flex flex-wrap items-end gap-4 pt-6">
          <div className="grid min-w-[260px] flex-1 gap-2">
            <Label htmlFor="admin-token">Token de admin</Label>
            <Input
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
          <Button type="button" size="lg" onClick={load} disabled={loading || !token}>
            {loading ? "Carregando…" : "Ver inscrições"}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <div
          className="mt-4 rounded-lg border border-destructive/50 bg-destructive/5 px-4 py-3 text-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      {entries && (
        <Card className="mt-6 shadow-none">
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base font-normal">
              <strong className="font-display text-lg">{entries.length}</strong>{" "}
              {entries.length === 1 ? "inscrição" : "inscrições"} ·{" "}
              {entries.filter((e) => e.project_type === "new").length} projeto novo ·{" "}
              {entries.filter((e) => e.project_type === "existing").length} projeto
              existente
            </CardTitle>
            <Button type="button" variant="outline" onClick={downloadCsv}>
              <Download />
              Baixar CSV
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {["Nome", "E-mail", "Empresa", "Projeto", "Idioma", "Data", "Descrição"].map((h) => (
                      <th
                        key={h}
                        className="border-b px-2 py-2.5 text-left align-top font-mono text-[11.5px] uppercase tracking-[0.05em] text-muted-foreground"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e) => (
                    <tr key={e.id}>
                      <td className="border-b px-2 py-2.5 align-top [overflow-wrap:anywhere]">{e.name}</td>
                      <td className="border-b px-2 py-2.5 align-top [overflow-wrap:anywhere]">{e.email}</td>
                      <td className="border-b px-2 py-2.5 align-top [overflow-wrap:anywhere]">{e.company}</td>
                      <td className="border-b px-2 py-2.5 align-top">{e.project_type === "new" ? "Novo" : "Existente"}</td>
                      <td className="border-b px-2 py-2.5 align-top">{e.language}</td>
                      <td className="border-b px-2 py-2.5 align-top">{new Date(e.created_at).toLocaleString("pt-BR")}</td>
                      <td className="border-b px-2 py-2.5 align-top [overflow-wrap:anywhere]">{e.description || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {entries.length === 0 && <p className="pt-4 text-muted-foreground">Nenhuma inscrição ainda.</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
