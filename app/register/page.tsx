import type { Metadata } from "next";
import { AuthScreen } from "../_components/auth-screen";

export const metadata: Metadata = { title: "สมัครสมาชิก" };

export default function Register() {
  return <AuthScreen mode="register" />;
}
