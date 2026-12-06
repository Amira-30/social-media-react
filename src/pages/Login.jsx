import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { authApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/AuthShell";
import Field from "../components/Field";

export default function Login() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/";
  const [form, setForm] = useState({ login: "", password: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => { document.title = "Log in | Orbit"; }, []);

  const mutation = useMutation({
    // لو فيه @ نبعته كـ email، غير كده username
    mutationFn: () => {
      const id = form.login.trim();
      return authApi.signin({ [id.includes("@") ? "email" : "username"]: id, password: form.password });
    },
    onSuccess: (body) => {
      if (!saveSession(body)) return toast.error("Login succeeded but no token was returned");
      toast.success("Welcome back!");
      navigate(from, { replace: true });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.login.trim()) next.login = "Email or username is required";
    if (!form.password) next.password = "Password is required";
    setErrors(next);
    if (Object.keys(next).length === 0) mutation.mutate();
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see what's happening in your orbit."
      footer={<>New here? <Link to="/signup" className="font-bold text-accent hover:underline">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Email or username" value={form.login} onChange={set("login")} error={errors.login} placeholder="you@example.com" autoComplete="username" />
        <Field label="Password" type="password" value={form.password} onChange={set("password")} error={errors.password} placeholder="••••••••" autoComplete="current-password" />
        <button className="btn btn-accent w-full" disabled={mutation.isPending}>{mutation.isPending ? "Logging in..." : "Log in"}</button>
      </form>
    </AuthShell>
  );
}
