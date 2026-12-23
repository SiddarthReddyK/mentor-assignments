import type { ReactNode } from "react"

interface Props {
  title: string
  description?: string
  children?: ReactNode
}

export default function PageHeader({ title, description, children }: Props) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="flex gap-2">{children}</div>
    </div>
  )
}