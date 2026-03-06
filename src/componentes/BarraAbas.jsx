export default function BarraAbas({ aba, setAba }) {
  return (
    <nav className="barraAbas">
      <button
        className={`botaoAba ${aba === "torneios" ? "ativo" : ""}`}
        onClick={() => setAba("torneios")}
      >
        Torneios
      </button>

      <button
        className={`botaoAba ${aba === "coins" ? "ativo" : ""}`}
        onClick={() => setAba("coins")}
      >
        Coins
      </button>

      <button
        className={`botaoAba ${aba === "jogadores" ? "ativo" : ""}`}
        onClick={() => setAba("jogadores")}
      >
        Jogadores
      </button>
    </nav>
  );
}
