"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { formatINR, isPriceConfirmed } from "@/lib/format";
import type { Car, PackageLimits } from "@/lib/types";
import { WhatsAppIcon } from "./WhatsAppIcon";

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysIso(dateStr: string, days: number): string {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3) return dateStr;
  const dt = new Date(parts[0], parts[1] - 1, parts[2] + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}

export function BookingForm({
  cars,
  packages,
  initialCarSlug,
  displayPhone,
}: {
  cars: Car[];
  packages: PackageLimits;
  initialCarSlug?: string;
  displayPhone: string;
}) {
  const defaultCar = useMemo(() => {
    if (initialCarSlug) {
      const matched = cars.find(
        (c) => c.slug === initialCarSlug || c.id === initialCarSlug
      );
      if (matched) return matched.id;
    }
    return cars[0]?.id ?? "";
  }, [cars, initialCarSlug]);

  const today = useMemo(() => getTodayIso(), []);
  const [customerName, setCustomerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [carId, setCarId] = useState(defaultCar);
  const [pickupDate, setPickupDate] = useState(today);
  const [pickupTime, setPickupTime] = useState("10:00");
  const [duration, setDuration] = useState<"12 Hours" | "24 Hours">("24 Hours");
  const [returnDate, setReturnDate] = useState(() => addDaysIso(today, 1));
  const [additionalMessage, setAdditionalMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bookingId: string;
    whatsappUrl: string;
    estimatedPriceLabel: string;
  } | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const announcerRef = useRef<HTMLDivElement>(null);

  // Update return date suggestion when pickup date or duration changes
  const handlePickupDateChange = (next: string) => {
    setPickupDate(next);
    if (next) {
      setReturnDate(duration === "12 Hours" ? next : addDaysIso(next, 1));
    }
  };

  const handleDurationChange = (next: "12 Hours" | "24 Hours") => {
    setDuration(next);
    if (pickupDate) {
      setReturnDate(next === "12 Hours" ? pickupDate : addDaysIso(pickupDate, 1));
    }
  };

  // Sync aria-invalid with native :user-invalid state (Modern Web Guidance)
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const flagged = new WeakSet<Element>();
    const announced = new WeakSet<Element>();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const syncAria = (el: EventTarget | null, shouldAnnounce = false) => {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) {
        return;
      }
      const isInvalid = el.matches(":user-invalid");
      if (isInvalid) {
        if (shouldAnnounce && !announced.has(el)) {
          const errorNode = el.dataset.error ? document.getElementById(el.dataset.error) : null;
          if (errorNode && announcerRef.current) {
            clearTimeout(timer);
            announcerRef.current.textContent = "";
            const text = errorNode.textContent?.trim() || "";
            timer = setTimeout(() => {
              if (announcerRef.current) announcerRef.current.textContent = text;
            }, 400);
          }
          announced.add(el);
        }
        el.setAttribute("aria-invalid", "true");
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
      }
    };

    form.querySelectorAll("input, select, textarea").forEach((el) => syncAria(el));

    const onBlur = (e: Event) => syncAria(e.target, true);
    const onChange = (e: Event) => syncAria(e.target, true);
    const onInput = (e: Event) => {
      if (e.target instanceof HTMLElement && e.target.hasAttribute("aria-invalid")) {
        syncAria(e.target);
      }
    };
    const onInvalid = (e: Event) => {
      if (e.target instanceof Element) announced.add(e.target);
      syncAria(e.target);
    };

    form.addEventListener("blur", onBlur, true);
    form.addEventListener("change", onChange, true);
    form.addEventListener("input", onInput);
    form.addEventListener("invalid", onInvalid, true);

    return () => {
      clearTimeout(timer);
      form.removeEventListener("blur", onBlur, true);
      form.removeEventListener("change", onChange, true);
      form.removeEventListener("input", onInput);
      form.removeEventListener("invalid", onInvalid, true);
    };
  }, []);

  const selectedCar = cars.find((c) => c.id === carId) ?? null;
  const priceLabel = selectedCar
    ? duration === "12 Hours"
      ? isPriceConfirmed(selectedCar, "12 Hours")
        ? `${formatINR(selectedCar.price12h)} · ${packages.km12h} KM included`
        : "Confirm price on WhatsApp"
      : isPriceConfirmed(selectedCar, "24 Hours")
        ? `${formatINR(selectedCar.price24h)} · ${packages.km24h} KM included`
        : "Confirm price on WhatsApp"
    : "";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    if (returnDate < pickupDate) {
      setServerError("Return date cannot be earlier than the pickup date.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          mobileNumber,
          carId,
          pickupDate,
          pickupTime,
          duration,
          returnDate,
          additionalMessage,
          website,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        bookingId?: string;
        whatsappUrl?: string;
        estimatedPriceLabel?: string;
      };

      if (!res.ok || !data.ok) {
        setServerError(data.error || "Unable to submit booking enquiry. Please check your details.");
        return;
      }

      setResult({
        bookingId: data.bookingId || "PENDING",
        whatsappUrl: data.whatsappUrl || "",
        estimatedPriceLabel: data.estimatedPriceLabel || priceLabel,
      });

      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setServerError("Network error while saving booking enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr]">
      <div className="luxury-card p-6 sm:p-8">
        <div
          ref={announcerRef}
          aria-live="polite"
          className="visually-hidden"
        />

        {result ? (
          <div className="space-y-6 py-4" role="status" aria-live="polite">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#25d366]/45 bg-[#25d366]/12 text-[#25d366]">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f2d27d]">
                Enquiry Recorded · Ref {result.bookingId}
              </p>
              <h2
                className="mt-2 text-2xl font-bold text-white sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Continue on WhatsApp to Confirm
              </h2>
              <p className="mt-2 text-sm text-[#cfcfcf]">
                We saved your booking enquiry for{" "}
                <strong className="text-white">{selectedCar?.name}</strong> ({duration}). If
                WhatsApp did not open automatically, click the button below to send your pre-filled
                booking message to <strong className="text-[#f2d27d]">{displayPhone}</strong>.
              </p>
            </div>

            <div className="rounded-xl border border-[#d9ad45]/30 bg-[#0d0d0d] p-4 text-sm text-[#cfcfcf]">
              <p>
                <strong className="text-white">Quoted Rate:</strong> {result.estimatedPriceLabel}
              </p>
              <p className="mt-1">
                <strong className="text-white">Pickup:</strong> {pickupDate} at {pickupTime}
              </p>
              <p className="mt-1">
                <strong className="text-white">Return:</strong> {returnDate}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={result.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Open WhatsApp Booking
              </a>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setAdditionalMessage("");
                }}
                className="btn-outline-gold"
              >
                Make Another Inquiry
              </button>
            </div>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            method="POST"
            aria-labelledby="booking-form-heading"
            className="space-y-5"
          >
            <div>
              <h2
                id="booking-form-heading"
                className="text-2xl font-bold text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Booking Inquiry Details
              </h2>
              <p className="mt-1 text-sm text-[#a6a6a6]">
                Submit your ride request to save your inquiry and redirect straight to WhatsApp.
              </p>
            </div>

            {/* Honeypot hidden from users & assistive tech */}
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="website-hp">Leave this empty</label>
              <input
                id="website-hp"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-400/45 bg-red-500/10 p-3.5 text-sm text-red-200"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="customerName" className="mb-1.5 block text-sm font-semibold text-white">
                  Customer Name <span className="text-[#f2d27d]" aria-hidden="true">*</span>
                </label>
                <input
                  id="customerName"
                  name="customerName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  enterKeyHint="next"
                  data-error="customerName-error"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="rentzo-input"
                />
                <p id="customerName-error" className="rentzo-field-error">
                  <span role="img" aria-label="Error">⚠</span> Please enter your full name (at least 2 characters).
                </p>
              </div>

              <div>
                <label htmlFor="mobileNumber" className="mb-1.5 block text-sm font-semibold text-white">
                  Mobile Number <span className="text-[#f2d27d]" aria-hidden="true">*</span>
                </label>
                <span id="mobileNumber-hint" className="mb-1.5 block text-xs text-[#a6a6a6]">
                  10-digit WhatsApp / mobile number
                </span>
                <input
                  id="mobileNumber"
                  name="mobileNumber"
                  type="tel"
                  inputMode="numeric"
                  required
                  pattern="(\+?91[\s\-]?)?[6-9]\d{9}"
                  autoComplete="tel"
                  enterKeyHint="next"
                  aria-describedby="mobileNumber-hint"
                  data-error="mobileNumber-error"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="rentzo-input"
                />
                <p id="mobileNumber-error" className="rentzo-field-error">
                  <span role="img" aria-label="Error">⚠</span> Enter a valid 10-digit Indian mobile number.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="carId" className="mb-1.5 block text-sm font-semibold text-white">
                Select Car Model <span className="text-[#f2d27d]" aria-hidden="true">*</span>
              </label>
              <select
                id="carId"
                name="carId"
                required
                data-error="carId-error"
                value={carId}
                onChange={(e) => setCarId(e.target.value)}
                className="rentzo-input"
              >
                {cars.map((car) => {
                  const rate12 = isPriceConfirmed(car, "12 Hours")
                    ? `${formatINR(car.price12h)} / 12h`
                    : "Confirm price";
                  return (
                    <option key={car.id} value={car.id}>
                      {car.name} ({car.category}) — {rate12}
                    </option>
                  );
                })}
              </select>
              <p id="carId-error" className="rentzo-field-error">
                <span role="img" aria-label="Error">⚠</span> Please select a vehicle.
              </p>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-white">
                Rental Duration <span className="text-[#f2d27d]" aria-hidden="true">*</span>
              </legend>
              <div className="grid grid-cols-2 gap-3">
                {(["12 Hours", "24 Hours"] as const).map((option) => {
                  const active = duration === option;
                  const km = option === "12 Hours" ? packages.km12h : packages.km24h;
                  return (
                    <label
                      key={option}
                      className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                        active
                          ? "border-[#f2d27d] bg-[#d9ad45]/14 text-white"
                          : "border-white/20 bg-[#141414] text-[#cfcfcf] hover:border-[#d9ad45]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="duration"
                        value={option}
                        checked={active}
                        onChange={() => handleDurationChange(option)}
                        className="h-4 w-4 accent-[#d9ad45]"
                      />
                      <span>
                        <span className="block text-sm font-bold">{option}</span>
                        <span className="block text-xs text-[#a6a6a6]">{km} KM limit</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="pickupDate" className="mb-1.5 block text-sm font-semibold text-white">
                  Pickup Date <span className="text-[#f2d27d]" aria-hidden="true">*</span>
                </label>
                <input
                  id="pickupDate"
                  name="pickupDate"
                  type="date"
                  required
                  min={today}
                  data-error="pickupDate-error"
                  value={pickupDate}
                  onChange={(e) => handlePickupDateChange(e.target.value)}
                  className="rentzo-input"
                />
                <p id="pickupDate-error" className="rentzo-field-error">
                  <span role="img" aria-label="Error">⚠</span> Pick a valid pickup date.
                </p>
              </div>

              <div>
                <label htmlFor="pickupTime" className="mb-1.5 block text-sm font-semibold text-white">
                  Pickup Time <span className="text-[#f2d27d]" aria-hidden="true">*</span>
                </label>
                <input
                  id="pickupTime"
                  name="pickupTime"
                  type="time"
                  required
                  data-error="pickupTime-error"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="rentzo-input"
                />
                <p id="pickupTime-error" className="rentzo-field-error">
                  <span role="img" aria-label="Error">⚠</span> Pick a pickup time.
                </p>
              </div>

              <div>
                <label htmlFor="returnDate" className="mb-1.5 block text-sm font-semibold text-white">
                  Return Date <span className="text-[#f2d27d]" aria-hidden="true">*</span>
                </label>
                <input
                  id="returnDate"
                  name="returnDate"
                  type="date"
                  required
                  min={pickupDate || today}
                  data-error="returnDate-error"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="rentzo-input"
                />
                <p id="returnDate-error" className="rentzo-field-error">
                  <span role="img" aria-label="Error">⚠</span> Pick a valid return date.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="additionalMessage" className="mb-1.5 block text-sm font-semibold text-white">
                Additional Message <span className="text-xs font-normal text-[#a6a6a6]">(Optional)</span>
              </label>
              <textarea
                id="additionalMessage"
                name="additionalMessage"
                rows={3}
                maxLength={600}
                value={additionalMessage}
                onChange={(e) => setAdditionalMessage(e.target.value)}
                placeholder="Share pickup location in Raipur, trip plan, or special requests..."
                className="rentzo-input resize-y"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-whatsapp w-full text-base disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  Preparing WhatsApp Booking...
                </>
              ) : (
                <>
                  <WhatsAppIcon className="h-5 w-5" />
                  Submit &amp; Continue to WhatsApp
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Live Summary Sidebar */}
      <aside className="space-y-5">
        {selectedCar && (
          <div className="luxury-card overflow-hidden">
            <div className="car-photo-frame">
              <img
                src={selectedCar.image}
                alt={selectedCar.imageAlt || selectedCar.name}
                width={640}
                height={400}
              />
              <span className="absolute top-3 left-3 z-10 rounded-full border border-[#d9ad45]/50 bg-[#080808]/85 px-3 py-1 text-xs font-bold text-[#f2d27d]">
                {selectedCar.category}
              </span>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d9ad45]">
                  Selected Vehicle
                </p>
                <h3
                  className="mt-1 text-2xl font-bold text-white"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {selectedCar.name}
                </h3>
                <p className="mt-1 text-xs text-[#a6a6a6]">
                  {selectedCar.seats} Seater · {selectedCar.fuel} · {selectedCar.transmission}
                </p>
              </div>

              <div className="rounded-xl border border-[#d9ad45]/25 bg-[#0b0b0b] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#a6a6a6]">
                  Estimated {duration} Rate
                </p>
                <p className="mt-1 text-xl font-bold text-[#f2d27d] tabular-nums">{priceLabel}</p>
              </div>

              <div className="space-y-1.5 text-xs text-[#cfcfcf]">
                <p>• All Cars Are Top Model.</p>
                <p>• Extra KM charges apply only after exceeding included KM limit.</p>
                {packages.pickupDrop?.enabled && (
                  <p>
                    • Pickup &amp; Drop: ₹{packages.pickupDrop.chargeAmount} /{" "}
                    {packages.pickupDrop.chargePerKmBlock} KM after {packages.pickupDrop.freeKm} KM.
                  </p>
                )}
                <p>• Carry Original Driving Licence, Aadhaar Card &amp; Two-Wheeler with Original RC.</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
