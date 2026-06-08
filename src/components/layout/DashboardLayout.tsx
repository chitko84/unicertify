import { CalendarDays, ClipboardCheck, FileBadge, LayoutDashboard, LogOut, Users } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";

const dashboardLinks = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Events", to: "/dashboard/events", icon: CalendarDays },
  { label: "Participants", to: "/dashboard/participants", icon: Users },
  { label: "Attendance", to: "/dashboard/attendance", icon: ClipboardCheck },
  { label: "Certificates", to: "/dashboard/certificates", icon: FileBadge },
];

export default function DashboardLayout() {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="page-shell py-8 sm:py-10">
      <div className="mb-8 rounded-lg border border-line bg-white p-2 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <nav className="flex gap-2 overflow-x-auto" aria-label="Dashboard navigation">
            {dashboardLinks.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex min-h-12 shrink-0 items-center gap-2 rounded-md px-4 text-sm font-semibold transition ${
                    isActive ? "bg-brand-600 text-white shadow-sm" : "text-muted hover:bg-surface hover:text-ink"
                  }`
                }
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex flex-col gap-2 border-t border-line pt-3 lg:flex-row lg:items-center lg:border-t-0 lg:pt-0">
            <span className="px-2 text-sm text-muted">{user?.email}</span>
            <Button type="button" variant="secondary" onClick={handleLogout}>
              <LogOut size={18} aria-hidden="true" />
              Log out
            </Button>
          </div>
        </div>
      </div>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
