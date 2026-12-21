import {
  createDefaultStoreData,
  CURRENT_FLEET_SEED_VERSION,
  DEFAULT_CARS,
  DEFAULT_SETTINGS,
  FLEET_SEED_V2_CAR_IDS,
} from "./default-data";
import type { AppStoreData, BookingEnquiry, Car, PublicSiteData, SiteSettings } from "./types";

const KV_KEY = "rentzo:site-store:v1";

interface MinimalKVNamespace {
  get(key: string, type?: "text" | "json"): Promise<unknown>;
  put(key: string, value: string): Promise<void>;
}

interface WorkerStoreEnv {
  RENTZO_KV?: MinimalKVNamespace;
}

const g = globalThis as typeof globalThis & { __rentzoMemoryStore?: AppStoreData };

async function getKV(): Promise<MinimalKVNamespace | null> {
  try {
    const mod = await import("cloudflare:workers");
    const env = (mod.env ?? {}) as WorkerStoreEnv;
    if (env.RENTZO_KV && typeof env.RENTZO_KV.get === "function") {
      return env.RENTZO_KV;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getStorePersistenceMode(): Promise<"kv" | "memory"> {
  const kv = await getKV();
  return kv ? "kv" : "memory";
}

export async function readStore(): Promise<AppStoreData> {
  const kv = await getKV();
  if (kv) {
    try {
      const raw = await kv.get(KV_KEY, "text");
      if (typeof raw === "string" && raw.length > 2) {
        const parsed = JSON.parse(raw) as Partial<AppStoreData>;
        if (Array.isArray(parsed.cars) && parsed.settings && Array.isArray(parsed.bookings)) {
          let dirty = false;
          if (!parsed.settings.packages.pickupDrop && DEFAULT_SETTINGS.packages.pickupDrop) {
            parsed.settings.packages.pickupDrop = { ...DEFAULT_SETTINGS.packages.pickupDrop };
            dirty = true;
          }
          if ((parsed.fleetSeedVersion ?? 1) < CURRENT_FLEET_SEED_VERSION) {
            const existingIds = new Set(parsed.cars.map((c) => c.id));
            const existingSlugs = new Set(parsed.cars.map((c) => c.slug));
            for (const id of FLEET_SEED_V2_CAR_IDS) {
              const seedCar = DEFAULT_CARS.find((c) => c.id === id);
              if (seedCar && !existingIds.has(seedCar.id) && !existingSlugs.has(seedCar.slug)) {
                parsed.cars.push({ ...seedCar });
              }
            }
            for (const car of parsed.cars) {
              if (car.id === "car-hyundai-i20" && car.image === "/images/cars/hyundai-i20.png") {
                car.image = "/images/cars/hyundai-i20.jpg";
              }
            }
            parsed.fleetSeedVersion = CURRENT_FLEET_SEED_VERSION;
            dirty = true;
          }
          const storeData = parsed as AppStoreData;
          if (dirty) {
            try {
              await kv.put(KV_KEY, JSON.stringify(storeData));
            } catch (err) {
              console.error(JSON.stringify({ event: "kv_migrate_error", error: String(err) }));
            }
          }
          return storeData;
        }
      }
    } catch (err) {
      console.error(JSON.stringify({ event: "kv_read_error", error: String(err) }));
    }
    const seeded = createDefaultStoreData();
    try {
      await kv.put(KV_KEY, JSON.stringify(seeded));
    } catch (err) {
      console.error(JSON.stringify({ event: "kv_seed_error", error: String(err) }));
    }
    return seeded;
  }

  if (!g.__rentzoMemoryStore) {
    g.__rentzoMemoryStore = createDefaultStoreData();
  }
  return g.__rentzoMemoryStore;
}

export async function writeStore(data: AppStoreData): Promise<void> {
  const next: AppStoreData = {
    ...data,
    cars: [...data.cars].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    settings: {
      ...data.settings,
      updatedAt: new Date().toISOString(),
    },
  };

  const kv = await getKV();
  if (kv) {
    await kv.put(KV_KEY, JSON.stringify(next));
    return;
  }

  g.__rentzoMemoryStore = next;
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const store = await readStore();
  return {
    cars: [...store.cars].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    settings: store.settings,
  };
}

export async function addCar(car: Car): Promise<Car[]> {
  const store = await readStore();
  store.cars.push(car);
  await writeStore(store);
  return (await readStore()).cars;
}

export async function updateCar(id: string, patch: Partial<Car>): Promise<Car | null> {
  const store = await readStore();
  const idx = store.cars.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const updated: Car = { ...store.cars[idx], ...patch, id };
  store.cars[idx] = updated;
  await writeStore(store);
  return updated;
}

export async function deleteCar(id: string): Promise<boolean> {
  const store = await readStore();
  const before = store.cars.length;
  store.cars = store.cars.filter((c) => c.id !== id);
  if (store.cars.length === before) return false;
  await writeStore(store);
  return true;
}

export async function updateSettings(settings: Omit<SiteSettings, "updatedAt">): Promise<SiteSettings> {
  const store = await readStore();
  store.settings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  await writeStore(store);
  return store.settings;
}

export async function addBooking(booking: BookingEnquiry): Promise<BookingEnquiry> {
  const store = await readStore();
  store.bookings.unshift(booking);
  if (store.bookings.length > 500) {
    store.bookings = store.bookings.slice(0, 500);
  }
  await writeStore(store);
  return booking;
}

export async function updateBookingStatus(
  id: string,
  status: BookingEnquiry["status"]
): Promise<BookingEnquiry | null> {
  const store = await readStore();
  const idx = store.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  store.bookings[idx] = { ...store.bookings[idx], status };
  await writeStore(store);
  return store.bookings[idx];
}

export async function deleteBooking(id: string): Promise<boolean> {
  const store = await readStore();
  const before = store.bookings.length;
  store.bookings = store.bookings.filter((b) => b.id !== id);
  if (store.bookings.length === before) return false;
  await writeStore(store);
  return true;
}
