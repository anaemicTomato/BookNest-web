// src/layouts/StaffLayout.jsx
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Button } from "@mui/material";
import { useAuth } from "../auth/AuthContext";
import "./StaffLayout.css";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import PeopleIcon from "@mui/icons-material/People";
import AssessmentIcon from "@mui/icons-material/Assessment";
import LogoutIcon from "@mui/icons-material/Logout";

const LINKS = [
  {
    to: "/staff",
    label: "Dashboard",
    icon: DashboardIcon,
    end: true,
  },
  {
    to: "/staff/issue-return",
    label: "Issue / Return",
    icon: SwapHorizIcon,
  },
  {
    to: "/staff/manage-books",
    label: "Manage Books",
    icon: MenuBookIcon,
  },
  {
    to: "/staff/members",
    label: "Members",
    icon: PeopleIcon,
  },
  {
    to: "/staff/reports",
    label: "Reports",
    icon: AssessmentIcon,
  },
];

export default function StaffLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="staff-layout">
      <aside className="staff-sidebar">
        <div className="staff-logo">BookNest</div>
        <div className="staff-role">Staff account</div>

        <nav className="staff-nav">
          {LINKS.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className="staff-link"
              >
                <Icon className="staff-link-icon" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="staff-logout">
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            Log out
          </Button>
        </div>
      </aside>

      <main className="staff-main">
        <Outlet />
      </main>
    </div>
  );
}