import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe auth config. No bcrypt/Prisma imports here so middleware can use it.
 * The real Credentials provider with DB lookup lives in auth.ts and runs in Node.
 */
export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [], // added in auth.ts
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = (user as any).id;
        token.orgId = (user as any).orgId;
        token.orgSlug = (user as any).orgSlug;
        token.role = (user as any).role;
        token.department = (user as any).department ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.userId;
        (session.user as any).orgId = token.orgId;
        (session.user as any).orgSlug = token.orgSlug;
        (session.user as any).role = token.role;
        (session.user as any).department = token.department ?? null;
      }
      return session;
    },
  },
};
