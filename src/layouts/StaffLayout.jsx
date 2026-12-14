import AppLayout from "./AppLayout";
import { STAFF_GROUPS } from "./navigation";

export default function StaffLayout() {
  return <AppLayout role="staff" groups={STAFF_GROUPS} />;
}