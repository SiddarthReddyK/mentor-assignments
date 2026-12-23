import { ArrowUpDown, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import ConfirmDialog from "@/components/common/ConfirmDialog"
import PageHeader from "@/components/common/PageHeader"
import Pagination from "@/components/common/Pagination"
import StatusBadge from "@/components/common/StatusBadge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDebounce } from "@/hooks/useDebounce"
import { useDepartments } from "@/hooks/useDepartments"
import { useDeleteEmployee, useEmployees } from "@/hooks/useEmployees"
import { usePermissions } from "@/hooks/usePermissions"
import { getErrorMessage } from "@/services/api"
import { useEmployeeFilterStore, type StatusFilter } from "@/store/useEmployeeFilterStore"
import { useUIStore } from "@/store/useUIStore"
import type { EmployeeListParams } from "@/types/employee.types"

const LIMIT = 10

const statusItems = [
  { value: "all", label: "All status" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
]

export default function EmployeeList() {
  const navigate = useNavigate()
  const { canManageEmployees } = usePermissions()
  const { search, departmentId, status, sortBy, order, page, setFilters, resetFilters } =
    useEmployeeFilterStore()
  const { selectedEmployee, setSelectedEmployee } = useUIStore()
  const debouncedSearch = useDebounce(search)

  const params: EmployeeListParams = {
    page,
    limit: LIMIT,
    search: debouncedSearch || undefined,
    departmentId: departmentId === "all" ? undefined : departmentId,
    status: status === "all" ? undefined : status,
    sortBy,
    order,
  }

  const { data, isLoading, isError, error, refetch } = useEmployees(params)
  const { data: departments } = useDepartments()
  const deleteMutation = useDeleteEmployee()

  const departmentItems = [
    { value: "all", label: "All departments" },
    ...(departments?.map((d) => ({ value: d.id, label: d.name })) ?? []),
  ]

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT))
  const isEmpty = !isLoading && !isError && data?.data.length === 0

  function handleSort(field: "firstName" | "joiningDate") {
    if (sortBy === field) {
      setFilters({ order: order === "asc" ? "desc" : "asc" })
    } else {
      setFilters({ sortBy: field, order: "asc" })
    }
  }

  function handleDelete() {
    if (!selectedEmployee) return
    deleteMutation.mutate(selectedEmployee.id, {
      onSuccess: () => {
        toast.success("Employee deleted")
        setSelectedEmployee(null)
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    })
  }

  return (
    <div>
      <PageHeader title="Employees" description="Manage your team">
        {canManageEmployees && (
          <Button onClick={() => navigate("/employees/create")}>
            <Plus className="mr-2 h-4 w-4" /> Add employee
          </Button>
        )}
      </PageHeader>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setFilters({ search: e.target.value })}
          />
        </div>

        <Select
          items={departmentItems}
          value={departmentId}
          onValueChange={(value) => setFilters({ departmentId: value ?? "all" })}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {departmentItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={statusItems}
          value={status}
          onValueChange={(value) => setFilters({ status: (value ?? "all") as StatusFilter })}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="outline" onClick={resetFilters}>
          Reset
        </Button>
      </div>

      {isError ? (
        <div className="rounded-md border p-8 text-center">
          <p className="mb-3 text-destructive">{getErrorMessage(error)}</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : isEmpty ? (
        <div className="rounded-md border p-10 text-center">
          <p className="font-medium">No employees found</p>
          <p className="mb-3 text-sm text-muted-foreground">Try changing your search or filters.</p>
          <Button variant="outline" onClick={resetFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>
                  <button className="flex items-center gap-1" onClick={() => handleSort("firstName")}>
                    Name <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead>
                  <button className="flex items-center gap-1" onClick={() => handleSort("joiningDate")}>
                    Joining date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 9 }).map((_, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : data?.data.map((emp) => (
                    <TableRow key={emp.id}>
                      <TableCell className="text-muted-foreground">{emp.id.slice(0, 8)}</TableCell>
                      <TableCell className="font-medium">
                        {emp.firstName} {emp.lastName}
                      </TableCell>
                      <TableCell>{emp.email}</TableCell>
                      <TableCell>{emp.phone}</TableCell>
                      <TableCell>{emp.departmentName}</TableCell>
                      <TableCell>{emp.designation}</TableCell>
                      <TableCell>{new Date(emp.joiningDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <StatusBadge status={emp.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => navigate(`/employees/${emp.id}`)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {canManageEmployees && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => navigate(`/employees/${emp.id}/edit`)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => setSelectedEmployee(emp)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </div>
      )}

      {data && data.total > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={data.total}
          onChange={(newPage) => setFilters({ page: newPage })}
        />
      )}

      <ConfirmDialog
        open={!!selectedEmployee}
        title="Delete employee"
        description={`Are you sure you want to delete ${selectedEmployee?.firstName} ${selectedEmployee?.lastName}? This cannot be undone.`}
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setSelectedEmployee(null)}
      />
    </div>
  )
}