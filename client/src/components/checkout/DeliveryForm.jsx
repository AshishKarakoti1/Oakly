import { useEffect, useRef, useState } from "react";
import { states, validateAddress } from "../../utils/checkoutAddress";

const fields = [
  ["fullName", "Full name", "name"],
  ["mobile", "Mobile number", "tel"],
  ["building", "House, flat or building", "address-line1", true],
  ["locality", "Street or locality", "address-line2", true],
  ["landmark", "Landmark", "address-line3", true],
  ["city", "City", "address-level2"],
  ["state", "State or union territory", "address-level1"],
  ["pinCode", "PIN code", "postal-code"],
  ["country", "Country", "country-name"],
];

export default function DeliveryForm({ user, review, onReview }) {
  const [values, setValues] = useState({
    fullName: [user.firstName, user.lastName].filter(Boolean).join(" "), country: "India",
  });
  const [errors, setErrors] = useState({});

  const heading = useRef(null);
  const editing = useRef(false);

  useEffect(() => {
    if (review || editing.current) {
      heading.current?.focus();
      editing.current = false;
    }
  }, [review]);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = validateAddress(Object.fromEntries(new FormData(form)));
    setErrors(result.errors);
    const first = Object.keys(result.errors)[0];
    if (first) {
      form.elements.namedItem(first)?.focus();
      return;
    }
    setValues(result.address);
    onReview(result.address);
  }

  return (
    <div className="min-w-0">
      <section aria-labelledby="contact" className="border-t border-warm-grey py-6">
        <h2 id="contact" className="type-h3">Contact</h2>
        <p className="mt-2 break-all text-graphite">{user.email}</p>
      </section>
      <section aria-labelledby="delivery" className="border-t border-warm-grey pt-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 ref={heading} tabIndex={-1} id="delivery" className="type-h3 scroll-mt-8">
            {review ? "Deliver to" : "Delivery address"}
          </h2>
          {review && (
            <button type="button" className="min-h-11 underline underline-offset-4"
              onClick={() => { editing.current = true; onReview(null); }}>
              Edit address
            </button>
          )}
        </div>
        {review ? (
          <div className="break-words leading-relaxed">
            <p className="font-medium">{review.fullName}</p>
            <p>{review.building}, {review.locality}</p>
            {review.landmark && <p>{review.landmark}</p>}
            <p>{review.city}, {review.state} {review.pinCode}</p>
            <p>{review.country}</p>
            <p className="mt-3">+91 {review.mobile}</p>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
            {fields.map(([name, label, autoComplete, wide]) => {
              const error = errors[name];
              const props = {
                id: "delivery-" + name, name, autoComplete, value: values[name] ?? "",
                required: name !== "landmark" && name !== "country",
                "aria-invalid": Boolean(error),
                "aria-describedby": error ? name + "-error" : undefined,
                onChange: (event) => {
                  setValues({ ...values, [name]: event.target.value });
                  if (error) setErrors({ ...errors, [name]: undefined });
                },
                className: "h-13 w-full min-w-0 scroll-mt-8 rounded-none border px-3 text-base focus:border-ink focus:outline-2 focus:outline-offset-0 " +
                  (name === "country" ? "border-warm-grey bg-limestone text-graphite" :
                    error ? "border-brick" : "border-graphite/70 hover:border-ink"),
              };
              return (
                <div key={name} className={wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
                  <label className="type-nav mb-2 block font-medium" htmlFor={props.id}>
                    {label}{name === "landmark" && <span className="font-normal text-graphite"> (optional)</span>}
                  </label>
                  {name === "state" ? (
                    <select {...props}>
                      <option value="">Select state or UT</option>
                      {states.map((state) => <option key={state}>{state}</option>)}
                    </select>
                  ) : (
                    <input {...props} type={name === "mobile" ? "tel" : "text"}
                      inputMode={name === "pinCode" ? "numeric" : undefined}
                      readOnly={name === "country"} />
                  )}
                  {error && <p id={name + "-error"} role="alert" className="mt-2 text-sm text-brick">{error}</p>}
                </div>
              );
            })}
            <button type="submit" className="mt-2 min-h-14 bg-ink px-6 font-medium text-ivory hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory sm:col-span-2">
              Review address and choose payment
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
