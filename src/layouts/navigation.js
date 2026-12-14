import {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  ClipboardList,
  ArrowLeftRight,
  UsersRound,
  UserRoundCog,
  ChartNoAxesCombined,
} from "lucide-react";

export const MEMBER_GROUPS = [
  {
    section: "OVERVIEW",
    items: [{ to: "/member", label: "Dashboard", icon: LayoutDashboard, end: true }],
  },
  {
    section: "LIBRARY",
    items: [{ to: "/member/catalog", label: "Catalog", icon: BookOpen }],
  },
  {
    section: "MY ACCOUNT",
    items: [
      { to: "/member/my-books", label: "My Books", icon: Bookmark },
      { to: "/member/loan-status", label: "Borrow Status", icon: ClipboardList },
    ],
  },
];

export const STAFF_GROUPS = [
  {
    section: "OVERVIEW",
    items: [{ to: "/staff", label: "Dashboard", icon: LayoutDashboard, end: true }],
  },
  {
    section: "LIBRARY OPERATIONS",
    items: [
      { to: "/staff/issue-return", label: "Issue & Return", icon: ArrowLeftRight },
      { to: "/staff/members", label: "Members", icon: UsersRound },
      { to: "/staff/manage-books", label: "Book Management", icon: BookOpen },
    ],
  },
  {
    section: "INSIGHTS",
    items: [{ to: "/staff/reports", label: "Reports & Analytics", icon: ChartNoAxesCombined }],
  },
];

export const ADMIN_GROUPS = [
  {
    section: "OVERVIEW",
    items: [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true }],
  },
  {
    section: "LIBRARY OPERATIONS",
    items: [
      { to: "/admin/issue-return", label: "Issue & Return", icon: ArrowLeftRight },
      { to: "/admin/members", label: "Members", icon: UsersRound },
      { to: "/admin/books", label: "Book Management", icon: BookOpen },
    ],
  },
  {
    section: "ADMINISTRATION",
    items: [
      { to: "/admin/staff", label: "Staff Management", icon: UserRoundCog },
      { to: "/admin/reports", label: "Reports & Analytics", icon: ChartNoAxesCombined },
    ],
  },
];