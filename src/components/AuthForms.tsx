"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function FieldError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="error-box" role="alert">
      {message}
    </p>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? ""),
      establishmentName: String(fd.get("establishmentName") ?? ""),
      email: String(fd.get("email") ?? ""),
      password: String(fd.get("password") ?? ""),
    };

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Não foi possível criar a conta agora.");
        setLoading(false);
        return;
      }
      router.replace("/painel");
      router.refresh();
    } catch {
      setError("Falha de conexão. Confira sua internet e tente de novo.");
      setLoading(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate={false}>
      <FieldError message={error} />
      <div className="field">
        <label className="label" htmlFor="reg-name">
          Seu nome
        </label>
        <input id="reg-name" name="name" className="input" autoComplete="name" placeholder="Ana Souza" required minLength={2} maxLength={80} />
      </div>
      <div className="field">
        <label className="label" htmlFor="reg-establishment">
          Nome do estabelecimento
        </label>
        <input
          id="reg-establishment"
          name="establishmentName"
          className="input"
          placeholder="Café Aurora"
          required
          minLength={2}
          maxLength={80}
        />
        <p className="hint">Pode cadastrar mais de um depois, dentro do painel.</p>
      </div>
      <div className="field">
        <label className="label" htmlFor="reg-email">
          E-mail
        </label>
        <input id="reg-email" name="email" type="email" className="input" autoComplete="email" placeholder="voce@email.com" required maxLength={160} />
      </div>
      <div className="field">
        <label className="label" htmlFor="reg-password">
          Senha
        </label>
        <input
          id="reg-password"
          name="password"
          type="password"
          className="input"
          autoComplete="new-password"
          placeholder="Mínimo de 8 caracteres"
          required
          minLength={8}
          maxLength={72}
        />
      </div>
      <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
        {loading ? "Criando sua conta..." : "Criar conta e gerar meu QR"}
      </button>
      <p className="form-foot">
        Já tem conta? <Link href="/entrar">Entrar</Link>
      </p>
    </form>
  );
}

export function LoginForm({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      email: String(fd.get("email") ?? ""),
      password: String(fd.get("password") ?? ""),
      adminOnly: admin,
    };

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Não foi possível entrar agora.");
        setLoading(false);
        return;
      }
      router.replace(data.user?.role === "ADMIN" ? "/admin" : "/painel");
      router.refresh();
    } catch {
      setError("Falha de conexão. Confira sua internet e tente de novo.");
      setLoading(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <FieldError message={error} />
      <div className="field">
        <label className="label" htmlFor={admin ? "admin-email" : "login-email"}>
          E-mail
        </label>
        <input
          id={admin ? "admin-email" : "login-email"}
          name="email"
          type="email"
          className="input"
          autoComplete="email"
          placeholder={admin ? "admin@sugereqr.local" : "voce@email.com"}
          required
          maxLength={160}
        />
      </div>
      <div className="field">
        <label className="label" htmlFor={admin ? "admin-password" : "login-password"}>
          Senha
        </label>
        <input
          id={admin ? "admin-password" : "login-password"}
          name="password"
          type="password"
          className="input"
          autoComplete="current-password"
          placeholder="Sua senha"
          required
          maxLength={72}
        />
      </div>
      <button type="submit" className={admin ? "btn btn-dark btn-block btn-lg" : "btn btn-primary btn-block btn-lg"} disabled={loading}>
        {loading ? "Entrando..." : admin ? "Entrar no painel admin" : "Entrar no meu painel"}
      </button>
      {admin ? (
        <p className="form-foot">
          <Link href="/">Voltar ao site</Link>
        </p>
      ) : (
        <p className="form-foot">
          Ainda não tem conta? <Link href="/cadastro">Criar conta de proprietário</Link>
        </p>
      )}
    </form>
  );
}
