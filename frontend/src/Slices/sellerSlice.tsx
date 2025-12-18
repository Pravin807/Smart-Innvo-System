import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const base_url = process.env.REACT_APP_API_URL || "http://localhost:8080/";

interface ProductInfo {
  productId: string;
  productName: string;
  price: number;
}

interface Seller {
  id: string;
  businessId: string;
  name: string;
  contact: string;
  email: string;
  gstNo: string;
  address: string;
  products: ProductInfo[];
  createdAt: string;
  updatedAt: string;
}

interface SellerState {
  sellers: Seller[];
  loading: boolean;
  error: string | null;
  importStatus: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: SellerState = {
  sellers: [],
  loading: false,
  error: null,
  importStatus: "idle",
};

// Async Thunks
export const fetchSellers = createAsyncThunk<
  Seller[],
  string,
  { rejectValue: string }
>("seller/fetchSellers", async (businessId, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${base_url}api/sellers/business/${businessId}`
    );
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to fetch sellers"
    );
  }
});

export const fetchSellerById = createAsyncThunk<
  Seller,
  string,
  { rejectValue: string }
>("seller/fetchSellerById", async (sellerId, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${base_url}api/sellers/${sellerId}`);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to fetch seller"
    );
  }
});

export const createSeller = createAsyncThunk<
  Seller,
  Omit<Seller, "id" | "createdAt" | "updatedAt" | "products">,
  { rejectValue: string }
>("seller/createSeller", async (sellerData, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${base_url}api/sellers`, sellerData);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to create seller"
    );
  }
});

export const updateSeller = createAsyncThunk<
  Seller,
  { sellerId: string; data: Partial<Seller> },
  { rejectValue: string }
>("seller/updateSeller", async ({ sellerId, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(
      `${base_url}api/sellers/${sellerId}`,
      data
    );
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to update seller"
    );
  }
});

export const deleteSeller = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("seller/deleteSeller", async (sellerId, { rejectWithValue }) => {
  try {
    await axios.delete(`${base_url}api/sellers/${sellerId}`);
    return sellerId;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to delete seller"
    );
  }
});

export const importSellerProducts = createAsyncThunk<
  Seller,
  { sellerId: string; file: File },
  { rejectValue: string }
>("seller/importProducts", async ({ sellerId, file }, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axios.post(
      `${base_url}api/sellers/upload-products/${sellerId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to import products"
    );
  }
});

const sellerSlice = createSlice({
  name: "seller",
  initialState,
  reducers: {
    resetImportStatus: (state) => {
      state.importStatus = "idle";
    },
    clearSellerError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Sellers
      .addCase(fetchSellers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSellers.fulfilled, (state, action) => {
        state.loading = false;
        state.sellers = action.payload;
      })
      .addCase(fetchSellers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch sellers";
      })

      // Fetch Seller by ID
      .addCase(fetchSellerById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSellerById.fulfilled, (state, action) => {
        state.loading = false;
        // Update or add the seller to the state
        const index = state.sellers.findIndex(
          (s) => s.id === action.payload.id
        );
        if (index >= 0) {
          state.sellers[index] = action.payload;
        } else {
          state.sellers.push(action.payload);
        }
      })
      .addCase(fetchSellerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch seller";
      })

      // Create Seller
      .addCase(createSeller.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSeller.fulfilled, (state, action) => {
        state.loading = false;
        state.sellers.push(action.payload);
      })
      .addCase(createSeller.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to create seller";
      })

      // Update Seller
      .addCase(updateSeller.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSeller.fulfilled, (state, action) => {
        state.loading = false;
        state.sellers = state.sellers.map((seller) =>
          seller.id === action.payload.id ? action.payload : seller
        );
      })
      .addCase(updateSeller.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update seller";
      })

      // Delete Seller
      .addCase(deleteSeller.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSeller.fulfilled, (state, action) => {
        state.loading = false;
        state.sellers = state.sellers.filter(
          (seller) => seller.id !== action.payload
        );
      })
      .addCase(deleteSeller.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete seller";
      })

      // Import Products
      .addCase(importSellerProducts.pending, (state) => {
        state.loading = true;
        state.importStatus = "loading";
        state.error = null;
      })
      .addCase(importSellerProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.importStatus = "succeeded";
        state.sellers = state.sellers.map((seller) =>
          seller.id === action.payload.id ? action.payload : seller
        );
      })
      .addCase(importSellerProducts.rejected, (state, action) => {
        state.loading = false;
        state.importStatus = "failed";
        state.error = action.payload || "Failed to import products";
      });
  },
});

export const { resetImportStatus, clearSellerError } = sellerSlice.actions;
export default sellerSlice.reducer;
