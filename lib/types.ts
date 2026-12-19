export type UserRole = "admin" | "seller" | "buyer";
export type UserStatus = "active" | "blocked";

/** Application profile returned by `GET /api/users/me`. Role/status are read-only. */
export type PublicUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  bio: string | null;
  role: UserRole;
  status: UserStatus;
  /** Saved approved product ids embedded in the buyer's profile. */
  wishlist: string[];
  createdAt: string;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta & Record<string, unknown>;
};
