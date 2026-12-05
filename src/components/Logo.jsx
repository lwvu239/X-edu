// Logo chữ "X-EduManage"
export default function Logo({ light = false, compact = false }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-extrabold text-white shadow-sm">X</div>
      {!compact && (
        <span className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
          X-Edu<span className="text-blue-600">Manage</span>
        </span>
      )}
    </div>
  );
}
