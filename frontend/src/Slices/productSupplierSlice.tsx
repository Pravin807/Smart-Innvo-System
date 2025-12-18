import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const base_url = (
  process.env.REACT_APP_API_URL || "http://localhost:8080"
).replace(/\/$/, "");

interface SupplierInfo {
  supplierId: string;
  purchasePrice: number;
  priority: number;
}

interface ProductInfo {
  productId: string;
  productName: string;
  price: number;
}

interface SyncState {
  loading: boolean;
  error: string | null;
  operationStatus: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: SyncState = {
  loading: false,
  error: null,
  operationStatus: "idle",
};

// Async Thunks
export const linkProductToSupplier = createAsyncThunk<
  void,
  {
    productId: string;
    supplierId: string;
    purchasePrice?: number;
  },
  { rejectValue: string }
>(
  "productSupplier/link",
  async ({ productId, supplierId, purchasePrice }, { rejectWithValue }) => {
    try {
      await axios.post(`${base_url}/api/sync/product-supplier`, null, {
        params: {
          productId,
          supplierId,
          purchasePrice,
        },
      });
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to link product to supplier"
      );
    }
  }
);

export const unlinkProductFromSupplier = createAsyncThunk<
  void,
  {
    productId: string;
    supplierId: string;
  },
  { rejectValue: string }
>(
  "productSupplier/unlink",
  async ({ productId, supplierId }, { rejectWithValue }) => {
    try {
      await axios.delete(`${base_url}/api/sync/product-supplier`, {
        params: {
          productId,
          supplierId,
        },
      });
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to unlink product from supplier"
      );
    }
  }
);

const productSupplierSlice = createSlice({
  name: "productSupplier",
  initialState,
  reducers: {
    resetOperationStatus: (state) => {
      state.operationStatus = "idle";
    },
    clearSyncError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Link Product to Supplier
      .addCase(linkProductToSupplier.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.operationStatus = "loading";
      })
      .addCase(linkProductToSupplier.fulfilled, (state) => {
        state.loading = false;
        state.operationStatus = "succeeded";
      })
      .addCase(linkProductToSupplier.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to link product to supplier";
        state.operationStatus = "failed";
      })

      // Unlink Product from Supplier
      .addCase(unlinkProductFromSupplier.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.operationStatus = "loading";
      })
      .addCase(unlinkProductFromSupplier.fulfilled, (state) => {
        state.loading = false;
        state.operationStatus = "succeeded";
      })
      .addCase(unlinkProductFromSupplier.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Failed to unlink product from supplier";
        state.operationStatus = "failed";
      });
  },
});

export const { resetOperationStatus, clearSyncError } =
  productSupplierSlice.actions;
export default productSupplierSlice.reducer;
