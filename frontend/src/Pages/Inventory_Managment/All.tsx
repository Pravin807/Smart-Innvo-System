import InventoryTable from "../../components/Inventory_Managment/InventoryTable";
import { inventoryData } from "../../data/data";


export default function All() {

  return (
    <>
      <InventoryTable  data={inventoryData}/>
    </>
  );
}