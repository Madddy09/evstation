// src/components/Footer.jsx
import { Link } from "react-router-dom";

// Ocean palette (consistent with Header/Layout)
const COLORS = {
    navy: "#1f2d3d",
    navyLight: "#27384b",
    slate: "#33465c",
    border: "#3f5571",
    text: "#e6edf6",
    textMuted: "#b7c5d8",
    aqua: "#9ff6f3",
    sky: "#4cc3e5",
    royal: "#2f58b6",
    sand: "#e9d5c7",
    surface: "#1b2837",
    shadow: "rgba(0,0,0,0.45)",
};

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer
            style={{
                marginTop: "auto",
                padding: "28px 16px",
                background: `linear-gradient(180deg, ${COLORS.navyLight} 0%, ${COLORS.navy} 100%)`,
                borderTop: `1px solid ${COLORS.border}`,
                color: COLORS.text,
                boxShadow: "0 -10px 24px rgba(0,0,0,0.35)",
            }}
        >
            <div
                style={{
                    maxWidth: 1200,
                    margin: "0 auto",
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 16,
                    fontSize: 14,
                }}
            >
                {/* Brand & copyright */}
                <div>
                    <div
                        style={{
                            fontWeight: 800,
                            fontSize: 18,
                            marginBottom: 6,
                            background: `linear-gradient(135deg, ${COLORS.aqua} 0%, ${COLORS.sky} 60%, ${COLORS.royal} 100%)`,
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                        }}
                    >
                        EV Station
                    </div>
                    <div
                        style={{
                            color: COLORS.textMuted,
                            fontSize: 13,
                        }}
                    >
                        © {year} EV Recharge Station
                    </div>
                </div>

                {/* Contact */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ color: COLORS.sand, fontWeight: 600 }}>Contact</div>
                    <a
                        href="mailto:supportev@charger.com"
                        style={{
                            color: COLORS.textMuted,
                            textDecoration: "none",
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.color = COLORS.aqua)}
                        onMouseOut={(e) => (e.currentTarget.style.color = COLORS.textMuted)}
                    >
                        supportev@charger.com
                    </a>
                    <a
                        href="tel:+911234567890"
                        style={{
                            color: COLORS.textMuted,
                            textDecoration: "none",
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.color = COLORS.sky)}
                        onMouseOut={(e) => (e.currentTarget.style.color = COLORS.textMuted)}
                    >
                        +91 9874561xxx
                    </a>
                </div>
            </div>
        </footer>
    );
}

function FooterLink({ to, children }) {
    const COLORS = {
        text: "#e6edf6",
        textMuted: "#b7c5d8",
        aqua: "#9ff6f3",
        sky: "#4cc3e5",
    };

    const base = {
        textDecoration: "none",
        color: COLORS.textMuted,
        fontSize: 14,
        transition: "color 0.2s ease, transform 0.2s ease",
    };

    return (
        <Link
            to={to}
            style={base}
            onMouseOver={(e) => {
                e.currentTarget.style.color = COLORS.aqua;
                e.currentTarget.style.transform = "translateX(2px)";
            }}
            onMouseOut={(e) => {
                e.currentTarget.style.color = COLORS.textMuted;
                e.currentTarget.style.transform = "translateX(0px)";
            }}
        >
            {children}
        </Link>
    );
}
