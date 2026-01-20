import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  exportEmployeesToExcel,
  exportAttendanceToExcel,
  exportDepartmentsToExcel,
  exportToPDF,
  generateEmployeesPDFContent,
  generateAttendancePDFContent,
} from '@/utils/exportUtils';
import { toast } from '@/hooks/use-toast';
import { FileSpreadsheet, FileText, Users, CalendarCheck, Building2, DollarSign } from 'lucide-react';

export default function Reports() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fetch API data
  useEffect(() => {
    fetch('https://localhost:7294/api/Reports/all')
      .then(res => res.json())
      .then(json => {
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="p-4">Loading reports...</p>;
  if (!data) return <p className="p-4">Failed to load data.</p>;

  // Now keep the same reports structure as before
  const reports = [
    {
      id: 'employee-directory',
      title: 'Employee Directory',
      description: 'Complete list of all employees with their details, positions, and contact information.',
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      exportCSV: () => exportEmployeesToExcel(data.employees),
      exportPDF: () => exportToPDF('Employee Directory', generateEmployeesPDFContent(data.employees)),
    },
    {
      id: 'attendance-report',
      title: 'Attendance Report',
      description: 'Daily attendance records including check-in/out times and status.',
      icon: CalendarCheck,
      color: 'text-success',
      bgColor: 'bg-success/10',
      exportCSV: () => exportAttendanceToExcel(data.attendance),
      exportPDF: () => exportToPDF('Attendance Report', generateAttendancePDFContent(data.attendance)),
    },
    {
      id: 'department-summary',
      title: 'Department Summary',
      description: 'Overview of all departments with employee counts and budget allocations.',
      icon: Building2,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      exportCSV: () => exportDepartmentsToExcel(data.departments),
      exportPDF: () => {
        const content = `
          <table>
            <thead>
              <tr><th>Department</th><th>Employees</th><th>Budget</th></tr>
            </thead>
            <tbody>
              ${data.departments.map((d: any) => `
                <tr>
                  <td>${d.name}</td>
                  <td>${d.employeeCount}</td>
                  <td>$${d.budget.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
        exportToPDF('Department Summary', content);
      },
    },
    {
      id: 'salary-report',
      title: 'Salary Report',
      description: 'Comprehensive salary data by employee and department.',
      icon: DollarSign,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      exportCSV: () => {
        const csvData = data.employees.map((emp: any) => ({
          Name: `${emp.firstName} ${emp.lastName}`,
          Department: emp.department,
          Position: emp.position,
          Salary: emp.salary,
        }));
        const headers = Object.keys(csvData[0]);
        const csvContent = [
          headers.join(','),
          ...csvData.map((row: any) => headers.map(h => row[h]).join(',')),
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `salary_report_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
      },
      exportPDF: () => {
        const totalSalary = data.employees.reduce((sum: number, e: any) => sum + e.salary, 0);
        const avgSalary = totalSalary / data.employees.length;

        const content = `
          <div style="margin-bottom: 20px;">
            <p><strong>Total Payroll:</strong> $${totalSalary.toLocaleString()}</p>
            <p><strong>Average Salary:</strong> $${avgSalary.toLocaleString()}</p>
            <p><strong>Total Employees:</strong> ${data.employees.length}</p>
          </div>
          <table>
            <thead>
              <tr><th>Name</th><th>Department</th><th>Position</th><th>Salary</th></tr>
            </thead>
            <tbody>
              ${data.employees.map((e: any) => `
                <tr>
                  <td>${e.firstName} ${e.lastName}</td>
                  <td>${e.department}</td>
                  <td>${e.position}</td>
                  <td>$${e.salary.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
        exportToPDF('Salary Report', content);
      },
    },
  ];

  const handleExport = (type: 'csv' | 'pdf', exportFn: () => void, title: string) => {
    exportFn();
    toast({ title: 'Export successful', description: `${title} exported to ${type.toUpperCase()}.` });
  };

  return (
    <DashboardLayout title="Reports" subtitle="Generate and export various HR reports">
      <div className="grid gap-6 md:grid-cols-2">
        {reports.map((report, i) => (
          <Card key={report.id} className="overflow-hidden transition-all duration-300 hover:shadow-card-hover">
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className={`rounded-lg p-3 ${report.bgColor}`}>
                  <report.icon className={`h-6 w-6 ${report.color}`} />
                </div>
                <div>
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                  <CardDescription>{report.description}</CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => handleExport('csv', report.exportCSV, report.title)}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" /> Export CSV
                </Button>
                <Button variant="default" className="flex-1" onClick={() => handleExport('pdf', report.exportPDF, report.title)}>
                  <FileText className="h-4 w-4 mr-2" /> Export PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
