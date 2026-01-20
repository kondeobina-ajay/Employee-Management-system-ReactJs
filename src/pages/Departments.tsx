import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, DollarSign, TrendingUp } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  hireDate: string;
  salary: number;
  status: string;
  address: string;
  emergencyContact: string;
}

interface Department {
  id: string;
  name: string;
  managerId: string;
  employeeCount: number;
  budget: number;
}

export default function Departments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const getToken = () => {
          if (typeof window !== "undefined") {
            return localStorage.getItem("jwtToken");
          }
          return null;
        };
      
        const token = getToken();

        const res = await fetch('https://localhost:7294/api/Employee', {
          headers: { Authorization: token ? `Bearer ${token}` : "" },
        });

        if (!res.ok) throw new Error('Failed to fetch employees');

        const data: any[] = await res.json();
        const normalized: Employee[] = data.map(emp => ({
          id: emp.id.toString(),
          firstName: emp.username || "",  // username mapped to firstName
          lastName: emp.lastName || "",
          email: emp.email || "",
          phone: emp.phone || "",
          department: emp.department || "",
          position: emp.position || "",
          hireDate: emp.hireDate || "",
          salary: emp.salary || 0,
          status: emp.status || 'active',
          address: emp.address || "",
          emergencyContact: emp.emergencyContact || "",
        }));

        setEmployees(normalized);
      } catch (error) {
        console.error(error);
        toast({
          title: 'Error',
          description: 'Failed to load employees',
          variant: 'destructive',
        });
      }
    };

    const fetchDepartments = async () => {
      try {
        const res = await fetch('https://localhost:7294/api/Department');
        if (!res.ok) throw new Error('Failed to fetch departments');

        const data: any[] = await res.json();
        setDepartments(data);
      } catch (error) {
        console.error(error);
        toast({
          title: 'Error',
          description: 'Failed to load departments',
          variant: 'destructive',
        });
      }
    };

    fetchEmployees();
    fetchDepartments();
  }, []);

  const getDepartmentManager = (managerId?: string) => {
    if (!managerId) return null;
    return employees.find(emp => emp.id === managerId);
  };

  const getDepartmentEmployees = (deptName: string) => {
    return employees.filter(emp => emp.department === deptName);
  };

  return (
    <DashboardLayout
      title="Departments"
      subtitle={`Organizational structure • ${departments.length} departments`}
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {departments.map((dept, index) => {
          const manager = getDepartmentManager(dept.managerId);
          const deptEmployees = getDepartmentEmployees(dept.name);
          const totalSalary = deptEmployees.reduce((sum, emp) => sum + emp.salary, 0);
          const activeCount = deptEmployees.filter(emp => emp.status === 'active').length;

          return (
            <Card
              key={dept.id}
              className="overflow-hidden transition-all duration-300 hover:shadow-card-hover animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="gradient-primary pb-8">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-xl font-semibold text-primary-foreground">
                    {dept.name}
                  </CardTitle>
                  <Badge
                    variant="secondary"
                    className="bg-primary-foreground/20 text-primary-foreground border-0"
                  >
                    {deptEmployees.length} members
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="-mt-6">
                {manager && (
                  <div className="mb-4 rounded-lg border border-border bg-card p-4 shadow-card">
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      Department Head
                    </p>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">
                          {manager.firstName[0]}
                          {manager.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">
                          {manager.firstName} {manager.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">{manager.position}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Active Members</span>
                    </div>
                    <span className="font-semibold text-foreground">
                      {activeCount}/{deptEmployees.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Budget</span>
                    </div>
                    <span className="font-semibold text-foreground">
                      ${dept.budget.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Total Payroll</span>
                    </div>
                    <span className="font-semibold text-foreground">
                      ${totalSalary.toLocaleString()}
                    </span>
                  </div>
                </div>

                <Button variant="outline" className="w-full mt-4">
                  View Details
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
