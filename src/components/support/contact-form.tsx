"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { submitDemoEnquiry } from "@/app/contact/actions";
import { emptyEnquiry, enquiryLimits, enquiryTopics, validateEnquiry } from "@/lib/support";
import type { EnquiryErrors, EnquiryForm } from "@/lib/support";
import styles from "./support.module.css";

const fields = [
  { key: "name", label: "Full name", placeholder: "e.g. Demo Rider" },
  { key: "email", label: "Email address", placeholder: "name@example.com" },
  { key: "topic", label: "Enquiry topic", placeholder: "Choose a topic" },
  { key: "message", label: "Message", placeholder: "Tell us how we can help..." },
] as const;

export function ContactForm() {
  const [values, setValues] = useState<EnquiryForm>(emptyEnquiry);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [complete, setComplete] = useState(false);
  const lock = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const returningToForm = useRef(false);

  // Focus after React commits the new panel, including delayed server responses.
  useEffect(() => {
    if (complete) successRef.current?.focus();
    else if (returningToForm.current) {
      returningToForm.current = false;
      formRef.current?.focus();
    }
  }, [complete]);

  useEffect(() => {
    if (message) errorRef.current?.focus();
  }, [message, errors]);

  function update(key: keyof EnquiryForm, value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setMessage("");
  }

  function showErrors(nextErrors: EnquiryErrors, text: string) {
    setErrors(nextErrors);
    setMessage(text);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const checked = validateEnquiry(values);
    if (Object.keys(checked.errors).length) {
      showErrors(checked.errors, "Please check the highlighted fields.");
      return;
    }
    lock.current = true;
    setPending(true);
    setErrors({});
    setMessage("");
    try {
      const result = await submitDemoEnquiry(checked.values);
      if (!result.ok) {
        showErrors(result.errors, "Please check the highlighted fields.");
        return;
      }
      setValues(emptyEnquiry);
      setComplete(true);
    } catch {
      showErrors({}, "The demo enquiry could not be validated. Please try again.");
    } finally {
      setPending(false);
      lock.current = false;
    }
  }

  if (complete) return (
    <div className={styles.contactForm}>
      <div className={styles.success} ref={successRef} tabIndex={-1} role="status">
        <div className={styles.successMark} aria-hidden="true">✓</div>
        <h2>Demo enquiry complete</h2>
        <p>Your sample enquiry passed validation. Nothing was sent to a store and your contact details have not been saved by this form.</p>
        <div className={styles.buttons}><button type="button" className={styles.secondary} onClick={() => { returningToForm.current = true; setComplete(false); }}>Start another enquiry</button></div>
      </div>
    </div>
  );

  return (
    <form className={styles.contactForm} onSubmit={submit} noValidate ref={formRef} tabIndex={-1} aria-labelledby="enquiry-heading">
      <h2 id="enquiry-heading">Send a demo enquiry</h2>
      <p>All fields are required. Please use fictional contact details and do not include any sensitive information.</p>
      {message && <div className={styles.errorSummary} role="alert" ref={errorRef} tabIndex={-1}>
        <strong>{message}</strong>
        {Object.values(errors).some(Boolean) && <ul>{fields.filter(({ key }) => errors[key]).map(({ key }) => <li key={key}><a href={`#enquiry-${key}`}>{errors[key]}</a></li>)}</ul>}
      </div>}
      <fieldset className={styles.contactFields} disabled={pending}>
        <legend className="srOnly">Enquiry details</legend>
        {fields.map(({ key, label, placeholder }) => {
          const id = `enquiry-${key}`;
          const props = {
            id, name: key, value: values[key], required: true,
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => update(key, event.target.value),
            "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `${id}-error` : undefined,
          };
          return <div key={key} className={`${styles.formField} ${key === "topic" || key === "message" ? styles.fullField : ""}`}>
            <label htmlFor={id}>{label}</label>
            {key === "topic" ? <select {...props}><option value="">{placeholder}</option>{enquiryTopics.map((topic) => <option key={topic.value} value={topic.value}>{topic.label}</option>)}</select>
              : key === "message" ? <textarea {...props} rows={5} maxLength={enquiryLimits[key]} placeholder={placeholder} />
              : <input {...props} type={key === "email" ? "email" : "text"} autoComplete="off" maxLength={enquiryLimits[key]} placeholder={placeholder} />}
            {errors[key] && <p className={styles.formError} id={`${id}-error`}>{errors[key]}</p>}
          </div>;
        })}
      </fieldset>
      <div className={styles.buttons}>
        <button type="submit" className={styles.primary} disabled={pending} aria-busy={pending}>{pending ? "Validating…" : "Submit demo enquiry"} {pending ? <span className="pendingIndicator" aria-hidden="true" /> : <span aria-hidden="true">→</span>}</button>
        <span className={styles.formHint}>Demo only · No message will be sent.</span>
      </div>
    </form>
  );
}
