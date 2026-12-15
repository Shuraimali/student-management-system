import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { getErrorMessage } from "../api/axiosClient";
import { departmentApi } from "../api/departmentApi";
import { studentApi } from "../api/studentApi";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Spinner from "../components/common/Spinner";
import StatusBadge from "../components/common/StatusBadge";
import StudentFormModal from "../components/students/StudentFormModal";
import { useDebounce } from "../hooks/useDebounce";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Modal state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete confirmation state
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const loadDepartments = useCallback(async () => {
    try {
      const data = await departmentApi.getAll();
      setDepartments(data);
    } catch {
      // Errors on student load will surface cleanly
    }
  }, []);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await studentApi.getAll({
        search: debouncedSearch,
        departmentId: selectedDepartment,
        status: selectedStatus,
      });
      setStudents(data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load students."));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedDepartment, selectedStatus]);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const openCreateModal = () => {
    setEditingStudent(null);
    setFormError("");
    setFormModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setFormError("");
    setFormModalOpen(true);
  };

  const handleSaveStudent = async (payload) => {
    setFormSubmitting(true);
    setFormError("");
    try {
      if (editingStudent) {
        await studentApi.update(editingStudent.id, payload);
      } else {
        await studentApi.create(payload);
      }
      setFormModalOpen(false);
      await loadStudents();
    } catch (err) {
      setFormError(getErrorMessage(err, "Failed to save student."));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteStudent = async () => {
    if (!deletingStudent) return;
    setDeleteSubmitting(true);
    try {
      await studentApi.remove(deletingStudent.id);
      setDeletingStudent(null);
      await loadStudents();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete student."));
      setDeletingStudent(null);
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar: Search, Filters & Register Button */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, student ID, or email..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            aria-label="Filter by department"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="GRADUATED">Graduated</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={departments.length === 0}
          title={
            departments.length === 0
              ? "Create at least one department before registering students"
              : "Register a new student"
          }
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span>Register Student</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Students Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <Spinner label="Loading students..." />
        ) : students.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <Users className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-base font-semibold text-slate-700">
              No matching students found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your filters or register a new student.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Student ID</th>
                  <th className="px-5 py-3.5">Name & Email</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Portal Access</th>
                  <th className="px-5 py-3.5">Enrolled</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-indigo-600">
                      {student.studentId}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-900">
                        {student.firstName} {student.lastName}
                      </div>
                      <div className="text-xs text-slate-500">{student.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        <span className="font-mono font-semibold text-slate-900">
                          {student.department?.code}
                        </span>
                        <span>{student.department?.name}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {student.phone || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={student.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          student.user
                            ? "bg-sky-50 text-sky-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {student.user ? "Enabled" : "Record Only"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {new Date(student.enrollmentDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(student)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit student"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingStudent(student)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete student"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <StudentFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        onSubmit={handleSaveStudent}
        student={editingStudent}
        departments={departments}
        submitting={formSubmitting}
        serverError={formError}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingStudent)}
        onClose={() => setDeletingStudent(null)}
        onConfirm={handleDeleteStudent}
        title="Delete Student"
        message={
          deletingStudent
            ? `Are you sure you want to remove ${deletingStudent.firstName} ${deletingStudent.lastName} (${deletingStudent.studentId})? This action cannot be undone.`
            : ""
        }
        isSubmitting={deleteSubmitting}
      />
    </div>
  );
}
