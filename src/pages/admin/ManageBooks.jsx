import { Library } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import BooksManager from "../../components/BooksManager";

// Same screen as the staff's Manage Books, plus Archive, Restore and Delete.
export default function ManageBooks() {
  return (
    <div className="space-y-5">
      <PageHeader icon={Library} eyebrow="Library operations" title="Book management" subtitle="Add, edit, archive and delete books in the catalog." />
      <BooksManager admin />
    </div>
  );
}