// src/pages/About.jsx
export default function About() {
    return (
        <div className="page" style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
            <h1>Info My Page</h1>
            <p className="muted">
                Best way Find Ev Charger
            </p>

            <div className="card" style={{ padding: 16, marginTop: 12 }}>
                <h2 style={{ marginTop: 0, fontSize: 18 }}>What you can do</h2>
                <ul style={{ margin: "8px 0 0 18px" }}>
                    <li>🔍 Find & Compare Stations :- Instantly discover nearby charging points with full details on pricing, speed, and connector types.</li>
                    <li>🗺️ Smart Trip Planner :- Map your journey, calculate distance and ETA, and ensure charging stops fit seamlessly into your route.</li>
                    <li>Book a time slot and pay online, then track booking status.</li>
                    <li>⚡ Seamless Booking & Payment :- Reserve your slot in advance, pay securely online, and track your charging status in real time.</li>
                </ul>
            </div>

            <div className="card" style={{ padding: 16, marginTop: 12 }}>
                <h2 style={{ marginTop: 0, fontSize: 18 }}>How it works</h2>
                <ol style={{ margin: "8px 0 0 18px" }}>
                    <li>Locate via<strong>Search</strong> or the <strong>long Journey Find Route near city station</strong>.</li>
                </ol>
            </div>

            <div className="card" style={{ padding: 16, marginTop: 12 }}>
                <h2 style={{ marginTop: 0, fontSize: 18 }}>Contact</h2>
                <p className="muted small">
                    Contat supports<a href="supportev@charger.com">supportev@charger.com</a>.
                </p>
            </div>
        </div>
    );
}
