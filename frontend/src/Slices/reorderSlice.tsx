import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
// Your existing Product type

interface ReorderState {
  reorderProducts: Product[];
  loading: boolean;
  error: string | null;
}

interface Product {
  id: string;
  businessId: string;
  productDetailId: string;
  suppliers: {
    supplierId: string;
    purchasePrice: number;
    priority: number;
  }[];
  currentStock: number;
  reorderPoint: number;
  safetyStock: number;
  leadTime: number;
  cogs: number;
  avgDailySales: number;
  lastReorderDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
  productName?: string;
  category?: string;
  description?: string;
  price?: number;
  code?: string;
  supplierInfo?: {
    // Only declare once
    name: string;
    contact: string;
    deliveryTime: number;
  };
}

const initialState: ReorderState = {
  reorderProducts: [],
  loading: false,
  error: null,
};

const base_url = process.env.REACT_APP_API_URL || "http://localhost:8080/";

// Thunk to fetch products needing reorder
export const fetchReorderProducts = createAsyncThunk<
  Product[],
  string | undefined, // Optional businessId
  { rejectValue: string }
>("reorder/fetchProducts", async (businessId, { rejectWithValue }) => {
  try {
    const endpoint = businessId
      ? `${base_url}product/reorder/${businessId}`
      : `${base_url}product/reorder`;
    const response = await axios.get(endpoint);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to fetch reorder products"
    );
  }
});

const reorderSlice = createSlice({
  name: "reorder",
  initialState,
  reducers: {
    // Optional manual reorder check
    checkForReorderProducts: (state, action: { payload: Product[] }) => {
      state.reorderProducts = action.payload.filter(
        (product) => product.currentStock <= product.reorderPoint
      );
    },
    clearReorderError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReorderProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReorderProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.reorderProducts = action.payload;
      })
      .addCase(fetchReorderProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch reorder products";
      });
  },
});

export const { checkForReorderProducts, clearReorderError } =
  reorderSlice.actions;
export default reorderSlice.reducer;
