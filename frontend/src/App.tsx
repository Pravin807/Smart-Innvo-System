import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
  useLocation,
} from "react-router-dom";
import AppLayout from "./layout/AppLayout";
import { MantineProvider } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import HomePage from "./Pages/HomePage";
import AuthLayout from "./layout/AuthLayout";
import SignIn from "../src/Pages/AuthPages/SignIn";
import SignUp from "./Pages/AuthPages/SignUp";
import Blank from "./Pages/Blank";
import Calendar from "./Pages/Calendar";
import Ecommerce from "./Pages/Dashboard/ECommerce";
import FormElements from "./Pages/Forms/FormElements";
import NotFound from "./Pages/OtherPage/NotFound";
import BasicTables from "./Pages/Tables/BasicTables";
import Alerts from "./Pages/UiElements/Alerts";
import Avatars from "./Pages/UiElements/Avatars";
import Badges from "./Pages/UiElements/Badges";
import Buttons from "./Pages/UiElements/Buttons";
import Images from "./Pages/UiElements/Images";
import Videos from "./Pages/UiElements/Videos";
import UserProfiles from "./Pages/UserProfiles";
import Dashboard from "./Pages/Dashboard/Dashboard";
import "@mantine/core/styles.css";
import Dashmain from "./Pages/Dashboard/Dashmain";
import { Notifications } from "@mantine/notifications";
import All from "./Pages/Inventory_Managment/All";
import AddItemsPage from "./Pages/Inventory_Managment/AddItemsPage";
import { useSelector } from "react-redux";
import ProductTable from "./Header/ProductTable";
import BillingDashboard from "./Header/BillingDashboard";
import SalesEntriesPage from "./Header/SalesEntriesPage";
import SalesEntriesTable from "./Pages/Sale/SalesEntriesTable";
import InventoryDashboard from "./Dashboard/InventoryDashboard";
import SupplierPage from "./Header/SupplierPage";
import StockInsightsPage from "./Header/StockInsightsPage";
import Orderman from "./Header/order/Orderman";

import OrderManagementSystem from "./Header/order/OrderManagementSystem";
import OrderCreationPage from "./Header/order/OrderCreationPage";
import ReorderManagement from "./Header/ReorderManagement";
import PaymentManagementPage from "./Header/PaymentManagementPage";
import Bill from "./Header/Bill";
import UnassignedProductsPage from "./Header/UnassignedProductsPage";
import SimpleReportsDashboard from "./Header/SimpleReportsDashboard";

function AppContent() {
  const location = useLocation();
  const user = useSelector((state: any) => state.user);
  return (
    <Routes location={location} key={location.pathname}>
      {/* Dashboard Layout */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<InventoryDashboard />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/home1" element={<Dashmain />} />
        <Route path="/r" element={<Orderman />} />
        <Route path="/r1" element={<OrderCreationPage />} />
        <Route path="/r2" element={<ReorderManagement />} />
        <Route path="/r3" element={<PaymentManagementPage />} />
        <Route path="/r4" element={<Bill />} />
        <Route path="/r5" element={<UnassignedProductsPage />} />

        {/* Others Page   <Route path="/all" element={<All />} />  */}
        <Route path="/profile" element={<UserProfiles />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/blank" element={<Blank />} />
        <Route path="/all" element={<ProductTable />} />
        <Route path="/additem" element={<AddItemsPage />} />
        <Route path="/reports" element={<SimpleReportsDashboard />} />

        {/* Sale */}
        <Route path="/sales" element={<BillingDashboard />} />
        <Route path="/s2" element={<SalesEntriesPage />} />

        {/* Forms */}
        <Route path="/form-elements" element={<FormElements />} />

        {/* Tables */}
        <Route path="/basic-tables" element={<BasicTables />} />
        <Route path="/s1" element={<SalesEntriesTable />} />
        <Route path="/s3" element={<SupplierPage />} />

        <Route path="/s4" element={<OrderManagementSystem />} />

        <Route path="/s5" element={<StockInsightsPage />} />

        <Route path="/onemain" element={<InventoryDashboard />} />

        {/* Ui Elements */}
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/dash" element={<Dashboard />} />
        <Route path="/avatars" element={<Avatars />} />
        <Route path="/badges" element={<Badges />} />
        <Route path="/buttons" element={<Buttons />} />
        <Route path="/images" element={<Images />} />
        <Route path="/videos" element={<Videos />} />
      </Route>

      {/* Auth Layout */}
      <Route element={<AuthLayout />}>
        <Route
          path="/signin"
          element={!user ? <SignIn /> : <Navigate to={"/"} />}
        />
        <Route
          path="/signup"
          element={!user ? <SignUp /> : <Navigate to={"/"} />}
        />
      </Route>

      {/* Fallback Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <MantineProvider>
        <ModalsProvider>
          <Notifications
            position="top-center"
            styles={{
              root: {
                width: "40%",
                margin: "0 auto",
                top: "20px", // Explicitly set top position
                left: "50%", // Center horizontally
                transform: "translateX(-50%)", // Adjust for exact center
                bottom: "auto", // Ensure bottom is not set
                position: "fixed",
                zIndex: 99999999999999,
              },
            }}
          />
          <AppContent />
        </ModalsProvider>
      </MantineProvider>
    </Router>
  );
}
