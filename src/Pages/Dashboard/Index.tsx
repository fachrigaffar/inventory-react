import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/Hooks/UseAuth"

export default function DashboardIndex() {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <Card>
        <CardHeader>
          <CardTitle>Welcome back, {user?.name}!</CardTitle>
          <CardDescription>
            You're logged in as <strong>{user?.role}</strong>. You can access:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-1">
            {user?.role === 'admin' && (
              <>
                <li>Suppliers & Customers</li>
                <li>Products, Incoming, and Expenses</li>
              </>
            )}
            {user?.role === 'employee' && (
              <li>Products, Incoming, and Expenses</li>
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}