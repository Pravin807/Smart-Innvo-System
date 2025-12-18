// Payment record information
export interface PaymentRecord {
  paymentDate: string | Date;
  amount: number;
  paymentMethod: string; // e.g., "CASH", "CARD", "UPI"
  transactionId?: string;
  notes?: string;
}

export interface DeleteProductPayload {
  saleId: string;
  productId: string;
}

export interface SaleUpdateRequest extends Partial<Omit<SaleRequest, 'businessId' | 'products'>> {
  products?: ProductSaleRequest[];
  paymentDueDays?: number;
  paymentRecords?: PaymentRecord[];
}

// Customer information
interface CustomerInfo {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  dueAmount: number;
}

// Product sale information for API request
export interface ProductSaleRequest {
  productId: string;
  quantitySold: number;
}

// Product sale information from API response
export interface ProductSaleResponse {
  name: string;
  productId: string;
  quantitySold: number;
  sellingPrice: number;
  purchasePrice: number;
}

// Main Sale DTO types
export interface SaleRequest {
  businessId: string;
  products: ProductSaleRequest[];
  saleDate: string | Date;
  paymentStatus: "PAID" | "UNPAID" | "PARTIAL";
  customerInfo?: CustomerInfo | null;
  paymentDueDays?: number; // For setting payment due date
  paymentRecords?: PaymentRecord[]; // For partial payments
}

export interface SaleResponse {
  saleId: string;
  businessId: string;
  products: ProductSaleResponse[];
  totalRevenue: number;
  totalCost: number;
  profitLoss: number;
  saleDate: string;
  paymentStatus: "PAID" | "UNPAID" | "PARTIAL";
  customerInfo: CustomerInfo | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  paymentDueDate?: string | Date; // For payment alerts
  paymentRecords?: PaymentRecord[]; // Payment history
}

// State type
export interface SaleState {
  sales: SaleResponse[];
  currentSale: SaleResponse | null;
  pendingPayments: SaleResponse[]; // For pending payments list
  paymentAlerts: SaleResponse[]; // For overdue payments
  loading: boolean;
  error: string | null;
  success: boolean;
}

// Error payload type
export interface ApiError {
  message: string;
  statusCode?: number;
  error?: string;
  timestamp?: string;
  path?: string;
}
