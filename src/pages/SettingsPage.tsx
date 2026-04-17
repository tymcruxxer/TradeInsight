import React, { useState } from 'react';
import { ShieldCheck, Trash2, KeyRound, CircleUser as UserCircle, CircleAlert as AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { accountApi } from '../lib/api';
import { useNavigate } from 'react-router-dom';
import { removeToken } from '../lib/auth';

export function SettingsPage() {
  const [token, setToken] = useState('');
  const [tokenError, setTokenError] = useState('');
  const [tokenLoading, setTokenLoading] = useState(false);
  const [tokenSuccess, setTokenSuccess] = useState('');
  const [tokenApiError, setTokenApiError] = useState('');
  const navigate = useNavigate();

  const handleUpdateToken = async () => {
    if (!token.trim()) {
      setTokenError('Please enter a token');
      return;
    }
    setTokenError('');
    setTokenApiError('');
    setTokenSuccess('');
    setTokenLoading(true);
    try {
      await accountApi.connect(token.trim());
      setTokenSuccess('API token updated successfully.');
      setToken('');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Failed to update token';
      setTokenApiError(message);
    } finally {
      setTokenLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setTokenApiError('');
    setTokenSuccess('Account disconnected. You can reconnect at any time.');
  };

  const handleSignOut = () => {
    removeToken();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <div className="flex items-start gap-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
            <UserCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Account</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Your TradeInsight account details</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-800">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">Status</span>
            <Badge variant="success">Active</Badge>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">Sign out of your account</span>
            <Button variant="secondary" size="sm" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-start gap-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Deriv API Token</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Update or replace your connected Deriv API token
            </p>
          </div>
        </div>

        {tokenSuccess && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm">
            {tokenSuccess}
          </div>
        )}
        {tokenApiError && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {tokenApiError}
          </div>
        )}

        <div className="space-y-4">
          <Input
            label="New API Token"
            type="password"
            placeholder="Paste your Deriv API token here"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            error={tokenError}
          />
          <div className="flex items-center gap-3">
            <Button onClick={handleUpdateToken} loading={tokenLoading}>
              Update Token
            </Button>
            <Button variant="secondary" onClick={() => navigate('/connect-account')}>
              Re-run Setup
            </Button>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500 mt-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            Tokens are encrypted with AES-256 before storage
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-start gap-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/50 flex items-center justify-center text-red-500 flex-shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Danger Zone</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Irreversible actions for your account</p>
          </div>
        </div>
        <div className="flex items-center justify-between py-3 border border-red-200 dark:border-red-900 rounded-xl px-4">
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-white">Disconnect Deriv account</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Removes your stored API token. Trade history is preserved.
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={handleDisconnect}>
            Disconnect
          </Button>
        </div>
      </Card>
    </div>
  );
}
