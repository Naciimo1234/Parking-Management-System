
export default function StatCard({ title, value, subtitle, icon, color }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md duration-300">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-slate-500 text-sm font-medium">{title}</p>
          <h2 className="text-4xl font-bold mt-2 text-slate-800">{value}</h2>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
          )}
        </div>
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${color}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
