/**
 * One-off: verify email/password against project Supabase (uses .env VITE_* vars).
 * Usage:  TEST_EMAIL=... TEST_PASSWORD=...  node scripts/verify-user-login.mjs
 * Does not print the password.
 */
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_ANON_KEY
const email = process.env.TEST_EMAIL
const password = process.env.TEST_PASSWORD

if (!url || !key) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env')
  process.exit(1)
}
if (!email || !password) {
  console.error('Set TEST_EMAIL and TEST_PASSWORD')
  process.exit(1)
}

const supabase = createClient(url, key)
const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })

if (error) {
  console.error('Sign-in failed:', error.message)
  process.exit(2)
}

console.log('Sign-in OK. User id:', data.user?.id ?? '—')
console.log('Email:', data.user?.email ?? '—')
await supabase.auth.signOut()
process.exit(0)
