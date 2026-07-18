"use client";

import { useEffect, useState } from "react";
import { Player } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import { Modal, Badge } from "@/components/ui/Modal";
import { PlayerForm } from "@/components/players/PlayerForm";
import { Search, Plus, Edit2, Trash2, Trophy, Settings } from "lucide-react";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("Todos");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const router = useRouter();

  const fetchPlayers = async () => {
    const res = await fetch("/api/players");
    if (res.ok) {
      const data = await res.json();
      setPlayers(data);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este jogador?")) {
      await fetch(`/api/players/${id}`, { method: "DELETE" });
      fetchPlayers();
    }
  };

  const handleOpenModal = (player?: Player) => {
    setEditingPlayer(player || null);
    setIsModalOpen(true);
  };

  const filteredPlayers = players.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === "Todos" || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 rounded-lg text-white shadow-lg">
              <Trophy size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Sorteio de Vôlei</h1>
              <p className="text-sm text-slate-500">Gerencie jogadores e monte times equilibrados</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/history">
              <Button variant="outline">Histórico</Button>
            </Link>
            <Link href="/draft">
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md">
                Realizar Sorteio
              </Button>
            </Link>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex flex-1 gap-2 w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input 
                className="pl-9" 
                placeholder="Buscar jogador..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select 
              className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="Todos">Todas as Categorias</option>
              <option value="Avançado">Avançado</option>
              <option value="Intermediário">Intermediário</option>
              <option value="Iniciante">Iniciante</option>
            </select>
          </div>
          <Button onClick={() => handleOpenModal()} className="w-full sm:w-auto shrink-0">
            <Plus className="mr-2 h-4 w-4" /> Novo Jogador
          </Button>
        </div>

        {/* Player List */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          {filteredPlayers.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              Nenhum jogador encontrado. Adicione novos jogadores para começar.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase font-medium">
                  <tr>
                    <th className="px-6 py-4">Nome</th>
                    <th className="px-6 py-4">Categoria</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredPlayers.map((player) => (
                    <tr key={player.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 font-medium">{player.name}</td>
                      <td className="px-6 py-4">
                        <Badge variant={
                          player.category === "Avançado" ? "success" : 
                          player.category === "Intermediário" ? "warning" : "secondary"
                        }>
                          {player.category}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={player.status === "Ativo" ? "default" : "destructive"}>
                          {player.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenModal(player)}>
                          <Edit2 className="h-4 w-4 text-slate-500 hover:text-blue-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(player.id)}>
                          <Trash2 className="h-4 w-4 text-slate-500 hover:text-red-500" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingPlayer ? "Editar Jogador" : "Novo Jogador"}
      >
        <PlayerForm 
          initialData={editingPlayer} 
          onSuccess={() => {
            setIsModalOpen(false);
            fetchPlayers();
          }} 
        />
      </Modal>
    </div>
  );
}
