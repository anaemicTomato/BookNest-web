import { useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, BookOpen, LogOut } from "lucide-react";
import { useNotifications } from "../utils/useNotifications";

import { useAuth } from "../auth/AuthContext";
import { Button } from "@/components/ui/button";
import bookNestLogo from "../assets/BookNest-logo.png";

const ROLES = {
  member: { workspace: "Member Portal", account: "Member Account", fallback: "Member" },
  staff: { workspace: "Library Staff", account: "Staff Account", fallback: "Staff" },
  admin: { workspace: "Administration", account: "Admin Account", fallback: "Administrator" },
};

export default function AppLayout({ role, groups }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const config = ROLES[role] ?? ROLES.member;
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { message } = useNotifications(role, user?.fullName);
  const [openFor, setOpenFor] = useState(null);
  const bellOpen = openFor === location.pathname;

  const allLinks = groups.flatMap((group) => group.items);

  const currentPage =
    allLinks.find((link) =>
      link.end
        ? location.pathname === link.to
        : location.pathname === link.to || location.pathname.startsWith(`${link.to}/`)
    )?.label || "Dashboard";

  const initials = (user?.fullName || config.fallback)
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#F5F9F7] text-[#20332E]">
      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-[#E6EFEB] bg-white lg:flex">
        <div className="flex h-[88px] items-center gap-3 border-b border-[#EEF3F0] px-7">
          <img src={bookNestLogo} alt="BookNest Logo" className="h-12 w-12 shrink-0 object-contain" />
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#203C34]">BookNest</h1>
            <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#36AA91]">
              DMCCFI College Library
            </p>
          </div>
        </div>

        <nav className="mt-7 flex-1 space-y-7 overflow-y-auto px-5">
          {groups.map((group) => (
            <div key={group.section}>
              <p className="mb-3 px-3 text-[10px] font-extrabold tracking-[0.12em] text-[#A0AEA8]">
                {group.section}
              </p>

              <div className="space-y-1">
                {group.items.map((link) => {
                  const Icon = link.icon;
                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-bold transition-all duration-200 ${
                          isActive
                            ? "bg-[#58ccb2] text-[#fcfffe] shadow-sm"
                            : "text-[#71847A] hover:bg-[#F5F9F7] hover:text-[#269A7E]"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`h-[19px] w-[19px] shrink-0 ${
                              isActive ? "text-[#fcfffe]" : "text-[#91A39A] group-hover:text-[#269A7E]"
                            }`}
                            strokeWidth={2}
                          />
                          <span>{link.label}</span>
                          {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#fcfffe]" />}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[#EEF3F0] p-5">
          <Button
            variant="ghost"
            onClick={() => setConfirmOpen(true)}
            className="h-10 w-full justify-start gap-3 rounded-xl px-3 text-xs font-bold text-[#82938B] hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E6EFEB] bg-white/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#9AA9A2]">
              <span>BookNest</span>
              <span>/</span>
              <span className="text-[#36AA91]">{config.workspace}</span>
            </div>
            <h2 className="mt-1 truncate text-lg font-extrabold tracking-tight text-[#203C34]">
              {currentPage}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOpenFor(bellOpen ? null : location.pathname)}
                className="relative h-11 w-11 rounded-xl text-[#82938B] hover:bg-[#F0F8F4]"
                aria-label="Notifications"
              >
                <Bell className="h-6 w-6" />
                {message && (
                  <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </Button>

              <div
                role="status"
                className={`absolute right-0 top-full z-50 mt-2 w-72 origin-top-right rounded-xl border border-[#D5E3DC] bg-white p-4 text-sm leading-6 text-[#405B50] shadow-xl shadow-[#1E4637]/15 transition-all duration-200 ease-out ${
                  bellOpen ? "translate-x-0 scale-100 opacity-100" : "pointer-events-none translate-x-3 scale-95 opacity-0"
                }`}
              >
                {message ?? "You have no new notifications."}
              </div>
          </div>

            <div className="hidden h-8 w-px bg-[#E9EFEC] sm:block" />

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="max-w-[150px] truncate text-xs font-bold text-[#344C43]">
                  {user?.fullName || config.fallback}
                </p>
                <p className="mt-0.5 text-[10px] text-[#91A39A]">{config.account}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#5da8b8] to-[#438ea9] text-xs font-extrabold text-white shadow-md shadow-[#4BC3A8]/20">
                {initials}
              </div>
            </div>
          </div>
        </header>

        {/* MOBILE NAVIGATION */}
        <div className="border-b border-[#E6EFEB] bg-white px-4 py-3 lg:hidden">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#36AA91]" />
              <span className="text-sm font-extrabold text-[#203C34]">BookNest</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setConfirmOpen(true)} className="gap-2 text-xs text-[#82938B]">
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>

          <nav className="flex gap-2 overflow-x-auto pb-1">
            {allLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${
                      isActive ? "bg-[#E9F7F1] text-[#269A7E]" : "text-[#82938B] hover:bg-[#F5F9F7]"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* PAGE CONTENT */}
        <main className="min-w-0 p-5 sm:p-6 lg:p-7">
          <div className="mx-auto w-full max-w-[1700px]">
            <Outlet />
          </div>
        </main>

        <ConfirmDialog
          open={confirmOpen}
          danger
          title="Sign out?"
          message="Are you sure you want to sign out of BookNest?"
          confirmLabel="Sign out"
          onConfirm={handleLogout}
          onCancel={() => setConfirmOpen(false)}
        />
        
      </div>
    </div>
  );
}