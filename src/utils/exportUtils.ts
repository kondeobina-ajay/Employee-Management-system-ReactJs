import { Employee, AttendanceRecord, Department } from '@/types/employee';

export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header];
          // Escape quotes and wrap in quotes if contains comma
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
}

export function exportEmployeesToExcel(employees: Employee[]) {
  const data = employees.map((emp) => ({
    'First Name': emp.firstName,
    'Last Name': emp.lastName,
    Email: emp.email,
    Phone: emp.phone,
    Department: emp.department,
    Position: emp.position,
    'Hire Date': emp.hireDate,
    Salary: emp.salary,
    Status: emp.status,
    Address: emp.address || '',
    'Emergency Contact': emp.emergencyContact || '',
  }));

  exportToCSV(data, `employees_${new Date().toISOString().split('T')[0]}`);
}

export function exportAttendanceToExcel(attendance: AttendanceRecord[]) {
  const data = attendance.map((record) => ({
    'Employee Name': record.employeeName,
    Date: record.date,
    'Check In': record.checkIn,
    'Check Out': record.checkOut,
    Status: record.status,
    'Hours Worked': record.hoursWorked,
  }));

  exportToCSV(data, `attendance_${new Date().toISOString().split('T')[0]}`);
}

export function exportDepartmentsToExcel(departments: Department[]) {
  const data = departments.map((dept) => ({
    Name: dept.name,
    'Employee Count': dept.employeeCount,
    Budget: dept.budget,
  }));

  exportToCSV(data, `departments_${new Date().toISOString().split('T')[0]}`);
}

// Simple PDF export using browser print
export function exportToPDF(title: string, content: string) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 40px;
            color: #1a1a2e;
          }
          h1 {
            color: #2563eb;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 10px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
          }
          th {
            background-color: #f8fafc;
            font-weight: 600;
          }
          tr:nth-child(even) {
            background-color: #f9fafb;
          }
          .header-info {
            margin-bottom: 20px;
            color: #64748b;
          }
          @media print {
            body { padding: 20px; }
          }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <div class="header-info">
          <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>
        ${content}
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 250);
}

export function generateEmployeesPDFContent(employees: Employee[]): string {
  return `
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Department</th>
          <th>Position</th>
          <th>Status</th>
          <th>Salary</th>
        </tr>
      </thead>
      <tbody>
        ${employees
          .map(
            (emp) => `
          <tr>
            <td>${emp.firstName} ${emp.lastName}</td>
            <td>${emp.email}</td>
            <td>${emp.department}</td>
            <td>${emp.position}</td>
            <td>${emp.status}</td>
            <td>$${emp.salary.toLocaleString()}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;
}

export function generateAttendancePDFContent(attendance: AttendanceRecord[]): string {
  return `
    <table>
      <thead>
        <tr>
          <th>Employee</th>
          <th>Date</th>
          <th>Check In</th>
          <th>Check Out</th>
          <th>Status</th>
          <th>Hours</th>
        </tr>
      </thead>
      <tbody>
        ${attendance
          .map(
            (record) => `
          <tr>
            <td>${record.employeeName}</td>
            <td>${record.date}</td>
            <td>${record.checkIn}</td>
            <td>${record.checkOut}</td>
            <td>${record.status}</td>
            <td>${record.hoursWorked}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;
}
