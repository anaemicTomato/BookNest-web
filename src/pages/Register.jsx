import { useState } from "react";
import { Link as RouterLink, Navigate } from "react-router-dom";
import { Alert, Button, TextField } from "@mui/material";
import { useAuth, HOME } from "../auth/AuthContext";
import { registerRequest } from "../api/auth";
import "./Login.css";      // the Register page shares the Login page layout
import "./Register.css";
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

export default function Register() {
  const { user } = useAuth();
  const [form, setForm] = useState({ fullName: "", email: "", username: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);   // true after the request was sent

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  // already logged in? go straight to your dashboard
  if (user) return <Navigate to={HOME[user.role]} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("The password needs at least 8 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await registerRequest(form);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-card register-card">
        {done ? (
          <div className="register-done">
            <h1>Request sent</h1>
            <p>A staff member will review your registration.</p>
            <p>
              Try logging in later. If your account was approved you will go straight in. If it is
              still waiting, the login page will tell you.
            </p>
            <Button component={RouterLink} to="/" variant="contained" size="large" className="register-back">
              Back to login
            </Button>
          </div>
        ) : (
          <>
            <h1>Create your account</h1>
            <p className="register-subtitle">
              Join BookNest to borrow, reserve and track your books. Library staff approve every new
              account.
            </p>

            <form className="login-form register-form" onSubmit={handleSubmit}>
              {error && <Alert severity="error">{error}</Alert>}

              <TextField label="Full name" value={form.fullName} onChange={set("fullName")} required fullWidth />
              <TextField label="Email" type="email" value={form.email} onChange={set("email")} required fullWidth />
              <TextField label="Username" value={form.username} onChange={set("username")} required fullWidth />
              <TextField
                label="Password"
                type="password"
                value={form.password}
                onChange={set("password")}
                helperText="At least 8 characters"
                required
                fullWidth
              />
              <TextField
                label="Confirm password"
                type="password"
                value={form.confirm}
                onChange={set("confirm")}
                required
                fullWidth
              />
              <Button type="submit" variant="contained" size="large" className="login-btn" disabled={loading}>
                {loading ? "Sending…" : "Send registration"}
              </Button>
            </form>

            <p className="login-register">
              Already a member? <RouterLink to="/">Login</RouterLink>
            </p>
          </>
        )}
      </section>

      <section className="login-art">
        <BooksIllustration />
        <p>Your next favorite read is waiting.</p>
      </section>
    </div>
  );
}
