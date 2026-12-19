import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthForm from "../components/auth/AuthForm";
import { useAuth } from "../hooks/useAuth";
import { safeReturnTo } from "../routes/authNavigation";

export default function Register() {
  const { register } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const active = useRef(false);

  useEffect(() => {
    const previous = document.title;
    document.title = "Create an account | Oakly";
    active.current = true;
    return () => {
      active.current = false;
      document.title = previous;
    };
  }, []);

  async function createAccount(fields) {
    await register(fields);
    // A delayed response must not redirect someone who already left this page.
    if (!active.current) return;
    navigate("/login", {
      replace: true,
      state: {
        registered: true,
        email: fields.email,
        returnTo: safeReturnTo(state?.returnTo),
      },
    });
  }

  return <AuthForm mode="register" onSubmit={createAccount} />;
}
