export type CarCategory = "Hatchback" | "Sedan" | "SUV" | "MPV";

export type FuelType = "Petrol" | "Diesel" | "Petrol / CNG" | "Hybrid";

export type TransmissionType = "Manual" | "Automatic" | "Manual / Automatic";

export interface Car {
  id: string;
  slug: string;
  name: string;
  category: CarCategory;
  price12h: number | null;
  price24h: number | null;
  priceOnRequest: boolean;
  image: string;
  imageAlt: string;
  seats: number;
  transmission: TransmissionType;
  fuel: FuelType;
  badge?: string;
  featured: boolean;
  available: boolean;
  sortOrder: number;
}

export interface ExtraKmCharge {
  id: string;
  categoryLabel: string;
  description: string;
  ratePerKm: number;
}

export interface RequiredDocument {
  id: string;
  title: string;
  description: string;
  requiredLabel: string;
  iconKey: "licence" | "id" | "bike" | "shield" | "file";
}

export interface TermsSection {
  id: string;
  code: string;
  title: string;
  rules: string[];
  highlightNote?: string;
}

export interface PickupDropCharge {
  enabled: boolean;
  heading: string;
  freeKm: number;
  chargeAmount: number;
  chargePerKmBlock: number;
  note: string;
}

export interface PackageLimits {
  km12h: number;
  km24h: number;
  extraKmHeading: string;
  extraKmIntro: string;
  extraKmCharges: ExtraKmCharge[];
  pickupDrop?: PickupDropCharge;
}

export interface BusinessInfo {
  businessName: string;
  brandName: string;
  tagline: string;
  topModelNote: string;
  whatsappNumber: string;
  displayPhone: string;
  city: string;
  address: string;
  googleMapsUrl: string;
  email: string;
  instagramHandle: string;
  workingHours: string;
  securityDepositAmount: string;
  securityDepositNote: string;
}

export interface SiteSettings {
  business: BusinessInfo;
  packages: PackageLimits;
  documents: RequiredDocument[];
  terms: TermsSection[];
  updatedAt: string;
}

export type BookingStatus = "New" | "Confirmed" | "Completed" | "Cancelled";

export interface BookingEnquiry {
  id: string;
  customerName: string;
  mobileNumber: string;
  carId: string;
  carName: string;
  pickupDate: string;
  pickupTime: string;
  duration: "12 Hours" | "24 Hours";
  returnDate: string;
  additionalMessage: string;
  estimatedPriceLabel: string;
  status: BookingStatus;
  createdAt: string;
}

export interface AppStoreData {
  cars: Car[];
  settings: SiteSettings;
  bookings: BookingEnquiry[];
  fleetSeedVersion?: number;
}

export interface PublicSiteData {
  cars: Car[];
  settings: SiteSettings;
}
