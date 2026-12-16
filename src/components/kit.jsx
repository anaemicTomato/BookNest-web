import { useState } from "react";
import { AlertCircle, AlertTriangle, Search, X, ChevronDown, Eye, EyeOff, Info, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const cardClass =
  "rounded-xl border border-[#E8EFEB] bg-white shadow-[0_2px_12px_rgba(30,70,55,0.04)]";
export const inputClass =
  "h-10 rounded-lg border-[#CBDAD2] bg-white text-sm text-[#172B32] shadow-none placeholder:text-[#A5B3AE] hover:border-[#9FCDBE] focus-visible:border-[#36AA91] focus-visible:ring-4 focus-visible:ring-[#4BC3A8]/15";
export const selectClass = `${inputClass} w-full border px-3 outline-none`;
export const primaryBtn =
  "rounded-lg bg-gradient-to-r from-[#5ad1b3] to-[#4ac7b6] font-bold text-white shadow-md shadow-[#4BC3A8]/20 transition-all hover:from-[#42B99F] hover:to-[#299A80] disabled:opacity-60";
export const outlineBtn =
  "rounded-lg border-[#CBDAD2] bg-white text-xs font-bold text-[#526A60] shadow-none hover:bg-[#F0F8F4] hover:text-[#269A7E]";
export const dangerBtn = "rounded-lg bg-red-600 font-bold text-white hover:bg-red-700";
export const dangerOutlineBtn =
  "rounded-lg border-red-200 bg-white text-xs font-bold text-red-600 shadow-none hover:bg-red-50 hover:text-red-700";
export const thClass =
  "sticky top-0 z-10 bg-[#F8FAF9] px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-[#91A39A]";
export const pickRow = (on) =>
  `flex w-full items-center gap-3 border-b border-[#EEF3F0] px-5 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    on ? "bg-[#F0F8F4]" : "hover:bg-[#FAFCFB]"
  }`;
export const fillHeight = "lg:h-[calc(100vh-15rem)] lg:min-h-[440px]";

const TONES = {
  success: "bg-emerald-50 text-emerald-700",
  info: "bg-sky-50 text-sky-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-600",
  violet: "bg-violet-50 text-violet-700",
  neutral: "bg-[#F0F3F1] text-[#71847A]",
};
TONES.error = TONES.danger; // MUI color names still work
TONES.default = TONES.neutral;

const NOTICE_TONES = {
  warning: { box: "border-amber-100 bg-amber-50 text-amber-800", icon: AlertTriangle },
  info: { box: "border-sky-100 bg-sky-50 text-sky-800", icon: Info },
  success: { box: "border-emerald-100 bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
};

export function Notice({ tone = "warning", children }) {
  const { box, icon: Icon } = NOTICE_TONES[tone];
  return (
    <div className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${box}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
export function Pill({ tone = "neutral", children }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold ${TONES[tone] ?? TONES.neutral}`}>
      {children}
    </span>
  );
}

export function Field({ id, label, hint, className = "", children }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor={id} className="text-sm font-semibold text-[#2e5e82]">{label}</Label>
      {children}
      {hint && <p className="text-[11px] text-[#91A39A]">{hint}</p>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder }) {
  return (
    <div className="group relative w-full sm:max-w-sm">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AADA6] transition-colors group-focus-within:text-[#36AA91]" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass} pl-10 ${value ? "pr-9" : ""}`}
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9AADA6] hover:text-[#36AA91]">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

// options: [{ key, label, count? }]
// size="lg" makes the tabs a bit bigger (used on Issue & Return)
export function FilterTabs({ options, value, onChange, size = "md" }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            onClick={() => onChange(o.key)}
            className={`rounded-lg font-bold transition-colors ${size === "lg" ? "px-6 py-2.5 text-sm" : "px-3 py-1.5 text-xs"} ${
              on ? "bg-[#58ccb2] text-white shadow-sm" : "bg-[#F0F8F4] text-[#71847A] hover:text-[#269A7E]"
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className="ml-1.5 opacity-70">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Initials({ name = "", small = false }) {
  const parts = name.trim().split(/\s+/);

  const text = parts.length > 1
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : parts[0]?.[0]?.toUpperCase() || "?";
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#70c0ba] to-[#5da8b8] font-extrabold text-white shadow-md shadow-[#4BC3A8]/20 ${small ? "h-9 w-9 text-[11px]" : "h-10 w-10 text-xs"}`}>
      {text}
    </div>
  );
}

export function Spinner({ label }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#DCEDE5] border-t-[#36AA91]" />
      {label && <p className="text-sm font-medium text-[#84968D]">{label}</p>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="px-6 py-14 text-center">
      <Icon className="mx-auto h-8 w-8 text-[#C1D3CA]" />
      <p className="mt-3 text-sm font-bold text-[#526A60]">{title}</p>
      {text && <p className="mt-1 text-xs text-[#91A39A]">{text}</p>}
    </div>
  );
}

export function ErrorBanner({ title, message }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      <div>
        {title && <p className="font-bold">{title}</p>}
        <p className={title ? "mt-1" : ""}>{message}</p>
      </div>
    </div>
  );
}

// Input with a leading icon. type="password" also gets a show/hide toggle.
export function IconInput({ icon: Icon, type = "text", className = "", ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="group relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8FA39A] transition-colors group-focus-within:text-[#36AA91]" />
      <Input
        {...props}
        type={isPassword && show ? "text" : type}
        className={`${inputClass} h-11 pl-10 ${isPassword ? "pr-10" : ""} ${className}`}
      />
      {isPassword && (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA39A] hover:text-[#36AA91]"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      )}
    </div>
  );
}

// Native select with a leading icon and a chevron.
export function IconSelect({ icon: Icon, children, ...props }) {
  return (
    <div className="group relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8FA39A] transition-colors group-focus-within:text-[#36AA91]" />
      <select {...props} className={`${inputClass} h-11 w-full appearance-none border pl-10 pr-9 outline-none`}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8FA39A]" />
    </div>
  );
}