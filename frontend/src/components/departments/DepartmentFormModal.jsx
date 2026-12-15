import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import Modal from "../common/Modal";

const INITIAL_FORM = {
  code: "",
  name: "",
  headOfDept: "",
  description: "",
};

export default function DepartmentFormModal({
  isOpen,
  onClose,
  onSubmit,
  department,
  submitting = false,
  serverError = "",
}) {
  const [form, setForm] = useState(INITIAL_FORM);

  useEffect(() => {
    if (!isOpen) return;

    if (department) {
      setForm({
        code: department.code || "",
        name: department.name || "",
        headOfDept: department.headOfDept || "",
        description: department.description || "",
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [isOpen, department]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={department ? "Edit Department" : "Add Department"}
      subtitle={
        department
          ? `Updating ${department.name} (${department.code})`
          : "Create a new academic department for student enrollment"
      }
      maxWidth="max-w-lg"
    >
      {serverError && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Code *
            </label>
            <input
              type="text"
              name="code"
              required
              maxLength={16}
              value={form.code}
              onChange={handleChange}
              placeholder="CS"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Department Name *
            </label>
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Computer Science"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Head of Department
          </label>
          <input
            type="text"
            name="headOfDept"
            value={form.headOfDept}
            onChange={handleChange}
            placeholder="Dr. Ada Lovelace"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Description
          </label>
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="Brief overview of programs and focus areas..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : department
                ? "Save Changes"
                : "Create Department"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
