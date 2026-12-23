import { Navigate, Route, Routes } from "react-router-dom"
import MainLayout from "@/components/layout/MainLayout"
import Dashboard from "@/pages/Dashboard"
import DepartmentForm from "@/pages/departments/DepartmentForm"
import DepartmentList from "@/pages/departments/DepartmentList"
import EmployeeCreate from "@/pages/employees/EmployeeCreate"
import EmployeeDetails from "@/pages/employees/EmployeeDetails"
import EmployeeEdit from "@/pages/employees/EmployeeEdit"
import EmployeeList from "@/pages/employees/EmployeeList"

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employees" element={<EmployeeList />} />
        <Route path="/employees/create" element={<EmployeeCreate />} />
        <Route path="/employees/:id" element={<EmployeeDetails />} />
        <Route path="/employees/:id/edit" element={<EmployeeEdit />} />
        <Route path="/departments" element={<DepartmentList />} />
        <Route path="/departments/create" element={<DepartmentForm />} />
        <Route path="/departments/:id/edit" element={<DepartmentForm />} />
        <Route path="*" element={<p className="p-6">Page not found</p>} />
      </Route>
    </Routes>
  )
}