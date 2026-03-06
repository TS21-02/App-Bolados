import { useEffect, useState } from "react";
import { supabase } from "../../../banco/supabaseClient";
import "../Coins.css";

export default function ListaPremios() {
  const [rewards, setRewards] = useState([]);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    cost_coins: "",
    reward_type: "normal",
    transfer_percentage: "",
  });

  useEffect(() => {
    buscar();
  }, []);

  async function buscar() {
    const { data } = await supabase
      .from("rewards")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setRewards(data);
  }

  function iniciarEdicao(premio) {
    setEditando(premio.id);
    setForm({
      name: premio.name,
      description: premio.description,
      cost_coins: premio.cost_coins,
      reward_type: premio.reward_type,
      transfer_percentage: premio.transfer_percentage || "",
    });
  }

  function limparForm() {
    setEditando(null);
    setForm({
      name: "",
      description: "",
      cost_coins: "",
      reward_type: "normal",
      transfer_percentage: "",
    });
  }

  async function salvar(e) {
    e.preventDefault();

    const payload = {
      name: form.name,
      description: form.description,
      cost_coins: Number(form.cost_coins),
      reward_type: form.reward_type,
      transfer_percentage:
        form.reward_type === "transfer"
          ? Number(form.transfer_percentage)
          : null,
    };

    if (editando) {
      await supabase.from("rewards").update(payload).eq("id", editando);
    } else {
      await supabase.from("rewards").insert(payload);
    }

    limparForm();
    buscar();
  }

  async function excluir(id) {
    if (!window.confirm("Excluir prêmio?")) return;
    await supabase.from("rewards").delete().eq("id", id);
    buscar();
  }

  return (
    <div className="cardCoins">
      <h3>Lista de Prêmios</h3>

      <form onSubmit={salvar} className="gridInfos">
        <input
          className="inputPadrao"
          placeholder="Nome"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          required
        />

        <input
          className="inputPadrao"
          placeholder="Descrição"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        <input
          className="inputPadrao"
          type="number"
          placeholder="Custo"
          value={form.cost_coins}
          onChange={(e) =>
            setForm({ ...form, cost_coins: e.target.value })
          }
          required
        />

        <select
          className="inputPadrao"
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
            className="inputPadrao"
            type="number"
            placeholder="Percentual"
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

        <button className="buttonSalvar">
          {editando ? "Salvar Alterações" : "Novo Prêmio"}
        </button>
      </form>

      <div className="listaPremios">
        {rewards.map((r) => (
          <div key={r.id} className="itemPremio">
            <div className="infoPremio">
              <div className="nomePremio">{r.name}</div>
              <div className="descricaoPremio">
                {r.description}
              </div>
              <div className="badgeCoins">
                {r.reward_type === "transfer"
                  ? `${r.transfer_percentage}%`
                  : `${r.cost_coins} coins`}
              </div>
            </div>

            <div className="acoesPremio">
              <button
                className="botaoSecundario"
                onClick={() => iniciarEdicao(r)}
              >
                Editar
              </button>

              <button
                className="botaoDanger"
                onClick={() => excluir(r.id)}
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}