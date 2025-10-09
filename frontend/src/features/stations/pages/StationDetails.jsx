// src/features/stations/pages/StationDetails.jsx
import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import http from "../../../utils/http";
import Spinner from "../../../components/Spinner";
import Toast from "../../../components/Toast";

// Ocean palette (shared)
const COLORS = {
    navy: "#1f2d3d",
    navyLight: "#27384b",
    slate: "#33465c",
    panel: "#233349",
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

export default function StationDetails() {
    const { stationId } = useParams();
    const location = useLocation();
    const fromState = location.state?.station || location.state || null;

    const [station, setStation] = useState(fromState || null);
    const [loading, setLoading] = useState(!fromState);
    const [toast, setToast] = useState({ open: false, type: "info", message: "" });
    const onCloseToast = () => setToast((t) => ({ ...t, open: false }));

    useEffect(() => {
        let ignore = false;
        async function load() {
            if (station) return;
            try {
                setLoading(true);
                const res = await http.get(`/stations/${encodeURIComponent(stationId)}`);
                if (ignore) return;
                const d = res.data || {};
                setStation({
                    id: d.id || d._id || stationId,
                    name: d.name || d.title || d.stationName || "Station",
                    address: d.address || d.formattedAddress || d.location?.address || d.vicinity || "",
                    lat: d.lat || d.latitude || d.location?.lat,
                    lng: d.lng || d.longitude || d.location?.lng,
                    pricePerKwh: d.pricePerKwh || d.price || d.tariff,
                    sockets: d.sockets || d.connectors || d.ports || [],
                    rating: d.rating,
                    images: d.images || d.photos || [],
                    openHours: d.openHours || d.hours || d.timings,
                    phone: d.phone || d.contact || d.phoneNumber,
                    available: d.available,
                });
            } catch (err) {
                setToast({
                    open: true,
                    type: "error",
                    message: err?.response?.data?.message || err?.message || "Failed to load station",
                });
            } finally {
                setLoading(false);
            }
        }
        load();
        return () => {
            ignore = true;
        };
    }, [stationId]); // [attached_file:1]

    const s = station || {};

    return (
        <div
            className="page"
            style={{
                maxWidth: 960,
                margin: "0 auto",
                padding: 24,
                color: COLORS.text,
            }}
        >
            <h1
                style={{
                    margin: 0,
                    background: `linear-gradient(135deg, ${COLORS.aqua} 0%, ${COLORS.sky} 60%, ${COLORS.royal} 100%)`,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                }}
            >
                {s.name || "Station"}
            </h1>

            {loading ? (
                <div
                    style={{
                        display: "flex",
                        gap: 10,
                        alignItems: "center",
                        marginTop: 12,
                        color: COLORS.textMuted,
                    }}
                >
                    <Spinner /> <span>Loading station…</span>
                </div>
            ) : (
                <>
                    <div
                        className="card"
                        style={{
                            marginTop: 12,
                            padding: 16,
                            background: COLORS.panel,
                            border: `1px solid ${COLORS.border}`,
                            borderRadius: 14,
                            boxShadow: "0 12px 28px rgba(0,0,0,0.35)",
                            color: COLORS.text,
                        }}
                    >
                        {s.address && (
                            <div style={{ marginBottom: 8 }}>
                                <div className="muted" style={{ color: COLORS.textMuted }}>
                                    Address
                                </div>
                                <div>{s.address}</div>
                            </div>
                        )}

                        {s.lat && s.lng && (
                            <div className="small" style={{ marginBottom: 8, color: COLORS.textMuted }}>
                                {s.lat}, {s.lng} ·{" "}
                                <a
                                    href={`https://www.google.com/maps?q=${s.lat},${s.lng}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: COLORS.aqua, textDecoration: "none" }}
                                    onMouseOver={(e) => (e.currentTarget.style.color = COLORS.sky)}
                                    onMouseOut={(e) => (e.currentTarget.style.color = COLORS.aqua)}
                                >
                                    Open in Maps
                                </a>
                            </div>
                        )}

                        {s.pricePerKwh && (
                            <div style={{ marginBottom: 8 }}>
                                <div className="muted" style={{ color: COLORS.textMuted }}>
                                    Tariff
                                </div>
                                <div style={{ color: COLORS.sand }}>₹ {s.pricePerKwh} / kWh</div>
                            </div>
                        )}

                        {Array.isArray(s.sockets) && s.sockets.length > 0 && (
                            <div style={{ marginBottom: 8 }}>
                                <div className="muted" style={{ color: COLORS.textMuted }}>
                                    Connectors
                                </div>
                                <ul style={{ margin: "6px 0 0 16px" }}>
                                    {s.sockets.map((c, i) => (
                                        <li key={i}>
                                            {typeof c === "string" ? c : c?.type || c?.name || `Connector ${i + 1}`}
                                            {c?.power && ` — ${c.power} kW`}
                                            {c?.status && ` (${c.status})`}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                        <Link
                            to={`/booking/${encodeURIComponent(s.id || stationId)}`}
                            className="btn-primary"
                            state={{
                                name: s.name,
                                address: s.address,
                                lat: s.lat,
                                lng: s.lng,
                                pricePerKwh: s.pricePerKwh,
                            }}
                            style={{
                                textDecoration: "none",
                                padding: "10px 14px",
                                borderRadius: 12,
                                color: "#0b1b2a",
                                background: `linear-gradient(135deg, ${COLORS.aqua} 0%, ${COLORS.sky} 70%)`,
                                border: "1px solid transparent",
                                boxShadow: "0 12px 26px rgba(76,195,229,0.45)",
                                transition: "transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease",
                                whiteSpace: "nowrap",
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = "translateY(-2px)";
                                e.currentTarget.style.boxShadow = "0 16px 32px rgba(76,195,229,0.6)";
                                e.currentTarget.style.filter = "brightness(1.05)";
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = "translateY(0px)";
                                e.currentTarget.style.boxShadow = "0 12px 26px rgba(76,195,229,0.45)";
                                e.currentTarget.style.filter = "brightness(1)";
                            }}
                        >
                            Book a Slot
                        </Link>

                        <Link
                            to={`/stations/${encodeURIComponent(s.id || stationId)}/book`}
                            className="btn-secondary"
                            state={{
                                station: {
                                    name: s.name,
                                    address: s.address,
                                    lat: s.lat,
                                    lng: s.lng,
                                    pricePerKwh: s.pricePerKwh,
                                },
                            }}
                            style={{
                                textDecoration: "none",
                                padding: "10px 14px",
                                borderRadius: 12,
                                color: "#fff",
                                background: `linear-gradient(135deg, ${COLORS.royal} 0%, ${COLORS.slate} 100%)`,
                                border: "1px solid transparent",
                                boxShadow: "0 10px 22px rgba(0,0,0,0.35)",
                                transition: "transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease",
                                whiteSpace: "nowrap",
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = "translateY(-2px)";
                                e.currentTarget.style.boxShadow = "0 14px 28px rgba(0,0,0,0.45)";
                                e.currentTarget.style.filter = "brightness(1.05)";
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = "translateY(0px)";
                                e.currentTarget.style.boxShadow = "0 10px 22px rgba(0,0,0,0.35)";
                                e.currentTarget.style.filter = "brightness(1)";
                            }}
                        >
                            Quick book
                        </Link>

                        <Link
                            to="/search"
                            className="btn-tertiary"
                            style={{
                                textDecoration: "none",
                                padding: "10px 14px",
                                borderRadius: 12,
                                color: COLORS.text,
                                background: COLORS.navyLight,
                                border: `1px solid ${COLORS.border}`,
                                transition: "transform 0.15s ease, box-shadow 0.15s ease",
                                whiteSpace: "nowrap",
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = "translateY(-2px)";
                                e.currentTarget.style.boxShadow = "0 10px 22px rgba(0,0,0,0.35)";
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = "translateY(0px)";
                                e.currentTarget.style.boxShadow = "none";
                            }}
                        >
                            Back to Search
                        </Link>
                    </div>
                </>
            )}

            {toast.open && (
                <Toast type={toast.type} onClose={onCloseToast}>
                    {toast.message}
                </Toast>
            )}
        </div>
    );
}
