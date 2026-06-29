import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAdminAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const ok = await login(form.email, form.password);
      if (ok) {
        router.push('/admin');
      } else {
        setError('Invalid email or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <span className="font-serif font-bold text-2xl tracking-[0.25em] text-white">ZODIAC</span>
          <p className="text-[10px] tracking-[0.3em] text-[#C7A97B] uppercase mt-1">Admin Portal</p>
        </div>

        <div className="bg-[#161616] border border-[#2a2a2a] p-8">
          <h1 className="text-sm font-semibold tracking-[0.2em] text-white uppercase mb-1">Sign In</h1>
          <p className="text-xs text-[#666] mb-8">Access your admin dashboard</p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-4 py-3 mb-6"
            >
              <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-400">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-semibold tracking-[0.15em] text-[#666] uppercase block mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444]" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="admin@example.com"
                  required
                  data-testid="admin-input-email"
                  className="w-full bg-[#1e1e1e] border border-[#2a2a2a] text-white text-sm pl-9 pr-4 py-3 outline-none focus:border-[#C7A97B] transition-colors placeholder:text-[#444]"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-semibold tracking-[0.15em] text-[#666] uppercase block mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  required
                  data-testid="admin-input-password"
                  className="w-full bg-[#1e1e1e] border border-[#2a2a2a] text-white text-sm pl-9 pr-10 py-3 outline-none focus:border-[#C7A97B] transition-colors placeholder:text-[#444]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444] hover:text-[#888] transition-colors"
                >
                  {showPassword ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              data-testid="admin-button-login"
              className="w-full bg-[#C7A97B] text-[#111] text-xs font-bold tracking-[0.2em] py-3.5 hover:bg-[#b8996a] transition-colors mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#2a2a2a]">
            <p className="text-[10px] text-[#444] text-center">
              This portal is restricted to authorized personnel only.
            </p>
          </div>
        </div>

        <p className="text-center text-[10px] text-[#333] mt-6 tracking-wider">
          © 2026 ZODIAC. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
}

