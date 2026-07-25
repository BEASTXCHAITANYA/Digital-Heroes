import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ profile }) {
      const email = profile?.email;
      const adminEmails = (process.env.ADMIN_EMAILS ?? "")
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean);

      console.log("[auth] signIn check", {
        profileEmail: email,
        rawAdminEmails: process.env.ADMIN_EMAILS,
        parsedAdminEmails: adminEmails,
      });

      if (!email) return false;

      if (adminEmails.length > 0) {
        return adminEmails.some(
          (adminEmail) => adminEmail.toLowerCase() === email.toLowerCase(),
        );
      }

      return email === process.env.ADMIN_EMAIL;
    },
  },
});
