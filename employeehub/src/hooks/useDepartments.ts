import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { departmentService } from "@/services/departmentService"
import { departmentKeys, employeeKeys } from "./queryKeys"
import type { DepartmentFormData } from "@/types/department.types"

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys.all,
    queryFn: () => departmentService.getAll(),
  })
}

export function useDepartment(id?: string) {
  return useQuery({
    queryKey: departmentKeys.detail(id ?? ""),
    queryFn: () => departmentService.getById(id as string),
    enabled: !!id,
  })
}

export function useCreateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: DepartmentFormData) => departmentService.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: departmentKeys.all }),
  })
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: DepartmentFormData }) =>
      departmentService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all })
      queryClient.invalidateQueries({ queryKey: employeeKeys.all })
    },
  })
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => departmentService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: departmentKeys.all }),
  })
}