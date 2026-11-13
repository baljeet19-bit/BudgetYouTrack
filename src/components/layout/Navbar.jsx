import { useRef, useState } from "react";
import { NavLink } from "react-router";
import logo from "../../assets/logo.png";

const navItems = [
  { label: "Dashboard", path: "/" },
  { label: "Transaction", path: "/transaction" },
  { label: "Categories", path: "/categories" },
  { label: "Budgets", path: "/budgets" },
  { label: "Reports", path: "/reports" },
  { label: "Data", path: "/data" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const toggleRef = useRef(null);
  const linkClasses = ({ isActive }) => `nav-link${isActive ? " is-active" : ""}`;

  function closeWithEscape(event) {
    if (event.key === "Escape" && isMenuOpen) {
      setIsMenuOpen(false);
      toggleRef.current?.focus();
    }
  }

  return (
    <nav className="site-navbar" aria-label="Main navigation" onKeyDown={closeWithEscape}>
      <div className="navbar-row">
        <NavLink to="/" className="brand-link" onClick={() => setIsMenuOpen(false)}>
          <img src={logo} alt="BudgetYouTrack" className="brand-logo" />
        </NavLink>
        <div className="desktop-navigation">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === "/"} className={linkClasses}>
              {item.label}
            </NavLink>
          ))}
        </div>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle icon-button"
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-controls="mobile-navigation"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          <i className={`fa-solid ${isMenuOpen ? "fa-xmark" : "fa-bars"}`} aria-hidden="true" />
        </button>
      </div>
      <div id="mobile-navigation" className="mobile-navigation" hidden={!isMenuOpen}>
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === "/"} className={linkClasses} onClick={() => setIsMenuOpen(false)}>
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
