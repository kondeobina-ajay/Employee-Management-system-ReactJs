"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import type { AttendanceRecord } from "@/types/employee";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Search, Calendar } from "lucide-react";
import {
  exportAttendanceToExcel,
  exportToPDF,
  generateAttendancePDFContent,
} from "@/utils/exportUtils";
import { useToast } from "@/hooks/use-toast";

// If you already have this type in exportUtils, import it from there instead.
// export interface AttendanceRecord {
//   id: string;
//   employeeName: string;
//   date: string;       // "yyyy-MM-dd" from your controller
//   checkIn: string;
//   checkOut: string;
//   status: string;     // "present" | "absent" | "late" | ...
//   hoursWorked: number;
// }

export default function Attendance() {
  const { toast } = useToast();

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  // Fetch attendance from API
  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const res = await fetch("https://localhost:7294/api/attendance");
        if (!res.ok) {
          throw new Error("Failed to fetch attendance");
        }

        const data: AttendanceRecord[] = await res.json();
        setAttendance(data);
      } catch (error) {
        console.error(error);
        toast({
          title: "Error",
          description: "Failed to load attendance.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [toast]);

  // Filtering logic
  const filteredAttendance = attendance.filter((record) => {
    const matchesSearch = record.employeeName
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    // record.date is already "yyyy-MM-dd" from controller
    const matchesDate = !dateFilter || record.date === dateFilter;

    return matchesSearch && matchesDate;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return <Badge variant="success">Present</Badge>;
      case "absent":
        return <Badge variant="destructive">Absent</Badge>;
      case "late":
        return <Badge variant="warning">Late</Badge>;
      case "half-day":
        return <Badge variant="info">Half Day</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    if (!filteredAttendance.length) {
      toast({
        title: "No data",
        description: "There is no attendance data to export.",
      });
      return;
    }

    exportAttendanceToExcel(filteredAttendance);
    toast({
      title: "Export complete",
      description: "Attendance data exported to CSV.",
    });
  };

  // PDF Export
  const handleExportPDF = () => {
    if (!filteredAttendance.length) {
      toast({
        title: "No data",
        description: "There is no attendance data to export.",
      });
      return;
    }

    const content = generateAttendancePDFContent(filteredAttendance);
    exportToPDF("Attendance Report", content);
    toast({
      title: "Export complete",
      description: "Attendance report opened for printing.",
    });
  };

  // Stats
  const presentCount = filteredAttendance.filter(
    (r) => r.status === "present"
  ).length;
  const absentCount = filteredAttendance.filter(
    (r) => r.status === "absent"
  ).length;
  const lateCount = filteredAttendance.filter((r) => r.status === "late").length;

  const avgHours =
    filteredAttendance.reduce((sum, r) => sum + r.hoursWorked, 0) /
      (filteredAttendance.filter((r) => r.hoursWorked > 0).length || 1);

  return (
    <DashboardLayout
      title="Attendance"
      subtitle="Track and manage employee attendance records"
    >
      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-sm text-muted-foreground">Present</p>
          <p className="text-2xl font-bold text-success">{presentCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-sm text-muted-foreground">Absent</p>
          <p className="text-2xl font-bold text-destructive">{absentCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-sm text-muted-foreground">Late</p>
          <p className="text-2xl font-bold text-warning">{lateCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-sm text-muted-foreground">Avg. Hours</p>
          <p className="text-2xl font-bold text-primary">
            {avgHours.toFixed(1)}h
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-9 w-40"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            CSV
          </Button>

          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-2" />
            PDF
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Employee</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Check In</TableHead>
              <TableHead>Check Out</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Hours Worked</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-4">
                  Loading...
                </TableCell>
              </TableRow>
            ) : filteredAttendance.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-4">
                  No attendance records found.
                </TableCell>
              </TableRow>
            ) : (
              filteredAttendance.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">
                    {record.employeeName}
                  </TableCell>
                  <TableCell>
                    {new Date(record.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {record.checkIn !== "00:00" ? record.checkIn : "-"}
                  </TableCell>
                  <TableCell>
                    {record.checkOut !== "00:00" ? record.checkOut : "-"}
                  </TableCell>
                  <TableCell>{getStatusBadge(record.status)}</TableCell>
                  <TableCell className="text-right">
                    {record.hoursWorked > 0 ? `${record.hoursWorked}h` : "-"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
