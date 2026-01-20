
// "use client";
// import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
// import { Employee } from '@/types/employee';
// import { toast } from '@/hooks/use-toast';

// interface EmployeeContextType {
//   employees: Employee[];
//   addEmployee: (employee: Omit<Employee, 'id'>) => void;
//   updateEmployee: (id: string, employee: Partial<Employee>) => void;
//   deleteEmployee: (id: string) => void;
//   deleteMultipleEmployees: (ids: string[]) => void;
//   getEmployeeById: (id: string) => Employee | undefined;
// }

// const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

// export function EmployeeProvider({ children }: { children: ReactNode }) {
//   const [employees, setEmployees] = useState<Employee[]>([]);
// // Helper to get JWT token
//   const getToken = () => {
//     if (typeof window !== "undefined") {
//       return localStorage.getItem("token");
//     }
//     return null;
//   };
//   useEffect(() => {
//     const fetchEmployees = async () => {
//       try {
//         const res = await fetch('https://localhost:7294/api/Employee');
//         if (!res.ok) throw new Error('Failed to fetch employees');
//         const data: any[] = await res.json();

//         // Normalize API data to match Employee type
//         const normalized: Employee[] = data.map(emp => ({
//           id: emp.id.toString(),
//           firstName: emp.firstName || '',     // fallback to empty string
//           lastName: emp.lastName || '',
//           email: emp.email || emp.username || '',
//           phone: emp.phone || '',
//           department: emp.department || '',
//           position: emp.position || '',
//           hireDate: emp.hireDate || '',
//           salary: emp.salary || 0,
//           status: emp.status || 'active',
//           address: emp.address || '',
//           emergencyContact: emp.emergencyContact || '',
//         }));

//         setEmployees(normalized);
//       } catch (error) {
//         console.error(error);
//         toast({
//           title: 'Error',
//           description: 'Failed to load employees',
//           variant: 'destructive',
//         });
//       }
//     };

//     fetchEmployees();
//   }, []);

//   const addEmployee = async (employee: Omit<Employee, 'id'>) => {
//     try {
//       const res = await fetch('https://localhost:7294/api/Employee', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(employee),
//       });
//       const newEmployee: Employee = await res.json();
//       setEmployees(prev => [...prev, { ...newEmployee, id: newEmployee.id.toString() }]);
//       toast({ title: 'Employee added', description: 'A new employee has been created.' });
//     } catch (err) {
//       console.error(err);
//       toast({ title: 'Error', description: 'Failed to add employee', variant: 'destructive' });
//     }
//   };

//   const updateEmployee = async (id: string, updates: Partial<Employee>) => {
//     try {
//       const res = await fetch(`https://localhost:7294/api/Employee/${id}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(updates),
//       });
//       const updatedEmployee: Employee = await res.json();
//       setEmployees(prev =>
//         prev.map(emp => (emp.id === id ? { ...updatedEmployee, id: updatedEmployee.id.toString() } : emp))
//       );
//       toast({ title: 'Employee updated', description: 'Employee details saved.' });
//     } catch (err) {
//       console.error(err);
//       toast({ title: 'Error', description: 'Failed to update employee', variant: 'destructive' });
//     }
//   };

//   const deleteEmployee = async (id: string) => {
//     try {
//       await fetch(`https://localhost:7294/api/Employee/${id}`, { method: 'DELETE' });
//       setEmployees(prev => prev.filter(emp => emp.id !== id));
//       toast({ title: 'Employee deleted', description: 'The employee has been removed.' });
//     } catch (err) {
//       console.error(err);
//       toast({ title: 'Error', description: 'Failed to delete employee', variant: 'destructive' });
//     }
//   };

//   const deleteMultipleEmployees = async (ids: string[]) => {
//     try {
//       await Promise.all(ids.map(id => fetch(`https://localhost:7294/api/Employee/${id}`, { method: 'DELETE' })));
//       setEmployees(prev => prev.filter(emp => !ids.includes(emp.id)));
//       toast({ title: 'Employees deleted', description: `${ids.length} employees removed.` });
//     } catch (err) {
//       console.error(err);
//       toast({ title: 'Error', description: 'Failed to delete employees', variant: 'destructive' });
//     }
//   };

//   const getEmployeeById = (id: string) => {
//     return employees.find(emp => emp.id === id);
//   };

//   return (
//     <EmployeeContext.Provider
//       value={{
//         employees,
//         addEmployee,
//         updateEmployee,
//         deleteEmployee,
//         deleteMultipleEmployees,
//         getEmployeeById,
//       }}
//     >
//       {children}
//     </EmployeeContext.Provider>
//   );
// }

// export function useEmployees() {
//   const context = useContext(EmployeeContext);
//   if (!context) throw new Error('useEmployees must be used within an EmployeeProvider');
//   return context;
// }












"use client";
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Employee } from '@/types/employee';
import { toast } from '@/hooks/use-toast';

interface EmployeeContextType {
  employees: Employee[];
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  deleteMultipleEmployees: (ids: string[]) => void;
  getEmployeeById: (id: string) => Employee | undefined;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Get JWT token
  const getToken = () => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("jwtToken");
    }
    return null;
  };

  // ⬇ Fetch Employees with JWT
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const token = getToken();

        const res = await fetch('https://localhost:7294/api/Employee', {
          headers: {
            "Authorization": token ? `Bearer ${token}` : "",
          }
        });

        if (!res.ok) throw new Error('Failed to fetch employees');

        const data: any[] = await res.json();

        // Normalize + convert username to firstName
        const normalized: Employee[] = data.map(emp => ({
          id: emp.id.toString(),
          firstName: emp.username || "",   // ← FIX HERE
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

    fetchEmployees();
  }, []);

  // ⬇ Add Employee (with JWT)
  const addEmployee = async (employee: Omit<Employee, 'id'>) => {
    try {
      const token = getToken();

      const bodyData = {
        username: employee.firstName, // ← Backend EXPECTS username
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        position: employee.position,
        hireDate: employee.hireDate,
        salary: employee.salary,
        status: employee.status,
        address: employee.address,
        emergencyContact: employee.emergencyContact,
      };

      const res = await fetch('https://localhost:7294/api/Employee', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(bodyData),
      });

      const newEmployee: Employee = await res.json();

      setEmployees(prev => [...prev, { ...newEmployee, id: newEmployee.id.toString() }]);

      toast({ title: 'Employee added', description: 'A new employee has been created.' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Failed to add employee', variant: 'destructive' });
    }
  };

  // ⬇ Update Employee (with JWT)
  const updateEmployee = async (id: string, updates: Partial<Employee>) => {
    try {
      const token = getToken();

      const bodyData = {
        id: Number(id),
        username: updates.firstName, // ← Because backend needs username
        ...updates
      };

      const res = await fetch(`https://localhost:7294/api/Employee/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(bodyData),
      });

      if (!res.ok) throw new Error("Update failed");

      const updatedEmployee: Employee = await res.json();

      setEmployees(prev =>
        prev.map(emp => (emp.id === id ? { ...updatedEmployee, id: updatedEmployee.id.toString() } : emp))
      );
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Failed to update employee', variant: 'destructive' });
    }
  };

  // ⬇ Delete with JWT
  const deleteEmployee = async (id: string) => {
    try {
      const token = getToken();

      await fetch(`https://localhost:7294/api/Employee/${id}`, {
        method: 'DELETE',
        headers: {
          "Authorization": token ? `Bearer ${token}` : "",
        }
      });

      setEmployees(prev => prev.filter(emp => emp.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteMultipleEmployees = async (ids: string[]) => {
    try {
      const token = getToken();

      await Promise.all(ids.map(id =>
        fetch(`https://localhost:7294/api/Employee/${id}`, {
          method: 'DELETE',
          headers: {
            "Authorization": token ? `Bearer ${token}` : "",
          }
        })
      ));

      setEmployees(prev => prev.filter(emp => !ids.includes(emp.id)));
    } catch (err) {
      console.error(err);
    }
  };

  const getEmployeeById = (id: string) => {
    return employees.find(emp => emp.id === id);
  };

  return (
    <EmployeeContext.Provider
      value={{
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        deleteMultipleEmployees,
        getEmployeeById,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees() {
  const context = useContext(EmployeeContext);
  if (!context) throw new Error('useEmployees must be used within an EmployeeProvider');
  return context;
}

