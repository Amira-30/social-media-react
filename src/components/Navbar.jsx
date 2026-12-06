import { Link, NavLink } from "react-router-dom";
import { Home, KeyRound, LogOut, Orbit, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

const links = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Password", icon: KeyRound },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
          <span className="grid size-9 place-items-center rounded-xl bg-accent text-ink"><Orbit size={20} strokeWidth={2.5} /></span>
          <span className="hidden sm:inline">Orbit</span>
        </Link>

        <nav className="flex items-center gap-1 rounded-2xl border border-line bg-panel p-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition sm:px-4 ${isActive ? "bg-accent text-ink" : "text-muted hover:text-white"}`
              }
            >
              <Icon size={17} />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/profile" aria-label="My profile"><Avatar user={user} size={36} /></Link>
          <button onClick={logout} className="icon-btn" aria-label="Log out" title="Log out"><LogOut size={18} /></button>
        </div>
      </div>
    </header>
  );
}
