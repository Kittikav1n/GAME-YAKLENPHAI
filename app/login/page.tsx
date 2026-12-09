import type { Metadata } from "next";
import { AuthScreen } from "../_components/auth-screen";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default function Login() {
  return <AuthScreen mode="login" />;
}
