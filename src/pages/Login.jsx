import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { LogIn } from 'lucide-react';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../store/authStore';
import { useTranslation } from '../i18n/useTranslation';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();
  const { t } = useTranslation();

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: 'admin@gmail.com' },
  });

  const mutation = useMutation({
    mutationFn: ({ email, password }) => authApi.login(email, password),
    onSuccess: ({ user, token }) => {
      login(user, token);
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    },
  });

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="absolute top-4 end-4">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-block bg-white rounded-xl p-3 mb-4">
            <img src="/logo.png" alt="A2ZSolutions" className="h-14 w-auto object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-white">{t('login.title')}</h1>
          <p className="text-sm text-text-muted mt-2">{t('login.subtitle')}</p>
          <p className="text-xs text-accent mt-1">{t('login.adminOnly')}</p>
        </div>

        <div className="bg-secondary border border-border rounded-xl p-6 space-y-5">
          <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
            <Input
              label={t('login.email')}
              type="email"
              placeholder="admin@gmail.com"
              error={errors.email?.message}
              {...register('email', { required: t('login.emailRequired') })}
            />
            <Input
              label={t('login.password')}
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password', { required: t('login.passwordRequired') })}
            />

            {mutation.isError && (
              <p className="text-sm text-red-400">
                {mutation.error?.response?.data?.message
                  || mutation.error?.response?.data?.errors?.email?.[0]
                  || t('login.invalidCredentials')}
              </p>
            )}

            <Button type="submit" className="w-full" loading={mutation.isPending}>
              <LogIn size={16} /> {t('login.signIn')}
            </Button>
          </form>

          <div className="border-t border-border pt-4">
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => mutation.mutate({ email: 'admin@gmail.com', password: 'admin123' })}
              loading={mutation.isPending}
            >
              {t('login.demoAdmin')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
