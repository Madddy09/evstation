// src/features/auth/pages/Login.jsx
import React, { useState } from "react";
import { useAuth } from "../../../context/AuthProvider";
import { useNavigate, Link } from "react-router-dom";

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

const Login = () => {
    const { login, loading, error } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ email: "", password: "" });
    const [role, setRole] = useState("user"); // "user" | "owner" | "admin"

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const ok = await login(role, form);
        if (!ok) return;
        // login() handles redirect based on role
    };

    // Role-aware links
    const registerHref = role === "owner" ? "/owner/register" : role === "user" ? "/auth/register" : null;

    // Forgot password: enabled only for user; disabled for owner/admin
    const resetEnabled = role === "user";
    const resetHref = resetEnabled ? "/auth/forgot-password" : null;

    return (
        <div
            className="login-page"
            style={{
                padding: "2rem",
                maxWidth: 420,
                margin: "48px auto",
                color: COLORS.text,
            }}
        >
            <h2
                style={{
                    marginBottom: "1rem",
                    background: `linear-gradient(135deg, ${COLORS.aqua} 0%, ${COLORS.sky} 60%, ${COLORS.royal} 100%)`,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                }}
            >
                Login
            </h2>

            {/* Role Switch */}
            <div
                style={{
                    display: "flex",
                    gap: 8,
                    marginBottom: 16,
                    background: COLORS.panel,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 12,
                    padding: 6,
                    boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
                }}
            >
                {["user", "owner", "admin"].map((r) => {
                    const active = role === r;
                    return (
                        <button
                            key={r}
                            onClick={() => setRole(r)}
                            style={{
                                flex: 1,
                                padding: "0.6rem 0.5rem",
                                background: active
                                    ? `linear-gradient(135deg, ${COLORS.aqua} 0%, ${COLORS.sky} 60%)`
                                    : COLORS.navyLight,
                                color: active ? "#0b1b2a" : COLORS.text,
                                border: `1px solid ${active ? "transparent" : COLORS.border}`,
                                borderRadius: 10,
                                cursor: "pointer",
                                transition: "transform 0.15s ease, filter 0.15s ease",
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = "translateY(-2px)";
                                e.currentTarget.style.filter = "brightness(1.05)";
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = "translateY(0px)";
                                e.currentTarget.style.filter = "brightness(1)";
                            }}
                        >
                            {r.charAt(0).toUpperCase() + r.slice(1)}
                        </button>
                    );
                })}
            </div>

            <form
                onSubmit={handleSubmit}
                style={{
                    background: COLORS.panel,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 14,
                    padding: 16,
                    boxShadow: "0 12px 28px rgba(0,0,0,0.35)",
                }}
            >
                <div style={{ marginBottom: 12 }}>
                    <label style={{ display: "block", marginBottom: 6, color: COLORS.textMuted }}>Email</label>
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        style={{
                            width: "100%",
                            padding: 10,
                            background: COLORS.navyLight,
                            color: COLORS.text,
                            border: `1px solid ${COLORS.border}`,
                            borderRadius: 12,
                            outline: "none",
                        }}
                        onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.aqua)}
                        onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.border)}
                    />
                </div>

                <div style={{ marginBottom: 12 }}>
                    <label style={{ display: "block", marginBottom: 6, color: COLORS.textMuted }}>Password</label>
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        style={{
                            width: "100%",
                            padding: 10,
                            background: COLORS.navyLight,
                            color: COLORS.text,
                            border: `1px solid ${COLORS.border}`,
                            borderRadius: 12,
                            outline: "none",
                        }}
                        onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.aqua)}
                        onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.border)}
                    />
                </div>

                {error && (
                    <div style={{ marginBottom: 12, color: "#fca5a5" }}>
                        {typeof error === "string" ? error : error?.message}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: "0.8rem",
                        background: `linear-gradient(135deg, ${COLORS.aqua} 0%, ${COLORS.sky} 70%)`,
                        color: "#0b1b2a",
                        border: "1px solid transparent",
                        borderRadius: 12,
                        cursor: loading ? "not-allowed" : "pointer",
                        boxShadow: "0 12px 26px rgba(76,195,229,0.45)",
                        transition: "transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease",
                        fontWeight: 600,
                    }}
                    onMouseOver={(e) => {
                        if (loading) return;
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
                    {loading ? "Logging in..." : `Login as ${role}`}
                </button>
            </form>

            <div style={{ marginTop: 20, textAlign: "center" }}>
                {registerHref ? (
                    <Link
                        to={registerHref}
                        style={{ color: COLORS.aqua, textDecoration: "none" }}
                        onMouseOver={(e) => (e.currentTarget.style.color = COLORS.sky)}
                        onMouseOut={(e) => (e.currentTarget.style.color = COLORS.aqua)}
                    >
                        Don’t have an account?
                    </Link>
                ) : (
                    <span style={{ opacity: 0.5, cursor: "not-allowed", color: COLORS.textMuted }}>
                        Don’t have an account?
                    </span>
                )}
                <br />
                {resetEnabled ? (
                    <Link
                        to={resetHref}
                        style={{ color: COLORS.aqua, textDecoration: "none" }}
                        onMouseOver={(e) => (e.currentTarget.style.color = COLORS.sky)}
                        onMouseOut={(e) => (e.currentTarget.style.color = COLORS.aqua)}
                    >
                        Forgot password?
                    </Link>
                ) : (
                    <span style={{ opacity: 0.5, cursor: "not-allowed", color: COLORS.textMuted }}>
                        Forgot password?
                    </span>
                )}
            </div>
        </div>
    );
};

export default Login;
