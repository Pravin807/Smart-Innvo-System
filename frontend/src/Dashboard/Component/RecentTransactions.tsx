import { Card, Text, Group, Badge, ActionIcon } from "@mantine/core";
import { IconReceipt, IconEdit, IconTrash } from "@tabler/icons-react";

const RecentTransactions = () => {
  const transactions = [
    {
      id: "SALE000032",
      customer: "Acme Corp",
      amount: "$1,250.00",
      date: "2023-06-15",
      status: "paid",
    },
    {
      id: "SALE000031",
      customer: "Globex Inc",
      amount: "$890.50",
      date: "2023-06-14",
      status: "paid",
    },
    {
      id: "SALE000030",
      customer: "Initech",
      amount: "$2,150.00",
      date: "2023-06-12",
      status: "pending",
    },
    {
      id: "SALE000029",
      customer: "Umbrella Corp",
      amount: "$750.00",
      date: "2023-06-10",
      status: "paid",
    },
  ];

  return (
    <Card shadow="sm" padding="lg" radius="md" className="h-full">
      <div className="flex justify-between items-center mb-6">
        <Text fz="xl" fw={600}>
          Recent Transactions
        </Text>
        <Badge color="blue" variant="light">
          Last 30 Days
        </Badge>
      </div>

      <div className="space-y-4">
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <Text fw={600}>{transaction.customer}</Text>
                <Text size="sm" c="dimmed">
                  {transaction.id}
                </Text>
              </div>
              <Badge
                color={transaction.status === "paid" ? "green" : "yellow"}
                variant="light"
              >
                {transaction.status}
              </Badge>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <Text fz="xl" fw={700}>
                  {transaction.amount}
                </Text>
                <Text size="sm" c="dimmed">
                  {transaction.date}
                </Text>
              </div>

              <Group gap={4}>
                <ActionIcon color="blue" variant="subtle">
                  <IconReceipt size={18} />
                </ActionIcon>
                <ActionIcon color="orange" variant="subtle">
                  <IconEdit size={18} />
                </ActionIcon>
                <ActionIcon color="red" variant="subtle">
                  <IconTrash size={18} />
                </ActionIcon>
              </Group>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default RecentTransactions;
