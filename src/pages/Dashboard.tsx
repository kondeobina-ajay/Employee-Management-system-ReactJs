import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { HiringTrendChart } from '@/components/dashboard/HiringTrendChart';
import { DepartmentChart } from '@/components/dashboard/DepartmentChart';
import { AttendanceChart } from '@/components/dashboard/AttendanceChart';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { mockDashboardStats } from '@/data/mockData';
import { Users, UserCheck, Building2, UserPlus, Clock, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const stats = mockDashboardStats;

  return (
    <DashboardLayout title="Dashboard" subtitle="Welcome back! Here's an overview of your organization.">
      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees}
          change="+12% from last month"
          changeType="positive"
          icon={Users}
        />
        <StatCard
          title="Active Employees"
          value={stats.activeEmployees}
          change="80% of total"
          changeType="neutral"
          icon={UserCheck}
          iconColor="text-success"
        />
        <StatCard
          title="Departments"
          value={stats.departments}
          icon={Building2}
          iconColor="text-accent"
        />
        <StatCard
          title="New Hires"
          value={stats.newHiresThisMonth}
          change="This month"
          changeType="neutral"
          icon={UserPlus}
          iconColor="text-warning"
        />
        <StatCard
          title="Attendance Rate"
          value={`${stats.attendanceRate}%`}
          change="+2.5% from last week"
          changeType="positive"
          icon={Clock}
          iconColor="text-primary"
        />
        <StatCard
          title="Avg. Salary"
          value={`$${(stats.avgSalary / 1000).toFixed(1)}K`}
          change="Annual"
          changeType="neutral"
          icon={DollarSign}
          iconColor="text-success"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <HiringTrendChart />
        <DepartmentChart />
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AttendanceChart />
        <RecentActivity />
      </div>
    </DashboardLayout>
  );
}
