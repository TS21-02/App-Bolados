import { useState } from "react";
import "../Coins.css";
import ListaPremios from "./ListaPremios";
import PremiosTemporada from "./PremiosTemporada";

export default function Premios({ seasonId }) {
  const [aba, setAba] = useState("lista");

  return (
    <div className="coinsContainer">
      <div className="abasWrapper">
        <button
          className={`abaBotao ${aba === "lista" ? "ativa" : ""}`}
          onClick={() => setAba("lista")}
        >
          Lista de Prêmios
        </button>

        <button
          className={`abaBotao ${aba === "temporada" ? "ativa" : ""}`}
          onClick={() => setAba("temporada")}
        >
          Por Temporada
        </button>
      </div>

      {aba === "lista" && <ListaPremios />}
      {aba === "temporada" && (
        <PremiosTemporada seasonId={seasonId} />
      )}
    </div>
  );
}