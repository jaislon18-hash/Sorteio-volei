"use client";

import { useEffect, useState } from "react";
import { Player } from "@prisma/client";
import { performDraft, DraftResult } from "@/utils/draft";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Modal";
import { ArrowLeft, Copy, RefreshCw, Trophy, Users } from "lucide-react";
import Link from "next/link";
import { copyToClipboard } from "@/utils/export";

export default function DraftPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<DraftResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/players")
      .then((res) => res.json())
      .then((data: Player[]) => {
        setPlayers(data);
        // Por padrão, marcar todos os jogadores ativos como presentes
        const activeIds = data.filter(p => p.status === "Ativo").map(p => p.id);
        setSelectedPlayerIds(new Set(activeIds));
      });
  }, []);

  const togglePlayer = (id: string) => {
    const newSet = new Set(selectedPlayerIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedPlayerIds(newSet);
  };

  const selectAll = () => {
    setSelectedPlayerIds(new Set(players.map(p => p.id)));
  };

  const deselectAll = () => {
    setSelectedPlayerIds(new Set());
  };

  const handleDraft = () => {
    setError(null);
    setSaved(false);
    
    const presentPlayers = players.filter(p => selectedPlayerIds.has(p.id));
    
    const adv = presentPlayers.filter(p => p.category === "Avançado");
    const int = presentPlayers.filter(p => p.category === "Intermediário");
    const beg = presentPlayers.filter(p => p.category === "Iniciante");

    if (adv.length < 2 || int.length < 2 || beg.length < 2) {
      setError(`Não há jogadores presentes suficientes para formar ao menos 1 time. Necessário mínimo de 2 de cada categoria. Selecionados: ${adv.length} Avançados, ${int.length} Intermediários, ${beg.length} Iniciantes.`);
      return;
    }

    const newResult = performDraft(presentPlayers);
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
          <Button variant="ghost" className="gap-2" onClick={() => result ? setResult(null) : window.history.back()}>
            <ArrowLeft size={16} /> Voltar
          </Button>
          <div className="flex gap-2">
            {!result && (
              <Button onClick={handleDraft} className="bg-gradient-to-r from-blue-600 to-indigo-600 gap-2 shadow-md">
                <Trophy size={16} /> Sortear Selecionados
              </Button>
            )}
            {result && (
              <>
                <Button onClick={handleDraft} className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-sm">
                  <RefreshCw size={16} /> Sortear Novamente
                </Button>
                <Button onClick={() => setResult(null)} variant="outline" className="gap-2">
                  <Users size={16} /> Nova Seleção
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

        {!result ? (
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Users className="text-blue-500" /> Quem está presente?
                </h2>
                <p className="text-slate-500 text-sm mt-1">Marque apenas os jogadores que vão participar do sorteio de hoje.</p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={selectAll}>Marcar Todos</Button>
                <Button variant="outline" size="sm" onClick={deselectAll}>Desmarcar Todos</Button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[60vh] overflow-y-auto p-2">
                {players.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">Nenhum jogador cadastrado.</div>
                ) : (
                  players.map((player) => (
                    <label 
                      key={player.id} 
                      className={`flex items-center gap-4 p-4 rounded-lg cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${selectedPlayerIds.has(player.id) ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                    >
                      <input 
                        type="checkbox" 
                        className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        checked={selectedPlayerIds.has(player.id)}
                        onChange={() => togglePlayer(player.id)}
                      />
                      <div className="flex-1">
                        <div className="font-semibold">{player.name}</div>
                        <div className="text-xs text-slate-500">{player.status}</div>
                      </div>
                      <Badge variant={
                        player.category === "Avançado" ? "success" : 
                        player.category === "Intermediário" ? "warning" : "secondary"
                      }>
                        {player.category}
                      </Badge>
                    </label>
                  ))
                )}
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center font-medium">
                <span>Total Selecionado:</span>
                <span className="text-blue-600 dark:text-blue-400 text-lg">{selectedPlayerIds.size} jogadores</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
            <div className="flex gap-2 justify-end print:hidden">
              <Button variant="outline" size="sm" onClick={() => copyToClipboard(result)}><Copy size={14} className="mr-2"/> Copiar</Button>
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
