
import { useState } from "react";
import { BookOpen } from "lucide-react";

function Register({ onShowLogin }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (fullName.trim().length < 3) {
      setError("Name must contain at least 3 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:8000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Registration failed.");
      }

      setSuccess("Registration successful! Please login.");

      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        onShowLogin();
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const passwordButtonStyle = {
    border: "none",
    borderRadius: "9px",
    padding: "0 12px",
    background: "#eaf1ff",
    color: "#2563eb",
    fontWeight: 600,
  };

  return (
    <div className="login-page">
      <div className="login-box">

        <div className="login-logo">
          <BookOpen size={34} />
        </div>

        <h1>Create Account</h1>

        <p>Register to access the Student Lab Portal</p>

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>

          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            required
          />

          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>

          <div style={{
            display: "flex",
            gap: "8px",
            marginBottom: "17px"
          }}>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              required
              style={{ marginBottom: 0, flex: 1, minWidth: 0 }}
            />

            <button
              type="button"
              style={passwordButtonStyle}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <label>Confirm Password</label>

          <div style={{
            display: "flex",
            gap: "8px",
            marginBottom: "17px"
          }}>
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              required
              style={{ marginBottom: 0, flex: 1, minWidth: 0 }}
            />

            <button
              type="button"
              style={passwordButtonStyle}
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>

          {error && (
            <p style={{
              color: "#dc2626",
              fontSize: "12px",
              margin: "0 0 12px"
            }}>
              {error}
            </p>
          )}

          {success && (
            <p style={{
              color: "#16a34a",
              fontSize: "12px",
              margin: "0 0 12px"
            }}>
              {success}
            </p>
          )}

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Registering..." : "Create Account"}
          </button>

        </form>

        <small>
          Already have an account?{" "}
          <button
            type="button"
            onClick={onShowLogin}
            style={{
              border: "none",
              background: "none",
              color: "#2563eb",
              fontWeight: 700
            }}
          >
            Login
          </button>
        </small>

      </div>
    </div>
  );
}

export default Register;
