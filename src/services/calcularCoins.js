export function calcularCoins(transacoes, redemptions) {
  const jogadores = {};

  transacoes.forEach((t) => {
    if (!jogadores[t.player_id]) {
      jogadores[t.player_id] = {
        id: t.player_id,
        nick: t.players?.nick || "Desconhecido",
        total: 0,
        gold: 0,
        silver: 0,
        bronze: 0,
        top8: 0,
      };
    }

    jogadores[t.player_id].total += t.amount;

    if (t.placement === 1) jogadores[t.player_id].gold++;
    if (t.placement === 2) jogadores[t.player_id].silver++;
    if (t.placement === 3) jogadores[t.player_id].bronze++;
    if (t.placement === 4) jogadores[t.player_id].top8++;
  });

  if (redemptions) {
    redemptions.forEach((r) => {
      if (jogadores[r.player_id]) {
        jogadores[r.player_id].total -= r.cost_at_time;
      }
    });
  }

  return Object.values(jogadores);
}
