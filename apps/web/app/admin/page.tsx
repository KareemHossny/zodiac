"use client";

import { AdminAuthProvider } from "@/context/AdminAuthContext";
import AdminDashboard from "@/route-components/admin/AdminDashboard";

export default function AdminRoute() {
  return (
    <AdminAuthProvider>
      <AdminDashboard />
    </AdminAuthProvider>
  );
}


