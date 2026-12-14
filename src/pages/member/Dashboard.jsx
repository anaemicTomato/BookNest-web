import { useEffect, useState } from "react";
import { BookOpen, CalendarClock, LayoutDashboard, Sparkles, Wallet } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import BookCover from "../../components/BookCover";
import { EmptyState, ErrorBanner, Pill, Spinner, cardClass } from "../../components/kit";
import BookModal from "../../components/BookModal";
import Toast from "../../components/Toast";
import { useAuth } from "../../auth/AuthContext";
import { getMemberDashboard } from "../../api/member";
import { dueStatus, peso } from "../../utils/loans";

function Stat({ label, value, description, icon: Icon, color }) {
  return (
    <div className={`${cardClass} p-4`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-semibold text-[#71847A]">{label}</p>
          <p className="mt-3 text-[30px] font-extrabold leading-none tracking-tight text-[#203C34]">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
      </div>
      <p className="mt-4 text-[11px] font-medium text-[#9AA9A2]">{description}</p>
    </div>
  );
}

function Panel({ icon: Icon, title, subtitle, children }) {
  return (
    <section className={`${cardClass} overflow-hidden`}>
      <div className="border-b border-[#EEF3F0] px-5 py-5 sm:px-6">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-[#36AA91]" />
          <h2 className="text-[15px] font-extrabold text-[#29463C]">{title}</h2>
        </div>
        <p className="mt-1 text-xs text-[#91A39A]">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null); // the new-arrival book whose modal is open
  const [toast, setToast] = useState(null);

  useEffect(() => {
    getMemberDashboard()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  const firstName = user.fullName.split(" ")[0];

  return (
    <div className="space-y-5">
      <PageHeader
        icon={LayoutDashboard}
        eyebrow="My library"
        title={`Hi, ${firstName}`}
        subtitle="Here is what you have borrowed and what is coming up."
      />

      {error && <ErrorBanner title="Unable to load your dashboard" message={error} />}
      {!data && !error && <Spinner label="Loading your dashboard..." />}

      {data && (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Books borrowed" value={data.borrowed.length} description="Currently on loan" icon={BookOpen} color="bg-emerald-50 text-emerald-600" />
            <Stat label="Due soon" value={data.borrowed.filter((b) => b.daysLeft <= 3).length} description="Due within 3 days" icon={CalendarClock} color="bg-amber-50 text-amber-600" />
            <Stat label="Unpaid fines" value={peso(data.unpaidFines)} description="Pay at the library desk" icon={Wallet} color="bg-red-50 text-red-600" />
          </section>

          <Panel icon={BookOpen} title="Currently borrowed" subtitle="Books you have right now">
            {data.borrowed.length === 0 ? (
              <EmptyState icon={BookOpen} title="Nothing borrowed" text="You have no borrowed books right now." />
            ) : (
              <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6 min-[1300px]:grid-cols-3">
                {data.borrowed.map((book) => {
                  const status = dueStatus(book.daysLeft);
                  return (
                    <div key={book.id} className="flex items-center gap-4 rounded-xl border border-[#E8EFEB] p-3">
                      <BookCover seed={book.id} width={48} height={64} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#405B50]">{book.title}</p>
                        <p className="truncate text-xs text-[#91A39A]">{book.author}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#71847A]">Due {book.dueDate}</span>
                          <Pill tone={status.color}>{status.label}</Pill>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          <Panel icon={Sparkles} title="New arrivals" subtitle="Recently added to the catalog">
            <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4 sm:p-6 lg:grid-cols-6">
              {data.newArrivals.map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setOpenId(book.id)}
                  title="View book"
                  className="group flex min-w-0 flex-col items-stretch justify-start text-left"
                >
                  <BookCover seed={book.id} height={130} />
                  <p className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-[#29463C] group-hover:text-[#269A7E]">{book.title}</p>
                  <p className="truncate text-xs text-[#91A39A]">{book.author}</p>
                </button>
              ))}
            </div>
          </Panel>
        </>
      )}

      {openId !== null && (
        <BookModal key={openId} bookId={openId} onClose={() => setOpenId(null)} onToast={setToast} />
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}