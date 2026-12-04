"use client";

import React, { useState, useEffect } from "react";
import { sound } from "../audio";
import {
  X,
  Check,
  Eye,
  EyeOff,
  AlertCircle,
  Users,
  ChevronDown,
  Sparkles,
  GraduationCap,
  Trash2,
} from "lucide-react";
import {
  SavedAccount,
  getStoredAccounts,
  saveStoredAccount,
  deleteStoredAccount,
  findAccountByEmail,
  encodePassword,
} from "../accountsStorage";

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  role: string;
  provider: "google" | "email" | "guest";
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  currentUser?: UserProfile | null;
  onSignOut?: () => void;
}

const AVATAR_OPTIONS = [
  { label: "Default Owl", url: "/scholar_avatar.jpg" },
  { label: "Student 1", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" },
  { label: "Student 2", url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80" },
  { label: "Student 3", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80" },
  { label: "Student 4", url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80" },
];

export default function AuthModal({ isOpen, onClose, onLoginSuccess, currentUser, onSignOut }: AuthModalProps) {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [schoolGrade, setSchoolGrade] = useState("Grade 11 (Junior)");
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0].url);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [registeredAccounts, setRegisteredAccounts] = useState<SavedAccount[]>([]);
  const [showAccountList, setShowAccountList] = useState(false);
  const [signInStep, setSignInStep] = useState<"email" | "password">("email");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  useEffect(() => {
    if (isOpen) {
      const accounts = getStoredAccounts();
      setRegisteredAccounts(accounts);
      setErrorMsg("");
      setSuccessMsg("");
      setShowAccountList(false);
      setSignInStep("email");
      setShowForgotPassword(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  if (currentUser) {
    const handleFacebookSignIn = () => {
      setIsLoading(true);
      setErrorMsg("");
      sound.playClick();

      setTimeout(() => {
        setIsLoading(false);
        sound.playSuccess();

        const fbUserEmail = "maria.santos@student.edu";
        let existing = findAccountByEmail(fbUserEmail);
        if (!existing) {
          existing = {
            id: `account-facebook-${Date.now()}`,
            name: "Maria Santos",
            email: fbUserEmail,
            passwordHash: encodePassword("facebook-oauth-token"),
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            role: "STEM Scholar • Grade 12",
            createdAt: new Date().toISOString(),
            provider: "email",
            lastLogin: new Date().toISOString(),
          };
          saveStoredAccount(existing);
        }

        const fbUserProfile: UserProfile = {
          name: existing.name,
          email: existing.email,
          avatar: existing.avatar,
          role: existing.role,
          provider: "email",
        };
        onLoginSuccess(fbUserProfile);
      }, 700);
    };

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.65)" }}
        onClick={onClose}
      >
        <div
          className="relative z-10 w-full max-w-sm rounded-3xl text-center"
          style={{
            padding: "28px 24px",
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border)",
            boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--border)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-white/[0.08] transition-colors cursor-pointer"
            aria-label="Close account modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center mt-2">
            <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-indigo-500/40 mb-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={currentUser.avatar || "/scholar_avatar.jpg"} alt={currentUser.name} className="w-full h-full object-cover" />
            </div>
            <h2 className="text-lg font-bold" style={{ color: "var(--text)" }}>
              {currentUser.name}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              {currentUser.email}
            </p>
            <span
              className="rounded-full text-[11px] font-medium"
              style={{ marginTop: "8px", padding: "4px 12px", backgroundColor: "var(--bg-input)", color: "var(--accent)", border: "1px solid var(--border)" }}
            >
              {currentUser.role}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSignInStep("email");
              onSignOut?.();
            }}
            className="w-full py-2.5 rounded-xl font-bold text-[13px] tracking-wider uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] cursor-pointer shadow-md"
            style={{ marginTop: "20px", backgroundColor: "var(--accent)", color: "#ffffff" }}
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail) {
      setErrorMsg("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (authMode === "signin" && signInStep === "email") {
      const found = findAccountByEmail(cleanEmail);
      if (!found) {
        setErrorMsg("Account not found. Create an account or check your email.");
        return;
      }
      sound.playClick();
      setSignInStep("password");
      return;
    }

    if (!cleanPassword) {
      setErrorMsg("Please enter your password.");
      return;
    }

    if (authMode === "signup") {
      if (!fullName.trim()) {
        setErrorMsg("Please enter your full name.");
        return;
      }
      if (cleanPassword.length < 6) {
        setErrorMsg("Password must be at least 6 characters.");
        return;
      }
      if (cleanPassword !== confirmPassword.trim()) {
        setErrorMsg("Passwords do not match.");
        return;
      }

      const existing = findAccountByEmail(cleanEmail);
      if (existing) {
        setErrorMsg("An account with this email already exists. Sign in instead!");
        return;
      }

      setIsLoading(true);
      sound.playClick();

      setTimeout(() => {
        const newAccount: SavedAccount = {
          id: `account-${Date.now()}`,
          name: fullName.trim(),
          email: cleanEmail,
          passwordHash: encodePassword(cleanPassword),
          avatar: selectedAvatar,
          role: schoolGrade,
          createdAt: new Date().toISOString(),
          provider: "email",
          lastLogin: new Date().toISOString(),
        };

        saveStoredAccount(newAccount);
        setRegisteredAccounts(getStoredAccounts());

        setIsLoading(false);
        sound.playSuccess();
        setSuccessMsg(`Welcome, ${newAccount.name}! Account registered.`);

        setTimeout(() => {
          const userProfile: UserProfile = {
            name: newAccount.name,
            email: newAccount.email,
            avatar: newAccount.avatar,
            role: newAccount.role,
            provider: "email",
          };
          onLoginSuccess(userProfile);
        }, 500);
      }, 650);
    } else {
      setIsLoading(true);
      sound.playClick();

      setTimeout(() => {
        const found = findAccountByEmail(cleanEmail);

        if (!found) {
          setIsLoading(false);
          setErrorMsg("Account not found. Create an account or check your email.");
          return;
        }

        const encodedInputPass = encodePassword(cleanPassword);
        if (found.passwordHash !== encodedInputPass) {
          setIsLoading(false);
          setErrorMsg("Incorrect password. Please try again.");
          return;
        }

        found.lastLogin = new Date().toISOString();
        saveStoredAccount(found);

        setIsLoading(false);
        sound.playSuccess();

        const userProfile: UserProfile = {
          name: found.name,
          email: found.email,
          avatar: found.avatar || "/scholar_avatar.jpg",
          role: found.role || "Scholar",
          provider: found.provider || "email",
        };
        onLoginSuccess(userProfile);
      }, 550);
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanNewPass = newPassword.trim();

    if (!cleanEmail) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    if (cleanNewPass.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }
    if (cleanNewPass !== confirmNewPassword.trim()) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    const found = findAccountByEmail(cleanEmail);
    if (!found) {
      setErrorMsg("Account not found. Check your email.");
      return;
    }

    found.passwordHash = encodePassword(cleanNewPass);
    saveStoredAccount(found);
    setRegisteredAccounts(getStoredAccounts());
    setPassword(cleanNewPass);
    setNewPassword("");
    setConfirmNewPassword("");
    sound.playSuccess();
    setSuccessMsg("Password updated! You can now sign in.");
    setShowForgotPassword(false);
  };

  const handleSelectSavedAccount = (acc: SavedAccount) => {
    sound.playClick();
    setEmail(acc.email);
    try {
      setPassword(atob(acc.passwordHash));
    } catch {
      setPassword("");
    }
    setAuthMode("signin");
    setSignInStep("password");
    setErrorMsg("");
    setShowAccountList(false);
  };

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    setErrorMsg("");
    sound.playClick();

    setTimeout(() => {
      setIsLoading(false);
      sound.playSuccess();

      const googleUserEmail = "alex.chen@student.edu";
      let existing = findAccountByEmail(googleUserEmail);
      if (!existing) {
        existing = {
          id: `account-google-${Date.now()}`,
          name: "Alex Chen",
          email: googleUserEmail,
          passwordHash: encodePassword("google-oauth-token"),
          avatar: "/scholar_avatar.jpg",
          role: "AP Honor Student • Grade 11",
          createdAt: new Date().toISOString(),
          provider: "google",
          lastLogin: new Date().toISOString(),
        };
        saveStoredAccount(existing);
      }

      const googleUserProfile: UserProfile = {
        name: existing.name,
        email: existing.email,
        avatar: existing.avatar,
        role: existing.role,
        provider: "google",
      };
      onLoginSuccess(googleUserProfile);
    }, 500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.65)" }}
    >
      {/* Ambient glow blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full opacity-25 blur-[120px]"
          style={{ backgroundColor: "var(--accent)" }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-[480px] h-[480px] rounded-full opacity-20 blur-[100px]"
          style={{ backgroundColor: "var(--cyan)" }}
        />
      </div>

      {/* ═══ Main sliding-panel card ═══ */}
      <div
        className="relative z-10 w-full max-w-[840px] my-auto"
        style={{
          minHeight: "560px",
          height: "580px",
          overflow: "hidden",
          borderRadius: "28px",
          border: "1px solid var(--border)",
          boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--border)",
          background: "var(--bg-card)",
        }}
      >

        {/* ── SIGN IN FORM (permanently left half) ── */}
        <div
          className="absolute inset-y-0 left-0 flex flex-col justify-center overflow-y-auto"
          style={{
            width: "50%",
            padding: "32px 36px",
            opacity: authMode === "signin" ? 1 : 0,
            transform: authMode === "signin" ? "translateX(0)" : "translateX(-28px)",
            transition: "opacity 0.35s ease, transform 0.35s ease",
            transitionDelay: authMode === "signin" ? "0.38s" : "0s",
            pointerEvents: authMode === "signin" ? "auto" : "none",
          }}
        >
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight mb-1" style={{ color: "var(--text)" }}>
            Sign In
          </h2>
          <p className="text-xs sm:text-[13px] mb-5 font-normal" style={{ color: "var(--text-muted)" }}>
            or use your email account
          </p>

          {/* Social button */}
          <div className="flex items-center gap-2.5 mb-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all cursor-pointer hover:border-indigo-400/40 active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)" }}
              title="Continue with Google"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span className="text-[12px] font-semibold" style={{ color: "var(--text)" }}>Continue with Google</span>
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px" style={{ backgroundColor: "var(--border)" }} />
            <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "var(--text-subtle)" }}>or</span>
            <div className="flex-1 h-px" style={{ backgroundColor: "var(--border)" }} />
          </div>

          {/* Alerts */}
          {errorMsg && authMode === "signin" && (
            <div className="mb-3 p-2.5 rounded-xl flex items-center gap-2 text-[12px] font-medium"
              style={{ background: "rgba(251,113,133,0.1)", border: "1px solid rgba(251,113,133,0.2)", color: "#fb7185" }}>
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && authMode === "signin" && (
            <div className="mb-3 p-2.5 rounded-xl flex items-center gap-2 text-[12px] font-medium"
              style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", color: "#34d399" }}>
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Saved accounts */}
          {registeredAccounts.length > 0 && (
            <div style={{ marginBottom: "12px" }}>
              <button
                type="button"
                onClick={() => setShowAccountList(!showAccountList)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[12px] transition-all cursor-pointer hover:border-indigo-400/40"
                style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text-muted)" }}
              >
                <span className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                  <span style={{ color: "var(--text)" }}>
                    {showAccountList ? "Choose to autofill:" : `Saved accounts (${registeredAccounts.length})`}
                  </span>
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${showAccountList ? "rotate-180" : ""}`}
                  style={{ color: "var(--accent)" }}
                />
              </button>
              {showAccountList && (
                <div className="mt-1.5 p-1 rounded-xl max-h-28 overflow-y-auto"
                  style={{ backgroundColor: "var(--bg-card-hover)", border: "1px solid var(--border)" }}>
                  {registeredAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="w-full p-1.5 rounded-lg flex items-center gap-2 hover:bg-white/5 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectSavedAccount(acc)}
                        className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={acc.avatar} alt={acc.name} className="w-6 h-6 rounded-full object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-semibold truncate" style={{ color: "var(--text)" }}>{acc.name}</p>
                          <p className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>{acc.email}</p>
                        </div>
                      </button>
                      {confirmDeleteId === acc.id ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              sound.playClick();
                              deleteStoredAccount(acc.id);
                              setRegisteredAccounts(getStoredAccounts());
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-0.5 rounded-md bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-bold transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              sound.playClick();
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-0.5 rounded-md border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] text-[10px] font-semibold transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playClick();
                            setConfirmDeleteId(acc.id);
                          }}
                          className="p-1 rounded-md text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                          title={`Delete ${acc.name}`}
                          aria-label={`Delete ${acc.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {showForgotPassword ? (
            <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
                style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "11px 14px" }}
              />
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
                  style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "11px 40px 11px 14px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:text-white transition-colors"
                  style={{ color: "var(--text-subtle)" }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Confirm New Password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
                style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "11px 14px" }}
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-[13px] tracking-wider uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] cursor-pointer shadow-md"
                style={{ backgroundColor: "var(--accent)", color: "#ffffff" }}
              >
                Reset Password
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowForgotPassword(false);
                  setErrorMsg("");
                }}
                className="text-[11px] font-medium cursor-pointer hover:underline text-center"
                style={{ color: "var(--accent)" }}
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmailAuth} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {signInStep === "email" ? (
                <>
                  <input
                    type="email"
                    required
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
                    style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "11px 14px" }}
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl font-bold text-[13px] tracking-wider uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] cursor-pointer disabled:opacity-60 shadow-md"
                    style={{ backgroundColor: "var(--accent)", color: "#ffffff" }}
                  >
                    Next
                  </button>
                </>
              ) : (
                <>
                  <div
                    className="w-full rounded-xl text-[12px] flex items-center justify-between gap-2"
                    style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "9px 14px" }}
                  >
                    <span className="truncate font-medium">{email}</span>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSignInStep("email");
                        setErrorMsg("");
                      }}
                      className="text-[11px] font-semibold shrink-0 cursor-pointer hover:underline"
                      style={{ color: "var(--accent)" }}
                    >
                      Change
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
                      style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "11px 40px 11px 14px" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:text-white transition-colors"
                      style={{ color: "var(--text-subtle)" }}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="text-right -mt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setErrorMsg("");
                        setSuccessMsg("");
                        setNewPassword("");
                        setConfirmNewPassword("");
                        setShowForgotPassword(true);
                      }}
                      className="text-[11px] font-medium cursor-pointer hover:underline"
                      style={{ color: "var(--accent)" }}
                    >
                      Forgot your password?
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl font-bold text-[13px] tracking-wider uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] cursor-pointer disabled:opacity-60 shadow-md"
                    style={{ backgroundColor: "var(--accent)", color: "#ffffff" }}
                  >
                    {isLoading ? "Signing in…" : "Sign In"}
                  </button>
                </>
              )}
            </form>
          )}
        </div>

        {/* ── SIGN UP FORM (permanently right half) ── */}
        <div
          className="absolute inset-y-0 right-0 flex flex-col justify-center overflow-y-auto"
          style={{
            width: "50%",
            padding: "32px 36px",
            opacity: authMode === "signup" ? 1 : 0,
            transform: authMode === "signup" ? "translateX(0)" : "translateX(28px)",
            transition: "opacity 0.35s ease, transform 0.35s ease",
            transitionDelay: authMode === "signup" ? "0.38s" : "0s",
            pointerEvents: authMode === "signup" ? "auto" : "none",
          }}
        >
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight mb-1" style={{ color: "var(--text)" }}>
            Create Account
          </h2>
          <p className="text-xs sm:text-[13px] mb-4 font-normal" style={{ color: "var(--text-muted)" }}>
            or use your email for registration
          </p>

          {/* Alerts */}
          {errorMsg && authMode === "signup" && (
            <div className="mb-3 p-2.5 rounded-xl flex items-center gap-2 text-[12px] font-medium"
              style={{ background: "rgba(251,113,133,0.1)", border: "1px solid rgba(251,113,133,0.2)", color: "#fb7185" }}>
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && authMode === "signup" && (
            <div className="mb-3 p-2.5 rounded-xl flex items-center gap-2 text-[12px] font-medium"
              style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", color: "#34d399" }}>
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleEmailAuth} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
              style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "10px 14px" }}
            />
            <div className="relative">
              <select
                value={schoolGrade}
                onChange={(e) => setSchoolGrade(e.target.value)}
                className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all appearance-none cursor-pointer"
                style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "10px 36px 10px 14px" }}
              >
                <option value="Grade 9 (Freshman)">Grade 9 (Freshman)</option>
                <option value="Grade 10 (Sophomore)">Grade 10 (Sophomore)</option>
                <option value="Grade 11 (Junior)">Grade 11 (Junior)</option>
                <option value="Grade 12 (Senior)">Grade 12 (Senior)</option>
                <option value="Undergraduate College">Undergraduate College</option>
                <option value="Graduate / Honors Scholar">Graduate / Honors Scholar</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-subtle)" }} />
            </div>

            {/* Avatar picker */}
            <div className="flex items-center gap-2 py-0.5">
              {AVATAR_OPTIONS.map((av, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedAvatar(av.url)}
                  className={`rounded-full p-0.5 border-2 transition-all cursor-pointer ${selectedAvatar === av.url ? "scale-110" : "opacity-60 hover:opacity-100"}`}
                  style={{ borderColor: selectedAvatar === av.url ? "var(--accent)" : "transparent" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={av.url} alt={av.label} className="w-7 h-7 rounded-full object-cover shadow-sm" />
                </button>
              ))}
            </div>

            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
              style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "10px 14px" }}
            />
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
                style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "10px 40px 10px 14px" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:text-white transition-colors"
                style={{ color: "var(--text-subtle)" }}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl text-[13px] focus:outline-none focus:border-[var(--border-focus)] transition-all placeholder:text-[var(--text-muted)] placeholder:opacity-60"
              style={{ backgroundColor: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text)", padding: "10px 14px" }}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl font-bold text-[13px] tracking-wider uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] cursor-pointer disabled:opacity-60 shadow-md"
              style={{ backgroundColor: "var(--accent)", color: "#ffffff" }}
            >
              {isLoading ? "Creating account…" : "Sign Up"}
            </button>
          </form>
        </div>

        {/* ══════════════════════════════════════════
            SLIDING GRADIENT OVERLAY PANEL
            signin → panel sits on RIGHT (left: 50%)
            signup → panel slides to LEFT (left: 0%)
        ══════════════════════════════════════════ */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: "50%",
            left: authMode === "signin" ? "50%" : "0%",
            transition: "left 0.72s cubic-bezier(0.77, 0, 0.175, 1)",
            background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)",
            zIndex: 20,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 32px",
            textAlign: "center",
          }}
        >
          {/* Decorative geometric background rings */}
          <div style={{
            position: "absolute", width: "320px", height: "320px", borderRadius: "50%",
            border: "2px solid rgba(255,255,255,0.12)", top: "-100px", right: "-100px", pointerEvents: "none",
          }} />
          <div style={{
            position: "absolute", width: "240px", height: "240px", borderRadius: "50%",
            border: "2px solid rgba(255,255,255,0.08)", bottom: "-80px", left: "-80px", pointerEvents: "none",
          }} />
          <div style={{
            position: "absolute", width: "160px", height: "160px", borderRadius: "50%",
            border: "2px solid rgba(255,255,255,0.08)", bottom: "15%", right: "-40px", pointerEvents: "none",
          }} />

          {/* Panel content — fades between states */}
          {authMode === "signin" ? (
            <div key="panel-signin" style={{ animation: "fadeIn 0.5s ease 0.45s both" }} className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-white/15 border border-white/25 shadow-xl shadow-blue-900/20">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl sm:text-[26px] font-extrabold text-white mb-2 tracking-tight">Hello, Friend!</h3>
              <p className="text-blue-100/85 text-xs sm:text-[13px] leading-relaxed mb-8 max-w-[240px] mx-auto font-normal">
                Enter your personal details and start your journey with ScholarSync
              </p>
              <button
                type="button"
                onClick={() => { setAuthMode("signup"); setErrorMsg(""); setSuccessMsg(""); sound.playClick(); }}
                className="px-9 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer active:scale-95 shadow-sm"
                style={{ border: "2px solid rgba(255,255,255,0.95)", color: "#ffffff", backgroundColor: "transparent" }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "white"; e.currentTarget.style.color = "#2563eb"; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "white"; }}
              >
                Sign Up
              </button>
            </div>
          ) : (
            <div key="panel-signup" style={{ animation: "fadeIn 0.5s ease 0.45s both" }} className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-white/15 border border-white/25 shadow-xl shadow-blue-900/20">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl sm:text-[26px] font-extrabold text-white mb-2 tracking-tight">Welcome Back!</h3>
              <p className="text-blue-100/85 text-xs sm:text-[13px] leading-relaxed mb-8 max-w-[240px] mx-auto font-normal">
                To stay connected please login with your personal info
              </p>
              <button
                type="button"
                onClick={() => { setAuthMode("signin"); setErrorMsg(""); setSuccessMsg(""); sound.playClick(); }}
                className="px-9 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer active:scale-95 shadow-sm"
                style={{ border: "2px solid rgba(255,255,255,0.95)", color: "#ffffff", backgroundColor: "transparent" }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "white"; e.currentTarget.style.color = "#2563eb"; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "white"; }}
              >
                Sign In
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}