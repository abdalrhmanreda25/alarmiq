import { Inbox } from "../../components/Inbox";

// Holds nothing private: the messages come from /api/admin, which checks who
// is asking.
export default function AdminPage() {
  return <Inbox />;
}
