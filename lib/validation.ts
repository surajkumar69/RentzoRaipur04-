import { z } from "zod";

export const carCategorySchema = z.enum(["Hatchback", "Sedan", "SUV", "MPV"]);
export const fuelTypeSchema = z.enum(["Petrol", "Diesel", "Petrol / CNG", "Hybrid"]);
export const transmissionSchema = z.enum(["Manual", "Automatic", "Manual / Automatic"]);
export const bookingStatusSchema = z.enum(["New", "Confirmed", "Completed", "Cancelled"]);

const safeImageSchema = z
  .string()
  .trim()
  .min(1, "Image path or URL is required")
  .max(600000, "Image payload is too large (max ~450 KB compressed)")
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      /^data:image\/(jpeg|jpg|png|webp);base64,/.test(val),
    "Use a local path (/images/...), HTTP(S) URL, or uploaded JPG/PNG/WebP image."
  );

export const carInputSchema = z.object({
  name: z.string().trim().min(2, "Car name is required").max(80),
  category: carCategorySchema,
  price12h: z.number().int().min(100).max(500000).nullable(),
  price24h: z.number().int().min(100).max(500000).nullable(),
  priceOnRequest: z.boolean().default(false),
  image: safeImageSchema,
  imageAlt: z.string().trim().max(180).optional(),
  seats: z.number().int().min(2).max(12).default(5),
  transmission: transmissionSchema.default("Manual / Automatic"),
  fuel: fuelTypeSchema.default("Petrol"),
  badge: z.string().trim().max(40).optional(),
  featured: z.boolean().default(false),
  available: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(50),
});

export const carPatchSchema = carInputSchema.partial();

export const bookingInputSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name.").max(100),
  mobileNumber: z
    .string()
    .trim()
    .refine(
      (val) => /^[6-9]\d{9}$/.test(val.replace(/[\s\-+()]/g, "").replace(/^91/, "")),
      "Enter a valid 10-digit Indian mobile number."
    ),
  carId: z.string().trim().min(1, "Please select a car model."),
  pickupDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid pickup date."),
  pickupTime: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}$/, "Please pick a valid pickup time."),
  duration: z.enum(["12 Hours", "24 Hours"]),
  returnDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid return date."),
  additionalMessage: z.string().trim().max(600).optional().default(""),
  website: z.string().max(0).optional().default(""), // Honeypot
});

export const businessSchema = z.object({
  businessName: z.string().trim().min(2).max(80),
  brandName: z.string().trim().min(2).max(60),
  tagline: z.string().trim().min(2).max(160),
  topModelNote: z.string().trim().max(100),
  whatsappNumber: z.string().trim().min(10).max(18),
  displayPhone: z.string().trim().min(10).max(20),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(2).max(250),
  googleMapsUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || val.startsWith("https://") || val.startsWith("http://"),
      "Google Maps link must start with https:// or http://"
    ),
  email: z.string().trim().max(120).optional().default(""),
  instagramHandle: z.string().trim().max(60).optional().default(""),
  workingHours: z.string().trim().max(120).optional().default(""),
  securityDepositAmount: z.string().trim().max(120).optional().default(""),
  securityDepositNote: z.string().trim().max(500).optional().default(""),
});

export const settingsSchema = z.object({
  business: businessSchema,
  packages: z.object({
    km12h: z.number().int().min(10).max(2000),
    km24h: z.number().int().min(10).max(5000),
    extraKmHeading: z.string().trim().min(2).max(80),
    extraKmIntro: z.string().trim().min(5).max(400),
    extraKmCharges: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          categoryLabel: z.string().trim().min(2).max(80),
          description: z.string().trim().max(240),
          ratePerKm: z.number().min(1).max(500),
        })
      )
      .min(1)
      .max(12),
    pickupDrop: z
      .object({
        enabled: z.boolean(),
        heading: z.string().trim().min(2).max(80),
        freeKm: z.number().min(0).max(500),
        chargeAmount: z.number().min(0).max(50000),
        chargePerKmBlock: z.number().min(1).max(500),
        note: z.string().trim().max(300),
      })
      .optional(),
  }),
  documents: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        title: z.string().trim().min(2).max(100),
        description: z.string().trim().min(5).max(320),
        requiredLabel: z.string().trim().min(1).max(30),
        iconKey: z.enum(["licence", "id", "bike", "shield", "file"]),
      })
    )
    .min(1)
    .max(12),
  terms: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        code: z.string().trim().min(1).max(10),
        title: z.string().trim().min(2).max(80),
        rules: z.array(z.string().trim().min(2).max(500)).min(1).max(30),
        highlightNote: z.string().trim().max(400).optional(),
      })
    )
    .min(1)
    .max(12),
});

export const loginSchema = z.object({
  password: z.string().min(1, "Password is required").max(200),
});
