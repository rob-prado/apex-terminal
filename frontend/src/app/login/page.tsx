import { LoginForm } from './login-form';

interface LoginPageProps {
  searchParams: Promise<{ reason?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { reason } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-titanium bg-hangar p-8 shadow-2xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Apex Terminal
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-alabaster">
            Controle de Reservas
          </h1>
          <p className="mt-1 text-sm text-mist">
            Acesse o módulo operacional do terminal executivo.
          </p>
        </div>

        {reason === 'expired' && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-amber-500/40 bg-amber-950/40 px-4 py-3 text-xs text-amber-200"
          >
            Sua sessão expirou ou foi invalidada. Faça login novamente.
          </div>
        )}

        <LoginForm />
      </div>
    </main>
  );
}
