import { useRef, useState } from "react";
import { NavLink } from "react-router";
import { useAuth } from "../../context/AuthContext.jsx";
import logo from "../../assets/logo.png";

const navItems = [
  { label: "Dashboard", path: "/", icon: "fa-table-cells-large" },
  { label: "Transactions", path: "/transaction", icon: "fa-arrow-right-arrow-left" },
  { label: "Categories", path: "/categories", icon: "fa-tags" },
  { label: "Budgets", path: "/budgets", icon: "fa-wallet" },
  { label: "Reports", path: "/reports", icon: "fa-chart-column" },
  { label: "Data", path: "/data", icon: "fa-database" },
];

export default function Navbar() {
  const { logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? "system");
  const toggleRef = useRef(null);

  async function signOut() {
    setSigningOut(true);
    setLogoutError("");
    try {
      await logout();
    } catch {
      setLogoutError("Could not sign out. Refresh the page and try again.");
      setSigningOut(false);
    }
  }

  function closeMenu() {
    if (!isMenuOpen) return;
    setIsMenuOpen(false);
    toggleRef.current?.focus();
  }

  function changeTheme(event) {
    const nextTheme = event.target.value;
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }

  return (
    <header className="site-navbar" onKeyDown={(event) => {
      if (event.key === "Escape") closeMenu();
    }}>
      <div className="navbar-row">
        <NavLink to="/" className="brand-link" aria-label="BudgetYouTrack" onClick={closeMenu}>
          <span className="brand-logo" style={{ maskImage: `url("${logo}")` }} aria-hidden="true" />
        </NavLink>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle icon-button"
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-controls="navigation-content"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          <i className={`fa-solid ${isMenuOpen ? "fa-xmark" : "fa-bars"}`} aria-hidden="true" />
        </button>
      </div>
      <div id="navigation-content" className={isMenuOpen ? "navigation-content is-open" : "navigation-content"}>
        <nav className="nav-links" aria-label="Main navigation">
          {navItems.map(({ path, label, icon }) => (
            <NavLink key={path} to={path} end className="nav-link" onClick={closeMenu}>
              <i className={`fa-solid ${icon}`} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="theme-control">
          <label htmlFor="theme-select">Theme</label>
          <select id="theme-select" className="control w-full px-3 py-2" value={theme} onChange={changeTheme}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        {logoutError && <p role="alert">{logoutError}</p>}
        <button type="button" className="control px-4 py-2" onClick={signOut} disabled={signingOut}>
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </header>
  );
}
