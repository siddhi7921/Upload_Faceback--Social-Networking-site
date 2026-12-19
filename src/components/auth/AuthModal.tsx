"use client";

import React, { useState } from "react";
import { KeyRound, ShieldCheck, UserPlus, Users, X } from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";

export function AuthModal() {
  const { data, authModalOpen, setAuthModalOpen, mutateApi } = useFaceback();
  const [mode, setMode] = useState<"LOGIN" | "SIGNUP" | "RESET">("LOGIN");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("siddhinath@faceback.dev");
  const [password, setPassword] = useState("Faceback@2026");
  const [dob, setDob] = useState("2003-08-14");
  const [gender, setGender] = useState("MALE");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      if (mode === "LOGIN") {
        await mutateApi("/api/auth", { action: "login", email, password });
        setAuthModalOpen(false);
      } else if (mode === "SIGNUP") {
        await mutateApi("/api/auth", {
          action: "signup",
          firstName,
          lastName,
          email,
          password,
          dateOfBirth: dob,
          gender,
        });
        setAuthModalOpen(false);
      } else {
        const res = (await mutateApi("/api/auth", {
          action: "forgot_password",
          email,
          password,
        })) as { message?: string };
        setStatusMsg(res.message ?? "Reset processed.");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Authentication failed");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
      <div className="fb-card w-full max-w-[440px] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--fb-divider)] pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1877F2] text-lg font-extrabold text-white">
              f
            </span>
            <h3 className="text-lg font-bold">Faceback Account Center</h3>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="fb-input cursor-pointer rounded-full p-1.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Multi-Account Quick Switcher */}
        {(data?.accounts ?? []).length > 0 && (
          <div className="mb-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
              <Users className="h-3.5 w-3.5" /> Quick Account Switcher
            </p>
            <div className="flex flex-wrap gap-2">
              {(data?.accounts ?? []).map((acc) => {
                const active = acc.userId === data?.viewer.userId;
                return (
                  <button
                    key={acc.userId}
                    type="button"
                    onClick={async () => {
                      await mutateApi("/api/auth", {
                        action: "switch_account",
                        targetUserId: acc.userId,
                      });
                      setAuthModalOpen(false);
                    }}
                    className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      active
                        ? "border-[#1877F2] bg-[#1877F2]/10 text-[#1877F2]"
                        : "border-[var(--fb-divider)]"
                    }`}
                  >
                    <img src={acc.avatarUrl} alt={acc.displayName} className="h-5 w-5 rounded-full object-cover" />
                    <span>{acc.displayName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mb-3 grid grid-cols-3 gap-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode("LOGIN")}
            className={`cursor-pointer rounded-lg py-2 ${
              mode === "LOGIN" ? "bg-[#1877F2] text-white" : "fb-input"
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("SIGNUP");
              setEmail("");
              setPassword("");
            }}
            className={`cursor-pointer rounded-lg py-2 ${
              mode === "SIGNUP" ? "bg-[#1877F2] text-white" : "fb-input"
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => setMode("RESET")}
            className={`cursor-pointer rounded-lg py-2 ${
              mode === "RESET" ? "bg-[#1877F2] text-white" : "fb-input"
            }`}
          >
            Reset
          </button>
        </div>

        {errorMsg && (
          <div className="mb-3 rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-500">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="mb-3 rounded-lg bg-emerald-500/15 px-3 py-2 text-xs text-emerald-500">
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-2.5 text-sm">
          {mode === "SIGNUP" && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                required
                className="fb-input rounded-lg px-3 py-2 outline-none"
              />
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Surname"
                required
                className="fb-input rounded-lg px-3 py-2 outline-none"
              />
            </div>
          )}

          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address or phone number"
            required
            className="fb-input w-full rounded-lg px-3 py-2 outline-none"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "RESET" ? "New password (optional step 2)" : "Password"}
            required={mode !== "RESET"}
            className="fb-input w-full rounded-lg px-3 py-2 outline-none"
          />

          {mode === "SIGNUP" && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="fb-input rounded-lg px-3 py-2 outline-none"
              />
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="fb-input rounded-lg px-3 py-2 outline-none"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="CUSTOM">Custom</option>
                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1877F2] py-2.5 font-semibold text-white hover:bg-[#166FE5]"
          >
            {mode === "LOGIN" && <ShieldCheck className="h-4 w-4" />}
            {mode === "SIGNUP" && <UserPlus className="h-4 w-4" />}
            {mode === "RESET" && <KeyRound className="h-4 w-4" />}
            <span>
              {mode === "LOGIN"
                ? "Log In"
                : mode === "SIGNUP"
                ? "Create New Account"
                : "Verify & Reset Password"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
