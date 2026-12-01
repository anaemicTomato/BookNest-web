import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Button } from "@mui/material";
import { useAuth } from "../auth/AuthContext";
import "./AdminLayout.css";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import PeopleIcon from "@mui/icons-material/People";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import AssessmentIcon from "@mui/icons-material/Assessment";
import LogoutIcon from "@mui/icons-material/Logout";

const LINKS = [
  {
    to: "/admin",
    label: "Dashboard",
    icon: DashboardIcon,
    end: true,
  },
  {
    to: "/admin/issue-return",
    label: "Issue / Return",
    icon: SwapHorizIcon,
  },
  {
    to: "/admin/members",
    label: "Members",
    icon: PeopleIcon,
  },
  {
    to: "/admin/staff",
    label: "Manage Staff",
    icon: ManageAccountsIcon,
  },
  {
    to: "/admin/books",
    label: "Manage Books",
    icon: MenuBookIcon,
  },
  {
    to: "/admin/reports",
    label: "Reports",
    icon: AssessmentIcon,
  },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">BookNest</div>
        <div className="admin-role">Admin account</div>

        <nav className="admin-nav">
          {LINKS.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className="admin-link"
              >
                <Icon className="admin-link-icon" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-logout">
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            Log out
          </Button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}