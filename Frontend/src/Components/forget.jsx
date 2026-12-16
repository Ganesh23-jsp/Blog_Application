import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Style/Login.css";

function Forget() {
    const [step, setStep] = useState("email");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [resetToken, setResetToken] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    async function requestOtp(event) {
        event.preventDefault();
        setError("");
        setMessage("");
        setSubmitting(true);

        try {
            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to request a password reset.");
                return;
            }

            setStep("otp");
        } catch {
            setError("Unable to reach the server. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    async function verifyOtp(event) {
        event.preventDefault();
        setError("");
        setMessage("");
        setSubmitting(true);

        try {
            const response = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp })
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to verify the OTP.");
                return;
            }

            if (!data.resetToken) {
                setError("The server did not return a password reset token. Please request a new OTP.");
                return;
            }

            setResetToken(data.resetToken);
            setStep("password");
        } catch {
            setError("Unable to reach the server. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    async function resetPassword(event) {
        event.preventDefault();
        setError("");

        if (newPassword.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ resetToken, newPassword, confirmPassword })
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to reset the password.");
                return;
            }

            navigate("/login");
        } catch {
            setError("Unable to reach the server. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    function changeEmail() {
        setStep("email");
        setOtp("");
        setError("");
        setMessage("");
    }

    return (
        <main className="login-container">
            <form
                className="login-box"
                onSubmit={step === "email" ? requestOtp : step === "otp" ? verifyOtp : resetPassword}
            >
                {step === "email" && (
                    <>
                        <h1>Forgot Password</h1>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            autoComplete="email"
                            required
                        />
                        <br />
                        <button type="submit" disabled={submitting}>
                            Send OTP
                        </button>
                    </>
                )}

                {step === "otp" && (
                    <>
                        <h1>Verify OTP</h1>
                        <p>Enter the OTP sent to {email}.</p>
                        <input
                            type="text"
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(event) => setOtp(event.target.value)}
                            inputMode="numeric"
                            maxLength={6}
                            autoComplete="one-time-code"
                            required
                        />
                        <br />
                        <button type="submit" disabled={submitting}>
                            Verify OTP
                        </button>
                        <br />
                        <button type="button" onClick={changeEmail}>Use a different email</button>
                    </>
                )}

                {step === "password" && (
                    <>
                        <h1>Choose a New Password</h1>
                        <input
                            type="password"
                            placeholder="New password"
                            value={newPassword}
                            onChange={(event) => setNewPassword(event.target.value)}
                            autoComplete="new-password"
                            required
                        />
                        <br />
                        <input
                            type="password"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            autoComplete="new-password"
                            required
                        />
                        <br />
                        <button type="submit" disabled={submitting}>
                            Reset Password
                        </button>
                    </>
                )}

                {message && <p className="success" role="status">{message}</p>}
                {error && <p className="error" role="alert">{error}</p>}
            </form>
        </main>
    );
}

export default Forget;
