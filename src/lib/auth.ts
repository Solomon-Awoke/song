import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import bcrypt from "bcryptjs";
import clientPromise from "./mongo-client";
import User from "@/models/User";
import dbConnect from "@/lib/db";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  session: { strategy: "jwt" },
  // Use the request's own host (works on Vercel previews and the live domain)
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      // Google verifies emails, so someone who first signed up with email and
      // password can later use "Sign in with Google" on the same account
      // instead of getting an OAuthAccountNotLinked error.
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = String(credentials.email).trim();
        const ip = request ? getClientIp(request.headers) : "unknown";
        // Slow down password guessing: per IP and per account
        if (
          !rateLimit(`login:${ip}`, 20, 15 * 60 * 1000).allowed ||
          !rateLimit(`login-email:${email.toLowerCase()}`, 10, 15 * 60 * 1000).allowed
        ) {
          return null;
        }

        await dbConnect();
        const user = await User.findOne({ email });
        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(
          String(credentials.password),
          user.password
        );
        if (!isValid) return null;

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Profile page calls update({ name }) after a name change
      if (trigger === "update" && typeof session?.name === "string") {
        token.name = session.name.slice(0, 100);
      }
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || "viewer";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
});
