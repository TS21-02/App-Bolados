import { useState } from "react";
import "./Torneios.css";

import NovoTorneio from "./abas/NovoTorneio";
import EditarTorneios from "./abas/EditarTorneios";
import Historico from "./abas/Historico";

export default function Torneios() {
  const [subAba, setSubAba] = useState("novo");

  return (
    <div className="pagina">
      <div className="cabecalhoPagina">
        <div>
          <h2 className="tituloPagina">Torneios</h2>
          <p className="textoAjuda">
            Crie torneios, edite e acompanhe o histórico.
          </p>
        </div>
      </div>

      <div className="subAbas">
        <button
          className={`subAbaBtn ${subAba === "novo" ? "ativo" : ""}`}
          onClick={() => setSubAba("novo")}
        >
          Novo Torneio
        </button>

        <button
          className={`subAbaBtn ${subAba === "editar" ? "ativo" : ""}`}
          onClick={() => setSubAba("editar")}
        >
          Editar Torneios
        </button>

        <button
          className={`subAbaBtn ${subAba === "historico" ? "ativo" : ""}`}
          onClick={() => setSubAba("historico")}
        >
          Histórico
        </button>
      </div>

      {subAba === "novo" && <NovoTorneio />}
      {subAba === "editar" && <EditarTorneios />}
      {subAba === "historico" && <Historico />}
    </div>
  );
}
