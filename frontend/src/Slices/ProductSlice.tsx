import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import {
  getAllProduct,
  addProduct,
  updateProduct,
  deleteProduct,
  getAllBuinessProduct,
  addSupplierToProduct,
} from "../Services/ProductService";

const base_url = process.env.REACT_APP_API_URL || "http://localhost:8080/";

// Excel upload function

const uploadExcelFile = async (file: File): Promise<Product[]> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post(`${base_url}productexcel`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
  return response.data;
};

// Add this interface at the top of your ProductSlice.ts
interface SupplierInfo {
  supplierId: string;
  purchasePrice: number;
  priority: number;
}

interface Product {
  id: string;
  businessId: string;
  supplierId: string;
  currentStock: number;
  reorderPoint: number;
  safetyStock: number;
  leadTime: number;
  cogs: number;
  avgDailySales: number;
  lastReorderDate: string;
  createdAt: string;
  updatedAt: string;
  productName: string;
  category: string;
  description: string;
  price: number;
  suppliers?: {
    supplierId: string;
    purchasePrice: number;
    priority: number;
  }[];
}

interface Productdetails {
  product: {
    businessId: string;
    currentStock: number;
    reorderPoint: number;
    safetyStock: number;
    leadTime: number;
    cogs: number;
    avgDailySales: number;
  };
  productDetails: {
    name: string;
    category: string;
    description: string;
    price: number;
  };
}

interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
  importStatus: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: ProductState = {
  products: [],
  loading: false,
  error: null,
  importStatus: "idle",
};

export const fetchProducts = createAsyncThunk<
  Product[],
  void,
  { rejectValue: string }
>("product/fetchProducts", async (_, { rejectWithValue }) => {
  try {
    const response = await getAllProduct();
    return response;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to fetch products"
    );
  }
});

export const fetchBuisnessProducts = createAsyncThunk<
  Product[],
  string,
  { rejectValue: string }
>("product/fetchBuisnessProducts", async (buisnessId, { rejectWithValue }) => {
  try {
    const response = await getAllBuinessProduct(buisnessId);
    return response;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to fetch business products"
    );
  }
});

export const createProduct = createAsyncThunk<
  Product,
  Productdetails,
  { rejectValue: string }
>("product/createProduct", async (productData, { rejectWithValue }) => {
  try {
    const response = await addProduct(productData);
    return response;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to add product"
    );
  }
});

export const modifyProduct = createAsyncThunk<
  Product,
  { id: string; data: Productdetails },
  { rejectValue: string }
>("product/updateProduct", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await updateProduct(id, data);
    return response;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to update product"
    );
  }
});

export const removeProduct = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("product/deleteProduct", async (id, { rejectWithValue }) => {
  try {
    await deleteProduct(id);
    return id;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to delete product"
    );
  }
});

export const importProductsFromExcel = createAsyncThunk<
  Product[],
  File,
  { rejectValue: string }
>("product/importExcel", async (file, { rejectWithValue }) => {
  try {
    const response = await uploadExcelFile(file);
    return response;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to import products"
    );
  }
});

export const addProductSupplier = createAsyncThunk<
  Product,
  {
    productId: string;
    supplierId: string;
    purchasePrice: number;
    priority: number;
  },
  { rejectValue: string }
>(
  "product/addSupplier",
  async (
    { productId, supplierId, purchasePrice, priority },
    { rejectWithValue }
  ) => {
    try {
      const response = await addSupplierToProduct(
        productId,
        supplierId,
        purchasePrice,
        priority
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add supplier to product"
      );
    }
  }
);

const ProductSlice = createSlice({
  name: "Product",
  initialState,
  reducers: {
    resetImportStatus: (state) => {
      state.importStatus = "idle";
    },
    clearProductError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch products";
      })

      // Buisness Product
      .addCase(fetchBuisnessProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBuisnessProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchBuisnessProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to add product";
      })

      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products.push(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to add product";
      })

      // Update Product
      .addCase(modifyProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(modifyProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products = state.products.map((product) =>
          product.id === action.payload.id ? action.payload : product
        );
      })
      .addCase(modifyProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update product";
      })

      // Delete Product
      .addCase(removeProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products = state.products.filter(
          (product) => product.id !== action.payload
        );
      })
      .addCase(removeProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete product";
      })

      // Import Products
      .addCase(importProductsFromExcel.pending, (state) => {
        state.loading = true;
        state.importStatus = "loading";
        state.error = null;
      })
      .addCase(importProductsFromExcel.fulfilled, (state, action) => {
        state.loading = false;
        state.importStatus = "succeeded";
        state.products = [...state.products, ...action.payload];
      })
      .addCase(importProductsFromExcel.rejected, (state, action) => {
        state.loading = false;
        state.importStatus = "failed";
        state.error = action.payload || "Failed to import products";
      })

      // Add Supplier to Product
      .addCase(addProductSupplier.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addProductSupplier.fulfilled, (state, action) => {
        state.loading = false;
        // Update the specific product in state with new supplier
        state.products = state.products.map((product) => {
          if (product.id === action.payload.id) {
            return action.payload;
          }
          return product;
        });
      })
      .addCase(addProductSupplier.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to add supplier to product";
      });
  },
});

export const { resetImportStatus, clearProductError } = ProductSlice.actions;
export default ProductSlice.reducer;
