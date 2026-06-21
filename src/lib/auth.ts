import type { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { queryOne, query } from '@/lib/db'
import type { User } from '@/lib/types'

const ADMIN_EMAILS = new Set([
  'mohib@aseelapp.com',
  'arezo.s@aseelapp.com',
  'raqeeb@aseelapp.com',
])

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== 'google') return false

      const allowedDomain = process.env.ALLOWED_DOMAIN
      if (allowedDomain && user.email) {
        const domain = user.email.split('@')[1]
        if (domain !== allowedDomain) return false
      }

      if (user.email && user.name) {
        const role = ADMIN_EMAILS.has(user.email) ? 'admin' : 'staff'
        await query(
          `INSERT INTO users (email, name, avatar_url, role)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (email) DO UPDATE
           SET name = EXCLUDED.name, avatar_url = EXCLUDED.avatar_url, role = $4`,
          [user.email, user.name, user.image ?? null, role]
        )
      }

      return true
    },

    async jwt({ token, user }) {
      // On sign-in, user object is present — embed role from DB immediately
      const emailToLookup = user?.email ?? (token.email as string | undefined)
      if (emailToLookup) {
        const dbUser = await queryOne<User>(
          'SELECT id, role, is_active FROM users WHERE email = $1',
          [emailToLookup]
        )
        if (dbUser) {
          token.role = dbUser.role
          token.id = dbUser.id
          token.is_active = dbUser.is_active
        }
      }
      return token
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.is_active = token.is_active as boolean
      }
      return session
    },
  },
  pages: {
    signIn: '/',
  },
}
