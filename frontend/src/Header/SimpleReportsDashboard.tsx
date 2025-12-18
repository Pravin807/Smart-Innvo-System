import React from "react";
import {
  Card,
  Title,
  Text,
  Table,
  Badge,
  Grid,
  Group,
  Stack,
  Divider,
  Progress,
  Paper,
  SimpleGrid,
  Tabs,
  NumberFormatter,
} from "@mantine/core";
import {
  IconTrendingUp,
  IconTrendingDown,
  IconShoppingCart,
  IconPackage,
  IconClock,
  IconCurrencyRupee,
  IconReceipt,
  IconList,
  IconAlertCircle,
} from "@tabler/icons-react";

const SimpleReportsDashboard = () => {
  // Mock data for sales report
  const salesData = {
    totalRevenue: 125000,
    totalOrders: 84,
    averageOrderValue: 1488,
    bestSellingDay: {
      date: "2023-11-15",
      revenue: 8500,
    },
    dailySales: [
      { date: "2023-11-01", revenue: 3500 },
      { date: "2023-11-02", revenue: 4200 },
      { date: "2023-11-03", revenue: 3800 },
      { date: "2023-11-04", revenue: 5100 },
      { date: "2023-11-05", revenue: 4800 },
    ],
    topSellingProducts: [
      {
        productId: "P1001",
        name: "Wireless Headphones",
        quantitySold: 45,
        revenue: 67500,
      },
      {
        productId: "P1002",
        name: "Smart Watch",
        quantitySold: 32,
        revenue: 48000,
      },
      {
        productId: "P1003",
        name: "Bluetooth Speaker",
        quantitySold: 28,
        revenue: 28000,
      },
    ],
  };

  // Mock data for inventory report
  const inventoryData = {
    totalProducts: 56,
    lowStockItemsCount: 8,
    outOfStockCount: 3,
    fastMovingCount: 12,
    productsNeedingReorder: [
      {
        productId: "P1004",
        name: "USB-C Cable",
        currentStock: 2,
        reorderPoint: 5,
      },
      {
        productId: "P1005",
        name: "Phone Case",
        currentStock: 1,
        reorderPoint: 10,
      },
      {
        productId: "P1006",
        name: "Screen Protector",
        currentStock: 0,
        reorderPoint: 15,
      },
    ],
    fastMovingProducts: [
      {
        productId: "P1001",
        name: "Wireless Headphones",
        salesCount: 45,
        currentStock: 5,
      },
      {
        productId: "P1002",
        name: "Smart Watch",
        salesCount: 32,
        currentStock: 8,
      },
      {
        productId: "P1003",
        name: "Bluetooth Speaker",
        salesCount: 28,
        currentStock: 12,
      },
    ],
  };

  const formatCurrency = (value: number) => (
    <NumberFormatter
      value={value}
      prefix="₹"
      thousandSeparator
      decimalScale={2}
      fixedDecimalScale
    />
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="p-4 font-['Poppins']">
      <Tabs defaultValue="sales">
        <Tabs.List>
          <Tabs.Tab value="sales" leftSection={<IconReceipt size={16} />}>
            Sales Report
          </Tabs.Tab>
          <Tabs.Tab value="inventory" leftSection={<IconPackage size={16} />}>
            Inventory Report
          </Tabs.Tab>
        </Tabs.List>

        {/* Sales Report Tab */}
        <Tabs.Panel value="sales" className="mt-4">
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Title order={3} className="mb-4">
              Sales Overview
            </Title>

            <SimpleGrid
              cols={{ base: 1, sm: 2, md: 4 }}
              spacing="md"
              className="mb-6"
            >
              <Paper withBorder p="md" radius="md">
                <Group>
                  <IconCurrencyRupee size={24} className="text-blue-500" />
                  <div>
                    <Text c="dimmed" size="sm">
                      Total Revenue
                    </Text>
                    <Title order={3}>
                      {formatCurrency(salesData.totalRevenue)}
                    </Title>
                  </div>
                </Group>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group>
                  <IconShoppingCart size={24} className="text-green-500" />
                  <div>
                    <Text c="dimmed" size="sm">
                      Total Orders
                    </Text>
                    <Title order={3}>{salesData.totalOrders}</Title>
                  </div>
                </Group>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group>
                  <IconList size={24} className="text-orange-500" />
                  <div>
                    <Text c="dimmed" size="sm">
                      Avg. Order Value
                    </Text>
                    <Title order={3}>
                      {formatCurrency(salesData.averageOrderValue)}
                    </Title>
                  </div>
                </Group>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group>
                  <IconClock size={24} className="text-violet-500" />
                  <div>
                    <Text c="dimmed" size="sm">
                      Best Selling Day
                    </Text>
                    <Title order={3}>
                      {formatDate(salesData.bestSellingDay.date)}
                    </Title>
                  </div>
                </Group>
                <Text size="sm" className="mt-2">
                  {formatCurrency(salesData.bestSellingDay.revenue)}
                </Text>
              </Paper>
            </SimpleGrid>

            <Title order={4} className="mb-4">
              Top Selling Products
            </Title>
            <Table striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Product</Table.Th>
                  <Table.Th>Units Sold</Table.Th>
                  <Table.Th>Revenue</Table.Th>
                  <Table.Th>% of Total</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {salesData.topSellingProducts.map((product) => (
                  <Table.Tr key={product.productId}>
                    <Table.Td>{product.name}</Table.Td>
                    <Table.Td>{product.quantitySold}</Table.Td>
                    <Table.Td>{formatCurrency(product.revenue)}</Table.Td>
                    <Table.Td>
                      <Progress
                        value={(product.revenue / salesData.totalRevenue) * 100}
                        size="sm"
                      />
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Tabs.Panel>

        {/* Inventory Report Tab */}
        <Tabs.Panel value="inventory" className="mt-4">
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Title order={3} className="mb-4">
              Inventory Overview
            </Title>

            <SimpleGrid
              cols={{ base: 1, sm: 2, md: 4 }}
              spacing="md"
              className="mb-6"
            >
              <Paper withBorder p="md" radius="md">
                <Group>
                  <IconPackage size={24} className="text-blue-500" />
                  <div>
                    <Text c="dimmed" size="sm">
                      Total Products
                    </Text>
                    <Title order={3}>{inventoryData.totalProducts}</Title>
                  </div>
                </Group>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group>
                  <IconAlertCircle size={24} className="text-orange-500" />
                  <div>
                    <Text c="dimmed" size="sm">
                      Low Stock Items
                    </Text>
                    <Title order={3}>{inventoryData.lowStockItemsCount}</Title>
                  </div>
                </Group>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group>
                  <IconAlertCircle size={24} className="text-red-500" />
                  <div>
                    <Text c="dimmed" size="sm">
                      Out of Stock
                    </Text>
                    <Title order={3}>{inventoryData.outOfStockCount}</Title>
                  </div>
                </Group>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group>
                  <IconTrendingUp size={24} className="text-green-500" />
                  <div>
                    <Text c="dimmed" size="sm">
                      Fast Moving
                    </Text>
                    <Title order={3}>{inventoryData.fastMovingCount}</Title>
                  </div>
                </Group>
              </Paper>
            </SimpleGrid>

            <Grid gutter="md">
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Card withBorder p="md" radius="md">
                  <Title order={4} className="mb-4">
                    Products Needing Reorder
                  </Title>
                  <Table striped>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Product</Table.Th>
                        <Table.Th>Current Stock</Table.Th>
                        <Table.Th>Reorder Point</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {inventoryData.productsNeedingReorder.map((product) => (
                        <Table.Tr key={product.productId}>
                          <Table.Td>{product.name}</Table.Td>
                          <Table.Td>
                            <Badge
                              color={
                                product.currentStock === 0
                                  ? "red"
                                  : product.currentStock <= product.reorderPoint
                                  ? "orange"
                                  : "green"
                              }
                            >
                              {product.currentStock}
                            </Badge>
                          </Table.Td>
                          <Table.Td>{product.reorderPoint}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Card>
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Card withBorder p="md" radius="md">
                  <Title order={4} className="mb-4">
                    Fast Moving Products
                  </Title>
                  <Table striped>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Product</Table.Th>
                        <Table.Th>Sales (30 days)</Table.Th>
                        <Table.Th>Current Stock</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {inventoryData.fastMovingProducts.map((product) => (
                        <Table.Tr key={product.productId}>
                          <Table.Td>{product.name}</Table.Td>
                          <Table.Td>{product.salesCount}</Table.Td>
                          <Table.Td>{product.currentStock}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Card>
              </Grid.Col>
            </Grid>
          </Card>
        </Tabs.Panel>
      </Tabs>
    </div>
  );
};

export default SimpleReportsDashboard;
