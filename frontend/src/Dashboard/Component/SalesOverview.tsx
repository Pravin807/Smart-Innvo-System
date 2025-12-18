import { Card, Text, Group, Badge, Progress } from "@mantine/core";
import { IconArrowUpRight, IconArrowDownRight } from "@tabler/icons-react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const SalesOverview = () => {
  const data = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
    datasets: [
      {
        label: "Sales",
        data: [5000, 8000, 12000, 9000, 15000, 18000, 20000],
        borderColor: "#4f46e5",
        backgroundColor: "rgba(79, 70, 229, 0.1)",
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: false,
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <Card shadow="sm" padding="lg" radius="md" className="h-full">
      <div className="flex justify-between items-center mb-6">
        <Text fz="xl" fw={600}>
          Sales Overview
        </Text>
        <Badge color="blue" variant="light">
          Last 7 Months
        </Badge>
      </div>

      <div className="h-64 mb-6">
        <Line data={data} options={options} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <Text size="sm" c="dimmed">
            Total Sales
          </Text>
          <Text fz="xl" fw={700}>
            $89,000
          </Text>
          <Group gap={4} mt={4}>
            <IconArrowUpRight size={16} color="green" />
            <Text size="sm" c="green">
              12% vs last period
            </Text>
          </Group>
        </div>

        <div className="p-4 bg-green-50 rounded-lg">
          <Text size="sm" c="dimmed">
            Gross Profit
          </Text>
          <Text fz="xl" fw={700}>
            $64,080
          </Text>
          <Group gap={4} mt={4}>
            <IconArrowUpRight size={16} color="green" />
            <Text size="sm" c="green">
              18% vs last period
            </Text>
          </Group>
        </div>

        <div className="p-4 bg-orange-50 rounded-lg">
          <Text size="sm" c="dimmed">
            Avg. Order Value
          </Text>
          <Text fz="xl" fw={700}>
            $142.50
          </Text>
          <Group gap={4} mt={4}>
            <IconArrowDownRight size={16} color="red" />
            <Text size="sm" c="red">
              5% vs last period
            </Text>
          </Group>
        </div>
      </div>
    </Card>
  );
};

export default SalesOverview;
