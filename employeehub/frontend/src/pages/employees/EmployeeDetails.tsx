import { ArrowLeft, Pencil } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import PageHeader from "@/components/common/PageHeader"
import StatusBadge from "@/components/common/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useEmployee } from "@/hooks/useEmployees"
import { usePermissions } from "@/hooks/usePermissions"
import { getErrorMessage } from "@/services/api"

export default function EmployeeDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { canManageEmployees } = usePermissions()
  const { data: employee, isLoading, isError, error } = useEmployee(id)

  const rows: [string, string][] = employee
    ? [
        ["Employee ID", employee.id],
        ["Email", employee.email],
        ["Phone", employee.phone],
        ["Department", employee.departmentName],
        ["Designation", employee.designation],
        ["Salary", `₹${employee.salary.toLocaleString("en-IN")}`],
        ["Joining date", new Date(employee.joiningDate).toLocaleDateString()],
      ]
    : []

  return (
    <div>
      <PageHeader title="Employee details">
        <Button variant="outline" onClick={() => navigate("/employees")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        {employee && canManageEmployees && (
          <Button onClick={() => navigate(`/employees/${employee.id}/edit`)}>
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </Button>
        )}
      </PageHeader>

      {isLoading && <Skeleton className="h-64 max-w-3xl" />}
      {isError && <p className="text-destructive">{getErrorMessage(error)}</p>}

      {employee && (
        <Card className="max-w-3xl">
          <CardContent className="space-y-6 pt-6">
            <div className="flex items-center gap-4">
              {employee.profileImage ? (
                <img src={employee.profileImage} alt="Profile" className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                  {employee.firstName[0]}
                  {employee.lastName[0]}
                </div>
              )}
              <div>
                <h2 className="text-xl font-semibold">
                  {employee.firstName} {employee.lastName}
                </h2>
                <StatusBadge status={employee.status} />
              </div>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              {rows.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      )}
    </div>
  )
}