import { Menu, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUIStore } from "@/store/useUIStore"

export default function Header() {
  const { toggleSidebar, theme, toggleTheme } = useUIStore()

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background px-4">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggleSidebar}>
        <Menu className="h-5 w-5" />
      </Button>
      <span className="font-semibold lg:hidden">EmployeeHub</span>
      <Button variant="ghost" size="icon" className="ml-auto" onClick={toggleTheme}>
        {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </Button>
    </header>
  )
}