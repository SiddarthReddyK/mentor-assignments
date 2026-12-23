import MockAdapter from "axios-mock-adapter"
import api from "./api"
import type { Employee } from "@/types/employee.types"

interface MockDepartment {
  id: string
  name: string
  description: string
}

let departments: MockDepartment[] = [
  { id: "d1", name: "Engineering", description: "Builds the product" },
  { id: "d2", name: "HR", description: "People and hiring" },
  { id: "d3", name: "Finance", description: "Accounts and payroll" },
  { id: "d4", name: "Marketing", description: "Brand and growth" },
]

const firstNames = ["John", "Priya", "Arjun", "Sneha", "Rahul", "Anita", "Kiran", "Meera", "Vikram", "Divya"]
const lastNames = ["Reddy", "Sharma", "Rao", "Patel", "Kumar"]
const designations = ["Developer", "Analyst", "Manager", "Executive", "Designer"]

let employees: Employee[] = Array.from({ length: 28 }, (_, i): Employee => {
  const dept = departments[i % departments.length]
  const month = String((i % 12) + 1).padStart(2, "0")
  const day = String((i % 27) + 1).padStart(2, "0")
  return {
    id: `e${i + 1}`,
    firstName: firstNames[i % firstNames.length],
    lastName: lastNames[i % lastNames.length],
    email: `user${i + 1}@example.com`,
    phone: `98765432${String(i).padStart(2, "0")}`,
    departmentId: dept.id,
    departmentName: dept.name,
    designation: designations[i % designations.length],
    salary: 30000 + i * 2500,
    joiningDate: `202${4 + (i % 3)}-${month}-${day}`,
    status: i % 4 === 0 ? "inactive" : "active",
  }
})

const mock = new MockAdapter(api, { delayResponse: 500 })

const withCount = (d: MockDepartment) => ({
  ...d,
  employeeCount: employees.filter((e) => e.departmentId === d.id).length,
})

const idFromUrl = (url?: string) => url?.split("/").pop()

// ---------- Employees ----------
mock.onGet("/employees").reply((config) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    departmentId,
    status,
    sortBy = "firstName",
    order = "asc",
  } = config.params ?? {}

  let list = [...employees]

  if (search) {
    const q = String(search).toLowerCase()
    list = list.filter(
      (e) =>
        `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q)
    )
  }
  if (departmentId) list = list.filter((e) => e.departmentId === departmentId)
  if (status) list = list.filter((e) => e.status === status)

  const key = sortBy as "firstName" | "joiningDate"
  list.sort((a, b) => {
    const result = a[key].localeCompare(b[key])
    return order === "desc" ? -result : result
  })

  const start = (page - 1) * limit
  return [200, { data: list.slice(start, start + limit), total: list.length, page, limit }]
})

mock.onGet(/^\/employees\/[\w-]+$/).reply((config) => {
  const emp = employees.find((e) => e.id === idFromUrl(config.url))
  return emp ? [200, emp] : [404, { detail: "Employee not found" }]
})

mock.onPost("/employees").reply((config) => {
  const body = JSON.parse(config.data)
  if (employees.some((e) => e.email === body.email)) {
    return [422, { detail: [{ loc: ["body", "email"], msg: "Email already exists" }] }]
  }
  const dept = departments.find((d) => d.id === body.departmentId)
  const emp: Employee = { ...body, id: `e${Date.now()}`, departmentName: dept?.name ?? "" }
  employees.unshift(emp)
  return [201, emp]
})

mock.onPut(/^\/employees\/[\w-]+$/).reply((config) => {
  const id = idFromUrl(config.url)
  const body = JSON.parse(config.data)
  if (employees.some((e) => e.email === body.email && e.id !== id)) {
    return [422, { detail: [{ loc: ["body", "email"], msg: "Email already exists" }] }]
  }
  const dept = departments.find((d) => d.id === body.departmentId)
  employees = employees.map((e) =>
    e.id === id ? { ...e, ...body, departmentName: dept?.name ?? e.departmentName } : e
  )
  return [200, employees.find((e) => e.id === id)]
})

mock.onDelete(/^\/employees\/[\w-]+$/).reply((config) => {
  const id = idFromUrl(config.url)
  employees = employees.filter((e) => e.id !== id)
  return [204]
})

// ---------- Departments ----------
mock.onGet("/departments").reply(() => [200, departments.map(withCount)])

mock.onGet(/^\/departments\/[\w-]+$/).reply((config) => {
  const dept = departments.find((d) => d.id === idFromUrl(config.url))
  return dept ? [200, withCount(dept)] : [404, { detail: "Department not found" }]
})

mock.onPost("/departments").reply((config) => {
  const body = JSON.parse(config.data)
  const dept = { id: `d${Date.now()}`, name: body.name, description: body.description ?? "" }
  departments.push(dept)
  return [201, withCount(dept)]
})

mock.onPut(/^\/departments\/[\w-]+$/).reply((config) => {
  const id = idFromUrl(config.url)
  const body = JSON.parse(config.data)
  departments = departments.map((d) =>
    d.id === id ? { ...d, name: body.name, description: body.description ?? "" } : d
  )
  employees = employees.map((e) => (e.departmentId === id ? { ...e, departmentName: body.name } : e))
  const dept = departments.find((d) => d.id === id)
  return dept ? [200, withCount(dept)] : [404, { detail: "Department not found" }]
})

mock.onDelete(/^\/departments\/[\w-]+$/).reply((config) => {
  const id = idFromUrl(config.url)
  if (employees.some((e) => e.departmentId === id)) {
    return [409, { detail: "Department still has employees" }]
  }
  departments = departments.filter((d) => d.id !== id)
  return [204]
})