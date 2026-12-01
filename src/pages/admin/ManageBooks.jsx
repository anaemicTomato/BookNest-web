import PageHeader from "../../components/PageHeader";
import BooksManager from "../../components/BooksManager";

// Same screen as the staff's Manage Books, plus Archive, Restore and Delete.
export default function ManageBooks() {
  return (
    <>
      <PageHeader title="Manage Books" subtitle="Add, edit, archive and delete books in the catalog." />
      <BooksManager admin />
    </>
  );
}
