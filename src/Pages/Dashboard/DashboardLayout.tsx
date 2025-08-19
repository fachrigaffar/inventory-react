import { Button } from "@/components/ui/button"
import { Link, Outlet, useNavigate } from "react-router-dom"
import { useAuth } from "@/Hooks/UseAuth"
import { LogOut } from "lucide-react"

const menuItems = [
  { name: "Products", path: "/dashboard/products", role: "admin|employee" },
  { name: "Incoming", path: "/dashboard/incoming", role: "admin|employee" },
  { name: "Expenses", path: "/dashboard/expenses", role: "admin|employee" },
  { name: "Suppliers", path: "/dashboard/suppliers", role: "admin" },
  { name: "Customers", path: "/dashboard/customers", role: "admin" },
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Check if user has access to a menu item
  const hasAccess = (roles: string) => {
    if (!user) return false
    const requiredRoles = roles.split('|')
    return requiredRoles.includes(user.role)
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg h-screen fixed">
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold text-blue-600">InventoryApp</h2>
          <p className="text-sm text-gray-500 mt-1">Welcome, {user?.name}</p>
        </div>
        <nav className="mt-6">
          <ul className="space-y-2 px-4">
            {menuItems.map((item) => (
              hasAccess(item.role) && (
                <li key={item.path}>
                  <Button
                    asChild
                    variant="ghost"
                    className="w-full justify-start"
                  >
                    <Link to={item.path}>{item.name}</Link>
                  </Button>
                </li>
              )
            ))}
          </ul>
        </nav>
        <div className="absolute bottom-6 left-6">
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}