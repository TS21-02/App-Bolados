import { useEffect, useState } from "react";
import { supabase } from "../../../banco/supabaseClient";

export default function Premios({ seasonId }) {
  const [rewards, setRewards] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    cost_coins: "",
    reward_type: "normal",
    transfer_percentage: "",
    active: true,
  });

  useEffect(() => {
    if (seasonId) buscarRewards();
  }, [seasonId]);

  async function buscarRewards() {
    const { data } = await supabase
      .from("rewards")
      .select("*")
      .eq("season_id", seasonId)
      .order("created_at", { ascending: false });

    if (data) setRewards(data);
  }

  async function salvarReward(e) {
    e.preventDefault();

    const payload = {
      season_id: seasonId,
      name: form.name,
      description: form.description,
      cost_coins: Number(form.cost_coins),
      reward_type: form.reward_type,
      transfer_percentage:
        form.reward_type === "transfer"
          ? Number(form.transfer_percentage)
          : null,
      active: form.active,
    };

    await supabase.from("rewards").insert(payload);

    setForm({
      name: "",
      description: "",
      cost_coins: "",
      reward_type: "normal",
      transfer_percentage: "",
      active: true,
    });

    buscarRewards();
  }

  async function toggleActive(id, current) {
    await supabase
      .from("rewards")
      .update({ active: !current })
      .eq("id", id);

    buscarRewards();
  }

  return (
    <div>
      <h2>Gerenciar Prêmios</h2>

      <form onSubmit={salvarReward}>
        <input
          placeholder="Nome"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          required
        />

        <input
          placeholder="Descrição"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Custo em coins"
          value={form.cost_coins}
          onChange={(e) =>
            setForm({ ...form, cost_coins: e.target.value })
          }
          required
        />

        <select
          value={form.reward_type}
          onChange={(e) =>
            setForm({ ...form, reward_type: e.target.value })
          }
        >
          <option value="normal">Normal</option>
          <option value="transfer">Transferência</option>
        </select>

        {form.reward_type === "transfer" && (
          <input
            type="number"
            placeholder="Percentual (%)"
            value={form.transfer_percentage}
            onChange={(e) =>
              setForm({
                ...form,
                transfer_percentage: e.target.value,
              })
            }
            required
          />
        )}

        <button type="submit">Salvar</button>
      </form>

      <hr />

      <h3>Prêmios da Season</h3>

      {rewards.map((r) => (
        <div
          key={r.id}
          style={{
            border: "1px solid #ccc",
            padding: 10,
            marginBottom: 10,
            borderRadius: 8,
          }}
        >
          <strong>{r.name}</strong>
          <div>{r.description}</div>
          <div>Custo: {r.cost_coins}</div>
          <div>Tipo: {r.reward_type}</div>
          {r.reward_type === "transfer" && (
            <div>Percentual: {r.transfer_percentage}%</div>
          )}
          <div>Status: {r.active ? "Ativo" : "Inativo"}</div>

          <button onClick={() => toggleActive(r.id, r.active)}>
            {r.active ? "Desativar" : "Ativar"}
          </button>
        </div>
      ))}
    </div>
  );
}