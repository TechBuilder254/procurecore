import { Route, Routes } from 'react-router-dom'
import { AuthLayout } from './layouts/AuthLayout.tsx'
import { DashboardLayout } from './layouts/DashboardLayout.tsx'
import { AdminLayout } from './layouts/AdminLayout.tsx'
import { LoginPage } from './pages/auth/LoginPage.tsx'
import { RegisterPage } from './pages/auth/RegisterPage.tsx'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage.tsx'
import { RequireAuth } from './routing/RequireAuth.tsx'
import { RequireRole } from './routing/RequireRole.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { LandingPage } from './pages/LandingPage.tsx'

// App (employee / manager) pages
import { DashboardPage } from './pages/dashboard/DashboardPage.tsx'
import { ProcurementsPage } from './pages/procurements/ProcurementsPage.tsx'
import { ProcurementCreatePage } from './pages/procurements/ProcurementCreatePage.tsx'
import { ProcurementDetailsPage } from './pages/procurements/ProcurementDetailsPage.tsx'
import { ApprovalsPage } from './pages/approvals/ApprovalsPage.tsx'
import { InventoryPage } from './pages/inventory/InventoryPage.tsx'
import { InventoryDetailsPage } from './pages/inventory/InventoryDetailsPage.tsx'
import { SuppliersPage } from './pages/suppliers/SuppliersPage.tsx'
import { SupplierDetailsPage } from './pages/suppliers/SupplierDetailsPage.tsx'
import { AssistantPage } from './pages/assistant/AssistantPage.tsx'
import { ReportsPage } from './pages/reports/ReportsPage.tsx'
import { SettingsPage } from './pages/settings/SettingsPage.tsx'
import { NotificationsPage } from './pages/notifications/NotificationsPage.tsx'

// Admin (isolated control center)
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx'
import { AdminUsersPage } from './pages/admin/AdminUsersPage.tsx'
import { AdminRolesPage } from './pages/admin/AdminRolesPage.tsx'
import { AdminProcurementsPage } from './pages/admin/AdminProcurementsPage.tsx'
import { AdminBudgetsPage } from './pages/admin/AdminBudgetsPage.tsx'
import { AdminSuppliersPage } from './pages/admin/AdminSuppliersPage.tsx'
import { AdminReportsPage } from './pages/admin/AdminReportsPage.tsx'
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage.tsx'
import { AdminSystemSettingsPage } from './pages/admin/AdminSystemSettingsPage.tsx'
import { AdminAiPage } from './pages/admin/AdminAiPage.tsx'
import { AdminBroadcastPage } from './pages/admin/AdminBroadcastPage.tsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route element={<RequireRole allow={['admin']} />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="roles" element={<AdminRolesPage />} />
            <Route path="procurements" element={<AdminProcurementsPage />} />
            <Route path="budgets" element={<AdminBudgetsPage />} />
            <Route path="suppliers" element={<AdminSuppliersPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="logs" element={<AdminAuditLogsPage />} />
            <Route path="ai" element={<AdminAiPage />} />
            <Route path="notifications" element={<AdminBroadcastPage />} />
            <Route path="settings" element={<AdminSystemSettingsPage />} />
          </Route>
        </Route>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/procurements" element={<ProcurementsPage />} />
          <Route path="/procurements/new" element={<ProcurementCreatePage />} />
          <Route path="/procurements/:id" element={<ProcurementDetailsPage />} />
          <Route element={<RequireRole allow={['admin', 'manager']} />}>
            <Route path="/approvals" element={<ApprovalsPage />} />
          </Route>
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/inventory/:id" element={<InventoryDetailsPage />} />
          <Route path="/suppliers" element={<SuppliersPage />} />
          <Route path="/suppliers/:id" element={<SupplierDetailsPage />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
