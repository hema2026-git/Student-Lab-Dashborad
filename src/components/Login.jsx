
import { useState } from "react";
import { BookOpen } from "lucide-react";

function Login({ onLogin, onShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:8000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed.");
      }

      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));

      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">

        <div className="login-logo">
          <BookOpen size={34} />
        </div>

        <h1>Student Lab Portal</h1>

        <p>Login to access your dashboard</p>

        <form onSubmit={handleSubmit}>

          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ marginBottom: 0, flex: 1, minWidth: 0 }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                border: "none",
                borderRadius: "9px",
                padding: "0 12px",
                background: "#eaf1ff",
                color: "#2563eb",
                fontWeight: 600
              }}
            >
              {showPassword ? "Hide" : "Show"}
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

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login to Dashboard"}
          </button>

        </form>

        <small>
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onShowRegister}
            style={{
              border: "none",
              background: "none",
              color: "#2563eb",
              fontWeight: 700
            }}
          >
            Register
          </button>
        </small>

      </div>
    </div>
  );
}

export default Login;
