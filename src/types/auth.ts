export type UserRole = 'admin' | 'manager' | 'employee'

export type AppUser = {
  id: string
  email: string | null
  fullName?: string | null
  companyName?: string | null
  role?: UserRole
}

