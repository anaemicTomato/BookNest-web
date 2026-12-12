export default function PageHeader({ icon: Icon, eyebrow, title, subtitle, children }) {
  return (
    <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <div className="mb-2 flex items-center gap-2">
            {Icon && <Icon className="h-4 w-4 text-[#36AA91]" />}
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#36AA91]">{eyebrow}</span>
          </div>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight text-[#203C34]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-[#84968D]">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}