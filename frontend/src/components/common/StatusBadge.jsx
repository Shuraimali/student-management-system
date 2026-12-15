const STATUS_STYLES = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  GRADUATED: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  INACTIVE: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

const STATUS_LABELS = {
  ACTIVE: "Active",
  GRADUATED: "Graduated",
  INACTIVE: "Inactive",
};

export default function StatusBadge({ status }) {
  const badgeStyle =
    STATUS_STYLES[status] || "bg-slate-100 text-slate-700 ring-slate-600/20";
  const label = STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeStyle}`}
    >
      {label}
    </span>
  );
}
