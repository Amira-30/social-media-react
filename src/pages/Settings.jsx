import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { KeyRound } from "lucide-react";
import { authApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { PASSWORD_HINT, PASSWORD_RULE } from "../lib/utils";
import Field from "../components/Field";

const empty = { password: "", newPassword: "", confirm: "" };

export default function Settings() {
  const { saveSession } = useAuth();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => { document.title = "Change password | Orbit"; }, []);

  const mutation = useMutation({
    mutationFn: () => authApi.changePassword({ password: form.password, newPassword: form.newPassword }),
    onSuccess: (body) => {
      saveSession(body); // الـ API بيرجّع token جديد بعد تغيير الباسورد
      toast.success("Password changed successfully");
      setForm(empty);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const n = {};
    if (!form.password) n.password = "Enter your current password";
    if (!PASSWORD_RULE.test(form.newPassword)) n.newPassword = PASSWORD_HINT;
    else if (form.newPassword === form.password) n.newPassword = "New password must be different";
    if (form.confirm !== form.newPassword) n.confirm = "Passwords do not match";
    setErrors(n);
    if (Object.keys(n).length === 0) mutation.mutate();
  };

  return (
    <section className="rounded-2xl border border-line bg-panel p-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-accent/10 text-accent"><KeyRound size={22} /></span>
        <div>
          <h1 className="text-xl font-extrabold">Change password</h1>
          <p className="text-sm text-muted">Use a strong password you don't use elsewhere.</p>
        </div>
      </div>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Current password" type="password" value={form.password} onChange={set("password")} error={errors.password} autoComplete="current-password" />
        <Field label="New password" type="password" value={form.newPassword} onChange={set("newPassword")} error={errors.newPassword} hint={PASSWORD_HINT} autoComplete="new-password" />
        <Field label="Confirm new password" type="password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} autoComplete="new-password" />
        <button className="btn btn-accent" disabled={mutation.isPending}>{mutation.isPending ? "Updating..." : "Update password"}</button>
      </form>
    </section>
  );
}
