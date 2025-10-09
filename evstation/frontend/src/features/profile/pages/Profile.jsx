import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../../context/AuthProvider";
import http from "../../../utils/http";
import Spinner from "../../../components/Spinner";
import Toast from "../../../components/Toast";

/* ---------------- Utilities (unchanged behavior) ---------------- */
function toISO(v) {
    if (!v) return null;
    try {
        if (typeof v === "object") {
            if ("_seconds" in v) return new Date(v._seconds * 1000).toISOString();
            if ("seconds" in v) return new Date(v.seconds * 1000).toISOString();
        }
        const d = typeof v === "string" || typeof v === "number" ? new Date(v) : v;
        return d instanceof Date && !isNaN(d) ? d.toISOString() : null;
    } catch {
        return null;
    }
}
function formatWhen(v) {
    const iso = toISO(v);
    return iso ? new Date(iso).toLocaleString() : "-";
}
const pick = (...vals) => {
    for (const v of vals) {
        if (v !== undefined && v !== null && v !== "") return v;
    }
    return null;
};

function normalizeMePayload(payload) {
    if (!payload) return null;

    if ("success" in payload && payload.user) {
        const u = payload.user;
        const p = u.profile || {};
        const role = (u.isOwner ? "owner" : (u.role || p.role || "user")).toLowerCase();
        return {
            uid: u.uid || p.uid || null,
            email: pick(u.email, p.email, "-"),
            name: pick(p.name, u.displayName, "-"),
            role,
            isOwner: role === "owner",
            createdAt: toISO(p.createdAt) || toISO(u.createdAt),
            photoURL: p.photoURL || null,
            phone: pick(p.phone, u.phoneNumber),
            raw: payload,
        };
    }

    if ("ok" in payload) {
        const p = payload.profile || {};
        const role = (payload.role || p.role || "user").toLowerCase();
        return {
            uid: payload.uid || p.uid || null,
            email: pick(payload.email, p.email, "-"),
            name: pick(p.name, p.displayName, "-"),
            role,
            isOwner: role === "owner",
            createdAt: toISO(p.createdAt),
            photoURL: p.photoURL || null,
            phone: p.phone || null,
            raw: payload,
        };
    }

    const role = (payload.role || "user").toLowerCase();
    return {
        uid: payload.uid || null,
        email: payload.email || "-",
        name: pick(payload.name, payload.displayName, "-"),
        role,
        isOwner: role === "owner",
        createdAt: toISO(payload.createdAt),
        photoURL: payload.photoURL || null,
        phone: payload.phone || null,
        raw: payload,
    };
}

/* ---------------- Component ---------------- */
export default function Profile() {
    const { user: authUser, logout } = useAuth();
    const [profile, setProfile] = useState(null);
    const [owner, setOwner] = useState(null);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState({ open: false, type: "info", message: "" });

    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ name: "", phone: "" });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const onCloseToast = () => setToast((t) => ({ ...t, open: false }));

    const ui = useMemo(() => {
        const base =
            profile ||
            (authUser && {
                uid: authUser.uid,
                email: authUser.email || "-",
                name: pick(authUser.name, authUser.displayName, "-"),
                role: (authUser.role || "user").toLowerCase(),
                isOwner: (authUser.role || "user").toLowerCase() === "owner",
                createdAt: toISO(authUser.createdAt),
                photoURL: authUser.photoURL || null,
                phone: authUser.phoneNumber || null,
            }) ||
            null;

        if (!base) return null;
        if (owner) {
            return {
                ...base,
                name: pick(owner.displayName, base.name),
                phone: pick(owner.phone, base.phone),
                ownerVerified: !!owner.verified,
                ownerTotals: owner.totals || null,
                ownerCreatedAt: toISO(owner.createdAt),
            };
        }
        return base;
    }, [profile, owner, authUser]);

    async function fetchMe() {
        try {
            setLoading(true);

            const sessionRole = (authUser?.role || (authUser?.isOwner ? "owner" : "user")).toLowerCase();
            if (sessionRole === "owner") {
                const o = await http.get("/owners/me");
                setOwner({
                    displayName: pick(o.data?.displayName, o.data?.name),
                    phone: o.data?.phone ?? null,
                    verified: !!o.data?.verified,
                    totals: o.data?.totals || null,
                    createdAt: toISO(o.data?.createdAt),
                });
                setProfile({
                    uid: o.data?.uid || null,
                    email: o.data?.email || "-",
                    name: pick(o.data?.displayName, o.data?.name, "-"),
                    role: "owner",
                    isOwner: true,
                    createdAt: toISO(o.data?.createdAt),
                    photoURL: null,
                    phone: o.data?.phone ?? null,
                    raw: o.data,
                });
                setForm({
                    name: pick(o.data?.displayName, o.data?.name, ""),
                    phone: o.data?.phone ?? "",
                });
                localStorage.setItem(
                    "auth_user",
                    JSON.stringify({
                        uid: o.data?.uid || null,
                        email: o.data?.email || "-",
                        name: pick(o.data?.displayName, o.data?.name, "-"),
                        role: "owner",
                        isOwner: true,
                        createdAt: toISO(o.data?.createdAt),
                        phone: o.data?.phone ?? null,
                    })
                );
                return;
            }

            // users
            let res;
            try {
                res = await http.get("/users/me");
            } catch {
                res = await http.get("/auth/me");
            }
            let norm = normalizeMePayload(res.data);

            if ("ok" in res.data && !res.data.profile) {
                try {
                    const u = await http.get("/users/me");
                    norm = normalizeMePayload(u.data) || norm;
                } catch { }
            }

            setProfile(norm);
            setForm({ name: norm?.name ?? "", phone: norm?.phone ?? "" });
            localStorage.setItem("auth_user", JSON.stringify(norm));
            setOwner(null);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                await fetchMe();
            } catch (err) {
                if (!cancelled) {
                    setToast({
                        open: true,
                        type: "error",
                        message: err?.response?.data?.error || err?.message || "Failed to load profile",
                    });
                }
            }
        })();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleRefresh = async () => {
        try {
            await fetchMe();
            setToast({ open: true, type: "success", message: "Profile refreshed" });
        } catch (err) {
            setToast({
                open: true,
                type: "error",
                message: err?.response?.data?.error || err?.message || "Refresh failed",
            });
        }
    };

    const handleSave = async (e) => {
        e?.preventDefault?.();
        try {
            setSaving(true);
            const updates = {};
            if ((form.name || "") !== (ui?.name || "")) updates.name = form.name || null;
            if ((form.phone || "") !== (ui?.phone || "")) updates.phone = form.phone || null;

            if (Object.keys(updates).length === 0) {
                setEditing(false);
                return;
            }

            if (ui?.isOwner) {
                const ownerPatch = {};
                if ("name" in updates) ownerPatch.displayName = updates.name;
                if ("phone" in updates) ownerPatch.phone = updates.phone;
                await http.put("/owners/profile", ownerPatch);
            } else {
                try {
                    await http.put("/auth/profile", updates);
                } catch {
                    await http.patch("/users/me", updates);
                }
            }

            await handleRefresh();
            setEditing(false);
            setToast({ open: true, type: "success", message: "Profile updated" });
        } catch (err) {
            setToast({
                open: true,
                type: "error",
                message: err?.response?.data?.error || err?.message || "Update failed",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!ui || ui.role !== "user") return;
        if (!confirm("Are you sure you want to delete your account? This cannot be undone.")) return;
        try {
            setDeleting(true);
            await http.delete("/auth/account");
            await logout();
            setToast({ open: true, type: "success", message: "Account deleted" });
        } catch (err) {
            setToast({
                open: true,
                type: "error",
                message: err?.response?.data?.error || err?.message || "Delete failed",
            });
        } finally {
            setDeleting(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        setToast({ open: true, type: "success", message: "Logged out" });
    };

    /* ---------------- UI ---------------- */
    return (
        <div className="page" style={{ maxWidth: 840, margin: "0 auto", padding: 24 }}>
            <header className="pf-head">
                <div>
                    <h1 className="pf-title">My Profile</h1>
                    <p className="muted">Manage personal details and session preferences.</p>
                </div>
                <div className="pf-actions">
                    <button className="btn-secondary" onClick={handleRefresh}>Refresh</button>
                    <button onClick={handleLogout}>Logout</button>
                    {ui?.role === "user" && (
                        <button className="btn-danger" disabled={deleting} onClick={handleDelete}>
                            {deleting ? "Deleting…" : "Delete"}
                        </button>
                    )}
                </div>
            </header>

            {/* Top status strip */}
            <section className="pf-strip">
                <span className={`chip ${ui?.isOwner ? "chip-green" : "chip-blue"}`}>
                    {ui?.isOwner ? "Owner" : (ui?.role || "User")}
                </span>
                <span className="chip chip-ghost">Member since: {formatWhen(ui?.createdAt || ui?.ownerCreatedAt)}</span>
                {ui?.isOwner && (
                    <span className={`chip ${ui?.ownerVerified ? "chip-green" : "chip-warn"}`}>
                        {ui?.ownerVerified ? "Verified" : "Unverified"}
                    </span>
                )}
            </section>

            <div className="pf-grid">
                {/* Identity card */}
                <section className="pf-card">
                    <div className="pf-row">
                        <div className="muted">Name</div>
                        <div className="pf-value">{loading ? <Skeleton /> : (ui?.name || "-")}</div>
                    </div>
                    <div className="pf-row">
                        <div className="muted">Email</div>
                        <div className="pf-value">{loading ? <Skeleton /> : (ui?.email || "-")}</div>
                    </div>
                    <div className="pf-row">
                        <div className="muted">Role</div>
                        <div className="pf-value">{loading ? <Skeleton /> : (ui?.isOwner ? "owner" : (ui?.role || "user"))}</div>
                    </div>
                    <div className="pf-row">
                        <div className="muted">Phone</div>
                        <div className="pf-value">{loading ? <Skeleton /> : (ui?.phone || "-")}</div>
                    </div>

                    {ui?.isOwner && (
                        <>
                            <div className="pf-row">
                                <div className="muted">Owner Verified</div>
                                <div className="pf-value">{loading ? <Skeleton /> : (ui?.ownerVerified ? "Yes" : "No")}</div>
                            </div>
                            {ui?.ownerTotals && (
                                <>
                                    <div className="pf-row">
                                        <div className="muted">Total Income</div>
                                        <div className="pf-value">{loading ? <Skeleton /> : (ui.ownerTotals.totalIncome ?? 0)}</div>
                                    </div>
                                    <div className="pf-row">
                                        <div className="muted">Total Expense</div>
                                        <div className="pf-value">{loading ? <Skeleton /> : (ui.ownerTotals.totalExpense ?? 0)}</div>
                                    </div>
                                    <div className="pf-row">
                                        <div className="muted">Balance</div>
                                        <div className="pf-value">{loading ? <Skeleton /> : (ui.ownerTotals.balance ?? 0)}</div>
                                    </div>
                                </>
                            )}
                        </>
                    )}

                    <div className="pf-actions-inline">
                        {!editing ? (
                            <button className="btn-secondary" onClick={() => setEditing(true)}>Edit</button>
                        ) : null}
                    </div>
                </section>

                {/* Edit drawer / panel */}
                <section className={`pf-edit ${editing ? "open" : ""}`}>
                    {!editing ? (
                        <div className="pf-edit-placeholder muted">Click Edit to update name or phone.</div>
                    ) : (
                        <form onSubmit={handleSave} className="pf-form">
                            <label className="muted" htmlFor="name">Name</label>
                            <input
                                id="name"
                                type="text"
                                value={form.name}
                                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                placeholder="Your name"
                            />
                            <label className="muted" htmlFor="phone">Phone</label>
                            <input
                                id="phone"
                                type="tel"
                                value={form.phone}
                                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                                placeholder="Optional phone number"
                            />

                            <div className="pf-form-actions">
                                <button type="submit" disabled={saving}>
                                    {saving ? <Spinner size={14} /> : "Save"}
                                </button>
                                <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                                <button type="button" className="btn-secondary" onClick={handleRefresh}>Refresh</button>
                            </div>
                        </form>
                    )}
                </section>
            </div>

            {toast.open && <Toast type={toast.type} onClose={onCloseToast}>{toast.message}</Toast>}
        </div>
    );
}

/* ---------------- Small local components ---------------- */
function Skeleton() {
    return <span className="pf-skel" />;
}
