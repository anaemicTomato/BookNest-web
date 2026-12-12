import { cardClass, fillHeight } from "./kit";

// A white card for long lists. It fills the screen down to the bottom;
// the toolbar stays on top and only the list underneath scrolls.
export default function ListCard({ toolbar, className = "", children }) {
  return (
    <section className={`${cardClass} flex min-w-0 flex-col overflow-hidden ${fillHeight} ${className}`}>
      <div className="shrink-0 space-y-4 border-b border-[#EEF3F0] p-5 sm:px-6">{toolbar}</div>
      <div className="max-h-[70vh] min-h-[200px] flex-1 overflow-auto lg:max-h-none lg:min-h-0">
        {children}
      </div>
    </section>
  );
}