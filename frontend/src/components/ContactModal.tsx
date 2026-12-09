"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, Mail, MapPin, Phone, Send, X } from "lucide-react";

interface ContactModalProps {
  initialResidence?: string;
  title?: string;
  onClose: () => void;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

export default function ContactModal({
  initialResidence,
  title = "Book a Private Viewing",
  onClose,
}: ContactModalProps) {
  const todayStr = new Date().toISOString().split("T")[0] ?? "";
  const today = new Date();
  today.setDate(today.getDate() + 3);
  const defaultDate = today.toISOString().split("T")[0] ?? "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState(defaultDate);
  const [residence, setResidence] = useState(initialResidence || "");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ message: string; confirmationSent: boolean } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const digitCount = trimmedPhone.replace(/\D/g, "").length;

    if (trimmedName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (digitCount < 6) {
      setError("Please enter a valid phone number with at least 6 digits.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      setError("Please select a valid preferred viewing date.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          preferredDate,
          residence: residence.trim() || undefined,
          message: message.trim() || undefined,
          website: website || undefined,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        confirmationSent?: boolean;
        error?: string;
      };

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || `Unable to submit request (HTTP ${response.status}). Please try again.`
        );
      }

      setSuccess({
        message:
          data.message || "Your private viewing request has been sent to our sales gallery.",
        confirmationSent: Boolean(data.confirmationSent),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error reaching the booking server. Please verify the backend is running."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6">
      <div className="relative grid max-h-[94vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl border border-[#c8a46b]/35 bg-[#12100e] shadow-2xl md:grid-cols-12">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full border border-white/15 bg-white/5 p-2 text-[#d6cec0] transition-colors hover:border-[#c8a46b] hover:text-white"
          aria-label="Close booking form"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Editorial Gallery Details */}
        <div className="flex flex-col justify-between border-b border-white/10 bg-[#181512] p-6 sm:p-8 md:col-span-5 md:border-r md:border-b-0">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#c8a46b] uppercase">
              Aurelle Private Gallery
            </p>
            <h2 className="font-serif-editorial mt-2 text-3xl font-medium text-white">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#bdb4a6]">
              Experience the architectural scale model, travertine &amp; walnut material library, and
              harborfront site pavilion with our Private Sales Director.
            </p>
          </div>

          <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-xs text-[#d6cec0]">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c8a46b]" />
              <div>
                <p className="font-semibold text-white">Harborfront Sales Pavilion</p>
                <p className="text-[#9f9689]">180 Bayside Promenade · Pier 4</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#c8a46b]" />
              <div>
                <p className="font-semibold text-white">Private Concierge</p>
                <p className="text-[#9f9689]">Daily 10:00 – 19:00 by appointment</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#c8a46b]" />
              <div>
                <p className="font-semibold text-white">Instant Confirmation</p>
                <p className="text-[#9f9689]">
                  Automated itinerary confirmation sent directly to your inbox.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="p-6 pt-8 sm:p-8 sm:pt-14 md:col-span-7">
          {success ? (
            <div className="flex h-full flex-col items-start justify-center py-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="font-serif-editorial mt-5 text-3xl font-medium text-white">
                Request Confirmed
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#cfc7b8]">{success.message}</p>
              {success.confirmationSent && (
                <p className="mt-3 rounded-xl border border-[#c8a46b]/30 bg-[#c8a46b]/10 px-4 py-2.5 text-xs text-[#e2c593]">
                  A confirmation email has been dispatched to <strong>{email}</strong>.
                </p>
              )}
              <button
                type="button"
                onClick={onClose}
                className="mt-7 rounded-xl bg-[#c8a46b] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#110f0d] uppercase transition-colors hover:bg-[#dfb97e]"
              >
                Return to Aurelle
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Hidden Honeypot */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              {initialResidence && residence && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#c8a46b]/35 bg-[#c8a46b]/10 px-4 py-2.5">
                  <div>
                    <p className="text-[10px] tracking-[0.18em] text-[#c8a46b] uppercase">
                      Selected Residence
                    </p>
                    <p className="text-xs font-medium text-white">{residence}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResidence("")}
                    className="shrink-0 text-[11px] text-[#c8bfae] underline-offset-2 hover:text-white hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-[#cfc7b8] uppercase">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Elena Vance"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-[#766e64] outline-none transition-colors focus:border-[#c8a46b]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-[#cfc7b8] uppercase">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena@example.com"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-[#766e64] outline-none transition-colors focus:border-[#c8a46b]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-[#cfc7b8] uppercase">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={5}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-8910"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-[#766e64] outline-none transition-colors focus:border-[#c8a46b]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-[#cfc7b8] uppercase">
                    <Calendar className="h-3 w-3 text-[#c8a46b]" />
                    <span>Preferred Date *</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-[#c8a46b] [color-scheme:dark]"
                  />
                </div>
              </div>

              {(!initialResidence || !residence) && (
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-[#cfc7b8] uppercase">
                    Residence of Interest (Optional)
                  </label>
                  <input
                    type="text"
                    value={residence}
                    onChange={(e) => setResidence(e.target.value)}
                    placeholder="e.g. Level 10 · 3 Bed Corner, or Sky Penthouse"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-[#766e64] outline-none transition-colors focus:border-[#c8a46b]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-[#cfc7b8] uppercase">
                  Message
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share preferred floor heights, exposure preferences, or viewing times..."
                  className="w-full resize-none rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-[#766e64] outline-none transition-colors focus:border-[#c8a46b]"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8a46b] px-5 py-3 text-xs font-semibold tracking-[0.14em] text-[#110f0d] uppercase transition-all hover:bg-[#dfb97e] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Dispatching Request..." : "Request Private Viewing"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
