import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  const closeMenu = () => setOpen(false);

  const linkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-medium transition-colors duration-200 ${
      isActive ? "text-[#214C3D]" : "text-[#77786F] hover:text-[#214C3D]"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#EAE7DE] bg-[#F7F5EF]/95 backdrop-blur-sm">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img
            src="/handymate.png"
            alt="HandyMate"
            className="h-15 w-auto object-contain"
          />
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-5 md:flex">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          <NavLink to="/services" className={linkClass}>
            Explore services
          </NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>

              <div className="flex items-center pl-2">
                <NotificationBell />
              </div>

              <button
                onClick={handleLogout}
                className="ml-2 rounded-md bg-[#D7A542] px-5 py-3 text-sm font-semibold text-[#292D29] transition hover:bg-[#E5B95F]"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>

              <Link
                to="/register"
                className="rounded-md bg-[#214C3D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#17392E]"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          className="rounded-md border border-[#E4E0D7] px-3 py-2 text-xl text-[#214C3D] transition hover:bg-white md:hidden"
        >
          {open ? "×" : "☰"}
        </button>
      </nav>

      {/* Mobile navigation */}
      {open && (
        <div className="border-t border-[#EAE7DE] bg-[#F7F5EF] px-5 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-2">
            <NavLink to="/" end className={linkClass} onClick={closeMenu}>
              Home
            </NavLink>

            <NavLink to="/services" className={linkClass} onClick={closeMenu}>
              Explore services
            </NavLink>

            {user ? (
              <>
                <NavLink
                  to="/dashboard"
                  className={linkClass}
                  onClick={closeMenu}
                >
                  Dashboard
                </NavLink>

                <NavLink
                  to="/bookings"
                  className={linkClass}
                  onClick={closeMenu}
                >
                  Bookings
                </NavLink>

                <div className="px-3 py-2">
                  <NotificationBell />
                </div>

                <button
                  onClick={handleLogout}
                  className="mt-2 rounded-md bg-[#D7A542] px-5 py-3 text-left text-sm font-semibold text-[#292D29]"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass} onClick={closeMenu}>
                  Log in
                </NavLink>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="mt-2 rounded-md bg-[#214C3D] px-5 py-3 text-center text-sm font-semibold text-white"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
