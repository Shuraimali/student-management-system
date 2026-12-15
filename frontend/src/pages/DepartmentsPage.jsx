import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Building2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { getErrorMessage } from "../api/axiosClient";
import { departmentApi } from "../api/departmentApi";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Spinner from "../components/common/Spinner";
import DepartmentFormModal from "../components/departments/DepartmentFormModal";
import { useAuth } from "../context/AuthContext";

export default function DepartmentsPage() {
  const { isAdmin } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [deletingDepartment, setDeletingDepartment] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await departmentApi.getAll();
      setDepartments(data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load departments."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  const openCreateModal = () => {
    setEditingDepartment(null);
    setFormError("");
    setFormModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDepartment(dept);
    setFormError("");
    setFormModalOpen(true);
  };

  const handleSaveDepartment = async (payload) => {
    setFormSubmitting(true);
    setFormError("");
    try {
      if (editingDepartment) {
        await departmentApi.update(editingDepartment.id, payload);
      } else {
        await departmentApi.create(payload);
      }
      setFormModalOpen(false);
      await loadDepartments();
    } catch (err) {
      setFormError(getErrorMessage(err, "Failed to save department."));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteDepartment = async () => {
    if (!deletingDepartment) return;
    setDeleteSubmitting(true);
    setError("");
    try {
      await departmentApi.remove(deletingDepartment.id);
      setDeletingDepartment(null);
      await loadDepartments();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete department."));
      setDeletingDepartment(null);
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header action bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Academic Departments ({departments.length})
          </h2>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? "Departments with enrolled students cannot be deleted until students are reassigned."
              : "Browse academic departments and department heads across the institution."}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Department</span>
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Spinner label="Loading departments..." />
      ) : departments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
          <Building2 className="h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700">
            No departments created yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Academic departments will appear here once added.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((dept) => {
            const hasStudents = dept.studentCount > 0;
            return (
              <div
                key={dept.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-indigo-700">
                        {dept.code}
                      </span>
                      <h3 className="mt-2 text-base font-semibold text-slate-900">
                        {dept.name}
                      </h3>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(dept)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit department"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingDepartment(dept)}
                          className={`rounded-lg p-1.5 transition ${
                            hasStudents
                              ? "text-slate-300 hover:bg-slate-100 hover:text-slate-500"
                              : "text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          }`}
                          title={
                            hasStudents
                              ? "Department has enrolled students"
                              : "Delete department"
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {dept.description || "No description provided."}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                  <span className="text-slate-500">
                    Head:{" "}
                    <strong className="font-medium text-slate-700">
                      {dept.headOfDept || "Unassigned"}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                    <Users className="h-3.5 w-3.5 text-slate-500" />
                    {dept.studentCount} {dept.studentCount === 1 ? "student" : "students"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isAdmin && (
        <>
          <DepartmentFormModal
            isOpen={formModalOpen}
            onClose={() => setFormModalOpen(false)}
            onSubmit={handleSaveDepartment}
            department={editingDepartment}
            submitting={formSubmitting}
            serverError={formError}
          />

          <ConfirmDialog
            isOpen={Boolean(deletingDepartment)}
            onClose={() => setDeletingDepartment(null)}
            onConfirm={handleDeleteDepartment}
            title="Delete Department"
            message={
              deletingDepartment
                ? deletingDepartment.studentCount > 0
                  ? `"${deletingDepartment.name}" currently has ${deletingDepartment.studentCount} enrolled student(s). Attempting to delete will be blocked until those students are reassigned.`
                  : `Are you sure you want to delete "${deletingDepartment.name}" (${deletingDepartment.code})?`
                : ""
            }
            isSubmitting={deleteSubmitting}
          />
        </>
      )}
    </div>
  );
}
