import { Library } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import BooksManager from "../../components/BooksManager";

export default function ManageBooks() {
  return (
    <div className="space-y-5">
      <PageHeader icon={Library} eyebrow="Library operations" title="Manage books" subtitle="Add and edit books in the catalog." />
      <BooksManager />
    </div>
  );
}