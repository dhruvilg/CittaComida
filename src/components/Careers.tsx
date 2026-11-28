"use client";

import { useEffect, useState } from "react";
import { WA_NUMBER } from "@/lib/site";
import { WhatsAppIcon } from "./icons";
import { roles } from "@/data/roles";

const experience = ["Fresher", "Under 1 year", "1–3 years", "3+ years"];
const availability = ["Full-time", "Part-time", "Weekends only"];

const field =
  "mt-1.5 h-12 w-full border border-cocoa/20 bg-white px-4 text-base font-normal text-cocoa outline-none transition-colors focus:border-crimson";
const label = "block text-[14px] font-semibold text-cocoa";

export default function Careers({ standalone = false }: { standalone?: boolean }) {
  const [role, setRole] = useState<string>("");
  const [form, setForm] = useState({ name: "", phone: "", area: "", exp: "", avail: "", note: "" });
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);

  // /careers?role=baker preselects a role (links from the homepage)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("role");
    if (id && roles.some((r) => r.id === id)) {
      const t = setTimeout(() => setRole(id), 0);
      return () => clearTimeout(t);
    }
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const pick = (id: string) => {
    setRole(id);
    setErr("");
    setTimeout(() => document.getElementById("apply-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const phone = form.phone.replace(/\D/g, "").slice(-10);
    if (!role) return setErr("Please choose a role above.");
    if (form.name.trim().length < 2) return setErr("Please enter your name.");
    if (phone.length !== 10) return setErr("Please enter a 10-digit mobile number.");
    if (!form.area.trim()) return setErr("Please tell us where you live.");
    setErr("");

    const r = roles.find((x) => x.id === role)!;
    const lines: string[] = [
      "Hi Citta Comida! 👋 I'd like to apply for a job.",
      "",
      `*Role:* ${r.title}`,
      `*Name:* ${form.name.trim()}`,
      `*Phone:* ${phone}`,
      `*Area:* ${form.area.trim()}`,
      ...(form.exp ? [`*Experience:* ${form.exp}`] : []),
      ...(form.avail ? [`*Availability:* ${form.avail}`] : []),
      ...(form.note.trim() ? [`*About me:* ${form.note.trim()}`] : []),
      "",
      "(I'll attach my resume / photos of my work here.)",
    ];

    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
    setSent(true);
  };

  const selected = roles.find((r) => r.id === role);

  return (
    <section id="careers" className={`bg-paper ${standalone ? "pb-24 pt-[108px] md:pb-28 md:pt-[124px]" : "py-20 md:py-28"}`}>
      <div className="wrap">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end md:gap-10">
          <div className="md:col-span-7">
            <p className="eyebrow">Careers</p>
            <h1 className="font-display mt-3 text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.96] text-cocoa">Bake with us in Andheri.</h1>
          </div>
          <p className="text-[17px] leading-relaxed text-cocoa-soft md:col-span-5">
            A women-led kitchen of thirteen, baking healthier every day. Pick a role, fill in a few details, and your
            application lands straight on our WhatsApp.
          </p>
        </div>

        {/* role cards */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-12 lg:grid-cols-4 lg:gap-4">
          {roles.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => pick(r.id)}
                aria-pressed={active}
                className={`flex flex-col border p-6 text-left transition-[transform,border-color,background-color] duration-300 hover:-translate-y-0.5 ${
                  active ? "border-crimson bg-crimson text-cream" : "border-line bg-cream text-cocoa hover:border-cocoa/40"
                }`}
              >
                <span className={`text-[14px] font-semibold ${active ? "text-cream/80" : "text-crimson"}`}>{r.type}</span>
                <span className="font-display mt-2 text-[2rem] leading-tight">{r.title}</span>
                <span className={`mt-3 text-[15px] leading-relaxed ${active ? "text-cream/85" : "text-cocoa-soft"}`}>{r.blurb}</span>
                <span className="mt-4 space-y-1.5">
                  {r.points.map((p) => (
                    <span key={p} className={`flex items-start gap-2 text-[14px] ${active ? "text-cream/85" : "text-cocoa/75"}`}>
                      <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${active ? "bg-cream" : "bg-crimson"}`} />
                      {p}
                    </span>
                  ))}
                </span>
                <span className={`mt-auto pt-6 text-[15px] font-semibold ${active ? "text-cream" : "text-crimson"}`}>
                  {active ? "Selected ✓" : "Apply for this →"}
                </span>
              </button>
            );
          })}
        </div>

        {/* form */}
        <div id="apply-form" className="scroll-mt-24">
          <div className="mt-10 md:mt-14">
            <form onSubmit={submit} noValidate className="mx-auto max-w-3xl border border-line bg-cream p-6 md:p-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-4xl text-cocoa">Your application</h2>
                <p className="text-[15px] text-cocoa-soft">
                  {selected ? (
                    <>
                      Applying for <span className="font-semibold text-crimson">{selected.title}</span>
                    </>
                  ) : (
                    "Choose a role above"
                  )}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className={label}>
                  Full name
                  <input className={field} value={form.name} onChange={set("name")} autoComplete="name" placeholder="Your name" />
                </label>
                <label className={label}>
                  Mobile number
                  <input className={field} value={form.phone} onChange={set("phone")} inputMode="numeric" autoComplete="tel" placeholder="98XXXXXXXX" />
                </label>
                <label className={label}>
                  Where do you live?
                  <input className={field} value={form.area} onChange={set("area")} placeholder="e.g. Andheri East" />
                </label>
                <label className={label}>
                  Role
                  <select className={field} value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="">Select a role</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={label}>
                  Experience
                  <select className={field} value={form.exp} onChange={set("exp")}>
                    <option value="">Select</option>
                    {experience.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label className={label}>
                  Availability
                  <select className={field} value={form.avail} onChange={set("avail")}>
                    <option value="">Select</option>
                    {availability.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label className={`${label} md:col-span-2`}>
                  Tell us about yourself <span className="font-normal text-cocoa/55">(optional)</span>
                  <textarea
                    className={`${field} h-auto min-h-24 resize-y py-3`}
                    value={form.note}
                    onChange={set("note")}
                    maxLength={600}
                    placeholder="Where you've worked, what you love baking, languages you speak…"
                  />
                </label>
              </div>

              {err && (
                <p role="alert" className="mt-4 text-[15px] font-medium text-crimson">
                  {err}
                </p>
              )}

              <div className="mt-6 flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
                <p className="max-w-sm text-[14px] leading-relaxed text-cocoa-soft">
                  This opens WhatsApp with your details filled in — just press send. You can attach your resume or photos of your bakes there.
                </p>
                <button type="submit" className="btn btn-solid w-full shrink-0 md:w-auto">
                  <WhatsAppIcon className="h-[18px] w-[18px]" />
                  Apply on WhatsApp
                </button>
              </div>

              {sent && (
                  <p role="status" className="mt-5 bg-paper px-4 py-3 text-[15px] text-cocoa">
                    WhatsApp should have opened — don&apos;t forget to press <b>send</b>. Didn&apos;t open?{" "}
                    <a className="font-semibold text-crimson underline" href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noreferrer">
                      Message us directly
                    </a>
                    .
                  </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
