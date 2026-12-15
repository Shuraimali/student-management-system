export default function Spinner({ size = "md", label = "Loading..." }) {
  const sizes = {
    sm: "h-4 w-4 border-2",
    md: "h-7 w-7 border-2",
    lg: "h-10 w-10 border-3",
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-6 text-slate-500">
      <div
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-slate-200 border-t-indigo-600`}
        role="status"
        aria-label={label}
      />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}
