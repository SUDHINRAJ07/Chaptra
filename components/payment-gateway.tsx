"use client";

import { ArrowRight, ArrowUpRight, Check, Copy, CreditCard, Eye, EyeOff, Landmark, Lock, Mail, QrCode, ShieldCheck, User, UserCheck, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import {
  studioCheckoutApiUrl,
  studioRegisterPendingApiUrl,
  studioSendOtpApiUrl,
  studioSignInUrl,
  studioVerifyOtpApiUrl,
} from "./config";

export type PlanKey = "pro" | "team";
export type BillingKey = "monthly" | "annual";
type PaymentMethod = "card" | "qr" | "netbanking";
type CheckoutStep = "otp" | "credentials" | "payment";
type CheckoutPhase = "form" | "processing" | "verified" | "receipt";

type Receipt = {
  transaction_id: string;
  plan: string;
  billing: string;
  amount: string;
  method_detail: string;
  user_id: string;
  email: string;
  signin_url?: string;
};

const PLANS: Record<PlanKey, { name: string; tagline: string; monthly: string; annual: string }> = {
  pro: { name: "Author Pro", tagline: "Full layout & validation", monthly: "$19", annual: "$180" },
  team: { name: "Studio Team", tagline: "For publishing teams", monthly: "$49", annual: "$468" },
};

const BANKS = [
  { name: "HDFC Bank", short: "HDFC", code: "HD" },
  { name: "ICICI Bank", short: "ICICI", code: "IC" },
  { name: "State Bank of India", short: "SBI", code: "SB" },
  { name: "Axis Bank", short: "Axis", code: "AX" },
  { name: "Kotak Mahindra", short: "Kotak", code: "KM" },
  { name: "Yes Bank", short: "Yes Bank", code: "YB" },
];

const EXTRA_BANKS = [
  ...BANKS.map((b) => b.name),
  "Bank of Baroda",
  "Canara Bank",
  "Citibank",
  "HSBC",
];

function detectCardBrand(number: string): "VISA" | "MASTERCARD" | "AMEX" | "CARD" {
  const digits = number.replace(/\D/g, "");
  if (digits.startsWith("4")) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
  if (/^3[47]/.test(digits)) return "AMEX";
  return "CARD";
}

function SampleQrSvg() {
  const cells: { x: number; y: number }[] = [];
  const finder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const edge = x === 0 || y === 0 || x === 6 || y === 6;
        const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        if (edge || inner) cells.push({ x: ox + x, y: oy + y });
      }
    }
  };
  finder(0, 0);
  finder(14, 0);
  finder(0, 14);
  for (let y = 0; y < 21; y += 1) {
    for (let x = 0; x < 21; x += 1) {
      if ((x < 8 && y < 8) || (x >= 13 && y < 8) || (x < 8 && y >= 13)) continue;
      if (x >= 8 && x <= 12 && y >= 8 && y <= 12) continue;
      if ((x * 7 + y * 13 + x * y) % 5 < 2) cells.push({ x, y });
    }
  }
  return (
    <svg className="checkout-qr-svg" width="144" height="144" viewBox="0 0 21 21" role="img" aria-label="Sample UPI QR code">
      {cells.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#141414" />
      ))}
      <rect x="8.3" y="8.3" width="4.4" height="4.4" rx="0.8" fill="#ffbf00" />
      <text x="10.5" y="11.3" textAnchor="middle" fontSize="2.6" fontWeight="800" fill="#141414">C</text>
    </svg>
  );
}

export function PaymentGatewayModal({
  open,
  initialPlan,
  initialBilling,
  onClose,
}: {
  open: boolean;
  initialPlan: PlanKey;
  initialBilling: BillingKey;
  onClose: () => void;
}) {
  const reduced = useReducedMotion();
  const [plan, setPlan] = useState<PlanKey>(initialPlan);
  const [billing, setBilling] = useState<BillingKey>(initialBilling);
  const [step, setStep] = useState<CheckoutStep>("otp");
  const [phase, setPhase] = useState<CheckoutPhase>("form");

  // Step 1: Sign-up details + Email Demo OTP
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);

  // Step 2: User ID & Password
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [signupToken, setSignupToken] = useState("");
  const [regBusy, setRegBusy] = useState(false);

  // Step 3: Payment method
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [bank, setBank] = useState("HDFC Bank");
  const [secondsLeft, setSecondsLeft] = useState(299);
  const [processingStep, setProcessingStep] = useState(0);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [copiedField, setCopiedField] = useState<"user" | "pass" | null>(null);
  const [showReceiptPass, setShowReceiptPass] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPlan(initialPlan);
    setBilling(initialBilling);
    setStep("otp");
    setPhase("form");
    setFullName("");
    setEmail("");
    setOtpToken("");
    setDemoOtp("");
    setOtpInput("");
    setOtpBusy(false);
    setUserId("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirm(false);
    setSignupToken("");
    setRegBusy(false);
    setMethod("card");
    setCardName("");
    setCardNumber("");
    setExpiry("");
    setCvv("");
    setBank("HDFC Bank");
    setError("");
    setReceipt(null);
    setProcessingStep(0);
    setCopiedField(null);
    setShowReceiptPass(false);
    setSecondsLeft(299);
  }, [open, initialPlan, initialBilling]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && phase !== "processing") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, phase, onClose]);

  useEffect(() => {
    if (!open || step !== "payment" || method !== "qr" || phase !== "form") return;
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => (current <= 1 ? 299 : current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, step, method, phase]);

  useEffect(() => {
    if (phase !== "processing") return;
    setProcessingStep(0);
    const t1 = window.setTimeout(() => setProcessingStep(1), 650);
    const t2 = window.setTimeout(() => setProcessingStep(2), 1250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [phase]);

  if (!open) return null;

  const selectedPlan = PLANS[plan];
  const amount = selectedPlan[billing];
  const qrMinutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const qrSeconds = String(secondsLeft % 60).padStart(2, "0");
  const cardBrand = detectCardBrand(cardNumber);
  const displayCardNumber = cardNumber.trim() || "4242  ••••  ••••  4242";
  const displayCardName = (cardName.trim() || fullName.trim() || "ELENA ROWAN").toUpperCase();
  const displayExpiry = expiry.trim() || "08/29";

  const methodLabel =
    method === "card"
      ? "Debit / Credit Card"
      : method === "qr"
        ? "UPI QR Scanner"
        : bank;

  const statusLabels = [
    `Connecting to ${methodLabel}...`,
    "Verifying payment authorization...",
    `Activating ${userId.trim() || "your Studio account"}...`,
  ];

  async function postJson(url: string, body: Record<string, string>) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Request failed. Please check your details.");
    }
    return data;
  }

  function handleConnectionError(err: unknown) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("Failed to fetch")) {
      setError("Start the local Studio server (port 8765) to verify email OTP and activate your account.");
    } else {
      setError(message || "Something went wrong. Please try again.");
    }
  }

  async function handleSendOtp() {
    setError("");
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2) {
      setError("Enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setOtpBusy(true);
    try {
      if (!studioSendOtpApiUrl) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        setOtpToken("offline-otp-token");
        setDemoOtp(code);
        setOtpInput("");
        return;
      }
      const data = await postJson(studioSendOtpApiUrl, { full_name: cleanName, email: cleanEmail });
      setOtpToken(data.otp_token);
      setDemoOtp(data.demo_otp);
      setOtpInput("");
    } catch (err) {
      handleConnectionError(err);
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp() {
    setError("");
    const cleanOtp = otpInput.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError("Enter the 6-digit demo OTP.");
      return;
    }

    setOtpBusy(true);
    try {
      if (!studioVerifyOtpApiUrl) {
        if (cleanOtp !== demoOtp) throw new Error("Invalid OTP code. Check the demo OTP and try again.");
      } else {
        await postJson(studioVerifyOtpApiUrl, { otp_token: otpToken, otp: cleanOtp });
      }
      if (!userId.trim()) {
        const suggested = email.trim().split("@")[0].replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 24);
        if (suggested.length >= 3) setUserId(suggested);
      }
      setCardName((prev) => prev || fullName.trim());
      setStep("credentials");
    } catch (err) {
      handleConnectionError(err);
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleRegisterCredentials() {
    setError("");
    const cleanUser = userId.trim();
    if (cleanUser.length < 3 || cleanUser.length > 80) {
      setError("Use a User ID between 3 and 80 characters.");
      return;
    }
    if (password.length < 8 || password.length > 256) {
      setError("Use a password between 8 and 256 characters.");
      return;
    }
    if (!/[^\w\s]/.test(password)) {
      setError("Include at least one special character, such as @, # or !, in your password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setRegBusy(true);
    try {
      if (!studioRegisterPendingApiUrl) {
        setSignupToken("offline-signup-token");
      } else {
        const data = await postJson(studioRegisterPendingApiUrl, {
          otp_token: otpToken,
          user_id: cleanUser,
          password,
          confirmation: confirmPassword,
        });
        setSignupToken(data.signup_token);
        setUserId(data.user_id);
      }
      setStep("payment");
    } catch (err) {
      handleConnectionError(err);
    } finally {
      setRegBusy(false);
    }
  }

  function fillSampleCard() {
    setCardName(fullName.trim() || "Elena Rowan");
    setCardNumber("4242 4242 4242 4242");
    setExpiry("08/29");
    setCvv("424");
    setError("");
  }

  async function copyValue(kind: "user" | "pass", value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(kind);
      window.setTimeout(() => setCopiedField(null), 1500);
    } catch {
      setCopiedField(null);
    }
  }

  async function submitCheckout() {
    setError("");
    const payload: Record<string, string> = {
      signup_token: signupToken,
      plan,
      billing,
      method,
    };

    if (method === "card") {
      const digits = cardNumber.replace(/\D/g, "");
      if (cardName.trim().length < 2) {
        setError("Enter the cardholder name.");
        return;
      }
      if (digits.length < 13 || digits.length > 19) {
        setError("Enter a valid 13–19 digit sample card number.");
        return;
      }
      if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(expiry.trim())) {
        setError("Enter card expiry in MM/YY format.");
        return;
      }
      if (!/^\d{3,4}$/.test(cvv.trim())) {
        setError("Enter a valid 3 or 4 digit CVV.");
        return;
      }
      payload.card_name = cardName.trim();
      payload.card_number = digits;
      payload.expiry = expiry.trim();
      payload.cvv = cvv.trim();
    } else if (method === "qr") {
      payload.method_detail = "UPI QR Scan (chaptera.studio@upi)";
    } else {
      if (!bank.trim()) {
        setError("Choose a bank for Net Banking.");
        return;
      }
      payload.bank = bank.trim();
    }

    setPhase("processing");
    const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

    try {
      const requestReceipt = async (): Promise<Receipt> => {
        if (!studioCheckoutApiUrl) {
          const suffix = Math.floor(1000 + Math.random() * 9000);
          return {
            transaction_id: `TXN-SAMPLE-${suffix}`,
            plan: selectedPlan.name,
            billing: billing === "annual" ? "Annual" : "Monthly",
            amount,
            method_detail:
              method === "card"
                ? `Card •••• ${payload.card_number.slice(-4)}`
                : method === "qr"
                  ? "UPI QR Scan"
                  : bank,
            user_id: userId.trim(),
            email: email.trim().toLowerCase(),
            signin_url: "#studio-preview",
          };
        }

        const data = await postJson(studioCheckoutApiUrl, payload);
        return data as Receipt;
      };

      const [data] = await Promise.all([requestReceipt(), wait(reduced ? 300 : 1750)]);
      setReceipt(data);
      setPhase("verified");
      await wait(reduced ? 250 : 950);
      setPhase("receipt");
    } catch (err) {
      setPhase("form");
      handleConnectionError(err);
    }
  }

  const signInHref = receipt?.signin_url || studioSignInUrl || "#studio-preview";
  const isCenteredStage = phase !== "form";
  const stepIndex = step === "otp" ? 1 : step === "credentials" ? 2 : 3;

  return (
    <div
      className="checkout-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && phase !== "processing") onClose();
      }}
    >
      {!isCenteredStage ? (
        <motion.div
          className="saas-checkout-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-dialog-title"
          initial={reduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <button type="button" className="checkout-close" onClick={onClose} aria-label="Close payment gateway">
            <X size={17} />
          </button>

          {/* Left: Clean SaaS Order Summary */}
          <aside className="saas-summary">
            <div className="saas-brand-bar">
              <img src="/chaptera-logo.png" alt="Chaptera" width={128} height={26} />
              <span className="saas-test-badge">Sample Checkout</span>
            </div>

            <div className="saas-price-hero">
              <span className="saas-subscribe-label" id="checkout-dialog-title">Subscribe to {selectedPlan.name}</span>
              <div className="saas-price-display">
                <strong>{amount}</strong>
                <span>{billing === "annual" ? "/ year" : "/ month"}</span>
              </div>
            </div>

            <div className="saas-plan-controls">
              <div className="saas-segmented-pills" role="group" aria-label="Select plan">
                {(["pro", "team"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={plan === key}
                    onClick={() => setPlan(key)}
                  >
                    {PLANS[key].name}
                  </button>
                ))}
              </div>
              <div className="saas-billing-switch" role="group" aria-label="Billing cycle">
                <button type="button" aria-pressed={billing === "monthly"} onClick={() => setBilling("monthly")}>Monthly</button>
                <button type="button" aria-pressed={billing === "annual"} onClick={() => setBilling("annual")}>Annual (-20%)</button>
              </div>
            </div>

            <div className="saas-breakdown">
              <div>
                <span>{selectedPlan.name} ({billing === "annual" ? "Annual" : "Monthly"})</span>
                <strong>{amount}.00</strong>
              </div>
              <div>
                <span>Email verification &amp; Studio setup</span>
                <strong>Included</strong>
              </div>
              <div className="saas-breakdown-total">
                <span>Total due today</span>
                <strong>{amount}.00</strong>
              </div>
            </div>

            <div className="saas-trust-note">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Your account activates upon payment and unlocks Studio after Sign-In.</span>
            </div>
          </aside>

          {/* Right: Step Workspace */}
          <section className="saas-workspace">
            <nav className="saas-steps-bar" aria-label="Checkout steps">
              {[
                { id: "otp", num: 1, label: "Verify Email" },
                { id: "credentials", num: 2, label: "Account" },
                { id: "payment", num: 3, label: "Payment" },
              ].map((item, idx) => {
                const active = stepIndex === item.num;
                const done = stepIndex > item.num;
                return (
                  <div key={item.id} className={`saas-step-pill ${active ? "is-active" : ""} ${done ? "is-done" : ""}`}>
                    <span className="saas-step-dot">
                      {done ? <Check size={11} strokeWidth={3} /> : item.num}
                    </span>
                    <span>{item.label}</span>
                    {idx < 2 && <span className="saas-step-sep" aria-hidden="true" />}
                  </div>
                );
              })}
            </nav>

            <AnimatePresence mode="wait">
              {step === "otp" && (
                <motion.div
                  key="step-otp"
                  className="saas-step-body"
                  initial={reduced ? false : { opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? undefined : { opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="saas-step-heading">
                    <h3>Verify your email</h3>
                    <p>Enter your name and email address to receive a demo verification code.</p>
                  </div>

                  <div className="saas-form-stack">
                    <label className="saas-field">
                      <span>Full Name</span>
                      <div className="saas-input-box">
                        <User size={15} aria-hidden="true" />
                        <input
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Elena Rowan"
                          autoComplete="name"
                        />
                      </div>
                    </label>

                    <label className="saas-field">
                      <span>Email Address</span>
                      <div className="saas-input-box">
                        <Mail size={15} aria-hidden="true" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (otpToken) {
                              setOtpToken("");
                              setDemoOtp("");
                              setOtpInput("");
                            }
                          }}
                          placeholder="elena@example.com"
                          autoComplete="email"
                        />
                      </div>
                    </label>

                    {!otpToken ? (
                      <button type="button" className="saas-primary-cta" onClick={handleSendOtp} disabled={otpBusy}>
                        <span>{otpBusy ? "Sending demo code..." : "Send Demo Email OTP"}</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    ) : (
                      <>
                        <div className="demo-otp-inbox" role="status">
                          <div>
                            <small>Demo Email Sent · {email.trim().toLowerCase()}</small>
                            <strong>Verification OTP: <code>{demoOtp}</code></strong>
                          </div>
                          <button type="button" className="checkout-chip-btn" onClick={() => { setOtpInput(demoOtp); setError(""); }}>
                            Fill OTP
                          </button>
                        </div>

                        <label className="saas-field">
                          <span>6-Digit Verification Code</span>
                          <div className="saas-input-box">
                            <Lock size={15} aria-hidden="true" />
                            <input
                              value={otpInput}
                              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                              placeholder="Enter 6-digit OTP"
                              maxLength={6}
                              inputMode="numeric"
                              autoComplete="one-time-code"
                            />
                          </div>
                        </label>

                        <div className="checkout-step-actions">
                          <button type="button" className="saas-text-btn" onClick={handleSendOtp} disabled={otpBusy}>
                            Resend OTP
                          </button>
                        </div>

                        <button type="button" className="saas-primary-cta" onClick={handleVerifyOtp} disabled={otpBusy}>
                          <span>{otpBusy ? "Verifying..." : "Verify Email & Continue"}</span>
                          <ArrowRight size={16} aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              )}

              {step === "credentials" && (
                <motion.div
                  key="step-credentials"
                  className="saas-step-body"
                  initial={reduced ? false : { opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? undefined : { opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="saas-step-heading">
                    <h3>Create Studio login</h3>
                    <p>Set your User ID and password. They will activate as soon as payment finishes.</p>
                  </div>

                  <div className="verified-email-pill">
                    <UserCheck size={14} aria-hidden="true" />
                    <span>Email verified: <strong>{email.trim().toLowerCase()}</strong></span>
                  </div>

                  <div className="saas-form-stack">
                    <label className="saas-field">
                      <span>User ID</span>
                      <div className="saas-input-box">
                        <User size={15} aria-hidden="true" />
                        <input
                          value={userId}
                          onChange={(e) => setUserId(e.target.value)}
                          placeholder="elena-rowan"
                          minLength={3}
                          maxLength={80}
                          autoComplete="username"
                        />
                      </div>
                    </label>

                    <label className="saas-field">
                      <span>Password</span>
                      <div className="saas-input-box">
                        <Lock size={15} aria-hidden="true" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="8+ characters including @, #, !"
                          minLength={8}
                          maxLength={256}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="saas-inline-icon-btn"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword((prev) => !prev)}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </label>

                    <label className="saas-field">
                      <span>Confirm Password</span>
                      <div className="saas-input-box">
                        <Lock size={15} aria-hidden="true" />
                        <input
                          type={showConfirm ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          minLength={8}
                          maxLength={256}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="saas-inline-icon-btn"
                          aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"}
                          onClick={() => setShowConfirm((prev) => !prev)}
                        >
                          {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </label>

                    <button type="button" className="saas-primary-cta" onClick={handleRegisterCredentials} disabled={regBusy}>
                      <span>{regBusy ? "Saving account..." : "Continue to Payment"}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === "payment" && (
                <motion.div
                  key="step-payment"
                  className="saas-step-body"
                  initial={reduced ? false : { opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? undefined : { opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="saas-pay-header">
                    <div>
                      <h3>Payment method</h3>
                      <p>Activating <strong>{userId}</strong> upon completion</p>
                    </div>
                  </div>

                  <div className="saas-method-tabs" role="tablist" aria-label="Payment method">
                    <button type="button" role="tab" aria-selected={method === "card"} onClick={() => { setMethod("card"); setError(""); }}>
                      <CreditCard size={15} />
                      <span>Card</span>
                    </button>
                    <button type="button" role="tab" aria-selected={method === "qr"} onClick={() => { setMethod("qr"); setError(""); }}>
                      <QrCode size={15} />
                      <span>QR Scanner</span>
                    </button>
                    <button type="button" role="tab" aria-selected={method === "netbanking"} onClick={() => { setMethod("netbanking"); setError(""); }}>
                      <Landmark size={15} />
                      <span>Net Banking</span>
                    </button>
                  </div>

                  {method === "card" && (
                    <div className="saas-form-stack">
                      <div className="virtual-card-preview" aria-hidden="true">
                        <div className="virtual-card-top">
                          <span className="virtual-card-chip" />
                          <span className="virtual-card-brand">{cardBrand}</span>
                        </div>
                        <div className="virtual-card-number">{displayCardNumber}</div>
                        <div className="virtual-card-bottom">
                          <div>
                            <small>CARDHOLDER</small>
                            <span>{displayCardName}</span>
                          </div>
                          <div>
                            <small>EXPIRES</small>
                            <span>{displayExpiry}</span>
                          </div>
                        </div>
                      </div>

                      <div className="saas-card-header-row">
                        <span>Card information</span>
                        <button type="button" className="saas-text-btn" onClick={fillSampleCard}>
                          Use test card
                        </button>
                      </div>

                      <div className="saas-grouped-inputs">
                        <div className="saas-grouped-row">
                          <input
                            value={cardNumber}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
                              setCardNumber(digits.replace(/(.{4})/g, "$1 ").trim());
                            }}
                            placeholder="1234 1234 1234 1234"
                            maxLength={19}
                            inputMode="numeric"
                            autoComplete="cc-number"
                            aria-label="Card number"
                          />
                          <div className="saas-card-logos" aria-hidden="true">
                            <span className={cardBrand === "VISA" ? "is-lit" : ""}>VISA</span>
                            <span className={cardBrand === "MASTERCARD" ? "is-lit" : ""}>MC</span>
                            <span className={cardBrand === "AMEX" ? "is-lit" : ""}>AMEX</span>
                          </div>
                        </div>
                        <div className="saas-grouped-split">
                          <input
                            value={expiry}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                              setExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
                            }}
                            placeholder="MM / YY"
                            maxLength={5}
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            aria-label="Card expiry"
                          />
                          <input
                            type="password"
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                            placeholder="CVC"
                            maxLength={4}
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            aria-label="Security code CVC"
                          />
                        </div>
                      </div>

                      <label className="saas-field">
                        <span>Cardholder name</span>
                        <div className="saas-input-box">
                          <User size={15} aria-hidden="true" />
                          <input
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="Full name on card"
                            autoComplete="cc-name"
                          />
                        </div>
                      </label>
                    </div>
                  )}

                  {method === "qr" && (
                    <div className="checkout-qr-box">
                      <div className="checkout-qr-frame">
                        <span className="checkout-qr-beam" aria-hidden="true" />
                        <SampleQrSvg />
                      </div>
                      <div className="checkout-qr-meta">
                        <strong>Scan &amp; Pay {amount}</strong>
                        <small>UPI ID: <code>chaptera.studio@upi</code> · Expires in {qrMinutes}:{qrSeconds}</small>
                      </div>
                      <div className="checkout-upi-apps">
                        <span>GPay</span>
                        <span>PhonePe</span>
                        <span>Paytm</span>
                        <span>BHIM UPI</span>
                      </div>
                    </div>
                  )}

                  {method === "netbanking" && (
                    <div className="saas-form-stack">
                      <span className="checkout-field-label">Select Popular Bank</span>
                      <div className="saas-bank-grid">
                        {BANKS.map((item) => (
                          <button
                            key={item.name}
                            type="button"
                            className="saas-bank-card"
                            aria-pressed={bank === item.name}
                            onClick={() => setBank(item.name)}
                          >
                            <span className="saas-bank-monogram">{item.code}</span>
                            <span>{item.short}</span>
                          </button>
                        ))}
                      </div>
                      <label className="saas-field">
                        <span>Other Banks</span>
                        <select className="saas-select" value={bank} onChange={(e) => setBank(e.target.value)}>
                          {EXTRA_BANKS.map((bankName) => (
                            <option key={bankName} value={bankName}>{bankName}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}

                  <button type="button" className="saas-pay-cta" onClick={submitCheckout}>
                    <Lock size={15} aria-hidden="true" />
                    <span>Pay {amount}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {error && <p className="checkout-error" role="alert">{error}</p>}
          </section>
        </motion.div>
      ) : (
        <motion.div
          className="checkout-status-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gpay-status-title"
          initial={reduced ? false : { opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          {phase !== "processing" && (
            <button type="button" className="checkout-close" onClick={onClose} aria-label="Close payment status">
              <X size={18} />
            </button>
          )}

          <AnimatePresence mode="wait">
            {phase === "processing" && (
              <motion.div
                key="processing"
                className="gpay-stage"
                initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.25 }}
              >
                <div className="gpay-orb-wrap" aria-hidden="true">
                  <motion.span
                    className="gpay-halo"
                    animate={reduced ? undefined : { scale: [1, 1.38, 1], opacity: [0.45, 0, 0.45] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.svg
                    className="gpay-spinner"
                    viewBox="0 0 88 88"
                    animate={reduced ? undefined : { rotate: 360 }}
                    transition={{ duration: 1.05, repeat: Infinity, ease: "linear" }}
                  >
                    <circle cx="44" cy="44" r="39" fill="none" stroke="#eceae2" strokeWidth="4.5" />
                    <circle cx="44" cy="44" r="39" fill="none" stroke="#ffbf00" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="78 170" />
                  </motion.svg>
                  <div className="gpay-center-emblem">
                    {method === "card" ? <CreditCard size={24} /> : method === "qr" ? <QrCode size={24} /> : <Landmark size={24} />}
                  </div>
                </div>

                <div className="gpay-amount">{amount}</div>
                <h3 id="gpay-status-title" className="gpay-title">Processing payment...</h3>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={processingStep}
                    className="gpay-sub"
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    {statusLabels[processingStep]}
                  </motion.p>
                </AnimatePresence>

                <div className="gpay-pill-row">
                  <span>{selectedPlan.name}</span>
                  <span>•</span>
                  <span>{methodLabel}</span>
                </div>
              </motion.div>
            )}

            {phase === "verified" && (
              <motion.div
                key="verified"
                className="gpay-stage"
                initial={reduced ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="gpay-orb-wrap" aria-hidden="true">
                  <motion.span
                    className="gpay-ripple"
                    initial={reduced ? false : { scale: 0.65, opacity: 0.7 }}
                    animate={{ scale: 1.75, opacity: 0 }}
                    transition={{ duration: 0.85, ease: "easeOut" }}
                  />
                  <motion.div
                    className="gpay-verified-circle"
                    initial={reduced ? false : { scale: 0.55 }}
                    animate={{ scale: [0.55, 1.08, 1] }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
                      <motion.path
                        d="M9 19.5L16 26.5L29 12.5"
                        stroke="#ffffff"
                        strokeWidth="3.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={reduced ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.42, delay: 0.14, ease: "easeOut" }}
                      />
                    </svg>
                  </motion.div>
                </div>

                <div className="gpay-amount">{receipt?.amount ?? amount} Paid</div>
                <h3 id="gpay-status-title" className="gpay-title">Payment Successful</h3>
                <p className="gpay-sub">{receipt?.method_detail ?? methodLabel} · {receipt?.plan ?? selectedPlan.name}</p>
              </motion.div>
            )}

            {phase === "receipt" && receipt && (
              <motion.div
                key="receipt"
                className="gpay-receipt-stage"
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="gpay-receipt-header">
                  <div className="gpay-verified-badge" aria-hidden="true">
                    <Check size={20} strokeWidth={2.8} />
                  </div>
                  <div>
                    <span className="gpay-receipt-kicker">Payment Successful · Account Activated</span>
                    <h3 id="gpay-status-title">{receipt.amount} Paid · {receipt.plan}</h3>
                  </div>
                </div>

                <div className="checkout-receipt-grid">
                  <div><span>Transaction ID</span><strong>{receipt.transaction_id}</strong></div>
                  <div><span>Method</span><strong>{receipt.method_detail}</strong></div>
                </div>

                <div className="checkout-creds">
                  <h5>Activated Studio Login Credentials</h5>
                  <div className="credential-row">
                    <div>
                      <small>User ID</small>
                      <code>{receipt.user_id}</code>
                    </div>
                    <button type="button" className="checkout-copy-btn" onClick={() => copyValue("user", receipt.user_id)}>
                      {copiedField === "user" ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                    </button>
                  </div>
                  <div className="credential-row">
                    <div>
                      <small>Password</small>
                      <code>{showReceiptPass ? password : "••••••••••••"}</code>
                    </div>
                    <div className="credential-actions">
                      <button type="button" className="checkout-copy-btn" onClick={() => setShowReceiptPass((prev) => !prev)}>
                        {showReceiptPass ? "Hide" : "Show"}
                      </button>
                      <button type="button" className="checkout-copy-btn" onClick={() => copyValue("pass", password)}>
                        {copiedField === "pass" ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                      </button>
                    </div>
                  </div>
                  <p className="checkout-creds-note">
                    Your account is now active. Chaptera Studio opens strictly after signing in on the Sign-In page.
                  </p>
                </div>

                <a className="saas-pay-cta" href={signInHref} onClick={() => { if (signInHref.startsWith("#")) onClose(); }}>
                  <span>Continue to Sign In Page</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
