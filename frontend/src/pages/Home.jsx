// src/pages/Home.jsx
import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import "../styles/immersive.css";

export default function Home() {
    const [params, setParams] = useSearchParams();

    // URL-synced query (preserved)
    const qFromUrl = params.get("q") || "";
    const [q, setQ] = useState(qFromUrl);

    useEffect(() => {
        if (qFromUrl !== q) setQ(qFromUrl);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [qFromUrl]);

    const applySearch = useMemo(
        () => () => {
            const next = new URLSearchParams(params);
            const val = q.trim();
            if (val) next.set("q", val);
            else next.delete("q");
            setParams(next, { replace: true });
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [q, params]
    );

    // debounce typing before updating URL (preserved)
    const debounceRef = useRef(null);
    useEffect(() => {
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => applySearch(), 400);
        return () => clearTimeout(debounceRef.current);
    }, [q, applySearch]);

    const textColor = "var(--oc-text)";

    return (
        <div className="page" style={{ maxWidth: 1100, margin: "0 auto", padding: 24, color: textColor }}>
            {/* HERO */}
            <section
                className="hero-card"
                style={{
                    padding: 28,
                    display: "grid",
                    gridTemplateColumns: "1.15fr 0.85fr",
                    gap: 20,
                    alignItems: "center",
                }}
                aria-label="Hero section"
            >
                <div className="hero-copy">
                    <h1 className="title-xl" style={{ marginTop: 0, lineHeight: 1.15 }}>
                        Fast charging, easy finding.
                    </h1>
                    <p className="lead" style={{ marginTop: 10 }}>
                        Discover EV charging stations quickly and plan smooth routes with confidence.
                    </p>

                    <div className="cta-row" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
                        <Link to="/search" className="btn-primary" aria-label="Search stations">
                            Search stations
                        </Link>
                        <Link to="/planner" className="btn-secondary btn-ghost" aria-label="Open trip planner">
                            Plan a trip
                        </Link>
                    </div>
                </div>


            </section>

            {/* IMAGE SLIDER */}
            <ImageSlider />

            {/* FEATURE STRIP */}
            <section style={{ marginTop: 16 }}>
                <div className="features">
                    <HomeCard title="Search nearby" text="Find chargers by city, area, or landmark.">
                        <Link to="/search" className="btn-secondary btn-ghost" aria-label="Locate chargers">
                            Locate
                        </Link>
                    </HomeCard>

                    <HomeCard title="Plan a trip" text="Estimate distance and find stops along your route.">
                        <Link to="/planner" className="btn-secondary btn-ghost" aria-label="Open trip planner">
                            Trip planner
                        </Link>
                    </HomeCard>

                    <HomeCard title="Manage bookings" text="View upcoming and past bookings in one place.">
                        <Link to="/bookings" className="btn-secondary btn-ghost" aria-label="Open bookings">
                            bookings history
                        </Link>
                    </HomeCard>
                </div>
            </section>

            {/* INFO ROW */}
            <section className="info-row" aria-label="Information">
                <Info title="Live availability">Find your nearby locations ev station </Info>
                <Info title="Secure payments">Instant pay get book slot</Info>
                <Info title="Owner tools">Station owner also part there feature ev station on site </Info>
            </section>
        </div>
    );
}

/* Accessible, lightweight slider with no external deps and no path changes */
function ImageSlider() {
    // Note: uses public import via new URL to keep folder structure intact
    const images = [
        new URL("../assets/images/bike.png", import.meta.url).href,
        new URL("../assets/images/bike2.png", import.meta.url).href,
        new URL("../assets/images/car.png", import.meta.url).href,
        new URL("../assets/images/car2.png", import.meta.url).href,
        new URL("../assets/images/car3.png", import.meta.url).href,
        new URL("../assets/images/station.png", import.meta.url).href,
    ];

    const [index, setIndex] = useState(0);
    const timerRef = useRef(null);

    // Autoplay
    useEffect(() => {
        timerRef.current = setInterval(() => {
            setIndex((i) => (i + 1) % images.length);
        }, 3500);
        return () => clearInterval(timerRef.current);
    }, [images.length]);

    const go = (delta) => setIndex((i) => (i + delta + images.length) % images.length);
    const goTo = (i) => setIndex(i);

    return (
        <section
            className="card"
            style={{ marginTop: 16, padding: 0, overflow: "hidden", borderRadius: 16 }}
            aria-label="Showcase images"
        >
            <div
                className="slider-viewport"
                style={{ position: "relative", height: 260, background: "linear-gradient(180deg, #0e1621, #0a121a)" }}
            >
                {/* Slides */}
                <div
                    className="slider-track"
                    style={{
                        display: "flex",
                        width: `${images.length * 100}%`,
                        height: "100%",
                        transform: `translateX(-${(index * 100) / images.length}%)`,
                        transition: "transform 500ms ease",
                    }}
                    role="listbox"
                    aria-label="Image slides"
                >
                    {images.map((src, i) => (
                        <div key={i} style={{ width: `${100 / images.length}%`, height: "100%", position: "relative" }}>
                            <img
                                src={src}
                                alt="EV showcase"
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "contain",
                                    filter: "drop-shadow(0 20px 40px rgba(0,0,0,.45))",
                                }}
                                draggable="false"
                            />
                        </div>
                    ))}
                </div>

                {/* Controls */}
                <button
                    className="slider-btn"
                    aria-label="Previous slide"
                    onClick={() => go(-1)}
                    style={{ left: 8 }}
                >
                    ‹
                </button>
                <button
                    className="slider-btn"
                    aria-label="Next slide"
                    onClick={() => go(1)}
                    style={{ right: 8 }}
                >
                    ›
                </button>

                {/* Dots */}
                <div
                    style={{
                        position: "absolute",
                        bottom: 10,
                        left: 0,
                        right: 0,
                        display: "flex",
                        gap: 8,
                        justifyContent: "center",
                    }}
                >
                    {images.map((_, i) => (
                        <button
                            key={i}
                            aria-label={`Go to slide ${i + 1}`}
                            onClick={() => goTo(i)}
                            className={`dot ${i === index ? "active" : ""}`}
                            style={{
                                width: 8,
                                height: 8,
                                borderRadius: 999,
                                border: "1px solid var(--oc-border)",
                                background: i === index ? "var(--oc-accent)" : "transparent",
                            }}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

function HomeCard({ title, text, children }) {
    return (
        <div className="card" style={{ padding: 16 }}>
            <div className="card-title" style={{ fontWeight: 700 }}>{title}</div>
            <div className="card-text" style={{ marginTop: 6 }}>{text}</div>
            <div style={{ marginTop: 12 }}>{children}</div>
        </div>
    );
}

function Info({ title, children }) {
    return (
        <div>
            <div className="card-title" style={{ fontWeight: 600 }}>{title}</div>
            <div className="info-text" style={{ marginTop: 4 }}>{children}</div>
        </div>
    );
}
