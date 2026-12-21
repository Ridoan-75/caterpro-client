export type Role = "customer" | "manager" | "admin";

export type BookingStatus = "pending" | "confirmed" | "preparation" | "in_progress" | "completed" | "rejected" | "cancelled";
export type BookingPaymentStatus = "unpaid" | "paid" | "refunded";
export type TransactionStatus = "pending" | "paid" | "failed" | "refunded";
export type MenuCategory = "Appetizer" | "Main Course" | "Side Dish" | "Dessert" | "Beverage";
export type ServiceStyle = "Buffet" | "Plated" | "Family Style" | "Live Station" | "Boxed Meal";

export const MENU_CATEGORIES: MenuCategory[] = ["Appetizer", "Main Course", "Side Dish", "Dessert", "Beverage"];
export const SERVICE_STYLES: ServiceStyle[] = ["Buffet", "Plated", "Family Style", "Live Station", "Boxed Meal"];

export interface Paginated<T> {
  success: boolean;
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  packageCount?: number;
  startingPrice?: number | null;
  createdAt: string;
}

export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  category: MenuCategory;
  image?: string;
}

export interface BusinessInfo {
  _id?: string;
  name: string;
  city?: string;
  image?: string;
  description?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
}

export interface PackageCard {
  _id: string;
  name: string;
  shortDescription: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  serviceStyle: ServiceStyle;
  rating: number;
  reviewCount: number;
  bookingCount: number;
  isFeatured?: boolean;
  menuCount?: number;
  category?: { _id: string; name: string; slug: string; icon?: string };
  business?: BusinessInfo;
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  eventType: string;
  createdAt: string;
  customer?: { _id: string; name: string; image?: string | null };
  packageName?: string;
}

export interface PackageDetails extends PackageCard {
  description: string;
  gallery: string[];
  inclusions: string[];
  additionalInfo: string;
  menuItems: MenuItem[];
  categoryId: string;
  managerId: string;
  isAvailable: boolean;
  isHidden: boolean;
  isPublic: boolean;
  createdAt: string;
  manager?: { _id: string; name: string; image?: string | null; createdAt: string };
  reviews: Review[];
  related: PackageCard[];
}

export interface ManagerPackage extends Omit<PackageDetails, "reviews" | "related" | "isPublic" | "manager" | "business"> {
  isManagerActive: boolean;
}

export interface StatusHistoryEntry {
  status: string;
  at: string;
  role: string;
  note?: string;
}

export interface Booking {
  _id: string;
  bookingNumber: string;
  customerId: string;
  managerId: string;
  packageId: string;
  packageSnapshot: {
    name: string;
    image: string;
    categoryName: string;
    serviceStyle: string;
    pricePerPerson: number;
    minGuests: number;
    menuItems?: MenuItem[];
    inclusions?: string[];
  };
  customerSnapshot: { name: string; email: string; phone: string };
  businessName: string;
  eventType: string;
  eventDate: string;
  eventTime: string;
  location: string;
  city: string;
  guestCount: number;
  specialRequirements: string;
  pricePerPerson: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
  statusHistory?: StatusHistoryEntry[];
  rejectionReason?: string;
  cancellationReason?: string;
  report?: { reason: string; details: string; status: "open" | "resolved"; createdAt: string; resolution?: string };
  isFlagged: boolean;
  flagNote?: string;
  isReviewed: boolean;
  transactionId?: string;
  confirmedAt?: string;
  completedAt?: string;
  paidAt?: string;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  bookingId: string;
  bookingNumber: string;
  customerName: string;
  businessName: string;
  packageName: string;
  amount: number;
  currency: string;
  method: string;
  provider: "stripe" | "demo";
  cardBrand?: string;
  cardLast4?: string;
  status: TransactionStatus;
  failureReason?: string;
  refundReason?: string;
  createdAt: string;
  paidAt?: string;
  refundedAt?: string;
}

export interface BookingDetails extends Booking {
  canPay: boolean;
  awaitingPayment: boolean;
  transactions: Transaction[];
  review: Review | null;
  customer?: { _id: string; name: string; email: string; image?: string | null; phone?: string };
  business?: BusinessInfo & { managerId: string };
  sameDayEvents: number;
}

export interface AppNotification {
  _id: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface MonthPoint {
  year: number;
  month: number;
  revenue?: number;
  transactions?: number;
  bookings?: number;
}
