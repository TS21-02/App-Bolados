import { useEffect, useState, useRef } from "react";
import { supabase } from "../../../banco/supabaseClient";
import "../Coins.css";
import { carregarCoinsSeason } from "../../../services/carregarCoinsSeason";

export default function Loja({ seasonId }) {
  const [players, setPlayers] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [modal, setModal] = useState(null);
  const [confirmando, setConfirmando] = useState(null);

  const cacheRef = useRef({}); // cache por temporada

  useEffect(() => {
    if (!seasonId) return;
    carregarTudo();
  }, [seasonId]);

  
function atualizarSaldoInstantaneo(playerId, valorGasto) {
  setRedemptions(prev => [
    ...prev,
    {
      player_id: playerId,
      cost_at_time: valorGasto
    }
  ]);
}

async function buscarJogadores() {

  const lista = await carregarCoinsSeason(seasonId);

  setJogadores(lista);

}

  async function carregarTudo() {
    // 🔥 cache igual Ranking
    if (cacheRef.current[seasonId]) {
      const cached = cacheRef.current[seasonId];
      setPlayers(cached.players);
      setTransactions(cached.transactions);
      setRedemptions(cached.redemptions);
      setRewards(cached.rewards);
      return;
    }

    const [
      { data: playersData },
      { data: transactionsData },
      { data: redemptionsData },
      { data: rewardsData }
    ] = await Promise.all([
      supabase.from("players").select("id, nick").order("nick"),

      supabase
        .from("coin_transactions")
        .select("player_id, amount")
        .eq("season_id", seasonId),

      supabase
        .from("redemptions")
        .select("player_id, cost_at_time")
        .eq("season_id", seasonId),

      supabase
        .from("season_rewards")
        .select("rewards(*)")
        .eq("season_id", seasonId)
        .eq("active", true)
    ]);

    const dados = {
      players: playersData || [],
      transactions: transactionsData || [],
      redemptions: redemptionsData || [],
      rewards: rewardsData?.map(r => r.rewards) || []
    };

    cacheRef.current[seasonId] = dados;

    setPlayers(dados.players);
    setTransactions(dados.transactions);
    setRedemptions(dados.redemptions);
    setRewards(dados.rewards);
  }

  function calcularCoins(playerId) {
    const ganhos = transactions
      .filter(t => t.player_id === playerId)
      .reduce((total, t) => total + (t.amount || 0), 0);

    const gastos = redemptions
      .filter(r => r.player_id === playerId)
      .reduce((total, r) => total + (r.cost_at_time || 0), 0);

    return ganhos - gastos;
  }

  async function confirmarResgate(reward) {
  if (!jogadorSelecionado) return;

  if (saldo < reward.cost_coins) {
    alert("Saldo insuficiente");
    return;
  }

  // 1️⃣ registrar transação
  const { data: transacao, error: erroTrans } = await supabase
    .from("coin_transactions")
    .insert({
      season_id: seasonId,
      player_id: jogadorSelecionado.id,
      type: "redemption",
      amount: -reward.cost_coins,
      description: `Resgate - ${reward.name}`,
    })
    .select()
    .single();

  if (erroTrans) {
    console.error("Erro transação:", erroTrans);
    return;
  }

  // 2️⃣ registrar redemption
  const { error } = await supabase
    .from("redemptions")
    .insert({
      season_id: seasonId,
      player_id: jogadorSelecionado.id,
      reward_id: reward.id,
      coin_transaction_id: transacao.id,
      cost_at_time: reward.cost_coins
    });

  if (error) {
    console.error("Erro redemption:", error);
    return;
  }

  buscarJogadores();
  fecharModal();
}


  return (
    <div className="coinsContainer">
      <div className="cardCoins">
        <h3>Loja - Jogadores</h3>

        <div className="listaPremios">
          {players.map(player => {
            const saldo = calcularCoins(player.id);

            return (
              <div key={player.id} className="itemPremio">
                <div className="infoPremio">
                  <div className="nomePremio">
                    {player.nick}
                  </div>

                  <div className="badgeCoins">
                    💰 {saldo} coins
                  </div>
                </div>

                <button
                  className="buttonSalvar"
                  onClick={() => setModal(player)}
                >
                  Resgatar
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {modal && (
        <div className="modalOverlay fadeIn">
          <div className="modalConteudo slideUp">
            <h3>
              {modal.nick}
              <span style={{ marginLeft: 10, opacity: 0.7 }}>
                💰 {calcularCoins(modal.id)} coins
              </span>
            </h3>

            {rewards.map(reward => {
              const saldo = calcularCoins(modal.id);
              const insuficiente = saldo < reward.cost_coins;

              return (
                <div key={reward.id} className="itemPremio">
                  <div className="infoPremio">
                    <div className="nomePremio">
                      {reward.name}
                    </div>

                    <div className="badgeCoins">
                      {reward.cost_coins} coins
                    </div>
                  </div>

                  <button
                    className="buttonSalvar"
                    disabled={insuficiente}
                    style={{
                      opacity: insuficiente ? 0.5 : 1,
                      cursor: insuficiente
                        ? "not-allowed"
                        : "pointer",
                    }}
                    onClick={() =>
                      setConfirmando({
                        player: modal,
                        reward,
                      })
                    }
                  >
                    {insuficiente
                      ? "Coins insuficientes"
                      : "Resgatar"}
                  </button>
                </div>
              );
            })}

            <button
              className="botaoDanger"
              onClick={() => setModal(null)}
              style={{ marginTop: 15 }}
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {confirmando && (
        <div className="modalOverlay fadeIn">
          <div className="modalConteudo slideUp">
            <h3>Confirmar Resgate</h3>

            <p><b>{confirmando.player.nick}</b></p>
            <p>{confirmando.reward.name}</p>
            <p>{confirmando.reward.cost_coins} coins</p>

            <button
              className="buttonSalvar"
              onClick={() =>
                confirmarResgate(
                  confirmando.player,
                  confirmando.reward
                )
              }
            >
              Confirmar
            </button>

            <button
              className="botaoDanger"
              onClick={() => setConfirmando(null)}
              style={{ marginTop: 10 }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}