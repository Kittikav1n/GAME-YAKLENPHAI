"use client";

import { useState, type FormEvent, type HTMLInputTypeAttribute } from "react";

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
  const [notice, setNotice] = useState("");
  const isLogin = mode === "login";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLogin) {
      const fields = new FormData(event.currentTarget);
      if (fields.get("password") !== fields.get("confirmPassword")) {
        setNotice("รหัสผ่านและรหัสผ่านยืนยันไม่ตรงกัน");
        event.currentTarget.querySelector<HTMLInputElement>("#confirmPassword")?.focus();
        return;
      }
    }
    setNotice(isLogin ? "ระบบเข้าสู่ระบบยังไม่เปิดใช้งาน" : "ระบบสมัครสมาชิกยังไม่เปิดใช้งาน");
  }

  return (
    <form className={`auth-form auth-form--${mode}`} method="post" onSubmit={submit}>
      <div className="auth-fields">
        {isLogin ? (
          <>
            <Field name="username" label="ชื่อผู้ใช้หรืออีเมล" placeholder="ชื่อผู้ใช้ / อีเมล" autoComplete="username" />
            <Field name="password" label="รหัสผ่าน" placeholder="กรอกรหัสผ่าน" autoComplete="current-password" type="password" />
          </>
        ) : (
          <>
            <Field name="username" label="ชื่อผู้ใช้" placeholder="ตั้งชื่อผู้ใช้" autoComplete="username" />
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
          <button type="button" className="text-action" onClick={() => setNotice("ระบบรีเซ็ตรหัสผ่านยังไม่เปิดใช้งาน")}>
            ลืมรหัสผ่าน?
          </button>
        )}
      </div>

      <button className="submit-button" type="submit">{isLogin ? "เข้าสู่ระบบ" : "สร้างบัญชี"}</button>
      <div className="provider-divider"><span>หรือ</span></div>
      <div className="provider-actions">
        {["Google", "Facebook"].map((provider) => (
          <button type="button" className="provider-button" key={provider} onClick={() => setNotice(`การใช้บัญชี ${provider} ยังไม่เปิดใช้งาน`)}>
            {provider}
          </button>
        ))}
      </div>
      <p id="auth-notice" className="auth-notice" role="status">{notice}</p>
    </form>
  );
}
