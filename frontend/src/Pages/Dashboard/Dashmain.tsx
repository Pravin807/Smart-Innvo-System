import EcommerceMetrics from "../../components/ecommerce/EcommerceMetrics";
import MonthlySalesChart from "../../components/ecommerce/MonthlySalesChart";
import StatisticsChart from "../../components/ecommerce/StatisticsChart";
import MonthlyTarget from "../../components/ecommerce/MonthlyTarget";
import RecentOrders from "../../components/ecommerce/RecentOrders";
import PageMeta from "../../components/common/PageMeta";
import { Container, Paper } from "@mantine/core";
import GetStarted from "../../components/dashmain/Getstarted";
import HomePage from "../HomePage";
import { useState } from "react";
import Reports from "../../components/dashmain/Reports";
import Billing from "../../components/dashmain/Billing";

export default function Dashmain() {
  const [activeOption, setActiveOption] = useState<string>("gettingStarted");

  const renderContent = () => {
    switch (activeOption) {
      case "dashboard":
        return <HomePage />;
      case "gettingStarted":
        return <GetStarted />;
      case "reports":
        return <Reports />;
      case "analysis":
        return <Billing />;
      default:
        return <HomePage />;
    }
  };

  const navItems = [
    { label: "Getting Started", value: "gettingStarted" },
    { label: "Dashboard", value: "dashboard" },
    { label: "Reports", value: "reports" },
    { label: "Analysis", value: "analysis" },
  ];

  return (
    <>
      <Container className="min-h-screen flex flex-col font-outfit text-blue-light-900 dark:text-brand-25 ">
        <Paper shadow="xs" p="md" className="mb-5">
        
        </Paper>

        <div className="flex space-x-4 mb-5 border-b border-gray-200  dark:border-gray-600"> {/* Added border */}
          {navItems.map((item) => (
            <div
              key={item.value}
              className={`pb-1 cursor-pointer ${
                activeOption === item.value ? "border-b-2 border-blue-500 text-blue-700" : "" // Active styling
              }`}
              onClick={() => setActiveOption(item.value)}
            >
              {item.label}
            </div>
          ))}
        </div>

        <div className="flex-grow font-poppins">{renderContent()}</div>
      </Container>
    </>
  );
}