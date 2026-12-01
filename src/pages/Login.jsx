import { useState } from "react";
import { Navigate } from "react-router-dom";
import { TextField, Button, Alert } from "@mui/material";
import { useAuth, HOME } from "../auth/AuthContext";
import "./Login.css";
import bookIllustration from "../assets/booknest-illustration.png";

function BooksIllustration() {
  return (
    <img
      className="books"
      src={bookIllustration}
      alt="BookNest book illustration"
    />
  );
}

export default function Login() {
  const { user, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // already logged in? go straight to your dashboard
  if (user) return <Navigate to={HOME[user.role]} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password); // the redirect above happens once user is set
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-card">
        <h1>Welcome to BookNest!</h1>
        <p className="login-subtitle">
          A home for Books and Bookworms!
          <br />
          Let&rsquo;s get started.
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            fullWidth
          />
          <TextField
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
          />
          <Button
            className="login-btn"
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
          >
            {loading ? "Signing in…" : "Login"}
          </Button>
        </form>

        <p className="login-register">
          Not a member? <a href="/register">Register now</a>
        </p>
      </section>

      <section className="login-art">
        <BooksIllustration />
        <p>Your next favorite read is waiting.</p>
      </section>
    </div>
  );
}