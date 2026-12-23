import { zodResolver } from "@hookform/resolvers/zod"
import { useState, type ChangeEvent, type ReactNode } from "react"
import { Controller, useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useDepartments } from "@/hooks/useDepartments"
import { useCreateEmployee, useUpdateEmployee } from "@/hooks/useEmployees"
import { getErrorMessage, getFieldErrors } from "@/services/api"
import type { Employee, EmployeeFormData } from "@/types/employee.types"

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  phone: z.string().regex(/^\d{10}$/, "Phone must be 10 digits"),
  departmentId: z.string().min(1, "Select a department"),
  designation: z.string().min(1, "Designation is required"),
  salary: z
    .string()
    .min(1, "Salary is required")
    .refine((value) => Number(value) > 0, "Salary must be a positive number"),
  joiningDate: z.string().min(1, "Joining date is required"),
  status: z.enum(["active", "inactive"]),
})

type FormValues = z.infer<typeof schema>

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

export default function EmployeeForm({ employee }: { employee?: Employee }) {
  const navigate = useNavigate()
  const { data: departments } = useDepartments()

  const departmentItems = departments?.map((d) => ({ value: d.id, label: d.name })) ?? []
  const statusItems = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
]
  const createMutation = useCreateEmployee()
  const updateMutation = useUpdateEmployee()
  const [image, setImage] = useState<string | undefined>(employee?.profileImage)

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: employee?.firstName ?? "",
      lastName: employee?.lastName ?? "",
      email: employee?.email ?? "",
      phone: employee?.phone ?? "",
      departmentId: employee?.departmentId ?? "",
      designation: employee?.designation ?? "",
      salary: employee ? String(employee.salary) : "",
      joiningDate: employee?.joiningDate ?? "",
      status: employee?.status ?? "active",
    },
  })

  const isPending = createMutation.isPending || updateMutation.isPending

  function handleImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1_000_000) {
      toast.error("Image must be smaller than 1 MB")
      return
    }
    const reader = new FileReader()
    reader.onload = () => setImage(reader.result as string)
    reader.readAsDataURL(file)
  }

  function onSubmit(values: FormValues) {
    const payload: EmployeeFormData = {
      ...values,
      salary: Number(values.salary),
      profileImage: image,
    }

    const options = {
      onSuccess: () => {
        toast.success(employee ? "Employee updated" : "Employee created")
        navigate("/employees")
      },
      onError: (error: unknown) => {
        const fieldErrors = getFieldErrors(error)
        Object.entries(fieldErrors).forEach(([field, message]) =>
          setError(field as keyof FormValues, { message })
        )
        toast.error(getErrorMessage(error))
      },
    }

    if (employee) {
      updateMutation.mutate({ id: employee.id, data: payload }, options)
    } else {
      createMutation.mutate(payload, options)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" error={errors.firstName?.message}>
          <Input {...register("firstName")} />
        </Field>
        <Field label="Last name" error={errors.lastName?.message}>
          <Input {...register("lastName")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" {...register("email")} />
        </Field>
        <Field label="Phone number" error={errors.phone?.message}>
          <Input {...register("phone")} />
        </Field>

        <Field label="Department" error={errors.departmentId?.message}>
          <Controller
            control={control}
            name="departmentId"
            render={({ field }) => (
              <Select items={departmentItems} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments?.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field label="Designation" error={errors.designation?.message}>
          <Input {...register("designation")} />
        </Field>

        <Field label="Salary" error={errors.salary?.message}>
          <Input type="number" {...register("salary")} />
        </Field>
        <Field label="Joining date" error={errors.joiningDate?.message}>
          <Input type="date" {...register("joiningDate")} />
        </Field>

        <Field label="Status" error={errors.status?.message}>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select items={statusItems} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field label="Profile image (optional)">
          <div className="flex items-center gap-3">
            {image && <img src={image} alt="Preview" className="h-12 w-12 rounded-full object-cover" />}
            <Input type="file" accept="image/*" onChange={handleImage} />
          </div>
        </Field>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : employee ? "Update employee" : "Create employee"}
        </Button>
        <Button type="button" variant="outline" onClick={() => navigate("/employees")}>
          Cancel
        </Button>
      </div>
    </form>
  )
}