import type { Metadata } from "next";
import AdminClient from "./AdminClient";

export const metadata: Metadata = {
  title: "Admin — Lista de espera | Nyzio",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminClient />;
}
