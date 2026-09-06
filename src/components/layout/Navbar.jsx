import logo from "../../assets/logo.svg";
import { openBar } from "../../script.js";

export default function Navbar() {
  return (
    <nav
      className="
        flex items-center justify-between
        px-4 py-3
        md:px-6
        lg:mx-20
        mt-4

        bg-white/60
        backdrop-blur-xl
        backdrop-saturate-150

        border border-white/40
        shadow-[0_8px_30px_rgba(0,0,0,0.08)]

        rounded-full
      "
    >
      {/* Logo */}
      <a href="#" id="brand" className="flex items-center gap-3 md:gap-4">
        <img
          src={logo}
          alt="Logo"
          className="w-10 h-10 md:w-11 md:h-11 object-contain"
        />

        <span className="text-base md:text-lg font-medium text-brand">
          Expense Tracking
        </span>
      </a>

      {/* Desktop Menu */}
      <div
        id="nav-menu"
        className="
          hidden md:flex
          items-center
          gap-6
          mr-2
        "
      >
        <a
          href="#"
          className="
            px-3 py-2
            rounded-full
            font-medium
            text-brand
            transition-all duration-200
            hover:bg-white/50
            hover:text-primary-hover
          "
        >
          Dashboard
        </a>

        <a
          href="#"
          className="
            px-3 py-2
            rounded-full
            font-medium
            text-brand
            transition-all duration-200
            hover:bg-white/50
            hover:text-primary-hover
          "
        >
          Transaction
        </a>

        <a
          href="#"
          className="
            px-3 py-2
            rounded-full
            font-medium
            text-brand
            transition-all duration-200
            hover:bg-white/50
            hover:text-primary-hover
          "
        >
          Categories
        </a>

        <a
          href="#"
          className="
            px-3 py-2
            rounded-full
            font-medium
            text-brand
            transition-all duration-200
            hover:bg-white/50
            hover:text-primary-hover
          "
        >
          Budgets
        </a>

        <a
          href="#"
          className="
            px-3 py-2
            rounded-full
            font-medium
            text-brand
            transition-all duration-200
            hover:bg-white/50
            hover:text-primary-hover
          "
        >
          Reports
        </a>
      </div>

      {/* Mobile Menu Button */}
      <button
        className="
          md:hidden
          flex items-center justify-center
          w-10 h-10
          rounded-full
          bg-white/40
          border border-white/40
          hover:bg-white/60
          transition-all
        "
        onClick={openBar}
        id="open"
      >
        <i className="fa-solid fa-bars text-gray-600"></i>
      </button>
    </nav>
  );
}
