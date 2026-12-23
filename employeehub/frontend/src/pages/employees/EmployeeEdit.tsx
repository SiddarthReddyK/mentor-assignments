import { useParams } from "react-router-dom"
import PageHeader from "@/components/common/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import { useEmployee } from "@/hooks/useEmployees"
import { getErrorMessage } from "@/services/api"
import EmployeeForm from "./EmployeeForm"

export default function EmployeeEdit() {
  const { id } = useParams()
  const { data: employee, isLoading, isError, error } = useEmployee(id)

  return (
    <div>
      <PageHeader title="Edit employee" description="Update the employee details" />
      {isLoading && <Skeleton className="h-64 max-w-3xl" />}
      {isError && <p className="text-destructive">{getErrorMessage(error)}</p>}
      {employee && <EmployeeForm employee={employee} />}
    </div>
  )
}