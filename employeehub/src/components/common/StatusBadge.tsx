import { Badge } from "@/components/ui/badge"
import type { EmployeeStatus } from "@/types/employee.types"

export default function StatusBadge({ status }: { status: EmployeeStatus }) {
  return (
    <Badge variant={status === "active" ? "default" : "secondary"} className="capitalize">
      {status}
    </Badge>
  )
}