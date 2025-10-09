// src/components/Layout.jsx
import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import MobileBottomNav from "./MobileBottomNav";
import { useAuth } from "../context/AuthProvider";
import "../styles/layout.css";

// Ocean palette (matches Header.jsx)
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
  card: "#223348",
  shadow: "rgba(0,0,0,0.45)",
};

export default function Layout({ withSidebar, withOwnerSidebar, withAdminSidebar }) {
  const { user } = useAuth();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );

  const role = (user?.role || user?.type || user?.customClaims?.role || "user").toLowerCase();
  const isOwner = role === "owner" || user?.isOwner;
  const isAdmin = role === "admin" || user?.isAdmin;

  const currentPath = location.pathname;
  const isOwnerRoute = currentPath.startsWith("/owner");
  const isAdminRoute = currentPath.startsWith("/admin");
  const isUserDashboard = ["/dashboard", "/planner", "/profile", "/bookings", "/favorites"].some(
    (path) => currentPath.startsWith(path)
  );

  const getSidebarType = () => {
    if (withAdminSidebar || (isAdminRoute && isAdmin)) return "admin";
    if (withOwnerSidebar || (isOwnerRoute && isOwner)) return "owner";
    if (withSidebar || isUserDashboard) return "user";
    if (isAdmin && isAdminRoute) return "admin";
    if (isOwner && isOwnerRoute) return "owner";
    if (user && isUserDashboard) return "user";
    return null;
  };

  const sidebarType = getSidebarType();
  const showSidebar = sidebarType !== null;
  const showBottomNav = isMobile && showSidebar;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const onMenuToggle = () => { };

  return (
    <div className="layout-container">
      <header className="layout-header">
        <Header
          isMobile={isMobile}
          showMenuButton={isMobile || !showSidebar ? false : true}
          onMenuToggle={onMenuToggle}
        />
      </header>

      <div
        className={`layout-main ${showSidebar && !isMobile ? "with-sidebar" : ""} ${sidebarType || ""
          }`}
      >
        {showSidebar && !isMobile && (
          <aside className={`layout-sidebar ${sidebarType}`}>
            <Sidebar type={sidebarType} user={user} role={role} />
          </aside>
        )}

        <main className={`layout-content ${showBottomNav ? "with-bottom-nav" : ""}`}>
          <div className="layout-content-inner">
            <Outlet />
          </div>
        </main>
      </div>

      {showBottomNav && (
        <nav className="layout-bottom-nav">
          <MobileBottomNav type={sidebarType} user={user} role={role} currentPath={currentPath} />
        </nav>
      )}

      {(!isMobile || !showSidebar) && <Footer />}

      {/* Ocean theme styles */}
      <style jsx>{`
        .layout-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: linear-gradient(180deg, ${COLORS.navy} 0%, ${COLORS.surface} 100%);
          position: relative;
          color: ${COLORS.text};
        }

        .layout-header {
          position: sticky;
          top: 0;
          z-index: 100;
          background: transparent; /* Header component already renders its own ocean background */
          border-bottom: 1px solid transparent;
        }

        .layout-main {
          flex: 1;
          display: flex;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
          padding: 16px;
        }
        .layout-main.with-sidebar {
          gap: 24px;
        }
        .layout-main.admin {
          max-width: 1600px;
        }

        .layout-sidebar {
          width: 260px;
          background: ${COLORS.panel};
          border-radius: 14px;
          box-shadow: 0 10px 24px ${COLORS.shadow};
          position: sticky;
          top: 80px;
          height: fit-content;
          max-height: calc(100vh - 120px);
          overflow-y: auto;
          border: 1px solid ${COLORS.border};
          color: ${COLORS.text};
        }
        .layout-sidebar.admin {
          width: 280px;
          background: linear-gradient(135deg, ${COLORS.royal} 0%, ${COLORS.sky} 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        .layout-sidebar.owner {
          background: linear-gradient(135deg, ${COLORS.aqua} 0%, ${COLORS.sky} 65%, ${COLORS.royal} 100%);
          color: ${COLORS.navy};
          border: 1px solid rgba(255, 255, 255, 0.25);
        }

        .layout-content {
          flex: 1;
          min-width: 0;
          background: ${COLORS.card};
          border-radius: 14px;
          box-shadow: 0 10px 24px ${COLORS.shadow};
          overflow: hidden;
          border: 1px solid ${COLORS.border};
          color: ${COLORS.text};
        }
        .layout-content.with-bottom-nav {
          margin-bottom: 70px;
        }
        .layout-content-inner {
          padding: 24px;
          min-height: calc(100vh - 200px);
        }

        .layout-bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 70px;
          background: ${COLORS.navyLight};
          border-top: 1px solid ${COLORS.border};
          box-shadow: 0 -10px 24px ${COLORS.shadow};
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: space-around;
          padding: 8px 16px;
          color: ${COLORS.text};
        }

        /* Accent rings for focus states (aqua) */
        a:focus,
        button:focus,
        [tabindex]:focus {
          outline: 2px solid ${COLORS.aqua};
          outline-offset: 2px;
        }

        @media (max-width: 768px) {
          .layout-main {
            padding: 0;
            flex-direction: column;
          }
          .layout-content {
            border-radius: 0;
            box-shadow: none;
            border: none;
            background: ${COLORS.surface};
          }
          .layout-content-inner {
            padding: 16px;
            min-height: calc(100vh - 140px);
          }
          .layout-content.with-bottom-nav .layout-content-inner {
            min-height: calc(100vh - 210px);
            padding-bottom: 80px;
          }
        }
      `}</style>
    </div>
  );
}
