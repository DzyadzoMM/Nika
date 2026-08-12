import type { AuthOptions, User } from "next-auth";
import Github from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import PostgresAdapter from "@auth/pg-adapter";
import bcrypt from "bcrypt";
import { pool } from "@/db/db";

export const authConfig: AuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  adapter: PostgresAdapter(pool),
  session: { strategy: "jwt" },
  providers: [
    Github({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      credentials: {
        email: { label: "email", type: "email", required: true },
        password: { label: "password", type: "password", required: true },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;

        try {
          const { rows } = await pool.query(
            `SELECT id, email, name, password, role, image FROM users WHERE email = $1`,
            [credentials.email]
          );
          const user = rows[0];
          if (!user || !user.password) return null;

          const isValid = await bcrypt.compare(credentials.password, user.password);
          if (!isValid) return null;

          const { password, ...userWithoutPass } = user;
          console.log("Авторизація через логін/пароль. Фото користувача:", user.image);
          return userWithoutPass as User;
        } catch (err) {
          console.error("Помилка авторизації в БД:", err);
          return null;
        }
      },
    }),
  ],
  events: {
    async signIn({ user, account }) {
      try {
        console.log("=== Подія входу ===");
        console.log("Провайдер:", account?.provider);
        console.log("Email користувача:", user.email);
        console.log("Фото від провайдера:", user.image);

        const { rows } = await pool.query(
          `SELECT image FROM users WHERE email = $1`,
          [user.email]
        );
        const currentImage = rows[0]?.image;
        console.log("Фото в БД зараз:", currentImage);

        if (
          currentImage === "/images/default-avatar.png" &&
          user.image &&
          user.image.startsWith("http")
        ) {
          console.log("Фото дефолтне → оновлюю на фото від провайдера:", user.image);
          await pool.query(
            `UPDATE users SET image = $1 WHERE email = $2`,
            [user.image, user.email]
          );
        } else {
          console.log("Фото не оновлюється (або вже не дефолтне).");
        }

        await pool.query(
          `INSERT INTO login_history ("userId", provider) VALUES ($1, $2)`,
          [user.id, account?.provider]
        );
        console.log("Історія входу записана.");
      } catch (err) {
        console.error("Помилка в signIn event:", err);
      }
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role ?? "user";
        token.email = user.email;
        console.log("JWT: користувач присутній. Email:", user.email);
      } else {
        console.log("JWT: користувача немає, використовую token.email:", token.email);
      }

      try {
        const { rows } = await pool.query(
          `SELECT image FROM users WHERE email = $1`,
          [token.email]
        );
        token.image = rows[0]?.image || "/images/default-avatar.png";
        console.log("JWT: фото з БД:", token.image);
      } catch (err) {
        console.error("JWT: помилка отримання фото з БД:", err);
        token.image = "/images/default-avatar.png";
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.image = token.image as string;
        console.log("Session: роль користувача:", session.user.role);
        console.log("Session: фото користувача:", session.user.image);
      }
      return session;
    },
  },
  pages: {
    signIn: "/signin",
  },
};
