import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { company, services } from "@/data/site";
import { submitInquiry, todayISO } from "@/lib/api";

const EMPTY = { fullName: "", email: "", phone: "", serviceInterestedIn: "", date: "", projectDetail: "" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_DETAIL = 2000;

function validate(f) {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Enter your full name.";
  if (!EMAIL.test(f.email.trim())) e.email = "Enter a valid email address, e.g. name@example.com.";
  if (f.phone && !/^[\d+\-()\s]{7,20}$/.test(f.phone)) e.phone = "Use digits, spaces, + or dashes only.";
  if (!f.serviceInterestedIn) e.serviceInterestedIn = "Choose the service you need.";
  if (!f.date) e.date = "Pick a preferred start date.";
  else if (f.date < todayISO()) e.date = "The start date can't be in the past.";
  if (f.projectDetail.trim().length < 20) e.projectDetail = "Tell us a bit more — at least 20 characters about the project.";
  return e;
}

function Field({ id, label, optional, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-brand-hover">
          {error}
        </p>
      )}
    </div>
  );
}

function mailtoFor(f) {
  const body = `Name: ${f.fullName}\nEmail: ${f.email}\nPhone: ${f.phone || "-"}\nService: ${f.serviceInterestedIn}\nPreferred start: ${f.date}\n\n${f.projectDetail}`;
  return `mailto:${company.email}?subject=${encodeURIComponent(`Project inquiry — ${f.serviceInterestedIn || "General"}`)}&body=${encodeURIComponent(body)}`;
}

export default function Contact({ service }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle" }); // idle | sending | sent | failed

  useEffect(() => {
    if (service) setForm((f) => ({ ...f, serviceInterestedIn: service }));
  }, [service]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const a11y = (k) => ({ id: k, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setStatus({ state: "sending" });
    const clean = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
    const res = await submitInquiry(clean);
    setStatus(res.ok ? { state: "sent", sent: clean } : { state: "failed", message: res.message, offline: res.offline });
    if (res.ok) setForm(EMPTY);
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <h2 id="contact-title" className="display text-5xl uppercase md:text-6xl">
            Start a project
          </h2>
          <p className="mt-5 text-lg text-ink-2">Tell us what you want to build or renovate. We'll get back to you to talk through scope, budget and a site visit.</p>

          <ul className="mt-10 space-y-5 border-t border-rule pt-8">
            <li className="flex gap-3">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
              <div>
                <a href={company.phoneHref} className="font-semibold hover:underline">
                  {company.phone}
                </a>
                <p className="flex items-center gap-1.5 text-sm text-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {company.hours}
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
              <a href={`mailto:${company.email}`} className="break-all font-semibold hover:underline">
                {company.email}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
              <a href={company.mapHref} target="_blank" rel="noreferrer" className="font-semibold hover:underline">
                {company.address}
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-8 md:pl-6">
          {status.state === "sent" ? (
            <div role="status" className="rounded-xs border border-rule bg-white p-8">
              <CheckCircle2 className="h-8 w-8 text-[#1f7a3f]" aria-hidden="true" />
              <h3 className="mt-4 text-2xl font-semibold">Thanks, {status.sent.fullName.split(" ")[0]} — your inquiry is in.</h3>
              <p className="mt-2 text-ink-2">
                We'll reply to <b>{status.sent.email}</b> about your {status.sent.serviceInterestedIn.toLowerCase()} project. For anything urgent, call {company.phone}.
              </p>
              <button type="button" className="btn-ghost-dark mt-6" onClick={() => setStatus({ state: "idle" })}>
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-5 rounded-xs border border-rule bg-white p-6 sm:grid-cols-2 sm:p-8">
              <div className="sm:col-span-2">
                <Field id="fullName" label="Full name" error={errors.fullName}>
                  <input {...a11y("fullName")} className="field" autoComplete="name" value={form.fullName} onChange={set("fullName")} maxLength={100} />
                </Field>
              </div>
              <Field id="email" label="Email" error={errors.email}>
                <input {...a11y("email")} type="email" className="field" autoComplete="email" value={form.email} onChange={set("email")} maxLength={150} />
              </Field>
              <Field id="phone" label="Phone" optional error={errors.phone}>
                <input {...a11y("phone")} type="tel" className="field" autoComplete="tel" value={form.phone} onChange={set("phone")} maxLength={20} placeholder="+63 9XX XXX XXXX" />
              </Field>
              <Field id="serviceInterestedIn" label="Service" error={errors.serviceInterestedIn}>
                <select {...a11y("serviceInterestedIn")} className="field" value={form.serviceInterestedIn} onChange={set("serviceInterestedIn")}>
                  <option value="" disabled>
                    Choose a service
                  </option>
                  {services.map((s) => (
                    <option key={s.name}>{s.name}</option>
                  ))}
                </select>
              </Field>
              <Field id="date" label="Preferred start date" error={errors.date}>
                <input {...a11y("date")} type="date" className="field" min={todayISO()} value={form.date} onChange={set("date")} />
              </Field>
              <div className="sm:col-span-2">
                <Field id="projectDetail" label="About the project" error={errors.projectDetail}>
                  <textarea
                    {...a11y("projectDetail")}
                    className="field h-40 resize-y py-3"
                    value={form.projectDetail}
                    onChange={set("projectDetail")}
                    maxLength={MAX_DETAIL}
                    placeholder="Location, lot or floor area, what you want built or changed, and your rough budget."
                  />
                </Field>
                <p className="mt-1 text-right text-xs text-muted tabular-nums">
                  {form.projectDetail.length} / {MAX_DETAIL}
                </p>
              </div>

              {status.state === "failed" && (
                <div role="alert" className="rounded-xs border border-brand/40 bg-brand/5 p-4 text-[15px] sm:col-span-2">
                  <p className="font-semibold">{status.message} Your details are still here.</p>
                  <p className="mt-1 text-ink-2">
                    {status.offline ? "Try again in a moment, or " : "Please check the form and retry, or "}
                    <a href={mailtoFor(form)} className="font-semibold text-brand-hover underline underline-offset-4">
                      send it by email instead
                    </a>{" "}
                    — it opens your mail app with everything filled in.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                <button type="submit" className="btn-primary" disabled={status.state === "sending"}>
                  {status.state === "sending" ? "Sending…" : "Send inquiry"}
                </button>
                <p className="text-sm text-muted">We only use these details to reply to your inquiry.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
