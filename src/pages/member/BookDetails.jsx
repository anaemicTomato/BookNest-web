import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, BookmarkPlus, BookOpen, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "../../components/PageHeader";
import BookCover from "../../components/BookCover";
import Toast from "../../components/Toast";
import { ErrorBanner, Notice, Pill, Spinner, cardClass, outlineBtn, primaryBtn } from "../../components/kit";
import { borrowBook, getBook, reserveBook } from "../../api/books";

export default function BookDetails() {
  const { bookId } = useParams();
  // Opened from the dashboard's "New arrivals"? Then the back button goes back there.
  const location = useLocation();
  const backTo =
    location.state?.from === "dashboard"
      ? { to: "/member", label: "Back to dashboard" }
      : { to: "/member/catalog", label: "Back to catalog" };

  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [reloadKey, setReloadKey] = useState(0); // change it to fetch the book again

  useEffect(() => {
    let ignore = false;
    getBook(bookId)
      .then((data) => {
        if (ignore) return;
        setBook(data);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [bookId, reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  async function run(action) {
    setBusy(true);
    try {
      const res = await action(book.id);
      setToast({ message: res.message, severity: "success" });
    } catch (err) {
      setToast({ message: err.message, severity: "error" });
    } finally {
      setBusy(false);
      reload(); // refresh, so the buttons match what the server now says
    }
  }

  const backLink = (
    <Link
      to={backTo.to}
      className={`inline-flex h-10 items-center gap-2 border px-4 ${outlineBtn}`}
    >
      <ArrowLeft className="h-4 w-4" />
      {backTo.label}
    </Link>
  );

  if (error && !book) {
    return (
      <div className="space-y-5">
        <PageHeader icon={BookOpen} eyebrow="Library" title="Book details" />
        <ErrorBanner title="Unable to load this book" message={error} />
        <div>{backLink}</div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="space-y-5">
        <PageHeader icon={BookOpen} eyebrow="Library" title="Book details" />
        <Spinner label="Loading book..." />
      </div>
    );
  }

  // which message and button to show
  let action;
  if (book.hasLoan) {
    action = <Notice tone="info">You currently have this book. Return it from My Books.</Notice>;
  } else if (book.canBorrow) {
    action = (
      <>
        {book.hasReservation && <Notice tone="success">Your reserved copy is ready. Borrow it now.</Notice>}
        <Button disabled={busy} onClick={() => run(borrowBook)} className={`h-11 gap-2 px-6 text-sm ${primaryBtn}`}>
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <BookOpen className="h-4 w-4" />}
          Borrow book
        </Button>
      </>
    );
  } else if (book.hasReservation) {
    action = <Notice>You are on the waiting list for this book.</Notice>;
  } else {
    action = (
      <>
        <Notice>No copy is available right now. Reserve it and you will be next in line when one comes back.</Notice>
        <Button disabled={busy} onClick={() => run(reserveBook)} className={`h-11 gap-2 px-6 text-sm ${primaryBtn}`}>
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <BookmarkPlus className="h-4 w-4" />}
          Reserve book
        </Button>
      </>
    );
  }

  const facts = [
    ["Category", book.category],
    ["ISBN", book.isbn],
    ["Copies", `${book.availableCopies} of ${book.totalCopies} available`],
  ];

  return (
    <div className="space-y-5">
      <PageHeader icon={BookOpen} eyebrow="Library" title={book.title} subtitle={`Catalog / ${book.title}`} />

      <section className={`${cardClass} grid gap-8 p-6 sm:p-8 md:grid-cols-[250px_minmax(0,1fr)]`}>
        <div className="mx-auto w-full max-w-[250px] md:mx-0">
          <BookCover seed={book.id} width="100%" height={340} />
        </div>

        <div className="min-w-0 space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-[#203C34]">{book.title}</h2>
            <p className="mb-3 mt-1 text-sm text-[#84968D]">{book.author}</p>
            <Pill tone={book.canBorrow ? "success" : "danger"}>{book.canBorrow ? "Available" : "No copy available"}</Pill>
          </div>

          <dl className="divide-y divide-[#EEF3F0] overflow-hidden rounded-xl border border-[#E8EFEB]">
            {facts.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4 px-4 py-3 text-sm odd:bg-[#FAFCFB]">
                <dt className="text-xs font-semibold text-[#91A39A]">{label}</dt>
                <dd className="font-semibold text-[#405B50]">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="space-y-3">{action}</div>
          <div>{backLink}</div>
        </div>
      </section>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}