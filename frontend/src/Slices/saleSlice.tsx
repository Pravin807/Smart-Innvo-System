import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import {
  SaleRequest,
  SaleResponse,
  ApiError,
  SaleState,
  PaymentRecord,
  SaleUpdateRequest,
  DeleteProductPayload,
  ProductSaleResponse,
} from "../Services/types";

const API_BASE_URL = "http://localhost:8080/sales";

const handleApiError = (error: AxiosError<ApiError>) => {
  if (error.response) {
    return error.response.data.message || error.response.statusText;
  }
  return error.message || "An unexpected error occurred";
};

// Create a new sale
export const createSale = createAsyncThunk<
  SaleResponse,
  SaleRequest,
  { rejectValue: string }
>("sales/createSale", async (saleData, { rejectWithValue }) => {
  try {
    const response = await axios.post<SaleResponse>(API_BASE_URL, saleData);
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

// Update an existing sale
export const updateSale = createAsyncThunk<
  SaleResponse,
  { saleId: string; updatedSale: SaleUpdateRequest },
  { rejectValue: string }
>("sales/updateSale", async ({ saleId, updatedSale }, { rejectWithValue }) => {
  try {
    console.log("Starting updateSale with:", { saleId, updatedSale });
    // Prepare the payload with proper date formatting
    const payload = {
      ...updatedSale,
      saleDate:
        updatedSale.saleDate instanceof Date
          ? updatedSale.saleDate.toISOString()
          : updatedSale.saleDate,
      paymentRecords: updatedSale.paymentRecords?.map((record) => ({
        ...record,
        paymentDate:
          record.paymentDate instanceof Date
            ? record.paymentDate.toISOString()
            : record.paymentDate,
      })),
    };

    const response = await axios.put<SaleResponse>(
      `${API_BASE_URL}/${saleId}`,
      payload
    );
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

// Cancel/delete a sale
export const cancelSale = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("sales/cancelSale", async (saleId, { rejectWithValue }) => {
  try {
    await axios.delete(`${API_BASE_URL}/${saleId}`);
    return saleId;
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

// Fetch all sales (admin only)
export const fetchAllSales = createAsyncThunk<
  SaleResponse[],
  void,
  { rejectValue: string }
>("sales/fetchAllSales", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get<SaleResponse[]>(API_BASE_URL);
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

// Fetch sales for specific business
export const fetchSalesByBusinessId = createAsyncThunk<
  SaleResponse[],
  string,
  { rejectValue: string }
>("sales/fetchByBusinessId", async (businessId, { rejectWithValue }) => {
  try {
    const response = await axios.get<SaleResponse[]>(
      `${API_BASE_URL}/business/${businessId}`
    );
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

// Fetch single sale by ID
export const fetchSaleById = createAsyncThunk<
  SaleResponse,
  string,
  { rejectValue: string }
>("sales/fetchSaleById", async (saleId, { rejectWithValue }) => {
  try {
    const response = await axios.get<SaleResponse>(`${API_BASE_URL}/${saleId}`);
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

// Record a payment for a sale
export const recordPayment = createAsyncThunk<
  SaleResponse,
  { saleId: string; paymentRecord: PaymentRecord },
  { rejectValue: string }
>(
  "sales/recordPayment",
  async ({ saleId, paymentRecord }, { rejectWithValue }) => {
    try {
      const formattedRecord = {
        ...paymentRecord,
        paymentDate:
          paymentRecord.paymentDate instanceof Date
            ? paymentRecord.paymentDate.toISOString()
            : paymentRecord.paymentDate,
      };

      const response = await axios.post<SaleResponse>(
        `${API_BASE_URL}/${saleId}/payments`,
        formattedRecord
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      return rejectWithValue(handleApiError(axiosError));
    }
  }
);

// Fetch pending payments for a business
export const fetchPendingPayments = createAsyncThunk<
  SaleResponse[],
  string,
  { rejectValue: string }
>("sales/fetchPendingPayments", async (businessId, { rejectWithValue }) => {
  try {
    const response = await axios.get<SaleResponse[]>(
      `${API_BASE_URL}/business/${businessId}/pending`
    );
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

// Fetch payment alerts (overdue payments)
export const fetchPaymentAlerts = createAsyncThunk<
  SaleResponse[],
  string,
  { rejectValue: string }
>("sales/fetchPaymentAlerts", async (businessId, { rejectWithValue }) => {
  try {
    const response = await axios.get<SaleResponse[]>(
      `${API_BASE_URL}/business/${businessId}/alerts`
    );
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

// Import sales from Excel
export const importSalesFromExcel = createAsyncThunk<
  void,
  SaleRequest[],
  { rejectValue: string }
>("sales/importSales", async (salesData, { rejectWithValue }) => {
  try {
    await axios.post(`${API_BASE_URL}/import`, salesData);
  } catch (error) {
    const axiosError = error as AxiosError<ApiError>;
    return rejectWithValue(handleApiError(axiosError));
  }
});

const initialState: SaleState = {
  sales: [],
  currentSale: null,
  pendingPayments: [],
  paymentAlerts: [],
  loading: false,
  error: null,
  success: false,
};

const saleSlice = createSlice({
  name: "sales",
  initialState,
  reducers: {
    resetSaleState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
    clearCurrentSale: (state) => {
      state.currentSale = null;
    },
    updateSalePaymentStatus: (
      state,
      action: PayloadAction<{
        saleId: string;
        status: "PAID" | "UNPAID" | "PARTIAL";
      }>
    ) => {
      const sale = state.sales.find((s) => s.saleId === action.payload.saleId);
      if (sale) {
        sale.paymentStatus = action.payload.status;
        if (action.payload.status === "PAID") {
          sale.customerInfo = null;
        }
      }
      if (state.currentSale?.saleId === action.payload.saleId) {
        state.currentSale.paymentStatus = action.payload.status;
        if (action.payload.status === "PAID") {
          state.currentSale.customerInfo = null;
        }
      }
    },
    // New reducer for deleting a product from a sale
    deleteProductFromSale: (
      state,
      action: PayloadAction<DeleteProductPayload>
    ) => {
      const { saleId, productId } = action.payload;

      // Update sales array
      state.sales = state.sales.map((sale) => {
        if (sale.saleId === saleId) {
          const updatedProducts = sale.products.filter(
            (product) => product.productId !== productId
          );

          // Recalculate totals
          const totalRevenue = updatedProducts.reduce(
            (sum, product) => sum + product.sellingPrice * product.quantitySold,
            0
          );
          const totalCost = updatedProducts.reduce(
            (sum, product) =>
              sum + product.purchasePrice * product.quantitySold,
            0
          );

          return {
            ...sale,
            products: updatedProducts,
            totalRevenue,
            totalCost,
            profitLoss: totalRevenue - totalCost,
            updatedAt: new Date().toISOString(),
          };
        }
        return sale;
      });

      // Update currentSale if it's the one being modified
      if (state.currentSale?.saleId === saleId) {
        const updatedProducts = state.currentSale.products.filter(
          (product) => product.productId !== productId
        );

        const totalRevenue = updatedProducts.reduce(
          (sum, product) => sum + product.sellingPrice * product.quantitySold,
          0
        );
        const totalCost = updatedProducts.reduce(
          (sum, product) => sum + product.purchasePrice * product.quantitySold,
          0
        );

        state.currentSale = {
          ...state.currentSale,
          products: updatedProducts,
          totalRevenue,
          totalCost,
          profitLoss: totalRevenue - totalCost,
          updatedAt: new Date().toISOString(),
        };
      }
    },
    // Add a new product to a sale (local state update)
    addProductToSale: (
      state,
      action: PayloadAction<{ saleId: string; product: ProductSaleResponse }>
    ) => {
      const { saleId, product } = action.payload;

      // Update sales array
      state.sales = state.sales.map((sale) => {
        if (sale.saleId === saleId) {
          const productExists = sale.products.some(
            (p) => p.productId === product.productId
          );
          const updatedProducts = productExists
            ? sale.products.map((p) =>
                p.productId === product.productId
                  ? {
                      ...p,
                      quantitySold: p.quantitySold + product.quantitySold,
                    }
                  : p
              )
            : [...sale.products, product];

          // Recalculate totals
          const totalRevenue = updatedProducts.reduce(
            (sum, p) => sum + p.sellingPrice * p.quantitySold,
            0
          );
          const totalCost = updatedProducts.reduce(
            (sum, p) => sum + p.purchasePrice * p.quantitySold,
            0
          );

          return {
            ...sale,
            products: updatedProducts,
            totalRevenue,
            totalCost,
            profitLoss: totalRevenue - totalCost,
            updatedAt: new Date().toISOString(),
          };
        }
        return sale;
      });

      // Update currentSale if it's the one being modified
      if (state.currentSale?.saleId === saleId) {
        const productExists = state.currentSale.products.some(
          (p) => p.productId === product.productId
        );
        const updatedProducts = productExists
          ? state.currentSale.products.map((p) =>
              p.productId === product.productId
                ? { ...p, quantitySold: p.quantitySold + product.quantitySold }
                : p
            )
          : [...state.currentSale.products, product];

        const totalRevenue = updatedProducts.reduce(
          (sum, p) => sum + p.sellingPrice * p.quantitySold,
          0
        );
        const totalCost = updatedProducts.reduce(
          (sum, p) => sum + p.purchasePrice * p.quantitySold,
          0
        );

        state.currentSale = {
          ...state.currentSale,
          products: updatedProducts,
          totalRevenue,
          totalCost,
          profitLoss: totalRevenue - totalCost,
          updatedAt: new Date().toISOString(),
        };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Create sale cases
      .addCase(createSale.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(
        createSale.fulfilled,
        (state, action: PayloadAction<SaleResponse>) => {
          state.loading = false;
          state.success = true;
          state.sales.unshift(action.payload);
        }
      )
      .addCase(createSale.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to create sale";
      })

      // Update sale cases
      .addCase(updateSale.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(
        updateSale.fulfilled,
        (state, action: PayloadAction<SaleResponse>) => {
          state.loading = false;
          state.success = true;
          state.sales = state.sales.map((sale) =>
            sale.saleId === action.payload.saleId ? action.payload : sale
          );
          if (state.currentSale?.saleId === action.payload.saleId) {
            state.currentSale = action.payload;
          }
        }
      )
      .addCase(updateSale.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update sale";
      })

      // Cancel sale cases
      .addCase(cancelSale.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(cancelSale.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.success = true;
        state.sales = state.sales.filter(
          (sale) => sale.saleId !== action.payload
        );
        if (state.currentSale?.saleId === action.payload) {
          state.currentSale = null;
        }
      })
      .addCase(cancelSale.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to cancel sale";
      })

      // Fetch all sales cases
      .addCase(fetchAllSales.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAllSales.fulfilled,
        (state, action: PayloadAction<SaleResponse[]>) => {
          state.loading = false;
          state.sales = action.payload;
        }
      )
      .addCase(fetchAllSales.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch sales";
      })

      // Fetch sales by business ID cases
      .addCase(fetchSalesByBusinessId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchSalesByBusinessId.fulfilled,
        (state, action: PayloadAction<SaleResponse[]>) => {
          state.loading = false;
          state.sales = action.payload;
        }
      )
      .addCase(fetchSalesByBusinessId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch business sales";
      })

      // Fetch single sale by ID cases
      .addCase(fetchSaleById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.currentSale = null;
      })
      .addCase(
        fetchSaleById.fulfilled,
        (state, action: PayloadAction<SaleResponse>) => {
          state.loading = false;
          state.currentSale = action.payload;
        }
      )
      .addCase(fetchSaleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch sale";
      })

      // Record payment cases
      .addCase(recordPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        recordPayment.fulfilled,
        (state, action: PayloadAction<SaleResponse>) => {
          state.loading = false;
          state.sales = state.sales.map((sale) =>
            sale.saleId === action.payload.saleId ? action.payload : sale
          );
          if (state.currentSale?.saleId === action.payload.saleId) {
            state.currentSale = action.payload;
          }
        }
      )
      .addCase(recordPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to record payment";
      })

      // Fetch pending payments cases
      .addCase(fetchPendingPayments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchPendingPayments.fulfilled,
        (state, action: PayloadAction<SaleResponse[]>) => {
          state.loading = false;
          state.pendingPayments = action.payload;
        }
      )
      .addCase(fetchPendingPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch pending payments";
      })

      // Fetch payment alerts cases
      .addCase(fetchPaymentAlerts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchPaymentAlerts.fulfilled,
        (state, action: PayloadAction<SaleResponse[]>) => {
          state.loading = false;
          state.paymentAlerts = action.payload;
        }
      )
      .addCase(fetchPaymentAlerts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch payment alerts";
      })

      // Import sales from Excel cases
      .addCase(importSalesFromExcel.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(importSalesFromExcel.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(importSalesFromExcel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to import sales";
      });
  },
});

export const {
  resetSaleState,
  clearCurrentSale,
  updateSalePaymentStatus,
  deleteProductFromSale,
  addProductToSale,
} = saleSlice.actions;

export default saleSlice.reducer;
