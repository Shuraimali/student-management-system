import { Link } from "react-router-dom";
import { Users } from "lucide-react";
import StatusBadge from "../common/StatusBadge";

export default function RecentStudentsCard({ students = [] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recently Registered Students
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Latest 5 student enrollments
          </p>
        </div>
        <Link
          to="/students"
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          View all →
        </Link>
      </div>

      {students.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <Users className="h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No students registered yet
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            Add your first student from the Students page.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Enrolled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-slate-900">
                      {student.firstName} {student.lastName}
                    </div>
                    <div className="text-xs text-slate-500">{student.email}</div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                    {student.studentId}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {student.department?.name || "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={student.status} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {new Date(student.enrollmentDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
