"use client";

import { useState } from "react";
import { Button } from "../ui/Button";
import { Input, Select } from "../ui/Input";
import { Player } from "@prisma/client";

export function PlayerForm({ 
  initialData, 
  onSuccess 
}: { 
  initialData?: Player | null; 
  onSuccess: () => void;
}) {
  const [name, setName] = useState(initialData?.name || "");
  const [category, setCategory] = useState(initialData?.category || "Iniciante");
  const [status, setStatus] = useState(initialData?.status || "Ativo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("O nome é obrigatório");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const url = initialData ? `/api/players/${initialData.id}` : "/api/players";
      const method = initialData ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, status }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro ao salvar jogador");
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="p-3 text-sm bg-red-100 text-red-700 rounded-md">{error}</div>}
      
      <div className="space-y-2">
        <label className="text-sm font-medium">Nome</label>
        <Input 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          placeholder="Ex: João Silva"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Categoria</label>
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="Avançado">Avançado</option>
          <option value="Intermediário">Intermediário</option>
          <option value="Iniciante">Iniciante</option>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Status</label>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Ativo">Ativo</option>
          <option value="Inativo">Inativo</option>
        </Select>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Salvando..." : "Salvar Jogador"}
      </Button>
    </form>
  );
}
