import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Container from "../layout/Container";
import { safeReturnTo } from "../../routes/authNavigation";
import { validateAuth } from "../../utils/authValidation";
import AuthField from "./AuthField";

export default function AuthForm({ mode, onSubmit, initialEmail = "", notice }) {
  const registering = mode === "register";
  const location = useLocation();
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  const failureRef = useRef(null);

  // The disabled submit button loses focus while the request is pending.
  useEffect(() => {
    if (failure && !busy) failureRef.current?.focus();
  }, [failure, busy]);

  function clearError(event) {
    const name = event.target.name;
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
    setFailure("");
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const result = validateAuth(mode, fields);
    setErrors(result.errors);
    setFailure("");
    const first = Object.keys(result.errors)[0];
    if (first) {
      form.elements.namedItem(first)?.focus();
      return;
    }

    submitting.current = true;
    setBusy(true);
    try {
      await onSubmit(result.values);
    } catch (error) {
      setFailure(error.message || "We couldn't complete your request. Please try again.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <Container className="py-10 sm:py-section">
      <div className="mx-auto w-full max-w-[460px]">
        <h1 className="type-h1">{registering ? "Create an account" : "Welcome back"}</h1>
        <p className="type-body mt-3 text-graphite">
          {registering ? "Save your favourites and access your cart across devices." : "Sign in to your Oakly account."}
        </p>
        {notice && <p role="status" className="type-body mt-6 border-l-2 border-ink pl-4">{notice}</p>}

        <form noValidate onSubmit={submit} onChange={clearError} aria-busy={busy} className="mt-7 sm:mt-9">
          {failure && (
            <p ref={failureRef} tabIndex={-1} role="alert"
              className="type-body mb-5 scroll-mt-28 text-brick focus-visible:outline-brick">
              {failure}
            </p>
          )}
          <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:gap-6">
            {registering && (
              <div className="grid gap-4 sm:grid-cols-2">
                <AuthField name="firstName" label="First name" autoComplete="given-name" error={errors.firstName} />
                <AuthField name="lastName" label="Last name" autoComplete="family-name" optional error={errors.lastName} />
              </div>
            )}
            <AuthField name="email" label="Email address" type="email" autoComplete="email"
              defaultValue={initialEmail} error={errors.email} />
            <AuthField name="password" label="Password" type="password" error={errors.password}
              autoComplete={registering ? "new-password" : "current-password"}
              hint={registering ? "At least 15 characters. Maximum 72 UTF-8 bytes." : undefined} />
          </fieldset>
          <button type="submit" disabled={busy}
            className="mt-6 sm:mt-8 min-h-14 w-full bg-ink px-6 font-medium text-ivory transition-colors
              enabled:hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory
              disabled:opacity-60 motion-reduce:transition-none">
            {busy
              ? (registering ? "Creating account..." : "Signing in...")
              : (registering ? "Create Account" : "Sign In")}
          </button>
        </form>

        <p className="type-nav mt-3 sm:mt-5 text-center text-graphite">
          {registering ? "Already have an account? " : "Don't have an account? "}
          <Link to={registering ? "/login" : "/register"}
            state={{ returnTo: safeReturnTo(location.state?.returnTo) }}
            className="inline-flex min-h-11 items-center text-ink underline underline-offset-4">
            {registering ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </Container>
  );
}
