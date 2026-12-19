export const PRODUCT_FILE_TYPES = [
  "zip",
  "rar",
  "7z",
  "pdf",
  "fig",
  "sketch",
  "psd",
  "ai",
  "eps",
  "svg",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "pptx",
  "key",
  "docx",
  "xlsx",
  "mp4",
] as const;

export type ProductFileType = (typeof PRODUCT_FILE_TYPES)[number];

export const PRODUCT_FILE_ACCEPT = PRODUCT_FILE_TYPES.map((type) => `.${type}`).join(",");
export const MAX_PRODUCT_FILE_BYTES = 100 * 1024 * 1024; // 100 MB
export const MIN_PRODUCT_PRICE_CENTS = 50;
export const MAX_PRODUCT_PRICE_CENTS = 1_000_000;

export const PRODUCT_STATUSES = ["pending", "approved", "rejected", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const SELLER_APPLICATION_STATUSES = ["pending", "approved", "rejected"] as const;
export type SellerApplicationStatus = (typeof SELLER_APPLICATION_STATUSES)[number];

export type Category = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CategoryRef = {
  id: string;
  name: string;
  slug: string;
};

export type SellerApplication = {
  id: string;
  userId: string;
  storeName: string;
  description: string;
  phone: string;
  portfolioUrl: string | null;
  experience: string | null;
  status: SellerApplicationStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ApplicantSummary = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

export type AdminSellerApplication = SellerApplication & {
  applicant: ApplicantSummary | null;
};

export type SellerApplicationInput = {
  storeName: string;
  description: string;
  phone: string;
  portfolioUrl?: string;
  experience?: string;
};

export type PublicSellerRef = {
  id: string;
  name: string;
  image: string | null;
};

export type AdminSellerRef = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

export type SellerProduct = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: CategoryRef | null;
  thumbnail: string;
  previews: string[];
  /** Regular price in integer USD cents. */
  price: number;
  /** Discount price in integer USD cents, or null. */
  discountPrice: number | null;
  tags: string[];
  fileType: ProductFileType;
  fileSize: number;
  status: ProductStatus;
  rejectionReason: string | null;
  totalSales: number;
  ratingAvg: number;
  ratingCount: number;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminProduct = SellerProduct & {
  seller: AdminSellerRef | null;
};

export type PublicProduct = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: CategoryRef | null;
  seller: PublicSellerRef | null;
  thumbnail: string;
  previews: string[];
  price: number;
  discountPrice: number | null;
  tags: string[];
  fileType: ProductFileType;
  fileSize: number;
  totalSales: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
};

export const PRODUCT_SORTS = ["price_asc", "price_desc", "newest", "best_selling"] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export const PRODUCT_SORT_LABELS: Record<ProductSort, string> = {
  newest: "Recently added",
  best_selling: "Best selling",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
};

export type PublicReview = {
  id: string;
  rating: number;
  comment: string;
  buyer: { id: string; name: string; image: string | null } | null;
  product: { id: string; name: string; slug: string } | null;
  createdAt: string;
  updatedAt: string;
};

export type PublicCreator = {
  id: string;
  name: string;
  image: string | null;
  bio: string | null;
  publishedCount: number;
  joinedAt: string;
};

export type HomeStats = {
  approvedProducts: number;
  activeCreators: number;
  totalSales: number;
};

export type HomeOverview = {
  featured: PublicProduct[];
  trending: PublicProduct[];
  recent: PublicProduct[];
  creators: PublicCreator[];
  reviews: PublicReview[];
  stats: HomeStats;
};

export type PublicCreatorProfile = {
  creator: PublicCreator;
  products: PublicProduct[];
};

/** Core product fields shared by create and update payloads. */
export type ProductCorePayload = {
  name: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  previews: string[];
  price: number;
  discountPrice: number | null;
  tags: string[];
};

export type ProductFilePayload = {
  fileKey: string;
  fileType: ProductFileType;
  fileSize: number;
};

export type CreateProductPayload = ProductCorePayload & ProductFilePayload;
export type UpdateProductPayload = Partial<ProductCorePayload & ProductFilePayload>;

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  archived: "Archived",
};

export const SELLER_APPLICATION_STATUS_LABELS: Record<SellerApplicationStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
};

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** Format integer USD cents as a currency string (e.g. 4900 → "$49.00"). */
export function formatMoney(cents: number): string {
  return usdFormatter.format(cents / 100);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ["KB", "MB", "GB"] as const;
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const formatted = value >= 10 ? value.toFixed(0) : value.toFixed(1);
  return `${formatted} ${units[unitIndex]}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

/** Parse a decimal USD input string into integer cents without float rounding. */
export function parseDollarsToCents(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole = "0", fraction = ""] = trimmed.split(".");
  const cents = Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
  return Number.isSafeInteger(cents) ? cents : null;
}

/** Convert integer cents into a 2-decimal USD input value. */
export function centsToDollarInput(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "";
  return (cents / 100).toFixed(2);
}

export function effectivePriceCents(product: {
  price: number;
  discountPrice: number | null;
}): number {
  return product.discountPrice ?? product.price;
}

export function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex <= 0 || dotIndex === fileName.length - 1) return "";
  return fileName.slice(dotIndex + 1).toLowerCase();
}

export function isProductFileType(value: string): value is ProductFileType {
  return (PRODUCT_FILE_TYPES as readonly string[]).includes(value);
}

export function isValidHttpUrl(value: string): boolean {
  return /^https?:\/\/\S+$/i.test(value.trim());
}
