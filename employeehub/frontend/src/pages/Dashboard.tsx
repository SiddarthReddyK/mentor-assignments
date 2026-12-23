import { Building2, UserCheck, UserX, Users, type LucideIcon } from "lucide-react"
import PageHeader from "@/components/common/PageHeader"
import StatusBadge from "@/components/common/StatusBadge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useDepartments } from "@/hooks/useDepartments"
import { useEmployees } from "@/hooks/useEmployees"

interface StatCardProps {
  title: string
  value?: number
  icon: LucideIcon
  loading: boolean
}

function StatCard({ title, value, icon: Icon, loading }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? <Skeleton className="h-8 w-16" /> : <p className="text-2xl font-bold">{value ?? 0}</p>}
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const total = useEmployees({ limit: 1 })
  const active = useEmployees({ limit: 1, status: "active" })
  const inactive = useEmployees({ limit: 1, status: "inactive" })
  const recent = useEmployees({ limit: 5, sortBy: "joiningDate", order: "desc" })
  const departments = useDepartments()

  const maxCount = Math.max(1, ...(departments.data?.map((d) => d.employeeCount) ?? []))

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your employees" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total employees" value={total.data?.total} icon={Users} loading={total.isLoading} />
        <StatCard title="Active" value={active.data?.total} icon={UserCheck} loading={active.isLoading} />
        <StatCard title="Inactive" value={inactive.data?.total} icon={UserX} loading={inactive.isLoading} />
        <StatCard
          title="Departments"
          value={departments.data?.length}
          icon={Building2}
          loading={departments.isLoading}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recently added employees</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recent.isLoading &&
              Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            {recent.isError && <p className="text-sm text-destructive">Could not load employees</p>}
            {recent.data?.data.map((emp) => (
              <div key={emp.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    {emp.firstName} {emp.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {emp.departmentName} · {new Date(emp.joiningDate).toLocaleDateString()}
                  </p>
                </div>
                <StatusBadge status={emp.status} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Employees per department</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {departments.isLoading &&
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            {departments.data?.map((dept) => (
              <div key={dept.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{dept.name}</span>
                  <span className="text-muted-foreground">{dept.employeeCount}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${(dept.employeeCount / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}