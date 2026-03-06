// src/services/coinsService.js

import { supabase } from "../banco/supabaseClient";

export async function generateCoinsForTournament({
  tournamentId,
  seasonId,
  organizerId,
}) {
  // 🔒 Evita duplicação real
  const { data: tournamentCheck } = await supabase
    .from("tournaments")
    .select("coins_generated, results, season_id")
    .eq("id", tournamentId)
    .single();

  if (!tournamentCheck) return;

  if (tournamentCheck.coins_generated) {
    console.log("Coins já geradas para esse torneio.");
    return;
  }

  // 🔒 Verifica se season está fechada
  const { data: season } = await supabase
    .from("seasons")
    .select("is_closed")
    .eq("id", seasonId)
    .single();

  if (season?.is_closed) {
    console.log("Season fechada. Não é possível gerar coins.");
    return;
  }

  // 👥 Buscar jogadores do torneio
  const { data: tournamentPlayers } = await supabase
    .from("tournament_players")
    .select(
      `
      player_id,
      players (
        id,
        guild
      )
    `,
    )
    .eq("tournament_id", tournamentId);

  if (!tournamentPlayers) return;

  const allPlayers = tournamentPlayers.map((tp) => tp.players);

  const results =
    typeof tournamentCheck.results === "string"
      ? JSON.parse(tournamentCheck.results)
      : tournamentCheck.results || {};

  const champion = results.champion;
  const top2 = results.bracket2 || [];
  const top4 = results.bracket4 || [];
  const top8 = results.bracket8 || [];

  const vice = top2.find((p) => p !== champion);

  const top4Losers = top4.filter((p) => !top2.includes(p));
  const top8Losers = top8.filter((p) => !top4.includes(p));

  // 🏰 Contar jogadores por guild
  const guildCount = {};

  allPlayers.forEach((player) => {
    if (!player.guild) return;
    guildCount[player.guild] = (guildCount[player.guild] || 0) + 1;
  });

  const transactions = [];

  allPlayers.forEach((player) => {
    let amount = 1; // base para todos

    if (player.id === champion) {
      amount = 5;
    } else if (player.id === vice) {
      amount = 4;
    } else if (top4Losers.includes(player.id)) {
      amount = 3;
    } else if (top8Losers.includes(player.id)) {
      amount = 2;
    }

    // 🎁 Bônus guild se >= 5 membros
    if (player.guild && guildCount[player.guild] >= 5) {
      amount += 1;
    }

    transactions.push({
      tournament_id: tournamentId,
      season_id: seasonId,
      organizer_id: organizerId,
      player_id: player.id,
      type: "earn",
      description: "Recompensa por colocação no torneio",
      amount,
    });
  });

  // 💾 Inserir transações
  const { error } = await supabase
    .from("coin_transactions")
    .insert(transactions);

  if (error) {
    console.error("Erro ao gerar coins:", error);
    return;
  }

  // ✅ Marcar como gerado
  await supabase
    .from("tournaments")
    .update({ coins_generated: true })
    .eq("id", tournamentId);

  console.log("Coins geradas com sucesso!");
}
