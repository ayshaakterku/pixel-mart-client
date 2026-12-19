import type { ProductFileType } from "./catalog";
import type { BuyerOrder, OrderStatus, PaymentStatus } from "./orders";
import type { UserRole, UserStatus } from "./types";

// --------------------------------------------------------------------- Buyer

export type BuyerDashboardStats = {
  totalPurchases: number;
  totalSpent: number;
  downloadableProducts: number;
  totalReviews: number;
};

export type BuyerRecentDownload = {
  orderId: string;
  productId: string;
  name: string;
  slug: string;
  thumbnail: string;
  fileType: ProductFileType;
  fileSize: number;
  amount: number;
  lastDownloadedAt: string;
};

export type BuyerDashboard = {
  stats: BuyerDashboardStats;
  recentPurchases: BuyerOrder[];
  recentDownloads: BuyerRecentDownload[];
};

// -------------------------------------------------------------------- Seller

export type SellerMonthlyPoint = {
  month: string;
  label: string;
  units: number;
  gross: number;
  commission: number;
  earnings: number;
};

export type SellerDashboardStats = {
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  archivedProducts: number;
  totalSales: number;
  grossRevenue: number;
  commission: number;
  earnings: number;
  averageRating: number;
  ratingCount: number;
};

export type SellerBestProduct = {
  productId: string;
  name: string;
  slug: string;
  thumbnail: string;
  units: number;
  gross: number;
  ratingAvg: number;
  ratingCount: number;
};

export type SellerDashboard = {
  stats: SellerDashboardStats;
  monthlySales: SellerMonthlyPoint[];
  bestSellers: SellerBestProduct[];
};

export type SellerEarningsSummary = {
  units: number;
  gross: number;
  commission: number;
  net: number;
};

export type SellerSale = {
  id: string;
  orderId: string;
  productId: string;
  name: string;
  slug: string;
  thumbnail: string;
  fileType: ProductFileType;
  quantity: number;
  gross: number;
  commission: number;
  net: number;
  date: string;
};

export type SellerEarnings = {
  summary: SellerEarningsSummary;
  history: SellerMonthlyPoint[];
};

export type SellerReviewItem = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  buyer: { id: string; name: string; image: string | null } | null;
  product: { id: string; name: string; slug: string; thumbnail: string } | null;
};

export type SellerReviewSummary = {
  total: number;
  averageRating: number;
};

export type SellerProductOption = {
  id: string;
  name: string;
};

// --------------------------------------------------------------------- Admin

export type AdminDashboardStats = {
  totalUsers: number;
  sellers: number;
  buyers: number;
  admins: number;
  blockedUsers: number;
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  pendingSellerApplications: number;
  pendingApprovals: number;
  totalOrders: number;
  paidOrders: number;
  verifiedGrossRevenue: number;
};

export type AdminMonthlySalesPoint = {
  month: string;
  label: string;
  orders: number;
  revenue: number;
};

export type AdminMonthlyRegistrationPoint = {
  month: string;
  label: string;
  count: number;
};

export type AdminCategoryPoint = {
  categoryId: string | null;
  name: string;
  slug: string | null;
  count: number;
};

export type AdminDashboard = {
  stats: AdminDashboardStats;
  monthlySales: AdminMonthlySalesPoint[];
  monthlyRegistrations: AdminMonthlyRegistrationPoint[];
  categoryDistribution: AdminCategoryPoint[];
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  bio: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
};

export type AdminUserRef = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

export type AdminOrderItem = {
  productId: string;
  sellerId: string;
  name: string;
  slug: string;
  thumbnail: string;
  fileType: ProductFileType;
  fileSize: number;
  price: number;
  discountPrice: number | null;
  quantity: 1;
  subtotal: number;
  discount: number;
  finalAmount: number;
  lastDownloadedAt: string | null;
};

export type AdminOrder = {
  id: string;
  orderId: string;
  buyer: AdminUserRef | null;
  items: AdminOrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: "usd";
  payment: {
    gateway: "stripe";
    transactionId: string;
    status: PaymentStatus;
    amount: number;
    currency: "usd";
    validatedAt: string | null;
    failureReason: string | null;
  };
  orderStatus: OrderStatus;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminPaymentValidationDetails = {
  sessionId: string | null;
  mode: string | null;
  status: string | null;
  paymentStatus: string | null;
  amountTotal: number | null;
  currency: string | null;
  livemode: boolean | null;
};

export type AdminPayment = {
  id: string;
  orderId: string;
  orderStatus: OrderStatus;
  buyer: AdminUserRef | null;
  gateway: "stripe";
  transactionId: string;
  amount: number;
  currency: "usd";
  status: PaymentStatus;
  validatedAt: string | null;
  createdAt: string;
  failureReason: string | null;
  validationDetails: AdminPaymentValidationDetails | null;
};

export type AdminReview = {
  id: string;
  productId: string;
  rating: number;
  comment: string;
  isDeleted: boolean;
  moderationReason: string | null;
  moderatedBy: string | null;
  moderatedAt: string | null;
  createdAt: string;
  updatedAt: string;
  buyer: { id: string; name: string; email: string; image: string | null } | null;
  product: { id: string; name: string; slug: string; thumbnail: string } | null;
};
