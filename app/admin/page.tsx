import { Admin } from "../../components/admin/Admin";

// Holds nothing private: everything comes from /api/admin, which checks who
// is asking.
export default function AdminPage() {
  return <Admin />;
}
