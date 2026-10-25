import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { resolveApiUrl } from "@/lib/runtime";

export function LoginPage() {
  const failed = new URLSearchParams(window.location.search).has("error");
  return (
    <AuthPageShell>
      <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-6">
        <h1 className="text-2xl font-semibold">Sign in to SpecFlow AI</h1>
        <p className="text-muted-foreground">Use your Google account to open your workspace.</p>
        {failed && <p role="alert" className="text-destructive">Google sign-in was not completed. Please try again.</p>}
        <a href={resolveApiUrl("/api/auth/google")} className="inline-flex min-h-11 items-center justify-center rounded-md border border-input bg-background px-6 font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Sign in with Google
        </a>
        <p className="text-sm text-muted-foreground"><a className="underline" href="/privacy">Privacy notice</a></p>
      </div>
    </AuthPageShell>
  );
}

export default LoginPage;
