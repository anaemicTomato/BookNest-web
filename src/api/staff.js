import { api } from "./client";

const qs = (search) => (search ? `?search=${encodeURIComponent(search)}` : "");

// Dashboard
export const getStaffDashboard = () => api("/staff/dashboard");

// Issue / Return
export const getStaffMembers = (search) => api(`/staff/members${qs(search)}`);
export const searchBooksToIssue = (search) => api(`/staff/books${qs(search)}`);
export const issueBook = (userId, bookId) =>
  api("/staff/loans", { method: "POST", body: { userId, bookId } });
export const getOpenLoans = (search) => api(`/staff/loans${qs(search)}`);
export const returnLoan = (loanId) =>
  api(`/staff/loans/${loanId}/return`, { method: "POST" });
export const payFine = (fineId) =>
  api(`/staff/fines/${fineId}/pay`, { method: "POST" });

// Manage Books
export const getAllBooks = (search) => api(`/staff/books/all${qs(search)}`);
export const addBook = (book) => api("/staff/books", { method: "POST", body: book });
export const updateBook = (id, book) =>
  api(`/staff/books/${id}`, { method: "PUT", body: book });

// Members
export const setMemberActive = (id, isActive) =>
  api(`/staff/members/${id}/active`, { method: "PUT", body: { isActive } });

// Reports
export const getActiveLoansReport = () => api("/staff/reports/active-loans");
export const getOverdueReport = () => api("/staff/reports/overdue");
export const getPopularReport = (from, to) => {
  const p = new URLSearchParams();
  if (from) p.set("from", from);
  if (to) p.set("to", to);
  const q = p.toString();
  return api(`/staff/reports/popular${q ? `?${q}` : ""}`);
};

// Borrow / return requests sent by members (type = "borrow" | "return")
export const getRequestCounts = () => api("/staff/requests/counts");
export const getRequests = (type) => api(`/staff/requests?type=${type}`);
export const approveRequests = (requestIds) =>
  api("/staff/requests/approve", { method: "POST", body: { requestIds } });

// Loan settings: fine per day, books per member, loan days
export const getSettings = () => api("/staff/settings");
export const saveSettings = (body) => api("/staff/settings", { method: "PUT", body });

// Book categories (Book Management -> Edit categories)
export const addCategory = (name) => api("/staff/categories", { method: "POST", body: { name } });
export const renameCategory = (id, name) => api(`/staff/categories/${id}`, { method: "PUT", body: { name } });
export const deleteCategory = (id) => api(`/staff/categories/${id}`, { method: "DELETE" });

// Members: add and edit (staff and admin)
export const createMember = (body) => api("/staff/members", { method: "POST", body });
export const updateMember = (id, body) => api(`/staff/members/${id}`, { method: "PUT", body });
