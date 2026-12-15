import { useEffect, useState } from "react";
import { AlertCircle, Building2, Calendar, CheckCircle2, Mail, User } from "lucide-react";
import { getErrorMessage } from "../api/axiosClient";
import { studentApi } from "../api/studentApi";
import Spinner from "../components/common/Spinner";
import StatusBadge from "../components/common/StatusBadge";
import { useAuth } from "../context/AuthContext";

function toDateInputValue(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toISOString().slice(0, 10);
}

export default function StudentProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    gender: "OTHER",
    dateOfBirth: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const data = await studentApi.getMyProfile();
        if (!active) return;
        setProfile(data);
        setForm({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          phone: data.phone || "",
          gender: data.gender || "OTHER",
          dateOfBirth: toDateInputValue(data.dateOfBirth),
        });
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Failed to load your student profile."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMessage("");

    try {
      const updated = await studentApi.updateMyProfile(form);
      setProfile(updated);
      updateUser({ name: `${updated.firstName} ${updated.lastName}` });
      setSuccessMessage("Your personal details were updated.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update your profile."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Spinner label="Loading your student profile..." />;
  }

  if (!profile) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        {error || "Student profile not found."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <User className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900">
                  {profile.firstName} {profile.lastName}
                </h2>
                <StatusBadge status={profile.status} />
              </div>
              <p className="mt-1 font-mono text-xs font-semibold text-indigo-600">
                {profile.studentId}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>{profile.email}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>
                Enrolled {new Date(profile.enrollmentDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Academic Department Card (Read-only) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-1">
          <div className="flex items-center gap-2 text-slate-900">
            <Building2 className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold">Academic Department</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Managed by your institution’s administration
          </p>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Department</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {profile.department?.name}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Department Code</dt>
              <dd className="mt-0.5 font-mono font-semibold text-indigo-600">
                {profile.department?.code}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Head of Department</dt>
              <dd className="mt-0.5 font-medium text-slate-800">
                {profile.department?.headOfDept || "Unassigned"}
              </dd>
            </div>
          </dl>
        </div>

        {/* Editable Personal Info Form */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900">
            Personal Contact Information
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Keep your name, phone, and date of birth up to date
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  First Name *
                </label>
                <input
                  type="text"
                  name="firstName"
                  required
                  value={form.firstName}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Last Name *
                </label>
                <input
                  type="text"
                  name="lastName"
                  required
                  value={form.lastName}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+1-555-0101"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Gender
                </label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Profile Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
