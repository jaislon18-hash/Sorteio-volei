"use client";

import { useEffect, useState } from "react";
import { Player } from "@prisma/client";
import { performDraft, DraftResult } from "@/utils/draft";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Modal";
import { ArrowLeft, Copy, Download, Printer, RefreshCw, Trophy } from "lucide-react";
import Link from "next/link";
import { copyToClipboard, exportToPDF, printDraft } from "@/utils/export";

export default function DraftPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [result, setResult] = useState<DraftResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/players")
      .then((res) => res.json())
      .then((data) => setPlayers(data));
  }, []);

  const handleDraft = () => {
    setError(null);
    setSaved(false);
    const active = players.filter(p => p.status === "Ativo");
    const adv = active.filter(p => p.category === "Avançado");
    const int = active.filter(p => p.category === "Intermediário");
    const beg = active.filter(p => p.category === "Iniciante");

    if (adv.length < 2 || int.length < 2 || beg.length < 2) {
      setError(`Não há jogadores suficientes para formar ao menos 1 time. Necessário mínimo de 2 de cada categoria. Atuais: ${adv.length} Avançados, ${int.length} Intermediários, ${beg.length} Iniciantes.`);
      return;
    }

    const newResult = performDraft(players);
    setResult(newResult);
  };

  const handleSaveDraft = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await fetch("/api/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: `Sorteio ${new Date().toLocaleDateString()}`,
          teams: result.teams,
          reserves: result.reserves,
        }),
      });
      setSaved(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft size={16} /> Voltar
            </Button>
          </Link>
          <div className="flex gap-2">
            {!result && (
              <Button onClick={handleDraft} className="bg-gradient-to-r from-blue-600 to-indigo-600 gap-2">
                <Trophy size={16} /> Realizar Sorteio
              </Button>
            )}
            {result && (
              <>
                <Button onClick={handleDraft} variant="outline" className="gap-2">
                  <RefreshCw size={16} /> Novo Sorteio
                </Button>
                <Button onClick={handleSaveDraft} disabled={saving || saved} className="bg-gradient-to-r from-green-500 to-emerald-600 text-white gap-2">
                  {saved ? "Sorteio Salvo!" : "Salvar Sorteio"}
                </Button>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-100 text-red-800 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="flex gap-2 justify-end print:hidden">
              <Button variant="outline" size="sm" onClick={() => copyToClipboard(result)}><Copy size={14} className="mr-2"/> Copiar</Button>
              <Button variant="outline" size="sm" onClick={() => exportToPDF("draft-result")}><Download size={14} className="mr-2"/> PDF</Button>
              <Button variant="outline" size="sm" onClick={printDraft}><Printer size={14} className="mr-2"/> Imprimir</Button>
            </div>

            <div id="draft-result" className="space-y-8 bg-white dark:bg-slate-900 p-8 rounded-xl shadow-sm print:shadow-none">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                  Times Sorteados
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {result.teams.map((team, idx) => (
                  <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/20">
                    <div className="bg-slate-100 dark:bg-slate-800 p-4 border-b border-slate-200 dark:border-slate-700">
                      <h3 className="text-xl font-bold text-center text-slate-800 dark:text-slate-100">{team.name}</h3>
                    </div>
                    <div className="p-4 space-y-4">
                      {["Avançado", "Intermediário", "Iniciante"].map((cat) => (
                        <div key={cat}>
                          <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">{cat}</div>
                          <ul className="space-y-1">
                            {team.players.filter(p => p.category === cat).map(p => (
                              <li key={p.id} className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                <span className="font-medium">{p.name}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {result.reserves.length > 0 && (
                <div className="mt-12">
                  <h3 className="text-xl font-bold mb-4 text-slate-500">Jogadores Reservas</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.reserves.map(p => (
                      <Badge key={p.id} variant="secondary" className="px-3 py-1">
                        {p.name} ({p.category})
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
