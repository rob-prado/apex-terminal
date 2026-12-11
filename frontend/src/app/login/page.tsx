import { LoginForm } from './login-form';

interface LoginPageProps {
  searchParams: Promise<{
    reason?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { reason } = await searchParams;
  const sessionExpired = reason === 'expired';

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-titanium bg-hangar p-6 shadow-2xl sm:p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2.5 text-gold">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path d="M12 3 21 19H3L12 3Z" />
              <path d="M8.5 14h7" />
            </svg>
            <span className="text-xs font-semibold uppercase tracking-[0.22em]">
              Apex Terminal
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-semibold text-alabaster">
            Acesso Operacional
          </h1>
          <p className="mt-1 text-sm text-mist">
            Autentique-se para consultar e gerenciar reservas executivas.
          </p>
        </div>

        {sessionExpired && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-amber-500/40 bg-amber-950/30 px-4 py-3 text-xs text-amber-200"
          >
            Sua sessão expirou. Faça login novamente para continuar.
          </div>
        )}

        <LoginForm />
      </div>
    </div>
  );
}
