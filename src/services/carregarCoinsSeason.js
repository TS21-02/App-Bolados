import { supabase } from "../banco/supabaseClient";
import { calcularCoins } from "./calcularCoins";
import { coinsCache } from "./coinsCache";

export async function carregarCoinsSeason(seasonId) {
  if (coinsCache.seasons[seasonId]) {
    return coinsCache.seasons[seasonId];
  }

  const { data: transacoes } = await supabase
    .from("coin_transactions")
    .select("player_id, amount, placement, players(nick)")
    .eq("season_id", seasonId);

  const { data: redemptions } = await supabase
    .from("redemptions")
    .select("player_id, cost_at_time")
    .eq("season_id", seasonId);

  const resultado = calcularCoins(transacoes || [], redemptions || []);

  coinsCache.seasons[seasonId] = resultado;

  return resultado;
}
