"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, Mail, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/ui/logo";
import { loginAction } from "@/app/actions/auth";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await loginAction(formData);
      if (res?.error) {
        setError(res.error);
        toast.error(res.error);
      } else {
        toast.success("Welcome back!");
        router.push(params.get("redirect") ?? "/admin");
        router.refresh();
      }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong w-full max-w-md rounded-2xl p-8 shadow-glass"
    >
      <div className="mb-8 flex flex-col items-center text-center">
        <Logo showText={false} size={64} />
        <h1 className="mt-4 font-display text-2xl font-bold text-white">
          Admin Login
        </h1>
        <p className="mt-1 text-sm text-stone-400">
          5 Point Pickleball Kiblawan
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label flex items-center gap-2">
            <Mail size={14} className="text-brand-gold" /> Email
          </label>
          <input
            name="email"
            type="email"
            required
            placeholder="admin@example.com"
            className="input"
          />
        </div>
        <div>
          <label className="label flex items-center gap-2">
            <Lock size={14} className="text-brand-gold" /> Password
          </label>
          <input
            name="password"
            type="password"
            required
            placeholder="••••••••"
            className="input"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? (
            <>
              <Loader2 className="animate-spin" size={18} /> Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>
    </motion.div>
  );
}
