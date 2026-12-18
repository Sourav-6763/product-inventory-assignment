import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    const emailOk = /^\S+@\S+\.\S+$/.test(email);
    const passwordOk = password.length >= 6;
    if (!emailOk || !passwordOk) {
      setError("Enter a valid email and a password of 6+ characters");
      return;
    }
    sessionStorage.setItem("user", email);
    navigate("/");
  }

  return (
    <form className="login-card" onSubmit={handleSubmit} noValidate>
      <h1>Sign in to Stockroom</h1>
      <label className="login-field">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="login-field">
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {error && <p className="login-error">{error}</p>}
      <button className="login-button">Sign in</button>
    </form>
  );
}
