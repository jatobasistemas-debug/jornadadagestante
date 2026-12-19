import { isConfigured } from '@/lib/config';
export function Providers({ next = '/acesso' }: { next?: string }) {
  const suffix = '?next=' + encodeURIComponent(next);
  const google = process.env.GOOGLE_LOGIN_ENABLED === 'true',
    apple = process.env.APPLE_LOGIN_ENABLED === 'true';
  if (!isConfigured() || !process.env.APP_URL || (!google && !apple)) return null;
  return (
    <div className="stack">
      {google && (
        <a className="button secondary" href={'/auth/google' + suffix}>
          Continuar com Google
        </a>
      )}
      {apple && (
        <a className="button secondary" href={'/auth/apple' + suffix}>
          Continuar com Apple
        </a>
      )}
      <p className="form-note">Ou use seu e-mail e senha.</p>
    </div>
  );
}
