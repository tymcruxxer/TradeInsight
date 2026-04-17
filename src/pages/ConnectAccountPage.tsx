import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Copy, CheckCircle, AlertCircle, ChevronRight, ShieldCheck, Key, Plug } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { accountApi } from '../lib/api';

const steps = [
  {
    number: 1,
    icon: ExternalLink,
    title: 'Open Deriv',
    description: 'Go to your Deriv account and navigate to the API Token section.',
  },
  {
    number: 2,
    icon: ShieldCheck,
    title: 'Set permissions',
    description: 'Create a token with Read permissions only. Do NOT enable trading permissions.',
  },
  {
    number: 3,
    icon: Key,
    title: 'Copy your token',
    description: 'Copy the generated API token — it looks like a random string of characters.',
  },
];

export function ConnectAccountPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [token, setToken] = useState('');
  const [tokenError, setTokenError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();

  const handleConnect = async () => {
    if (!token.trim()) {
      setTokenError('Please paste your API token');
      return;
    }
    setTokenError('');
    setApiError('');
    setLoading(true);
    try {
      await accountApi.connect(token.trim());
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Failed to connect account';
      setApiError(message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3">Account Connected!</h2>
          <p className="text-zinc-500 dark:text-zinc-400">
            Your Deriv account is now linked. Redirecting you to the dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-5">
            <Plug className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-3">Connect your Deriv account</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-base max-w-md mx-auto">
            Follow these simple steps to link your account. This is read-only — we can never place trades on your behalf.
          </p>
        </div>

        <div className="grid gap-4 mb-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = activeStep === index;
            const isDone = activeStep > index;
            return (
              <button
                key={step.number}
                onClick={() => setActiveStep(index)}
                className={`text-left w-full p-5 rounded-2xl border transition-all duration-200 ${
                  isActive
                    ? 'bg-white dark:bg-zinc-900 border-blue-300 dark:border-blue-700 shadow-sm shadow-blue-100 dark:shadow-none'
                    : isDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                      isDone
                        ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400'
                        : isActive
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {isDone ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-zinc-900 dark:text-white text-sm">
                        Step {step.number}: {step.title}
                      </p>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${isActive ? 'rotate-90 text-blue-500' : 'text-zinc-400'}`}
                      />
                    </div>
                    {isActive && (
                      <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1.5 leading-relaxed">
                        {step.description}
                      </p>
                    )}
                  </div>
                </div>

                {isActive && index === 0 && (
                  <div className="mt-4 ml-14">
                    <a
                      href="https://app.deriv.com/account/api-token"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setActiveStep(1)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Deriv API Token Page
                    </a>
                  </div>
                )}

                {isActive && index === 1 && (
                  <div className="mt-4 ml-14 space-y-3">
                    <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                      <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-2">Important settings:</p>
                      <ul className="space-y-1.5">
                        <li className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400">
                          <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          Enable <strong>Read</strong> permissions
                        </li>
                        <li className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400">
                          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                          Do <strong>NOT</strong> enable Trading permissions
                        </li>
                        <li className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400">
                          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                          Do <strong>NOT</strong> enable Admin permissions
                        </li>
                      </ul>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => setActiveStep(2)}>
                      Done, I set the permissions
                    </Button>
                  </div>
                )}

                {isActive && index === 2 && (
                  <div className="mt-4 ml-14">
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-3">
                      After creating the token, click "Copy" next to it on the Deriv page.
                    </p>
                    <Button variant="secondary" size="sm" onClick={() => document.getElementById('token-input')?.focus()}>
                      <Copy className="w-4 h-4" />
                      Ready to paste token
                    </Button>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-1">Paste your API token</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
            Your token is encrypted with AES-256 and stored securely. We never share it.
          </p>

          {apiError && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {apiError}
            </div>
          )}

          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                id="token-input"
                placeholder="e.g. a1Bc2Def3Ghi4Jkl5..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                error={tokenError}
                type="password"
              />
            </div>
            <Button onClick={handleConnect} loading={loading} className="flex-shrink-0 h-[42px] self-start">
              Connect Account
            </Button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5" />
            Read-only access — we can never trade on your behalf
          </div>
        </div>
      </div>
    </div>
  );
}
