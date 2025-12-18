import { Card, Text, Progress, Group, Badge } from "@mantine/core";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const InventoryStatus = () => {
  const data = {
    labels: ["In Stock", "Low Stock", "Out of Stock"],
    datasets: [
      {
        data: [75, 15, 10],
        backgroundColor: ["#4f46e5", "#f59e0b", "#ef4444"],
        borderWidth: 0,
      },
    ],
  };

  const inventoryItems = [
    { name: "Premium Widget", stock: 142, status: "in-stock" },
    { name: "Deluxe Gadget", stock: 23, status: "low-stock" },
    { name: "Basic Component", stock: 0, status: "out-of-stock" },
    { name: "Standard Part", stock: 87, status: "in-stock" },
  ];

  return (
    <Card shadow="sm" padding="lg" radius="md" className="h-full">
      <Text fz="xl" fw={600} className="mb-6">
        Inventory Status
      </Text>

      <div className="h-48 mb-6">
        <Doughnut
          data={data}
          options={{
            cutout: "70%",
            plugins: {
              legend: {
                position: "bottom",
              },
            },
          }}
        />
      </div>

      <div className="space-y-4">
        {inventoryItems.map((item, index) => (
          <div key={index}>
            <Group justify="space-between" mb={4}>
              <Text size="sm">{item.name}</Text>
              <Badge
                color={
                  item.status === "in-stock"
                    ? "blue"
                    : item.status === "low-stock"
                    ? "yellow"
                    : "red"
                }
                variant="light"
              >
                {item.stock} units
              </Badge>
            </Group>
            <Progress
              value={
                item.status === "in-stock"
                  ? 100
                  : item.status === "low-stock"
                  ? 30
                  : 0
              }
              color={
                item.status === "in-stock"
                  ? "blue"
                  : item.status === "low-stock"
                  ? "yellow"
                  : "red"
              }
              size="sm"
            />
          </div>
        ))}
      </div>
    </Card>
  );
};

export default InventoryStatus;
