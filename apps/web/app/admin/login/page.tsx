"use client";

import { AdminAuthProvider } from "@/context/AdminAuthContext";
import AdminLoginPage from "@/route-components/admin/AdminLoginPage";

export default function AdminLoginRoute() {
  return (
    <AdminAuthProvider>
      <AdminLoginPage />
    </AdminAuthProvider>
  );
}


