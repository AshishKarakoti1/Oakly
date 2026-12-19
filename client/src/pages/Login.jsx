import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import AuthForm from "../components/auth/AuthForm";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { login } = useAuth();
  const { state } = useLocation();
  const registered = state?.registered === true;
  const email = registered && typeof state.email === "string" ? state.email : "";

  useEffect(() => {
    const previous = document.title;
    document.title = "Sign in | Oakly";
    return () => { document.title = previous; };
  }, []);

  // AuthGate handles the return destination once login updates the session.
  return (
    <AuthForm
      mode="login"
      initialEmail={email}
      notice={registered ? "If your email was available, your account is ready. Please sign in." : null}
      onSubmit={login}
    />
  );
}
