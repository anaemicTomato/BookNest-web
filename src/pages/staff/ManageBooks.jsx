import PageHeader from "../../components/PageHeader";
import BooksManager from "../../components/BooksManager";

export default function ManageBooks() {
  return (
    <>
      <PageHeader title="Manage Books" subtitle="Add and edit books in the catalog." />
      <BooksManager />
    </>
  );
}
