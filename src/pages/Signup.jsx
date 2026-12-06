import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { authApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { EMAIL_RULE, PASSWORD_HINT, PASSWORD_RULE } from "../lib/utils";
import AuthShell from "../components/AuthShell";
import Field from "../components/Field";

const empty = { name: "", username: "", email: "", dateOfBirth: "", gender: "", password: "", rePassword: "" };

export default function Signup() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => { document.title = "Sign up | Orbit"; }, []);

  const mutation = useMutation({
    mutationFn: () => authApi.signup({ ...form, name: form.name.trim(), username: form.username.trim(), email: form.email.trim() }),
    onSuccess: (body) => {
      // الـ API بيرجّع token مع الـ signup، فنسجّل دخول على طول، وإلا نروح للـ login
      if (saveSession(body)) {
        toast.success("Account created, welcome to Orbit!");
        navigate("/", { replace: true });
      } else {
        toast.success("Account created, please log in");
        navigate("/login", { replace: true });
      }
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const n = {};
    if (form.name.trim().length < 3) n.name = "Name must be at least 3 characters";
    if (form.username.trim().length < 3) n.username = "Username must be at least 3 characters";
    if (!EMAIL_RULE.test(form.email)) n.email = "Enter a valid email";
    if (!form.dateOfBirth) n.dateOfBirth = "Date of birth is required";
    if (!form.gender) n.gender = "Select your gender";
    if (!PASSWORD_RULE.test(form.password)) n.password = PASSWORD_HINT;
    if (form.rePassword !== form.password) n.rePassword = "Passwords do not match";
    setErrors(n);
    if (Object.keys(n).length === 0) mutation.mutate();
  };

  return (
    <AuthShell title="Create your account" subtitle="Join Orbit and start sharing in a minute."
      footer={<>Already have an account? <Link to="/login" className="font-bold text-accent hover:underline">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" value={form.name} onChange={set("name")} error={errors.name} placeholder="Ahmed Ali" autoComplete="name" />
        <Field label="Username" value={form.username} onChange={set("username")} error={errors.username} placeholder="ahmed_ali" autoComplete="username" />
        <Field label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} placeholder="you@example.com" autoComplete="email" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date of birth" type="date" value={form.dateOfBirth} onChange={set("dateOfBirth")} error={errors.dateOfBirth} max={new Date().toISOString().slice(0, 10)} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Gender</span>
            <select value={form.gender} onChange={set("gender")} aria-invalid={!!errors.gender} className="input">
              <option value="">Select...</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {errors.gender && <span className="mt-1 block text-xs text-danger">{errors.gender}</span>}
          </label>
        </div>
        <Field label="Password" type="password" value={form.password} onChange={set("password")} error={errors.password} hint={PASSWORD_HINT} autoComplete="new-password" />
        <Field label="Confirm password" type="password" value={form.rePassword} onChange={set("rePassword")} error={errors.rePassword} autoComplete="new-password" />
        <button className="btn btn-accent w-full" disabled={mutation.isPending}>{mutation.isPending ? "Creating account..." : "Create account"}</button>
      </form>
    </AuthShell>
  );
}
