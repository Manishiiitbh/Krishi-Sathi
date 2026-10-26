import { Outlet } from "react-router-dom"
import { DashboardSidebar, DashboardTopbar } from "@/components/dashboard/DashboardSidebar"

export default function DashboardLayout() {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background">
      <DashboardSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar />
        <main className="flex-1 p-3 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
