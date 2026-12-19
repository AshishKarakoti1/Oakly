import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthField from "../components/auth/AuthField";
import { useAuth } from "../hooks/useAuth";
import { prepareProfile } from "../utils/profile";

export default function AccountProfile() {
  const { user, pending, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState("");
  const [saved, setSaved] = useState(false);
  const feedback = useRef(null);
  const values = draft ?? user;
  const { errors, changes } = prepareProfile(user, values);
  const dirty = Object.keys(changes).length > 0;
  const busy = pending === "profile";

  useEffect(() => {
    if (saved || failure) feedback.current?.focus();
  }, [saved, failure]);

  function edit(event) {
    const { name, value } = event.target;
    setDraft({ firstName: values.firstName, lastName: values.lastName, [name]: value });
    setSaved(false);
    setFailure("");
  }

  async function save(event) {
    event.preventDefault();
    if (!dirty || pending) return;
    setSubmitted(true);
    setFailure("");
    const invalid = Object.keys(errors)[0];
    if (invalid) {
      event.currentTarget.elements.namedItem(invalid)?.focus();
      return;
    }
    try {
      await updateProfile(changes);
      // Render the canonical values now held by AuthProvider.
      setDraft(null);
      setSubmitted(false);
      setSaved(true);
    } catch (error) {
      setFailure(error.message || "We couldn't save your changes. Try again.");
    }
  }

  return (
    <section aria-labelledby="profile-title" className="max-w-[640px]">
      <h2 id="profile-title" className="type-h2">Personal Details</h2>
      <form noValidate onSubmit={save} aria-busy={busy} className="mt-7 md:mt-9">
        {(failure || saved) && (
          <p ref={feedback} tabIndex={-1} role={failure ? "alert" : "status"}
            className={`type-body mb-6 scroll-mt-28 border-l-2 pl-4 ${failure ? "border-brick text-brick" : "border-ink"}`}>
            {failure || "Your details have been saved."}
          </p>
        )}
        <fieldset disabled={busy} className="grid min-w-0 gap-5 md:gap-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <AuthField name="firstName" label="First name" autoComplete="given-name"
              value={values.firstName} onChange={edit} error={submitted && errors.firstName} />
            <AuthField name="lastName" label="Last name" autoComplete="family-name" optional
              value={values.lastName} onChange={edit} error={submitted && errors.lastName} />
          </div>
          <AuthField name="email" label="Email address" type="email" autoComplete="email"
            value={user.email} readOnly hint="Your sign-in email cannot be changed here." />
        </fieldset>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
          <button type="submit" disabled={!dirty || Boolean(pending)}
            className="min-h-14 w-full bg-ink px-8 font-medium text-ivory transition-colors enabled:hover:bg-graphite disabled:bg-limestone disabled:text-graphite motion-reduce:transition-none sm:w-auto">
            {busy ? "Saving..." : "Save Changes"}
          </button>
          <button type="button" disabled={busy} onClick={() => navigate("/account")}
            className="type-nav min-h-11 w-full underline underline-offset-4 hover:text-graphite sm:w-auto">
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
