import { Pencil, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import ConfirmDialog from "@/components/common/ConfirmDialog"
import PageHeader from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDeleteDepartment, useDepartments } from "@/hooks/useDepartments"
import { usePermissions } from "@/hooks/usePermissions"
import { getErrorMessage } from "@/services/api"
import type { Department } from "@/types/department.types"

export default function DepartmentList() {
  const navigate = useNavigate()
  const { canManageDepartments } = usePermissions()
  const { data, isLoading, isError, error, refetch } = useDepartments()
  const deleteMutation = useDeleteDepartment()
  const [target, setTarget] = useState<Department | null>(null)

  function handleDelete() {
    if (!target) return
    deleteMutation.mutate(target.id, {
      onSuccess: () => {
        toast.success("Department deleted")
        setTarget(null)
      },
      onError: (err) => {
        toast.error(getErrorMessage(err))
        setTarget(null)
      },
    })
  }

  return (
    <div>
      <PageHeader title="Departments" description="Manage departments">
        {canManageDepartments && (
          <Button onClick={() => navigate("/departments/create")}>
            <Plus className="mr-2 h-4 w-4" /> Add department
          </Button>
        )}
      </PageHeader>

      {isError ? (
        <div className="rounded-md border p-8 text-center">
          <p className="mb-3 text-destructive">{getErrorMessage(error)}</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : !isLoading && data?.length === 0 ? (
        <div className="rounded-md border p-10 text-center">
          <p className="font-medium">No departments yet</p>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Employees</TableHead>
                {canManageDepartments && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: canManageDepartments ? 4 : 3 }).map((_, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : data?.map((dept) => (
                    <TableRow key={dept.id}>
                      <TableCell className="font-medium">{dept.name}</TableCell>
                      <TableCell>{dept.description}</TableCell>
                      <TableCell>{dept.employeeCount}</TableCell>
                      {canManageDepartments && (
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => navigate(`/departments/${dept.id}/edit`)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => setTarget(dept)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={!!target}
        title="Delete department"
        description={`Are you sure you want to delete ${target?.name}?`}
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  )
}