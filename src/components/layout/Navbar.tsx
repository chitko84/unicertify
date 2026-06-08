import { Menu } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import logo from "../../assets/branding/uni_cerify_logo.png";
import { ButtonLink } from "../ui/Button";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Verify", to: "/verify" },
  { label: "Dashboard", to: "/dashboard" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
      <nav className="page-shell flex min-h-16 items-center justify-between gap-4" aria-label="Main navigation">
        <NavLink to="/" className="flex items-center gap-3" aria-label="UniCertify home">
          <img src={logo} alt="" className="h-10 w-10 rounded-md object-contain" />
          <span className="text-lg font-bold text-ink">UniCertify</span>
        </NavLink>

        <div className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-brand-50 text-brand-800" : "text-muted hover:bg-surface hover:text-ink"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ButtonLink to="/login" variant="ghost">
            Log in
          </ButtonLink>
          <ButtonLink to="/register">Create account</ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line bg-white text-ink md:hidden"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
      </nav>

      {open ? (
        <div className="border-t border-line bg-white md:hidden">
          <div className="page-shell grid gap-2 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-3 text-sm font-medium ${
                    isActive ? "bg-brand-50 text-brand-800" : "text-muted hover:bg-surface hover:text-ink"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 grid gap-2">
              <ButtonLink to="/login" variant="secondary" onClick={() => setOpen(false)}>
                Log in
              </ButtonLink>
              <ButtonLink to="/register" onClick={() => setOpen(false)}>
                Create account
              </ButtonLink>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
