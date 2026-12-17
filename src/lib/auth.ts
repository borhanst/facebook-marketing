import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import FacebookProvider from "next-auth/providers/facebook"
import bcrypt from "bcryptjs"
import { db } from "@/lib/db"

export const authOptions: NextAuthOptions = {
  providers: [
    // Email/Password Credentials Provider
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required")
        }

        const user = await db.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user || !user.password) {
          throw new Error("Invalid email or password")
        }

        if (!user.isActive) {
          throw new Error("Account is deactivated")
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error("Invalid email or password")
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        }
      },
    }),

    // Facebook OAuth Provider
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID || "",
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "facebook") {
        const providerId = account.providerAccountId
        // Facebook may not return an email; fall back to a stable placeholder
        // so the unique email column still holds a value.
        const email = user.email || `fb-${providerId}@users.noreply.local`

        const existingUser = await db.user.findFirst({
          where: { OR: [{ providerId }, { email }] },
        })

        if (!existingUser) {
          await db.user.create({
            data: {
              email,
              name: user.name,
              image: user.image,
              provider: "facebook",
              providerId,
            },
          })
        } else {
          await db.user.update({
            where: { id: existingUser.id },
            data: {
              providerId,
              image: user.image || existingUser.image,
            },
          })
        }
      }
      return true
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
        token.email = user.email ?? undefined
        token.name = user.name ?? undefined
        token.picture = user.image ?? undefined
        token.role = user.role ?? "user"
      }
      // OAuth sign-ins don't carry our database id on `user`; resolve it from
      // the provider account so the session always maps to a real user row.
      if (account?.provider === "facebook" && account.providerAccountId) {
        const dbUser = await db.user.findFirst({
          where: { providerId: account.providerAccountId },
        })
        if (dbUser) {
          token.id = dbUser.id
          token.email = dbUser.email
          token.name = dbUser.name ?? undefined
          token.picture = dbUser.image ?? undefined
          token.role = dbUser.role
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string
        session.user.image = token.picture as string
        session.user.role = token.role ?? "user"
      }
      return session
    },
  },
  pages: {
    // We handle sign-in within our SPA, no separate page needed
    signIn: "/",
    error: "/",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
}
