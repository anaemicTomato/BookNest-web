import AppLayout from "./AppLayout";
import { MEMBER_GROUPS } from "./navigation";

export default function MemberLayout() {
  return <AppLayout role="member" groups={MEMBER_GROUPS} />;
}