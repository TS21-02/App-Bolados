import { useEffect, useState } from "react";
import { supabase } from "../../banco/supabaseClient";
import "./Coins.css";

import Ranking from "./abas/Ranking";
import ExtratoMensal from "./abas/ExtratoMensal";
import Loja from "./abas/Loja";
import Premios from "./abas/Premios";

export default function Coins() {
  const [seasonSelecionada, setSeasonSelecionada] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [aba, setAba] = useState("ranking");

  useEffect(() => {
    buscarSeasons();
  }, []);

  async function buscarSeasons() {
    const { data } = await supabase
      .from("seasons")
      .select("*")
      .order("year", { ascending: false })
      .order("month", { ascending: false });

    if (data) {
      setSeasons(data);
      if (data.length > 0) setSeasonSelecionada(data[0].id);
    }
  }

  return (
    <div className="pagina">
      <div className="cabecalhoPagina">
        <div>
        <h2 className="tituloPagina">Coins</h2>
        <p className="textoAjuda">
          Gerencie os Prêmios e acompanhe o Ranking da temporada.
        </p>
      </div>
      </div>

      {/* Seletor de Season */}
      <select
        className="inputPadrao"
        value={seasonSelecionada || ""}
        onChange={(e) => setSeasonSelecionada(e.target.value)}
      >
        {seasons.map((s) => (
          <option key={s.id} value={s.id}>
            {s.month}/{s.year}
          </option>
        ))}
      </select>

      {/* Abas internas */}
      <div className="subAbas">
        
        <button className={`subAbaBtn ${aba === "ranking" ? "ativo" : ""}`} onClick={() => setAba("ranking")}>
          Ranking
        </button>
        <button className={`subAbaBtn ${aba === "extrato" ? "ativo" : ""}`} onClick={() => setAba("extrato")}>
          Extrato
        </button>
        <button className={`subAbaBtn ${aba === "loja" ? "ativo" : ""}`} onClick={() => setAba("loja")}>
          Loja
        </button>
        <button className={`subAbaBtn ${aba === "premios" ? "ativo" : ""}`} onClick={() => setAba("premios")}>
          Prêmios
        </button>
      </div>

      <div className="conteudoAba">
        {aba === "ranking" && seasonSelecionada && (
          <Ranking seasonId={seasonSelecionada} />
        )}

        {aba === "extrato" && seasonSelecionada && (
          <ExtratoMensal seasonId={seasonSelecionada} />
        )}

        {aba === "loja" && seasonSelecionada && (
          <Loja seasonId={seasonSelecionada} />
        )}

        {aba === "premios" && seasonSelecionada && (
          <Premios seasonId={seasonSelecionada} />
        )}
      </div>
    </div>
  );
}