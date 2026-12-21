import PageHeader from "@/components/common/PageHeader"
import EmployeeForm from "./EmployeeForm"

export default function EmployeeCreate() {
  return (
    <div>
      <PageHeader title="Add employee" description="Fill in the details of the new employee" />
      <EmployeeForm />
    </div>
  )
}