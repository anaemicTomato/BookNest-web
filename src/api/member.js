import { api } from "./client";

export const getMemberDashboard = () => api("/member/dashboard");
export const getCurrentLoans = () => api("/member/loans");
export const getBorrowRequests = () => api("/member/borrow-requests");
export const getHistory = () => api("/member/history");
export const getLoanStatus = () => api("/member/loan-status");
// A member sends a return request; staff approve it on Issue & Return
export const requestReturn = (loanId) => api(`/member/loans/${loanId}/return-request`, { method: "POST" });
export const cancelBorrowRequest = (requestId) => api(`/member/borrow-requests/${requestId}`, { method: "DELETE" });
export const cancelReturnRequest = (loanId) => api(`/member/loans/${loanId}/return-request`, { method: "DELETE" });