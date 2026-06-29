"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { createClient } from '@/lib/supabase/browser';

interface AdminAuthContextType {
  isAuthenticated: boolean;
  adminEmail: string;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await supabase
        .from('profiles')
        .select('role,email')
        .eq('id', data.user.id)
        .single();

      setIsAuthenticated(profile?.role === 'admin');
      setAdminEmail(String(profile?.email ?? data.user.email ?? ''));
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setIsAuthenticated(false);
        setAdminEmail('');
      }
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error || !data.user) return false;

    const { data: profile } = await supabase
      .from('profiles')
      .select('role,email')
      .eq('id', data.user.id)
      .single();

    const ok = profile?.role === 'admin';
    if (!ok) {
      await supabase.auth.signOut();
      return false;
    }

    setIsAuthenticated(true);
    setAdminEmail(String(profile.email ?? data.user.email ?? email));
    return true;
  };

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setAdminEmail('');
  };

  return (
    <AdminAuthContext.Provider value={{ isAuthenticated, adminEmail, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
