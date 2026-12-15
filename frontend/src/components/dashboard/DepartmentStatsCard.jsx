import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";

export default function DepartmentStatsCard({ departments = [], totalStudents = 0 }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Students by Department
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribution across academic departments
          </p>
        </div>
        <Link
          to="/departments"
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          Manage →
        </Link>
      </div>

      {departments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Building2 className="h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No departments yet
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            Create a department to start tracking student distribution.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {departments.map((dept) => {
            const percentage =
              totalStudents > 0
                ? Math.round((dept.studentCount / totalStudents) * 100)
                : 0;

            return (
              <div key={dept.id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                      {dept.code}
                    </span>
                    <span className="font-medium text-slate-800">{dept.name}</span>
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {dept.studentCount} ({percentage}%)
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
