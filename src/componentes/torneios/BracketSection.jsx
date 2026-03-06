// src/components/tournament/BracketSection.jsx

export default function BracketSection({
  top8,
  top4,
  setTop4,
  top2,
  setTop2
}) {

  function advanceToTop4(player) {
    if (!top4.includes(player) && top4.length < 4) {
      setTop4([...top4, player])
    }
  }

  function advanceToFinal(player) {
    if (!top2.includes(player) && top2.length < 2) {
      setTop2([...top2, player])
    }
  }

  return (
    <div className="section">
      <h3>Bracket</h3>

      <h4>Top 8 → Top 4</h4>
      {top8.map((p, i) => (
        <button key={i} onClick={() => advanceToTop4(p)}>
          {p.nick}
        </button>
      ))}

      <h4>Top 4 → Final</h4>
      {top4.map((p, i) => (
        <button key={i} onClick={() => advanceToFinal(p)}>
          {p.nick}
        </button>
      ))}
    </div>
  )
}