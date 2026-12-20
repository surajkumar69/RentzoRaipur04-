"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CarFront,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  buildBookingReplyMessage,
  buildWhatsAppUrl,
  formatAdminDate,
  formatINR,
} from "@/lib/format";
import type {
  AppStoreData,
  BookingStatus,
  Car,
  CarCategory,
  FuelType,
  RequiredDocument,
  SiteSettings,
  TransmissionType,
} from "@/lib/types";
import { WhatsAppIcon } from "./WhatsAppIcon";

type AdminTab = "fleet" | "bookings" | "packages" | "documents" | "terms" | "contact";

interface CarFormState {
  id?: string;
  name: string;
  category: CarCategory;
  price12h: string;
  price24h: string;
  priceOnRequest: boolean;
  image: string;
  imageAlt: string;
  seats: string;
  transmission: TransmissionType;
  fuel: FuelType;
  badge: string;
  featured: boolean;
  available: boolean;
  sortOrder: string;
}

const EMPTY_CAR_FORM: CarFormState = {
  name: "",
  category: "SUV",
  price12h: "",
  price24h: "",
  priceOnRequest: false,
  image: "/images/cars/hyundai-creta.png",
  imageAlt: "",
  seats: "5",
  transmission: "Manual / Automatic",
  fuel: "Petrol",
  badge: "Top Model",
  featured: false,
  available: true,
  sortOrder: "20",
};

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxW = 1024;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable."));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/webp", 0.78);
        if (dataUrl.length > 520000) {
          resolve(canvas.toDataURL("image/jpeg", 0.72));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminDashboard() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [secretConfigured, setSecretConfigured] = useState(true);
  const [persistenceMode, setPersistenceMode] = useState<"kv" | "memory">("memory");

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [store, setStore] = useState<AppStoreData | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("fleet");
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Car edit/add dialog
  const carDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [carForm, setCarForm] = useState<CarFormState>(EMPTY_CAR_FORM);
  const [savingCar, setSavingCar] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [pendingDeleteCar, setPendingDeleteCar] = useState<Car | null>(null);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
    if (res.status === 401) {
      setAuthenticated(false);
      setStore(null);
      return;
    }
    if (!res.ok) {
      showToast("err", "Unable to load dashboard data.");
      return;
    }
    const data = (await res.json()) as AppStoreData & { persistenceMode?: "kv" | "memory" };
    setStore({
      cars: data.cars,
      settings: data.settings,
      bookings: data.bookings,
    });
    setSettingsDraft(structuredClone(data.settings));
    if (data.persistenceMode) setPersistenceMode(data.persistenceMode);
    setAuthenticated(true);
  }, [showToast]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        const data = (await res.json()) as {
          authenticated: boolean;
          adminSecretConfigured: boolean;
          persistenceMode: "kv" | "memory";
        };
        setSecretConfigured(data.adminSecretConfigured);
        setPersistenceMode(data.persistenceMode);
        if (data.authenticated) {
          await loadDashboard();
        }
      } catch {
        setLoginError("Could not reach server.");
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, [loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Sign in failed.");
        return;
      }
      setPassword("");
      await loadDashboard();
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setStore(null);
    setSettingsDraft(null);
  };

  const openAddCar = () => {
    setCarForm({
      ...EMPTY_CAR_FORM,
      sortOrder: String((store?.cars.length ?? 0) + 1),
    });
    carDialogRef.current?.showModal();
  };

  const openEditCar = (car: Car) => {
    setCarForm({
      id: car.id,
      name: car.name,
      category: car.category,
      price12h: car.price12h !== null ? String(car.price12h) : "",
      price24h: car.price24h !== null ? String(car.price24h) : "",
      priceOnRequest: car.priceOnRequest,
      image: car.image,
      imageAlt: car.imageAlt,
      seats: String(car.seats),
      transmission: car.transmission,
      fuel: car.fuel,
      badge: car.badge || "",
      featured: car.featured,
      available: car.available,
      sortOrder: String(car.sortOrder),
    });
    carDialogRef.current?.showModal();
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setCarForm((prev) => ({ ...prev, image: dataUrl }));
      showToast("ok", "Image compressed and ready to save.");
    } catch {
      showToast("err", "Could not process selected image file.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCar(true);
    try {
      const payload = {
        name: carForm.name,
        category: carForm.category,
        price12h: carForm.priceOnRequest || !carForm.price12h ? null : Number(carForm.price12h),
        price24h: carForm.priceOnRequest || !carForm.price24h ? null : Number(carForm.price24h),
        priceOnRequest: carForm.priceOnRequest,
        image: carForm.image,
        imageAlt: carForm.imageAlt || `${carForm.name} self-drive rental car`,
        seats: Number(carForm.seats) || 5,
        transmission: carForm.transmission,
        fuel: carForm.fuel,
        badge: carForm.badge,
        featured: carForm.featured,
        available: carForm.available,
        sortOrder: Number(carForm.sortOrder) || 50,
      };

      const url = carForm.id ? `/api/admin/cars/${carForm.id}` : "/api/admin/cars";
      const method = carForm.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        showToast("err", data.error || "Could not save car.");
        return;
      }

      carDialogRef.current?.close();
      await loadDashboard();
      showToast("ok", carForm.id ? "Vehicle updated on live site." : "New vehicle added to fleet.");
    } catch {
      showToast("err", "Network error saving vehicle.");
    } finally {
      setSavingCar(false);
    }
  };

  const confirmDeleteCar = (car: Car) => {
    setPendingDeleteCar(car);
    deleteDialogRef.current?.showModal();
  };

  const executeDeleteCar = async () => {
    if (!pendingDeleteCar) return;
    const res = await fetch(`/api/admin/cars/${pendingDeleteCar.id}`, { method: "DELETE" });
    deleteDialogRef.current?.close();
    if (!res.ok) {
      showToast("err", "Could not delete vehicle.");
      return;
    }
    setPendingDeleteCar(null);
    await loadDashboard();
    showToast("ok", "Vehicle removed from fleet.");
  };

  const handleSaveSettings = async () => {
    if (!settingsDraft) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business: settingsDraft.business,
          packages: settingsDraft.packages,
          documents: settingsDraft.documents,
          terms: settingsDraft.terms,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; settings?: SiteSettings };
      if (!res.ok || !data.ok) {
        showToast("err", data.error || "Failed to save settings.");
        return;
      }
      if (data.settings) {
        setSettingsDraft(structuredClone(data.settings));
        setStore((prev) => (prev ? { ...prev, settings: data.settings! } : prev));
      }
      showToast("ok", "Changes saved and live across the website.");
    } catch {
      showToast("err", "Network error saving settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleBookingStatus = async (id: string, status: BookingStatus) => {
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      showToast("err", "Failed to update booking status.");
      return;
    }
    await loadDashboard();
    showToast("ok", `Booking marked as ${status}.`);
  };

  const handleDeleteBooking = async (id: string) => {
    const res = await fetch(`/api/admin/bookings/${id}`, { method: "DELETE" });
    if (!res.ok) {
      showToast("err", "Failed to delete booking enquiry.");
      return;
    }
    await loadDashboard();
    showToast("ok", "Booking enquiry deleted.");
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#d9ad45]" aria-label="Loading admin panel" />
      </div>
    );
  }

  if (!authenticated || !store || !settingsDraft) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="luxury-card p-7 sm:p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d9ad45]/45 bg-[#d9ad45]/12 text-[#f2d27d]">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1
            className="mt-5 text-2xl font-bold text-gold-gradient sm:text-3xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#cfcfcf]">
            Manage Rentzo Raipur 04 fleet, pricing, kilometre limits, bookings, documents and terms.
          </p>

          {!secretConfigured && (
            <div className="mt-5 rounded-xl border border-amber-400/45 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
              <strong className="block font-bold text-amber-100">
                Setup required: ADMIN_PASSWORD is not set
              </strong>
              Set <code className="rounded bg-black/40 px-1 py-0.5">ADMIN_PASSWORD</code> and{" "}
              <code className="rounded bg-black/40 px-1 py-0.5">SESSION_SECRET</code> in{" "}
              <code className="rounded bg-black/40 px-1 py-0.5">.dev.vars</code> (local) or via{" "}
              <code className="rounded bg-black/40 px-1 py-0.5">
                wrangler secret put ADMIN_PASSWORD
              </code>{" "}
              on Cloudflare Workers before signing in.
            </div>
          )}

          {loginError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/45 bg-red-500/10 p-3 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-semibold text-white">
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rentzo-input pr-12"
                  placeholder="Enter admin password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#cfcfcf] hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="btn-gold w-full"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: "fleet", label: `Fleet (${store.cars.length})`, icon: <CarFront className="h-4 w-4" /> },
    {
      id: "bookings",
      label: `Enquiries (${store.bookings.length})`,
      icon: <ClipboardList className="h-4 w-4" />,
    },
    { id: "packages", label: "KM & Charges", icon: <Gauge className="h-4 w-4" /> },
    { id: "documents", label: "Documents", icon: <FileText className="h-4 w-4" /> },
    { id: "terms", label: "Terms", icon: <ShieldCheck className="h-4 w-4" /> },
    { id: "contact", label: "Business & Deposit", icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#d9ad45]/30 bg-[#101010] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9ad45]">
            Control Plane · {persistenceMode === "kv" ? "Cloudflare KV Active" : "Runtime Memory Store"}
          </p>
          <h1
            className="mt-1 text-2xl font-bold text-gold-gradient sm:text-3xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Rentzo Raipur 04 Admin
          </h1>
          {persistenceMode === "memory" && (
            <p className="mt-1 text-xs text-amber-300">
              Bind a Cloudflare KV namespace named <code>RENTZO_KV</code> in <code>wrangler.jsonc</code> for permanent edge persistence across restarts.
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab !== "fleet" && activeTab !== "bookings" && (
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={savingSettings}
              className="btn-gold"
            >
              {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save All Changes
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="btn-outline-gold"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Live toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === "ok"
              ? "border-[#25d366]/50 bg-[#25d366]/12 text-[#b8f7cf]"
              : "border-red-400/50 bg-red-500/12 text-red-200"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? "border-[#f2d27d] bg-gradient-to-r from-[#f3d685] to-[#d9ad45] text-[#080808]"
                  : "border-white/15 bg-[#121212] text-[#cfcfcf] hover:border-[#d9ad45]/50 hover:text-white"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: FLEET */}
      {activeTab === "fleet" && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              Vehicle Fleet &amp; Pricing
            </h2>
            <button type="button" onClick={openAddCar} className="btn-gold">
              <Plus className="h-4 w-4" />
              Add New Car
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {store.cars.map((car) => (
              <article key={car.id} className="luxury-card flex flex-col overflow-hidden">
                <div className="car-photo-frame">
                  <img src={car.image} alt={car.name} width={480} height={300} />
                  {car.priceOnRequest && (
                    <span className="absolute top-3 right-3 z-10 rounded-full border border-amber-400/60 bg-black/85 px-2.5 py-1 text-[0.7rem] font-bold text-amber-300">
                      Confirm Price
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[0.7rem] font-bold uppercase tracking-wider text-[#d9ad45]">
                        {car.category} · {car.seats} Seats
                      </p>
                      <h3 className="text-lg font-bold text-white">{car.name}</h3>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase ${
                        car.available
                          ? "bg-[#25d366]/15 text-[#7df2a8]"
                          : "bg-red-500/15 text-red-300"
                      }`}
                    >
                      {car.available ? "Active" : "Booked"}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#0b0b0b] p-2.5 text-xs">
                    <div>
                      <span className="block text-[#a6a6a6]">12 Hrs</span>
                      <strong className="text-[#f2d27d] tabular-nums">
                        {car.priceOnRequest ? "Confirm price" : formatINR(car.price12h)}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[#a6a6a6]">24 Hrs</span>
                      <strong className="text-white tabular-nums">
                        {car.priceOnRequest ? "Confirm price" : formatINR(car.price24h)}
                      </strong>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditCar(car)}
                      className="btn-outline-gold min-h-[40px] flex-1 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmDeleteCar(car)}
                      aria-label={`Delete ${car.name}`}
                      className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-lg border border-red-400/40 bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: BOOKINGS */}
      {activeTab === "bookings" && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
            Customer Booking Enquiries
          </h2>
          {store.bookings.length === 0 ? (
            <div className="luxury-card p-10 text-center text-sm text-[#a6a6a6]">
              No booking enquiries submitted yet. When customers submit the booking form, they appear here automatically.
            </div>
          ) : (
            <div className="space-y-3">
              {store.bookings.map((b) => (
                <article key={b.id} className="luxury-card p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-white">{b.customerName}</h3>
                        <span className="rounded-full border border-[#d9ad45]/40 bg-[#d9ad45]/12 px-2.5 py-0.5 text-xs font-bold text-[#f2d27d]">
                          {b.carName}
                        </span>
                        <span className="text-xs text-[#a6a6a6]">{formatAdminDate(b.createdAt)}</span>
                      </div>
                      <p className="text-sm text-[#cfcfcf]">
                        Mobile: <strong className="text-white tabular-nums">{b.mobileNumber}</strong> ·{" "}
                        {b.duration} · {b.estimatedPriceLabel}
                      </p>
                      <p className="text-xs text-[#a6a6a6]">
                        Pickup: {b.pickupDate} at {b.pickupTime} · Return: {b.returnDate}
                      </p>
                      {b.additionalMessage && (
                        <p className="mt-1 rounded-lg bg-[#0b0b0b] px-3 py-2 text-xs text-[#cfcfcf]">
                          “{b.additionalMessage}”
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor={`status-${b.id}`} className="visually-hidden">
                        Status for {b.customerName}
                      </label>
                      <select
                        id={`status-${b.id}`}
                        value={b.status}
                        onChange={(e) => handleBookingStatus(b.id, e.target.value as BookingStatus)}
                        className="rentzo-input min-h-[40px] w-auto py-1.5 text-sm"
                      >
                        {(["New", "Confirmed", "Completed", "Cancelled"] as BookingStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <a
                        href={buildWhatsAppUrl(b.mobileNumber, buildBookingReplyMessage(b))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-whatsapp min-h-[40px] px-3 py-1.5 text-xs"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        Reply
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(b.id)}
                        aria-label={`Delete enquiry from ${b.customerName}`}
                        className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-lg border border-red-400/40 bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: KM LIMITS & AFTER LIMIT CHARGES */}
      {activeTab === "packages" && (
        <section className="luxury-card space-y-6 p-6">
          <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
            Kilometre Limits &amp; After Limit Charges
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="km12h" className="mb-1.5 block text-sm font-semibold text-white">
                12-Hour Package Limit (KM)
              </label>
              <input
                id="km12h"
                type="number"
                min={10}
                value={settingsDraft.packages.km12h}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    packages: { ...settingsDraft.packages, km12h: Number(e.target.value) || 0 },
                  })
                }
                className="rentzo-input"
              />
            </div>
            <div>
              <label htmlFor="km24h" className="mb-1.5 block text-sm font-semibold text-white">
                24-Hour Package Limit (KM)
              </label>
              <input
                id="km24h"
                type="number"
                min={10}
                value={settingsDraft.packages.km24h}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    packages: { ...settingsDraft.packages, km24h: Number(e.target.value) || 0 },
                  })
                }
                className="rentzo-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="extraHeading" className="mb-1.5 block text-sm font-semibold text-white">
              Section Heading
            </label>
            <input
              id="extraHeading"
              value={settingsDraft.packages.extraKmHeading}
              onChange={(e) =>
                setSettingsDraft({
                  ...settingsDraft,
                  packages: { ...settingsDraft.packages, extraKmHeading: e.target.value },
                })
              }
              className="rentzo-input"
            />
          </div>

          <div>
            <label htmlFor="extraIntro" className="mb-1.5 block text-sm font-semibold text-white">
              Section Explanation
            </label>
            <textarea
              id="extraIntro"
              rows={2}
              value={settingsDraft.packages.extraKmIntro}
              onChange={(e) =>
                setSettingsDraft({
                  ...settingsDraft,
                  packages: { ...settingsDraft.packages, extraKmIntro: e.target.value },
                })
              }
              className="rentzo-input"
            />
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#f2d27d]">
              Per Extra KM Rates
            </h3>
            {settingsDraft.packages.extraKmCharges.map((item, idx) => (
              <div
                key={item.id}
                className="grid gap-3 rounded-xl border border-white/10 bg-[#0c0c0c] p-4 sm:grid-cols-[1.2fr_120px_1.6fr]"
              >
                <input
                  aria-label={`Category ${idx + 1}`}
                  value={item.categoryLabel}
                  onChange={(e) => {
                    const next = [...settingsDraft.packages.extraKmCharges];
                    next[idx] = { ...item, categoryLabel: e.target.value };
                    setSettingsDraft({
                      ...settingsDraft,
                      packages: { ...settingsDraft.packages, extraKmCharges: next },
                    });
                  }}
                  className="rentzo-input"
                />
                <input
                  aria-label={`Rate per KM for ${item.categoryLabel}`}
                  type="number"
                  min={1}
                  value={item.ratePerKm}
                  onChange={(e) => {
                    const next = [...settingsDraft.packages.extraKmCharges];
                    next[idx] = { ...item, ratePerKm: Number(e.target.value) || 0 };
                    setSettingsDraft({
                      ...settingsDraft,
                      packages: { ...settingsDraft.packages, extraKmCharges: next },
                    });
                  }}
                  className="rentzo-input"
                />
                <input
                  aria-label={`Description for ${item.categoryLabel}`}
                  value={item.description}
                  onChange={(e) => {
                    const next = [...settingsDraft.packages.extraKmCharges];
                    next[idx] = { ...item, description: e.target.value };
                    setSettingsDraft({
                      ...settingsDraft,
                      packages: { ...settingsDraft.packages, extraKmCharges: next },
                    });
                  }}
                  className="rentzo-input"
                />
              </div>
            ))}
          </div>

          <div className="space-y-4 rounded-xl border border-[#d9ad45]/35 bg-[#15120b] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#f2d27d]">
                Pickup &amp; Drop Charges
              </h3>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-white">
                <input
                  type="checkbox"
                  checked={settingsDraft.packages.pickupDrop?.enabled ?? true}
                  onChange={(e) => {
                    const current = settingsDraft.packages.pickupDrop ?? {
                      enabled: true,
                      heading: "Pickup & Drop Charges",
                      freeKm: 10,
                      chargeAmount: 100,
                      chargePerKmBlock: 5,
                      note: "Applicable only after 10 KM distance. Charged at ₹100 per additional 5 KM.",
                    };
                    setSettingsDraft({
                      ...settingsDraft,
                      packages: {
                        ...settingsDraft.packages,
                        pickupDrop: { ...current, enabled: e.target.checked },
                      },
                    });
                  }}
                  className="h-4 w-4 accent-[#d9ad45]"
                />
                Show on Website
              </label>
            </div>

            {(() => {
              const pd = settingsDraft.packages.pickupDrop ?? {
                enabled: true,
                heading: "Pickup & Drop Charges",
                freeKm: 10,
                chargeAmount: 100,
                chargePerKmBlock: 5,
                note: "Applicable only after 10 KM distance. Charged at ₹100 per additional 5 KM.",
              };
              const updatePd = (patch: Partial<typeof pd>) =>
                setSettingsDraft({
                  ...settingsDraft,
                  packages: { ...settingsDraft.packages, pickupDrop: { ...pd, ...patch } },
                });
              return (
                <>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="pd-free" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                        Applies After (KM)
                      </label>
                      <input
                        id="pd-free"
                        type="number"
                        min={0}
                        value={pd.freeKm}
                        onChange={(e) => updatePd({ freeKm: Number(e.target.value) || 0 })}
                        className="rentzo-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="pd-amt" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                        Charge Amount (₹)
                      </label>
                      <input
                        id="pd-amt"
                        type="number"
                        min={0}
                        value={pd.chargeAmount}
                        onChange={(e) => updatePd({ chargeAmount: Number(e.target.value) || 0 })}
                        className="rentzo-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="pd-block" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                        Per KM Block
                      </label>
                      <input
                        id="pd-block"
                        type="number"
                        min={1}
                        value={pd.chargePerKmBlock}
                        onChange={(e) =>
                          updatePd({ chargePerKmBlock: Math.max(1, Number(e.target.value) || 5) })
                        }
                        className="rentzo-input"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pd-note" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                      Pickup &amp; Drop Explanation
                    </label>
                    <input
                      id="pd-note"
                      value={pd.note}
                      onChange={(e) => updatePd({ note: e.target.value })}
                      className="rentzo-input"
                    />
                  </div>
                </>
              );
            })()}
          </div>
        </section>
      )}

      {/* TAB 4: REQUIRED DOCUMENTS */}
      {activeTab === "documents" && (
        <section className="luxury-card space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              Required Documents
            </h2>
            <button
              type="button"
              onClick={() =>
                setSettingsDraft({
                  ...settingsDraft,
                  documents: [
                    ...settingsDraft.documents,
                    {
                      id: `doc-${crypto.randomUUID().slice(0, 6)}`,
                      title: "New Document",
                      description: "Describe the requirement clearly.",
                      requiredLabel: "REQUIRED",
                      iconKey: "file",
                    },
                  ],
                })
              }
              className="btn-outline-gold min-h-[40px] text-xs"
            >
              <Plus className="h-4 w-4" />
              Add Requirement
            </button>
          </div>

          <div className="space-y-4">
            {settingsDraft.documents.map((doc, idx) => (
              <div
                key={doc.id}
                className="space-y-3 rounded-xl border border-white/10 bg-[#0c0c0c] p-4"
              >
                <div className="grid gap-3 sm:grid-cols-[1fr_140px_140px_auto]">
                  <input
                    aria-label="Document title"
                    value={doc.title}
                    onChange={(e) => {
                      const next = [...settingsDraft.documents];
                      next[idx] = { ...doc, title: e.target.value };
                      setSettingsDraft({ ...settingsDraft, documents: next });
                    }}
                    className="rentzo-input"
                  />
                  <input
                    aria-label="Required badge label"
                    value={doc.requiredLabel}
                    onChange={(e) => {
                      const next = [...settingsDraft.documents];
                      next[idx] = { ...doc, requiredLabel: e.target.value };
                      setSettingsDraft({ ...settingsDraft, documents: next });
                    }}
                    className="rentzo-input"
                  />
                  <select
                    aria-label="Document icon"
                    value={doc.iconKey}
                    onChange={(e) => {
                      const next = [...settingsDraft.documents];
                      next[idx] = {
                        ...doc,
                        iconKey: e.target.value as RequiredDocument["iconKey"],
                      };
                      setSettingsDraft({ ...settingsDraft, documents: next });
                    }}
                    className="rentzo-input"
                  >
                    <option value="licence">Licence</option>
                    <option value="id">ID Card</option>
                    <option value="bike">Two-Wheeler</option>
                    <option value="shield">Shield</option>
                    <option value="file">Document</option>
                  </select>
                  {settingsDraft.documents.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsDraft({
                          ...settingsDraft,
                          documents: settingsDraft.documents.filter((d) => d.id !== doc.id),
                        })
                      }
                      aria-label={`Remove ${doc.title}`}
                      className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-lg border border-red-400/40 bg-red-500/10 text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <textarea
                  aria-label="Document description"
                  rows={2}
                  value={doc.description}
                  onChange={(e) => {
                    const next = [...settingsDraft.documents];
                    next[idx] = { ...doc, description: e.target.value };
                    setSettingsDraft({ ...settingsDraft, documents: next });
                  }}
                  className="rentzo-input"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: TERMS & CONDITIONS */}
      {activeTab === "terms" && (
        <section className="space-y-5">
          {settingsDraft.terms.map((section, sIdx) => (
            <div key={section.id} className="luxury-card space-y-4 p-6">
              <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
                <input
                  aria-label="Section code"
                  value={section.code}
                  onChange={(e) => {
                    const next = [...settingsDraft.terms];
                    next[sIdx] = { ...section, code: e.target.value };
                    setSettingsDraft({ ...settingsDraft, terms: next });
                  }}
                  className="rentzo-input text-center font-bold text-[#f2d27d]"
                />
                <input
                  aria-label="Section title"
                  value={section.title}
                  onChange={(e) => {
                    const next = [...settingsDraft.terms];
                    next[sIdx] = { ...section, title: e.target.value };
                    setSettingsDraft({ ...settingsDraft, terms: next });
                  }}
                  className="rentzo-input font-semibold"
                />
              </div>

              <div className="space-y-2.5">
                {section.rules.map((rule, rIdx) => (
                  <div key={rIdx} className="flex gap-2">
                    <textarea
                      aria-label={`${section.title} rule ${rIdx + 1}`}
                      rows={2}
                      value={rule}
                      onChange={(e) => {
                        const nextTerms = [...settingsDraft.terms];
                        const nextRules = [...section.rules];
                        nextRules[rIdx] = e.target.value;
                        nextTerms[sIdx] = { ...section, rules: nextRules };
                        setSettingsDraft({ ...settingsDraft, terms: nextTerms });
                      }}
                      className="rentzo-input flex-1 text-sm"
                    />
                    {section.rules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextTerms = [...settingsDraft.terms];
                          nextTerms[sIdx] = {
                            ...section,
                            rules: section.rules.filter((_, i) => i !== rIdx),
                          };
                          setSettingsDraft({ ...settingsDraft, terms: nextTerms });
                        }}
                        aria-label="Remove rule"
                        className="inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-lg border border-red-400/35 bg-red-500/10 text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextTerms = [...settingsDraft.terms];
                  nextTerms[sIdx] = { ...section, rules: [...section.rules, "New policy rule."] };
                  setSettingsDraft({ ...settingsDraft, terms: nextTerms });
                }}
                className="btn-outline-gold min-h-[38px] px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Rule to Section {section.code}
              </button>
            </div>
          ))}
        </section>
      )}

      {/* TAB 6: BUSINESS, CONTACT & SECURITY DEPOSIT */}
      {activeTab === "contact" && (
        <section className="luxury-card space-y-6 p-6">
          <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
            Business Info, Contact &amp; Security Deposit
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["businessName", "Business Name"],
                ["brandName", "Brand Handle"],
                ["displayPhone", "Display Phone / WhatsApp"],
                ["whatsappNumber", "WhatsApp Number (with 91 country code)"],
                ["tagline", "Tagline"],
                ["topModelNote", "Fleet Highlight Badge"],
                ["city", "City / State"],
                ["workingHours", "Operating Note"],
                ["email", "Email (Optional)"],
                ["instagramHandle", "Instagram Handle (Optional)"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`biz-${key}`} className="mb-1.5 block text-sm font-semibold text-white">
                  {label}
                </label>
                <input
                  id={`biz-${key}`}
                  value={settingsDraft.business[key]}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      business: { ...settingsDraft.business, [key]: e.target.value },
                    })
                  }
                  className="rentzo-input"
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="biz-address" className="mb-1.5 block text-sm font-semibold text-white">
              Pickup / Business Address
            </label>
            <input
              id="biz-address"
              value={settingsDraft.business.address}
              onChange={(e) =>
                setSettingsDraft({
                  ...settingsDraft,
                  business: { ...settingsDraft.business, address: e.target.value },
                })
              }
              className="rentzo-input"
            />
          </div>

          <div>
            <label htmlFor="biz-maps" className="mb-1.5 block text-sm font-semibold text-white">
              Google Maps Link (Editable)
            </label>
            <input
              id="biz-maps"
              type="url"
              value={settingsDraft.business.googleMapsUrl}
              onChange={(e) =>
                setSettingsDraft({
                  ...settingsDraft,
                  business: { ...settingsDraft.business, googleMapsUrl: e.target.value },
                })
              }
              placeholder="https://maps.google.com/?q=..."
              className="rentzo-input"
            />
          </div>

          <div className="space-y-4 rounded-xl border border-[#d9ad45]/40 bg-[#15120b] p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#f2d27d]">
              Refundable Security Deposit (Editable)
            </h3>
            <div>
              <label htmlFor="biz-deposit" className="mb-1.5 block text-sm font-semibold text-white">
                Security Deposit Amount
              </label>
              <input
                id="biz-deposit"
                value={settingsDraft.business.securityDepositAmount}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    business: {
                      ...settingsDraft.business,
                      securityDepositAmount: e.target.value,
                    },
                  })
                }
                placeholder="Leave blank to show 'Mutually agreed / Confirmed upon booking'"
                className="rentzo-input"
              />
            </div>
            <div>
              <label htmlFor="biz-deposit-note" className="mb-1.5 block text-sm font-semibold text-white">
                Security Deposit Policy Note
              </label>
              <textarea
                id="biz-deposit-note"
                rows={2}
                value={settingsDraft.business.securityDepositNote}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    business: { ...settingsDraft.business, securityDepositNote: e.target.value },
                  })
                }
                className="rentzo-input"
              />
            </div>
          </div>
        </section>
      )}

      {/* ADD / EDIT CAR NATIVE DIALOG */}
      <dialog ref={carDialogRef} aria-labelledby="car-dialog-title">
        <form onSubmit={handleSaveCar} className="space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-[#d9ad45]/20 pb-3">
            <h1 id="car-dialog-title" className="text-xl font-bold text-gold-gradient">
              {carForm.id ? "Edit Vehicle" : "Add New Vehicle"}
            </h1>
            <button
              type="button"
              onClick={() => carDialogRef.current?.close()}
              aria-label="Close modal"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cf-name" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                Car Model Name *
              </label>
              <input
                id="cf-name"
                required
                value={carForm.name}
                onChange={(e) => setCarForm({ ...carForm, name: e.target.value })}
                className="rentzo-input"
              />
            </div>
            <div>
              <label htmlFor="cf-cat" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                Category
              </label>
              <select
                id="cf-cat"
                value={carForm.category}
                onChange={(e) =>
                  setCarForm({ ...carForm, category: e.target.value as CarCategory })
                }
                className="rentzo-input"
              >
                {(["Hatchback", "Sedan", "SUV", "MPV"] as CarCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#f2d27d]">
            <input
              type="checkbox"
              checked={carForm.priceOnRequest}
              onChange={(e) => setCarForm({ ...carForm, priceOnRequest: e.target.checked })}
              className="h-4 w-4 accent-[#d9ad45]"
            />
            Hide unconfirmed price (show &ldquo;Confirm price&rdquo;)
          </label>

          {!carForm.priceOnRequest && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="cf-p12" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                  12-Hour Price (₹)
                </label>
                <input
                  id="cf-p12"
                  type="number"
                  min={100}
                  value={carForm.price12h}
                  onChange={(e) => setCarForm({ ...carForm, price12h: e.target.value })}
                  className="rentzo-input"
                />
              </div>
              <div>
                <label htmlFor="cf-p24" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                  24-Hour Price (₹)
                </label>
                <input
                  id="cf-p24"
                  type="number"
                  min={100}
                  value={carForm.price24h}
                  onChange={(e) => setCarForm({ ...carForm, price24h: e.target.value })}
                  className="rentzo-input"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="cf-img" className="block text-xs font-semibold text-[#cfcfcf]">
              Vehicle Image (Upload or Path / URL)
            </label>
            <div className="flex gap-2">
              <input
                id="cf-img"
                required
                value={carForm.image}
                onChange={(e) => setCarForm({ ...carForm, image: e.target.value })}
                className="rentzo-input flex-1 text-xs"
              />
              <label className="btn-outline-gold min-h-[48px] shrink-0 px-3 text-xs">
                <Upload className="h-4 w-4" />
                {uploadingImage ? "..." : "Upload"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="visually-hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="cf-seats" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                Seats
              </label>
              <input
                id="cf-seats"
                type="number"
                min={2}
                max={12}
                value={carForm.seats}
                onChange={(e) => setCarForm({ ...carForm, seats: e.target.value })}
                className="rentzo-input"
              />
            </div>
            <div>
              <label htmlFor="cf-fuel" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                Fuel
              </label>
              <select
                id="cf-fuel"
                value={carForm.fuel}
                onChange={(e) => setCarForm({ ...carForm, fuel: e.target.value as FuelType })}
                className="rentzo-input"
              >
                {(["Petrol", "Diesel", "Petrol / CNG", "Hybrid"] as FuelType[]).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cf-trans" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                Transmission
              </label>
              <select
                id="cf-trans"
                value={carForm.transmission}
                onChange={(e) =>
                  setCarForm({ ...carForm, transmission: e.target.value as TransmissionType })
                }
                className="rentzo-input"
              >
                {(["Manual / Automatic", "Manual", "Automatic"] as TransmissionType[]).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cf-badge" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                Badge Label
              </label>
              <input
                id="cf-badge"
                value={carForm.badge}
                onChange={(e) => setCarForm({ ...carForm, badge: e.target.value })}
                className="rentzo-input"
              />
            </div>
            <div>
              <label htmlFor="cf-order" className="mb-1 block text-xs font-semibold text-[#cfcfcf]">
                Display Order
              </label>
              <input
                id="cf-order"
                type="number"
                min={0}
                value={carForm.sortOrder}
                onChange={(e) => setCarForm({ ...carForm, sortOrder: e.target.value })}
                className="rentzo-input"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-[#cfcfcf]">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={carForm.featured}
                onChange={(e) => setCarForm({ ...carForm, featured: e.target.checked })}
                className="h-4 w-4 accent-[#d9ad45]"
              />
              Featured on Homepage
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={carForm.available}
                onChange={(e) => setCarForm({ ...carForm, available: e.target.checked })}
                className="h-4 w-4 accent-[#d9ad45]"
              />
              Available for Booking
            </label>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#d9ad45]/20 pt-4">
            <button
              type="button"
              onClick={() => carDialogRef.current?.close()}
              className="btn-outline-gold"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingCar} className="btn-gold">
              {savingCar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {carForm.id ? "Update Vehicle" : "Add Vehicle"}
            </button>
          </div>
        </form>
      </dialog>

      {/* DELETE CONFIRMATION NATIVE DIALOG */}
      <dialog ref={deleteDialogRef} aria-labelledby="delete-dialog-title">
        <div className="space-y-4 p-6">
          <h1 id="delete-dialog-title" className="text-xl font-bold text-white">
            Delete {pendingDeleteCar?.name}?
          </h1>
          <p className="text-sm text-[#cfcfcf]">
            This will remove the vehicle from your live fleet and pricing table. You can re-add it anytime.
          </p>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              autoFocus
              onClick={() => deleteDialogRef.current?.close()}
              className="btn-outline-gold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={executeDeleteCar}
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-red-400/50 bg-red-600 px-5 text-sm font-bold text-white hover:bg-red-500 cursor-pointer"
            >
              Delete Vehicle
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
