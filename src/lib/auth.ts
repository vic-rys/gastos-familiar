import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';

const users = [
  { id: '1', name: 'Victor', username: 'victor', passwordHash: '$2b$10$YmwzMg8oQuGZPAMhjZrsPuI3dmoU3LlTGsp0Al78IqoUquVzzZuES', telegramId: '8687229091' },
  { id: '2', name: 'Nubia', username: 'nubia', passwordHash: '$2b$10$MT313tnN0/V6SPka5BrWg.SDEv/wNeWj/ot9I6UHEP6RUkRtKwxS6', telegramId: '8980477902' },
];

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: { label: 'Usuario', type: 'text' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        const username = credentials?.username as string;
        const password = credentials?.password as string;
        if (!username || !password) return null;
        const user = users.find(u => u.username === username.toLowerCase());
        if (!user) return null;
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;
        return { id: user.id, name: user.name, email: `${user.username}@gastos.family` };
      },
    }),
  ],
  pages: { signIn: '/login' },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLogin = nextUrl.pathname.startsWith('/login');
      if (isOnLogin) {
        if (isLoggedIn) return Response.redirect(new URL('/', nextUrl));
        return true;
      }
      if (!isLoggedIn) return false;
      return true;
    },
  },
});
