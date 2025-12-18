import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./Slices/UserSlice";
import BusinessProfileReducer from "./Slices/BusinessProfileSlice";
import ProductReducer from "./Slices/ProductSlice";
import SaleReducer from "./Slices/saleSlice";
import sellerReducer from "./Slices/sellerSlice";
import stockRequestReducer from "./Slices/stockRequestSlice";
import reorderReducer from "./Slices/reorderSlice";
import productsupplierReducer from "./Slices/productSupplierSlice";
const store = configureStore({
  reducer: {
    user: userReducer,
    BusinessProfile: BusinessProfileReducer,
    Product: ProductReducer,
    sales: SaleReducer,
    seller: sellerReducer,
    stockRequest: stockRequestReducer,
    reorder: reorderReducer,
    productsupplier: productsupplierReducer,
  },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;
