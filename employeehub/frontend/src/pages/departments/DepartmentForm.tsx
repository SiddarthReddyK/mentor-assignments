import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import PageHeader from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useCreateDepartment,
  useDepartment,
  useUpdateDepartment,
} from "@/hooks/useDepartments"
import { getErrorMessage, getFieldErrors } from "@/services/api"
import type { Department } from "@/types/department.types"

const schema = z.object({
  name: z.string().min(1, "Department name is required"),
  description: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

function DepartmentFormInner({ department }: { department?: Department }) {
  const navigate = useNavigate()
  const createMutation = useCreateDepartment()
  const updateMutation = useUpdateDepartment()
  const isPending = createMutation.isPending || updateMutation.isPending

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: department?.name ?? "",
      description: department?.description ?? "",
    },
  })

  function onSubmit(values: FormValues) {
    const options = {
      onSuccess: () => {
        toast.success(department ? "Department updated" : "Department created")
        navigate("/departments")
      },
      onError: (error: unknown) => {
        Object.entries(getFieldErrors(error)).forEach(([field, message]) =>
          setError(field as keyof FormValues, { message })
        )
        toast.error(getErrorMessage(error))
      },
    }

    if (department) {
      updateMutation.mutate({ id: department.id, data: values }, options)
    } else {
      createMutation.mutate(values, options)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-xl space-y-4">
      <div className="space-y-2">
        <Label>Name</Label>
        <Input {...register("name")} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Input {...register("description")} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : department ? "Update department" : "Create department"}
        </Button>
        <Button type="button" variant="outline" onClick={() => navigate("/departments")}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default function DepartmentForm() {
  const { id } = useParams()
  const { data: department, isLoading, isError, error } = useDepartment(id)

  return (
    <div>
      <PageHeader title={id ? "Edit department" : "Add department"} />
      {id && isLoading && <Skeleton className="h-40 max-w-xl" />}
      {id && isError && <p className="text-destructive">{getErrorMessage(error)}</p>}
      {(!id || department) && <DepartmentFormInner department={department} />}
    </div>
  )
}