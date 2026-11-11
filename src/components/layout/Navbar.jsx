import { useState } from "react";
import logo from "../../assets/logo.png";
import { NavLink } from "react-router";

const navItems = [
  { label: "Dashboard", path: "/" },
  { label: "Transaction", path: "/transaction" },
  { label: "Categories", path: "/categories" },
  { label: "Budgets", path: "/budgets" },
  { label: "Reports", path: "/reports" },
  { label: "Data", path: "/data" },
];

const linkClasses =
  "nav-link rounded-full px-3 py-2 font-medium text-violet-100 transition-all duration-200 hover:bg-white/10 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const getLinkClasses = ({ isActive }) =>
    `${linkClasses} ${
      isActive ? "bg-white/10 text-primary-hover" : ""
    }`;

  return (
    <nav
      className="site-navbar glass-panel w-full"
      aria-label="Main navigation"
    >
      <div className="flex w-full items-center justify-between px-4 py-3 sm:px-6">

        {/* Logo */}
        <NavLink
          to="/"
          className="flex shrink-0 items-center"
          onClick={() => setIsMenuOpen(false)}
        >
          <img
            src={logo}
            alt="BudgetYouTrack"
            className="h-14 w-auto object-contain brightness-0 invert sm:h-16 lg:h-20"
          />
        </NavLink>

        {/* Desktop Navigation */}
        <div
          id="nav-menu"
          className="ml-auto mr-2 hidden items-center gap-3 lg:flex xl:gap-6"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={getLinkClasses}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="ml-auto flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/8 transition-all hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 lg:hidden"
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-controls="mobile-navigation"
          aria-expanded={isMenuOpen}
          aria-label={
            isMenuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
        >
          <i
            className={`fa-solid ${
              isMenuOpen ? "fa-xmark" : "fa-bars"
            } text-violet-100`}
            aria-hidden="true"
          ></i>
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        id="mobile-navigation"
        inert={!isMenuOpen}
        className={`mx-auto grid w-full max-w-7xl overflow-hidden px-4 transition-[max-height,opacity,padding] duration-200 sm:px-6 lg:hidden ${
          isMenuOpen
            ? "max-h-80 border-t border-white/10 py-3 opacity-100"
            : "pointer-events-none max-h-0 py-0 opacity-0"
        }`}
      >
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `${linkClasses} text-center ${
                isActive ? "bg-white/10 text-primary-hover" : ""
              }`
            }
            onClick={() => setIsMenuOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
