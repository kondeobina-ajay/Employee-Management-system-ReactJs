import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { attendanceWeeklyData } from '@/data/mockData';

export function AttendanceChart() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card">
      <h3 className="mb-4 text-lg font-semibold text-foreground">
        Weekly Attendance
      </h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={attendanceWeeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
            <XAxis
              dataKey="day"
              stroke="hsl(215, 16%, 47%)"
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              stroke="hsl(215, 16%, 47%)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(0, 0%, 100%)',
                border: '1px solid hsl(214, 32%, 91%)',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Bar
              dataKey="present"
              fill="hsl(142, 71%, 45%)"
              radius={[4, 4, 0, 0]}
              name="Present %"
            />
            <Bar
              dataKey="absent"
              fill="hsl(0, 84%, 60%)"
              radius={[4, 4, 0, 0]}
              name="Absent %"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
