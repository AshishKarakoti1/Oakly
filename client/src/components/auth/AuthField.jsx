import { useId, useState } from "react";
import { PiEye, PiEyeSlash } from "react-icons/pi";

export default function AuthField({
  name, label, type = "text", autoComplete, error, hint, optional = false,
  defaultValue, value, onChange, readOnly = false,
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const Icon = visible ? PiEyeSlash : PiEye;
  const description = [hint && id + "-hint", error && id + "-error"].filter(Boolean).join(" ");

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="type-nav mb-2 block font-medium">
        {label}{optional && <span className="font-normal text-graphite"> (optional)</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={password && visible ? "text" : type}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          autoCapitalize={password || type === "email" ? "none" : "words"}
          spellCheck={false}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          required={!optional && !readOnly}
          aria-invalid={Boolean(error)}
          aria-describedby={description || undefined}
          className={`h-14 w-full scroll-mt-24 rounded-none border px-4 text-base text-ink
            transition-colors focus:border-ink focus:outline-2 focus:outline-offset-0
            motion-reduce:transition-none ${password ? "pr-14" : ""}
            ${readOnly ? "border-warm-grey bg-limestone text-graphite" :
              error ? "border-brick bg-transparent" : "border-graphite/70 bg-transparent hover:border-ink"}`}
        />
        {password && (
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-controls={id}
            onClick={() => setVisible((current) => !current)}
            className="absolute inset-y-0 right-0 grid w-14 place-items-center focus-visible:-outline-offset-4"
          >
            <Icon size={22} aria-hidden="true" />
          </button>
        )}
      </div>
      {hint && <p id={id + "-hint"} className="mt-2 text-sm text-graphite">{hint}</p>}
      {error && <p id={id + "-error"} role="alert" className="mt-2 text-sm text-brick">{error}</p>}
    </div>
  );
}
