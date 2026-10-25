export function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-16 text-foreground">
      <article className="mx-auto max-w-2xl space-y-6 leading-relaxed">
        <a href="/" className="underline">SpecFlow AI</a>
        <h1 className="text-3xl font-semibold">Privacy notice</h1>
        <p className="text-sm text-muted-foreground">Updated October 25, 2026</p>
        <h2 className="text-xl font-semibold">Google sign-in</h2>
        <p>SpecFlow AI requests your Google account ID, name, and verified email address
          to identify you and open your personal workspace. Sign-in does not request
          access to your Gmail messages, Drive files, or Calendar.</p>
        <h2 className="text-xl font-semibold">Data stored by the app</h2>
        <p>The app stores your sign-in identity, hashed session tokens, and the projects,
          workflow content, settings, and exports you save in Neon Postgres. Session
          cookies are HttpOnly and expire after seven days. Signing out revokes the
          current session. Expiry prevents access; it does not delete your workspace.</p>
        <h2 className="text-xl font-semibold">Service providers</h2>
        <p>Google handles identity verification, Vercel hosts the app, and Neon stores
          app data. If you configure an AI provider or an external integration, content
          you send through that feature is processed by that provider. The app also
          includes Google Analytics and Vercel Analytics for usage measurement.</p>
        <h2 className="text-xl font-semibold">Questions and deletion requests</h2>
        <p>For privacy questions or to request deletion of stored account and workspace
          data, contact <a className="underline" href="mailto:audiobookstrial2@gmail.com">
            audiobookstrial2@gmail.com</a>, the app’s Google OAuth support contact.</p>
      </article>
    </main>
  );
}
