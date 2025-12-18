import Header from "../Header/Header";
import ProductTable from "../Header/ProductTable";
import BillingDashboard from "../Header/BillingDashboard";
const HomePage = () => {
  return (
    <div className="min-h-[100vh] bg-white dark:bg-slate-800 font-['poppins']">
      {/*<Header/>*/}
      {/*<ProductTable /> */}
      <BillingDashboard />
    </div>
  );
};
export default HomePage;
