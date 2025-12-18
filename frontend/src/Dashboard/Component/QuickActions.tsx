import { Card, Text, Group, Button, Badge } from "@mantine/core";
import {
  IconPlus,
  IconFileInvoice,
  IconBox,
  IconChartBar,
} from "@tabler/icons-react";

const QuickActions = () => {
  const actions = [
    { icon: <IconPlus size={20} />, label: "New Sale", color: "blue" },
    {
      icon: <IconFileInvoice size={20} />,
      label: "Create Invoice",
      color: "green",
    },
    { icon: <IconBox size={20} />, label: "Add Product", color: "orange" },
    {
      icon: <IconChartBar size={20} />,
      label: "Generate Report",
      color: "violet",
    },
  ];

  const shortcuts = [
    { key: "⌘ + N", action: "New Sale" },
    { key: "⌘ + I", action: "New Invoice" },
    { key: "⌘ + P", action: "Print Receipt" },
    { key: "⌘ + R", action: "Refresh Data" },
  ];

  return (
    <Card shadow="sm" padding="lg" radius="md" className="h-full">
      <Text fz="xl" fw={600} className="mb-6">
        Quick Actions
      </Text>

      <div className="grid grid-cols-2 gap-4 mb-8">
        {actions.map((action, index) => (
          <Button
            key={index}
            leftSection={action.icon}
            color={action.color}
            variant="light"
            className="h-24 flex flex-col items-center justify-center"
          >
            <Text size="sm">{action.label}</Text>
          </Button>
        ))}
      </div>

      <Text fz="lg" fw={600} className="mb-4">
        Keyboard Shortcuts
      </Text>

      <div className="space-y-3">
        {shortcuts.map((shortcut, index) => (
          <Group key={index} justify="space-between">
            <Text c="dimmed">{shortcut.action}</Text>
            <Badge variant="outline">{shortcut.key}</Badge>
          </Group>
        ))}
      </div>
    </Card>
  );
};

export default QuickActions;
