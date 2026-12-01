import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Button } from "@mui/material";
import { useAuth } from "../auth/AuthContext";
import "./MemberLayout.css";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import AssignmentIcon from "@mui/icons-material/Assignment";
import LogoutIcon from "@mui/icons-material/Logout";

const LINKS = [
  {
    to: "/member",
    label: "Dashboard",
    icon: DashboardIcon,
    end: true,
  },
  {
    to: "/member/catalog",
    label: "Catalog",
    icon: LibraryBooksIcon,
  },
  {
    to: "/member/my-books",
    label: "My Books",
    icon: BookmarkIcon,
  },
  {
    to: "/member/loan-status",
    label: "Loan Status",
    icon: AssignmentIcon,
  },
];

export default function MemberLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="member-layout">
      <aside className="member-sidebar">
        <div className="member-logo">BookNest</div>
        <div className="member-role">Member account</div>

        <nav className="member-nav">
          {LINKS.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className="member-link"
              >
                <Icon className="member-link-icon" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="member-logout">
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            Log out
          </Button>
        </div>
      </aside>

      <main className="member-main">
        <Outlet />
      </main>
    </div>
  );
}