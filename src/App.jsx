import { useState } from "react";

import BarraAbas from "./componentes/BarraAbas";

import Jogadores from "./paginas/Jogadores/Jogadores";
import Torneios from "./paginas/Torneios/Torneios";
import Coins from "./paginas/Coins/Coins";
import logo from "./assets/logo-bolados.png";

export default function App() {
  const [aba, setAba] = useState("torneios");

  return (
    <div className="app">
      <header className="topo">
        <div className="marca">
          <div>
           <img className="logoBolados" src={logo} alt="Bolado's TCG" />
            <div className="titulo">Bolado's TCG</div>
            <div className="subtitulo">Pokémon Pocket</div>
          </div>
        </div>

        <BarraAbas aba={aba} setAba={setAba} />
      </header>

      <main className="conteudo">
        {aba === "torneios" && <Torneios />}
        {aba === "coins" && <Coins />}
        {aba === "jogadores" && <Jogadores />}
      </main>
    </div>
  );
}
