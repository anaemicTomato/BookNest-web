import AppLayout from "./AppLayout";
import { ADMIN_GROUPS } from "./navigation";

export default function AdminLayout() {
  return <AppLayout role="admin" groups={ADMIN_GROUPS} />;
}