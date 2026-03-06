// src/components/tournament/FinalSection.jsx

export default function FinalSection({
    top2,
    champion,
    setChampion,
    thirdPlace,
    setThirdPlace,
    setFinished
}) {

    function defineChampion(player) {
        setChampion(player)
        setFinished(true)
    }

    return (
        <div className="section">
            <h3>Final</h3>

            {top2.map((p, i) => (
                <button key={i} onClick={() => defineChampion(p)}>
                    {p.nick}
                </button>
            ))}

            <div style={{ marginTop: 10 }}>
                <h4>3º Lugar</h4>
                {top2.map((p, i) => (
                    <button key={i} onClick={() => setThirdPlace(p)}>
                        {p.nick}
                    </button>
                ))}
            </div>

            {champion && <p>Campeão: {champion.nick}</p>}
            {thirdPlace && <p>3º Lugar: {thirdPlace.nick}</p>}
        </div>
    )
}