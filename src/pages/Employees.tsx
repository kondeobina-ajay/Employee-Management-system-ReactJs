import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { EmployeeTable } from '@/components/employees/EmployeeTable';
import { EmployeeForm } from '@/components/employees/EmployeeForm';
import { EmployeeDetails } from '@/components/employees/EmployeeDetails';
import { DeleteConfirmDialog } from '@/components/employees/DeleteConfirmDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useEmployees } from '@/contexts/EmployeeContext';
import { Employee } from '@/types/employee';
import { mockDepartments } from '@/data/mockData';
import { toast } from '@/hooks/use-toast';
import { Plus, Search, Trash2, Download } from 'lucide-react';
import { exportEmployeesToExcel, exportToPDF, generateEmployeesPDFContent } from '@/utils/exportUtils';

export default function Employees() {
  const { employees, addEmployee, updateEmployee, deleteEmployee, deleteMultipleEmployees } =
    useEmployees();

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        `${emp.firstName} ${emp.lastName} ${emp.email} ${emp.position}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesDepartment =
        departmentFilter === 'all' || emp.department === departmentFilter;
      const matchesStatus = statusFilter === 'all' || emp.status === statusFilter;
      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, searchQuery, departmentFilter, statusFilter]);

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setFormOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormOpen(true);
  };

  const handleViewEmployee = (employee: Employee) => {
    setViewingEmployee(employee);
    setDetailsOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setDeleteOpen(true);
  };

  // const handleDeleteConfirm = () => {
  //   if (deletingId) {
  //     deleteEmployee(deletingId);
  //     toast({ title: 'Employee deleted', description: 'The employee has been removed.' });
  //   }
  //   setDeleteOpen(false);
  //   setDeletingId(null);
  // };
  const handleDeleteConfirm = () => {
  if (deletingId) {
    deleteEmployee(deletingId);

    // Remove deleted employee from selectedIds
    setSelectedIds(prev => prev.filter(id => id !== deletingId));

    toast({ title: 'Employee deleted', description: 'The employee has been removed.' });
  }

  setDeleteOpen(false);
  setDeletingId(null);
};


  const handleBulkDelete = () => {
    if (selectedIds.length > 0) {
      setDeleteOpen(true);
    }
  };

  const handleBulkDeleteConfirm = () => {
    deleteMultipleEmployees(selectedIds);
    toast({
      title: 'Employees deleted',
      description: `${selectedIds.length} employees have been removed.`,
    });
    setSelectedIds([]);
    setDeleteOpen(false);
    setDeletingId(null);
  };

  const handleFormSubmit = (data: any) => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, data);
      toast({ title: 'Employee updated', description: 'The employee details have been saved.' });
    } else {
      addEmployee(data);
      toast({ title: 'Employee added', description: 'A new employee has been created.' });
    }
  };

  // const handleExportCSV = () => {
  //   exportEmployeesToExcel(filteredEmployees);
  //   toast({ title: 'Export complete', description: 'Employee data exported to CSV.' });
  // };

  // const handleExportPDF = () => {
  //   exportToPDF('Employee Directory', generateEmployeesPDFContent(filteredEmployees));
  //   toast({ title: 'Export complete', description: 'Employee report opened for printing.' });
  // };
  const handleExportCSV = () => {
    const employeesToExport =
      selectedIds.length > 0
        ? filteredEmployees.filter(emp => selectedIds.includes(emp.id))
        : filteredEmployees;
  
    exportEmployeesToExcel(employeesToExport);
    toast({ title: 'Export complete', description: 'Employee data exported to CSV.' });
  };
  
  const handleExportPDF = () => {
    const employeesToExport =
      selectedIds.length > 0
        ? filteredEmployees.filter(emp => selectedIds.includes(emp.id))
        : filteredEmployees;
  
    exportToPDF('Employee Directory', generateEmployeesPDFContent(employeesToExport));
    toast({ title: 'Export complete', description: 'Employee report opened for printing.' });
  };
  
  return (
    <DashboardLayout
      title="Employees"
      subtitle={`Manage your workforce • ${employees.length} total employees`}
    >
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search employees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {mockDepartments.map((dept) => (
                <SelectItem key={dept.id} value={dept.name}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="on-leave">On Leave</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <Button variant="destructive" onClick={handleBulkDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete ({selectedIds.length})
            </Button>
          )}

          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            CSV
          </Button>

          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-2" />
            PDF
          </Button>

          <Button onClick={handleAddEmployee}>
            <Plus className="h-4 w-4 mr-2" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* Table */}
      <EmployeeTable
        employees={filteredEmployees}
        onEdit={handleEditEmployee}
        onDelete={handleDeleteClick}
        onView={handleViewEmployee}
        selectedIds={selectedIds}
        onSelectChange={setSelectedIds}
      />

      {/* Dialogs */}
      <EmployeeForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        employee={editingEmployee}
      />

      <EmployeeDetails
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        employee={viewingEmployee}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeletingId(null);
        }}
        onConfirm={deletingId ? handleDeleteConfirm : handleBulkDeleteConfirm}
        count={deletingId ? 1 : selectedIds.length}
      />
    </DashboardLayout>
  );
}
