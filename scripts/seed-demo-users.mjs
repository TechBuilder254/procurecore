import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const anonKey = process.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env')
  process.exit(1)
}

const supabase = createClient(url, anonKey)

const ADMIN_EMAIL = process.env.DEMO_ADMIN_EMAIL ?? 'admin@riara.example'
const ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD ?? 'Admin123!@#'
const USER_EMAIL = process.env.DEMO_USER_EMAIL ?? 'employee@riara.example'
const USER_PASSWORD = process.env.DEMO_USER_PASSWORD ?? 'Employee123!@#'

async function ensureUser(email, password, meta) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: meta },
  })

  // Supabase returns an error if the user already exists (or if signups disabled).
  if (error) {
    console.log(`[seed] signUp ${email}: ${error.message}`)
    return { ok: false, error: error.message }
  }

  console.log(`[seed] signUp ${email}: ok`, {
    userId: data.user?.id ?? null,
    session: Boolean(data.session),
  })
  return { ok: true }
}

async function main() {
  console.log('[seed] Creating demo users (Auth)…')

  await ensureUser(ADMIN_EMAIL, ADMIN_PASSWORD, {
    full_name: 'Riara Admin',
    company_name: 'Riara',
  })

  await ensureUser(USER_EMAIL, USER_PASSWORD, {
    full_name: 'Riara Employee',
    company_name: 'Riara',
  })

  console.log('[seed] Done.')
  console.log('[seed] Credentials:')
  console.log(`  admin:    ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`)
  console.log(`  employee: ${USER_EMAIL} / ${USER_PASSWORD}`)
  console.log('')
  console.log(
    '[seed] If login fails due to email confirmation, disable email confirmations in Supabase Auth settings or create users from the dashboard.',
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

