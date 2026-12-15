import { useEffect, useState } from "react";
import { AlertCircle, Building2, GraduationCap, UserCheck, Users } from "lucide-react";
import { getErrorMessage } from "../api/axiosClient";
import { dashboardApi } from "../api/dashboardApi";
import Spinner from "../components/common/Spinner";
import StatCard from "../components/common/StatCard";
import DepartmentStatsCard from "../components/dashboard/DepartmentStatsCard";
import RecentStudentsCard from "../components/dashboard/RecentStudentsCard";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await dashboardApi.getStats();
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load dashboard statistics."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <Spinner label="Loading dashboard metrics..." />;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="h-4 w-4" />
          <span>Unable to load dashboard</span>
        </div>
        <p className="mt-1">{error}</p>
        <button
          type="button"
          onClick={fetchStats}
          className="mt-3 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const summary = stats?.summary || {};
  const totalStudents = summary.totalStudents || 0;
  const totalDepartments = summary.totalDepartments || 0;
  const activeStudents = summary.activeStudents || 0;
  const graduatedStudents = summary.graduatedStudents || 0;
  const inactiveStudents = summary.inactiveStudents || 0;

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Students"
          value={totalStudents}
          subtitle={`${inactiveStudents} inactive`}
          icon={Users}
          accentClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Total Departments"
          value={totalDepartments}
          subtitle="Active academic units"
          icon={Building2}
          accentClass="bg-sky-50 text-sky-600"
        />
        <StatCard
          title="Active Students"
          value={activeStudents}
          subtitle={
            totalStudents > 0
              ? `${Math.round((activeStudents / totalStudents) * 100)}% of enrollment`
              : "No students yet"
          }
          icon={UserCheck}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Graduated"
          value={graduatedStudents}
          subtitle="Completed programs"
          icon={GraduationCap}
          accentClass="bg-violet-50 text-violet-600"
        />
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <DepartmentStatsCard
            departments={stats?.departmentBreakdown || []}
            totalStudents={totalStudents}
          />
        </div>
        <div className="lg:col-span-2">
          <RecentStudentsCard students={stats?.recentStudents || []} />
        </div>
      </div>
    </div>
  );
}
