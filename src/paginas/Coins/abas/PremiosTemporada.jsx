import { useEffect, useState } from "react";
import { supabase } from "../../../banco/supabaseClient";
import "../Coins.css";

export default function PremiosTemporada({ seasonId }) {
  const [rewards, setRewards] = useState([]);
  const [ativos, setAtivos] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (seasonId) carregar();
  }, [seasonId]);

  async function carregar() {
    setLoading(true);

    const { data: todos, error: err1 } = await supabase
      .from("rewards")
      .select("*");

    const { data: ativosTemp, error: err2 } = await supabase
      .from("season_rewards")
      .select("*")
      .eq("season_id", seasonId);

    if (err1) console.error("Erro rewards:", err1);
    if (err2) console.error("Erro season_rewards:", err2);

    setRewards(todos || []);
    setAtivos(ativosTemp || []);

    setLoading(false);
  }

  function estaAtivo(rewardId) {
    return ativos.some(
      (a) => a.reward_id === rewardId && a.active === true
    );
  }

  async function toggle(rewardId) {
    if (!seasonId) {
      alert("Season inválida");
      return;
    }

    const existente = ativos.find(
      (a) => a.reward_id === rewardId
    );

    if (existente) {
      const { error } = await supabase
        .from("season_rewards")
        .update({ active: !existente.active })
        .eq("id", existente.id);

      if (error) {
        console.error(error);
        alert("Erro ao atualizar");
        return;
      }
    } else {
      const { error } = await supabase
        .from("season_rewards")
        .insert({
          season_id: seasonId,
          reward_id: rewardId,
          active: true,
        });

      if (error) {
        console.error(error);
        alert("Erro ao inserir");
        return;
      }
    }

    carregar();
  }

  if (!seasonId) {
    return (
      <div className="cardCoins">
        Nenhuma temporada selecionada.
      </div>
    );
  }

  return (
    <div className="cardCoins">
      <h3>Prêmios da Temporada</h3>

      {loading && <div>Carregando...</div>}

      <div className="listaPremios">
        {rewards.map((r) => (
          <div key={r.id} className="itemPremio">
            <div className="infoPremio">
              <div className="nomePremio">{r.name}</div>
              <div className="badgeCoins">
                {r.reward_type === "transfer"
                  ? `${r.transfer_percentage}%`
                  : `${r.cost_coins} coins`}
              </div>
            </div>

            <input
              type="checkbox"
              checked={estaAtivo(r.id)}
              onChange={() => toggle(r.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}