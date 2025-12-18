import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const base_url = (
  process.env.REACT_APP_API_URL || "http://localhost:8080"
).replace(/\/$/, "");

interface Product {
  productId: string;
  productName: string;
  quantity: number;
  pricePerUnit: number;
}

interface StockRequest {
  id: string;
  businessId: string;
  supplierId: string;
  products: Product[];
  status: string;
  billAmount: number;
  createdAt: string;
  confirmedAt: string | null;
  receivedAt: string | null;
  completedAt: string | null;
  leadTimeDays: number | null;
}

interface StockRequestState {
  requests: StockRequest[];
  loading: boolean;
  error: string | null;
  statusUpdate: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: StockRequestState = {
  requests: [],
  loading: false,
  error: null,
  statusUpdate: "idle",
};

// Async Thunks
export const fetchStockRequestsByBusiness = createAsyncThunk<
  StockRequest[],
  string,
  { rejectValue: string }
>("stockRequest/fetchByBusiness", async (businessId, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${base_url}/api/stock-requests/business/${businessId}`
    );
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to fetch stock requests"
    );
  }
});

export const createStockRequest = createAsyncThunk<
  StockRequest,
  {
    businessId: string;
    supplierId: string;
    products: Array<{
      productId: string;
      quantity: number;
    }>;
  },
  { rejectValue: string }
>("stockRequest/create", async (requestData, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${base_url}/api/stock-requests`,
      requestData
    );
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to create stock request"
    );
  }
});

// In your updateStockRequestStatus thunk
export const updateStockRequestStatus = createAsyncThunk<
  StockRequest,
  {
    requestId: string;
    status: string;
    products?: Array<{
      productId: string;
      quantity: number; // RECEIVED quantity
      pricePerUnit: number; // RECEIVED price
    }>;
    updateInventory?: boolean; // NEW FLAG
  },
  { rejectValue: string }
>(
  "stockRequest/updateStatus",
  async (
    { requestId, status, products, updateInventory = true },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.patch(
        `${base_url}/api/stock-requests/${requestId}/status`,
        {
          status,
          products,
          updateInventory, // Tell backend to update inventory
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update request status"
      );
    }
  }
);
const stockRequestSlice = createSlice({
  name: "stockRequest",
  initialState,
  reducers: {
    resetStatusUpdate: (state) => {
      state.statusUpdate = "idle";
    },
    clearStockRequestError: (state) => {
      state.error = null;
    },
    addReceivedRequest: (state, action) => {
      state.requests.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Stock Requests by Business
      .addCase(fetchStockRequestsByBusiness.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockRequestsByBusiness.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = action.payload;
      })
      .addCase(fetchStockRequestsByBusiness.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch stock requests";
      })

      // Create Stock Request
      .addCase(createStockRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createStockRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.requests.unshift(action.payload);
      })
      .addCase(createStockRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to create stock request";
      })

      // Update Stock Request Status
      .addCase(updateStockRequestStatus.pending, (state) => {
        state.statusUpdate = "loading";
        state.error = null;
      })
      .addCase(updateStockRequestStatus.fulfilled, (state, action) => {
        state.statusUpdate = "succeeded";
        const index = state.requests.findIndex(
          (req) => req.id === action.payload.id
        );
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
      })
      .addCase(updateStockRequestStatus.rejected, (state, action) => {
        state.statusUpdate = "failed";
        state.error = action.payload || "Failed to update request status";
      });
  },
});

export const { resetStatusUpdate, clearStockRequestError, addReceivedRequest } =
  stockRequestSlice.actions;
export default stockRequestSlice.reducer;
