import { useEffect, useState } from "react";
import { BookOpen, LibraryBig } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import BookCard from "../../components/BookCard";
import CategoryChips from "../../components/CategoryChips";
import BookModal from "../../components/BookModal";
import Toast from "../../components/Toast";
import { EmptyState, ErrorBanner, SearchInput, Spinner, cardClass } from "../../components/kit";
import { getBooks, getCategories } from "../../api/books";

export default function Catalog() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState(""); // the search text, after a short pause
  const [categoryId, setCategoryId] = useState(null);
  const [books, setBooks] = useState(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null); // the book whose modal is open
  const [toast, setToast] = useState(null);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

  // wait 300ms after typing stops, so we don't call the API on every key press
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let ignore = false;
    getBooks({ search: query, categoryId })
      .then((data) => {
        if (!ignore) {
          setBooks(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true; // a newer search replaced this one
    };
  }, [query, categoryId]);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={LibraryBig}
        eyebrow="Library"
        title="Catalog"
        subtitle="Search the library and open a book to request it or reserve it."
      />

      <div className={`${cardClass} space-y-4 p-5`}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search by title, author or ISBN" />
        <CategoryChips categories={categories} value={categoryId} onChange={setCategoryId} />
      </div>

      {error && <ErrorBanner title="Unable to load the catalog" message={error} />}
      {!books && !error && <Spinner label="Loading books..." />}

      {books && books.length === 0 && (
        <div className={cardClass}>
          <EmptyState icon={BookOpen} title="No books match your search" text="Try a different title, author or category." />
        </div>
      )}

      {books && books.length > 0 && (
        <>
          <p className="text-xs font-semibold text-[#91A39A]">
            {books.length} {books.length === 1 ? "book" : "books"}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 min-[1400px]:grid-cols-5 min-[1700px]:grid-cols-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} onOpen={(b) => setOpenId(b.id)} />
            ))}
          </div>
        </>
      )}

      {openId !== null && (
        <BookModal
          key={openId}
          bookId={openId}
          onClose={() => setOpenId(null)}
          onToast={(t) => {
            setToast(t);
            // availability may have changed after a reserve
            getBooks({ search: query, categoryId }).then(setBooks).catch(() => {});
          }}
        />
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}