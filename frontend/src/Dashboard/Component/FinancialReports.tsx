import { Card, Text, Group, Badge, Table } from "@mantine/core";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const FinancialReports = () => {
  const barData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Revenue",
        data: [12000, 19000, 15000, 18000, 22000, 25000],
        backgroundColor: "#4f46e5",
      },
      {
        label: "Cost",
        data: [8000, 11000, 9000, 10000, 12000, 14000],
        backgroundColor: "#f59e0b",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
      },
      y: {
        grid: {
          display: false,
        },
      },
    },
  };

  const financialData = [
    { metric: "Gross Profit Margin", value: "62%", trend: "up" },
    { metric: "Operating Expenses", value: "$28,500", trend: "down" },
    { metric: "Net Profit", value: "$35,500", trend: "up" },
    { metric: "Inventory Turnover", value: "4.2x", trend: "up" },
  ];

  return (
    <Card shadow="sm" padding="lg" radius="md" className="h-full">
      <div className="flex justify-between items-center mb-6">
        <Text fz="xl" fw={600}>
          Financial Reports
        </Text>
        <Badge color="blue" variant="light">
          Q2 2023
        </Badge>
      </div>

      <div className="h-64 mb-6">
        <Bar options={options} data={barData} />
      </div>

      <Table>
        <thead>
          <tr>
            <th>Metric</th>
            <th>Value</th>
            <th>Trend</th>
          </tr>
        </thead>
        <tbody>
          {financialData.map((item, index) => (
            <tr key={index}>
              <td>{item.metric}</td>
              <td>{item.value}</td>
              <td>
                {item.trend === "up" ? (
                  <Badge color="green" variant="light">
                    Improving
                  </Badge>
                ) : (
                  <Badge color="red" variant="light">
                    Declining
                  </Badge>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Card>
  );
};

export default FinancialReports;
