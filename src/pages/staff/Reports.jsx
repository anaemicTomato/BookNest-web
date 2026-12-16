import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, ArrowLeftRight, ChartNoAxesCombined, FileDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageHeader from "../../components/PageHeader";
import { ErrorBanner, Pill, Spinner, cardClass, inputClass, outlineBtn, primaryBtn } from "../../components/kit";
import { useAuth } from "../../auth/AuthContext";
import ReportPreviewModal from "../../components/ReportPreviewModal";
import { buildReportPdf } from "../../utils/reportPdf";
import { getActiveLoansReport, getOverdueReport, getPopularReport } from "../../api/staff";

const isoDay = (d) => d.toISOString().slice(0, 10);

// "Maria Santos" -> "Maria S."
const shortName = (name) => {
  const parts = name.trim().split(" ");
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : name;
};

// Three cards of equal height that reach the bottom of the screen (desktop)
const reportHeight = "min-[1200px]:h-[calc(100vh-20.5rem)] min-[1200px]:min-h-[380px]";

function ReportCard({ title, subtitle, icon: Icon, tone, isEmpty, empty, children }) {
  return (
    <section className={`${cardClass} flex min-w-0 flex-col overflow-hidden ${reportHeight}`}>
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#EEF3F0] px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-extrabold text-[#29463C]">{title}</h2>
          <p className="mt-0.5 truncate text-xs text-[#91A39A]">{subtitle}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
      </div>

      <div className="max-h-[60vh] min-h-0 flex-1 overflow-y-auto min-[1200px]:max-h-none">
        {isEmpty ? <p className="px-5 py-10 text-center text-sm text-[#91A39A]">{empty}</p> : children}
      </div>
    </section>
  );
}

function Row({ name, detail, children }) {
  return (
    <li className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[#FAFCFB]">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[#405B50]">{name}</p>
        <p className="truncate text-xs text-[#91A39A]">{detail}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </li>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const { user } = useAuth();
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return isoDay(d);
  });
  const [to, setTo] = useState(() => isoDay(new Date()));
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [preview, setPreview] = useState(null); // { doc, filename } while the PDF preview is open

  useEffect(() => {
    let ignore = false;
    Promise.all([getActiveLoansReport(), getOverdueReport(), getPopularReport(from, to)])
      .then(([active, overdue, popular]) => {
        if (ignore) return;
        setData({ active, overdue, popular, from, to });
        setData({ active, overdue, popular, from, to });
        setError("");
        // the first load happens by itself; only the Generate button gives feedback
        if (reloadKey > 0) toast.success("Report generated.");
      })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
    // from and to are read when "Generate report" bumps reloadKey, not on every keystroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  const generate = () => setReloadKey((key) => key + 1);
  const topCount = data?.popular[0]?.timesBorrowed ?? 1;

  return (
    <div className="space-y-5">
      <PageHeader icon={ChartNoAxesCombined} eyebrow="Administration" title="Reports & analytics" subtitle="Generate reports for a date range." />

      {/* DATE RANGE */}
      <div className={`${cardClass} flex flex-wrap items-center gap-x-6 gap-y-3 p-4 print:hidden`}>
        <div className="flex items-center gap-3">
          <label htmlFor="r-from" className="text-xs font-semibold text-[#2e5e82]">From</label>
          <Input id="r-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} w-44`} />
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="r-to" className="text-xs font-semibold text-[#2e5e82]">To</label>
          <Input id="r-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputClass} w-44`} />
        </div>

        <div className="ml-auto flex flex-wrap gap-2">
          <Button onClick={generate} className={`h-10 px-5 text-sm ${primaryBtn}`}>Generate report</Button>
          <Button
            variant="outline"
            disabled={!data}
            onClick={() => setPreview(buildReportPdf({ data, from: data.from, to: data.to, generatedBy: `${user.fullName} (${user.role})` }))}
            className={`h-10 gap-2 px-4 text-sm ${outlineBtn}`}
          >
            <FileDown className="h-4 w-4" />Export PDF
          </Button>
        </div>
      </div>

      {error && <ErrorBanner title="Unable to load reports" message={error} />}
      {!data && !error && <Spinner label="Generating report..." />}

      {data && (
        <div className="grid grid-cols-1 gap-4 min-[1200px]:grid-cols-3">
          <ReportCard
            title="Active loans"
            subtitle="Currently borrowed books"
            icon={ArrowLeftRight}
            tone="bg-emerald-50 text-emerald-600"
            isEmpty={data.active.length === 0}
            empty="No active loans."
          >
            <ul className="divide-y divide-[#EEF3F0]">
              {data.active.map((r) => (
                <Row key={r.loanId} name={shortName(r.member)} detail={r.title}>
                  <span className="text-xs font-semibold text-[#71847A]">
                    Due {r.dueDate.replace(/, \d{4}$/, "")}
                  </span>
                </Row>
              ))}
            </ul>
          </ReportCard>

          <ReportCard
            title="Overdue books"
            subtitle="Past their due date"
            icon={AlertTriangle}
            tone="bg-red-50 text-red-600"
            isEmpty={data.overdue.length === 0}
            empty="Nothing is overdue."
          >
            <ul className="divide-y divide-[#EEF3F0]">
              {data.overdue.map((r) => (
                <Row key={r.loanId} name={shortName(r.member)} detail={r.title}>
                  <Pill tone={r.daysLate >= 2 ? "danger" : "warning"}>
                    {r.daysLate} {r.daysLate === 1 ? "day" : "days"}
                  </Pill>
                </Row>
              ))}
            </ul>
          </ReportCard>

          <ReportCard
            title="Popular books"
            subtitle="Most borrowed in this range"
            icon={TrendingUp}
            tone="bg-amber-50 text-amber-600"
            isEmpty={data.popular.length === 0}
            empty="No loans in this date range."
          >
            <div className="space-y-5 p-5">
              {data.popular.map((b) => (
                <div key={b.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="truncate text-xs font-semibold text-[#536B61]">{b.title}</span>
                    <span className="text-xs font-extrabold tabular-nums text-[#29463C]">{b.timesBorrowed}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#EDF4F0]">
                    <div
                      className="h-full rounded-full bg-[#4BC3A8] transition-all duration-500"
                      style={{ width: `${(b.timesBorrowed / topCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </ReportCard>
        </div>
      )}

      {preview && <ReportPreviewModal report={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}