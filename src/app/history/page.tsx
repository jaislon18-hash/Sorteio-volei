"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Calendar, History } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Modal";

type DraftHistory = {
  id: string;
  eventName: string;
  date: string;
  teams: { name: string; players: any[] }[];
  reserves: any[];
};

export default function HistoryPage() {
  const [history, setHistory] = useState<DraftHistory[]>([]);

  useEffect(() => {
    fetch("/api/drafts")
      .then((res) => res.json())
      .then((data) => setHistory(data));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft size={16} /> Voltar
            </Button>
          </Link>
          <div className="flex items-center gap-2 text-slate-500">
            <History size={20} />
            <h1 className="text-xl font-semibold">Histórico de Sorteios</h1>
          </div>
        </div>

        <div className="space-y-6">
          {history.length === 0 ? (
            <div className="text-center p-12 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500">
              Nenhum sorteio salvo ainda.
            </div>
          ) : (
            history.map((draft) => (
              <div key={draft.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-lg font-bold">{draft.eventName}</h2>
                    <div className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                      <Calendar size={14} />
                      {new Date(draft.date).toLocaleString()}
                    </div>
                  </div>
                  <Badge>{draft.teams.length} Times</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.teams.map((team, idx) => (
                    <div key={idx} className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <h3 className="font-semibold mb-2">{team.name}</h3>
                      <div className="text-sm text-slate-600 dark:text-slate-300">
                        {team.players.map(p => p.name).join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
