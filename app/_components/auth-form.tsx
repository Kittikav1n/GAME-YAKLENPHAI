"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type HTMLInputTypeAttribute } from "react";
import { authClient } from "@/lib/auth-client";

type FieldProps = {
  name: string;
  label: string;
  placeholder: string;
  autoComplete: string;
  type?: HTMLInputTypeAttribute;
};

function Field({ name, label, placeholder, autoComplete, type = "text" }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>
      <div className="field-surface">
        <input
          id={name}
          name={name}
          type={visible ? "text" : type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-describedby={name === "confirmPassword" ? "auth-notice" : undefined}
          required
        />
        {isPassword && (
          <button
            type="button"
            className="password-toggle"
            aria-controls={name}
            aria-label={`${visible ? "ซ่อน" : "แสดง"}${label}`}
            onClick={() => setVisible(!visible)}
          />
        )}
      </div>
    </div>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [notice, setNotice] = useState<{ text: string; success?: boolean } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isLogin = mode === "login";
  const submitLabel = isLogin ? "เข้าสู่ระบบ" : "สร้างบัญชี";
  const pendingLabel = isLogin ? "กำลังเข้าสู่ระบบ…" : "กำลังสร้างบัญชี…";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");

    if (!isLogin && !name) {
      setNotice({ text: "กรุณากรอกชื่อที่แสดง" });
      form.querySelector<HTMLInputElement>("#name")?.focus();
      return;
    }

    if (!isLogin && password !== fields.get("confirmPassword")) {
      setNotice({ text: "รหัสผ่านและรหัสผ่านยืนยันไม่ตรงกัน" });
      form.querySelector<HTMLInputElement>("#confirmPassword")?.focus();
      return;
    }

    setNotice(null);
    setIsSubmitting(true);

    try {
      const { error } = isLogin
        ? await authClient.signIn.email({ email, password, rememberMe: fields.has("remember") })
        : await authClient.signUp.email({ name, email, password });

      if (error) {
        if (error.code === "INVALID_EMAIL_OR_PASSWORD") {
          setNotice({ text: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
        } else {
          const fallback = isLogin ? "เข้าสู่ระบบไม่สำเร็จ" : "สมัครสมาชิกไม่สำเร็จ";
          setNotice({ text: error.message || fallback });
        }
        return;
      }

      form.reset();
      if (isLogin) {
        setNotice({ text: "เข้าสู่ระบบสำเร็จ", success: true });
      } else {
        router.replace("/login");
      }
    } catch {
      setNotice({ text: "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองอีกครั้ง" });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={`auth-form auth-form--${mode}`} method="post" onSubmit={submit}>
      <div className="auth-fields">
        {isLogin ? (
          <>
            <Field name="email" label="อีเมล" placeholder="name@example.com" autoComplete="username" type="email" />
            <Field name="password" label="รหัสผ่าน" placeholder="กรอกรหัสผ่าน" autoComplete="current-password" type="password" />
          </>
        ) : (
          <>
            <Field name="name" label="ชื่อที่แสดง" placeholder="ชื่อ" autoComplete="nickname" />
            <Field name="email" label="อีเมล" placeholder="name@example.com" autoComplete="email" type="email" />
            <div className="password-pair">
              <Field name="password" label="รหัสผ่าน" placeholder="ตั้งรหัสผ่าน" autoComplete="new-password" type="password" />
              <Field name="confirmPassword" label="ยืนยันรหัสผ่าน" placeholder="กรอกอีกครั้ง" autoComplete="new-password" type="password" />
            </div>
          </>
        )}
      </div>

      <div className="form-options">
        <label className="checkbox-label">
          <input type="checkbox" name={isLogin ? "remember" : "terms"} required={!isLogin} />
          {isLogin ? "จดจำการเข้าสู่ระบบ" : "ยอมรับเงื่อนไขและนโยบายความเป็นส่วนตัว"}
        </label>
        {isLogin && (
          <button type="button" className="text-action" onClick={() => setNotice({ text: "ระบบรีเซ็ตรหัสผ่านยังไม่เปิดใช้งาน" })}>
            ลืมรหัสผ่าน?
          </button>
        )}
      </div>

      <button className="submit-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? pendingLabel : submitLabel}
      </button>
      <p id="auth-notice" className={notice?.success ? "auth-notice auth-notice--success" : "auth-notice"} role="status">
        {notice?.text}
      </p>
      <div className="provider-divider"><span>หรือ</span></div>
      <div className="provider-actions">
        {["Google", "Facebook"].map((provider) => (
          <button type="button" className="provider-button" key={provider} onClick={() => setNotice({ text: `การใช้บัญชี ${provider} ยังไม่เปิดใช้งาน` })}>
            {provider}
          </button>
        ))}
      </div>
    </form>
  );
}
