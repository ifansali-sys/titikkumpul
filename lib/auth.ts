import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { titikKumpul: true },
        })
        if (!user) return null

        const valid = await bcrypt.compare(credentials.password, user.passwordHash)
        if (!valid) return null

        return {
          id: user.id,
          name: user.nama,
          email: user.email,
          role: user.role,
          hp: user.hp ?? undefined,
          titikKumpulId: user.titikKumpulId ?? undefined,
          titikKumpulNama: user.titikKumpul?.nama ?? undefined,
          titikKumpulKode: user.titikKumpul?.kode ?? undefined,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.hp = (user as any).hp
        token.titikKumpulId = (user as any).titikKumpulId
        token.titikKumpulNama = (user as any).titikKumpulNama
        token.titikKumpulKode = (user as any).titikKumpulKode
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        const u = session.user as any
        u.id = token.id
        u.role = token.role
        u.hp = token.hp
        u.titikKumpulId = token.titikKumpulId
        u.titikKumpulNama = token.titikKumpulNama
        u.titikKumpulKode = token.titikKumpulKode
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
}
