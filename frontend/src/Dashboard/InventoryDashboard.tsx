import React, { useEffect, useState } from "react";
import {
  Card,
  Text,
  Grid,
  Progress,
  Badge,
  Avatar,
  Flex,
  Paper,
  Title,
  Divider,
  Button,
  ThemeIcon,
  Loader,
  Alert,
  Center,
  RingProgress,
  SimpleGrid,
  Stack,
  Box,
  Group,
  Select,
} from "@mantine/core";
import {
  IconBox,
  IconTrendingUp,
  IconAlertCircle,
  IconPackage,
  IconChartBar,
  IconReport,
  IconShoppingCart,
  IconRefresh,
  IconDownload,
  IconSettings,
  IconCategory,
  IconInfoCircle,
} from "@tabler/icons-react";
import { Line, Bar, Doughnut, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../Slices/ProductSlice";
import { fetchSalesByBusinessId } from "../Slices/saleSlice";
import { RootState, AppDispatch } from "../store";
import { format } from "date-fns";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  ChartTitle,
  Tooltip,
  Legend,
  Filler
);

const InventoryDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    products = [],
    loading: productsLoading,
    error: productsError,
  } = useSelector((state: RootState) => state.Product);
  const {
    sales = [],
    loading: salesLoading,
    error: salesError,
  } = useSelector((state: RootState) => state.sales);
  const user = useSelector((state: RootState) => state.user);

  const [timeRange, setTimeRange] = useState<"month" | "quarter" | "year">(
    "month"
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Animation variants
  const cardHover = {
    hover: {
      y: -5,
      boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
      transition: { duration: 0.3 },
    },
  };

  // Fetch data
  useEffect(() => {
    dispatch(fetchProducts());
    if (user.profileid) {
      dispatch(fetchSalesByBusinessId(user?.profileid));
    }
  }, [dispatch, user?.profileid]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    dispatch(fetchProducts());
    if (user?.profileid) {
      dispatch(fetchSalesByBusinessId(user?.profileid));
    }
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  // Calculate metrics from data
  const calculateMetrics = () => {
    // Return default values if data isn't loaded
    if (!products || !sales) {
      return {
        totalItems: 0,
        lowStockItems: 0,
        outOfStockItems: 0,
        categories: 0,
        inventoryValue: 0,
        monthlySales: Array(12).fill(0),
        monthlyRevenue: Array(12).fill(0),
        monthlyProfit: Array(12).fill(0),
        inStockPercentage: 0,
        stockDistribution: {
          inStock: 0,
          lowStock: 0,
          outOfStock: 0,
        },
        categoryDistribution: [],
        topProducts: [],
        recentActivities: [],
        totalRevenue: 0,
        totalProfit: 0,
        profitMargin: 0,
      };
    }

    // Inventory metrics
    const totalItems = products.length;
    const lowStockItems = products.filter(
      (p) => p.currentStock > 0 && p.currentStock <= p.reorderPoint
    ).length;
    const outOfStockItems = products.filter((p) => p.currentStock <= 0).length;

    // Get unique categories
    const categories = Array.from(new Set(products.map((p) => p.category)));

    // Calculate inventory value
    const inventoryValue = products.reduce(
      (sum, product) => sum + (product.currentStock * product.price || 0),
      0
    );

    // Sales metrics
    const monthlySales = Array(12).fill(0);
    const monthlyRevenue = Array(12).fill(0);
    const monthlyProfit = Array(12).fill(0);

    sales.forEach((sale) => {
      const month = new Date(sale.saleDate).getMonth();
      monthlySales[month] += 1;
      monthlyRevenue[month] += sale.totalRevenue || 0;
      monthlyProfit[month] += sale.profitLoss || 0;
    });

    // Stock distribution
    const inStockPercentage =
      totalItems > 0
        ? Math.round(
            ((totalItems - lowStockItems - outOfStockItems) / totalItems) * 100
          )
        : 0;

    // Category distribution
    const categoryDistribution = categories.map((category) => {
      const categoryProducts = products.filter((p) => p.category === category);
      return {
        category,
        count: categoryProducts.length,
        value: categoryProducts.reduce(
          (sum, product) => sum + (product.currentStock * product.price || 0),
          0
        ),
      };
    });

    // Top products by value
    const topProducts = [...products]
      .sort(
        (a, b) =>
          (b.currentStock * b.price || 0) - (a.currentStock * a.price || 0)
      )
      .slice(0, 3)
      .map((p) => ({
        name: p.productName,
        stock: p.currentStock,
        value: p.currentStock * p.price || 0,
      }));

    // Recent activities (combine sales and inventory changes)
    const recentActivities = [
      ...sales.slice(0, 2).map((sale) => ({
        id: `sale-${sale.saleId}`,
        action: "Sale completed",
        item: `${sale.products?.length || 0} items sold`,
        time: format(new Date(sale.saleDate), "MMM d, h:mm a"),
        icon: <IconShoppingCart />,
        status: "success",
      })),
      ...products
        .filter((p) => p.currentStock <= p.reorderPoint)
        .slice(0, 2)
        .map((p) => ({
          id: `lowstock-₹{p.id}`,
          action: "Low stock alert",
          item: `${p.productName} (${p.currentStock} left)`,
          time: "Recently",
          icon: <IconAlertCircle />,
          status: "warning",
        })),
    ]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 4);

    return {
      totalItems,
      lowStockItems,
      outOfStockItems,
      categories: categories.length,
      inventoryValue,
      monthlySales,
      monthlyRevenue,
      monthlyProfit,
      inStockPercentage,
      stockDistribution: {
        inStock: inStockPercentage,
        lowStock: Math.round((lowStockItems / totalItems) * 100),
        outOfStock: Math.round((outOfStockItems / totalItems) * 100),
      },
      categoryDistribution,
      topProducts,
      recentActivities,
      totalRevenue: monthlyRevenue.reduce((a, b) => a + b, 0),
      totalProfit: monthlyProfit.reduce((a, b) => a + b, 0),
      profitMargin:
        monthlyRevenue.reduce((a, b) => a + b, 0) > 0
          ? (monthlyProfit.reduce((a, b) => a + b, 0) /
              monthlyRevenue.reduce((a, b) => a + b, 0)) *
            100
          : 0,
    };
  };

  const {
    totalItems,
    lowStockItems,
    outOfStockItems,
    categories,
    inventoryValue,
    monthlySales,
    monthlyRevenue,
    monthlyProfit,
    stockDistribution,
    categoryDistribution,
    topProducts,
    recentActivities,
    totalRevenue,
    totalProfit,
    profitMargin,
  } = calculateMetrics();

  // Chart configurations
  const salesChartConfig = {
    labels: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    datasets: [
      {
        label: "Monthly Sales",
        data: monthlySales,
        borderColor: "#4f46e5",
        backgroundColor: "rgba(79, 70, 229, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        yAxisID: "y",
      },
      {
        label: "Monthly Revenue (₹)",
        data: monthlyRevenue,
        borderColor: "#10b981",
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        yAxisID: "y1",
      },
    ],
  };

  const stockChartConfig = {
    labels: ["In Stock", "Low Stock", "Out of Stock"],
    datasets: [
      {
        data: [
          stockDistribution.inStock,
          stockDistribution.lowStock,
          stockDistribution.outOfStock,
        ],
        backgroundColor: ["#4f46e5", "#f59e0b", "#ef4444"],
        borderWidth: 0,
        hoverOffset: 10,
      },
    ],
  };

  const categoryChartConfig = {
    labels: categoryDistribution.map((c) => c.category),
    datasets: [
      {
        label: "Inventory Value",
        data: categoryDistribution.map((c) => c.value),
        backgroundColor: [
          "#4f46e5",
          "#8b5cf6",
          "#ec4899",
          "#f59e0b",
          "#10b981",
          "#3b82f6",
          "#6366f1",
          "#a855f7",
        ],
        borderWidth: 0,
        hoverOffset: 10,
      },
    ],
  };

  if (productsLoading || salesLoading || isRefreshing) {
    return (
      <Center h="100vh">
        <Loader size="xl" />
      </Center>
    );
  }

  if (productsError || salesError) {
    return (
      <Box p="md">
        <Alert title="Error" color="red" icon={<IconAlertCircle />}>
          {productsError?.toString() || salesError?.toString()}
        </Alert>
      </Box>
    );
  }

  return (
    <Box p="md" bg="gray.0" className="font-['poppins']">
      {/* Header */}
      <Flex justify="space-between" align="center" mb="xl">
        <Box>
          <Title order={2} c="gray.8">
            Inventory Dashboard
          </Title>
          <Text c="dimmed" size="sm">
            Last updated: {format(new Date(), "MMM d, yyyy h:mm a")}
          </Text>
        </Box>

        <Group>
          <Select
            value={timeRange}
            onChange={(value) =>
              setTimeRange(value as "month" | "quarter" | "year")
            }
            data={[
              { value: "month", label: "Monthly" },
              { value: "quarter", label: "Quarterly" },
              { value: "year", label: "Yearly" },
            ]}
            size="sm"
          />
          <Button
            leftSection={<IconRefresh size={18} />}
            variant="outline"
            loading={isRefreshing}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
        </Group>
      </Flex>

      {/* Key Metrics */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="lg" mb="xl">
        {/* Total Inventory */}
        <motion.div whileHover="hover" variants={cardHover}>
          <Card withBorder radius="md" shadow="sm">
            <Flex justify="space-between" align="center">
              <Box>
                <Text c="dimmed" size="sm" fw={500}>
                  Total Inventory
                </Text>
                <Title order={3} mt={4}>
                  {totalItems.toLocaleString()}
                </Title>
                <Badge color="blue" variant="light" mt="sm">
                  {categories} categories
                </Badge>
              </Box>
              <ThemeIcon color="blue" variant="light" size="lg" radius="xl">
                <IconBox size={24} />
              </ThemeIcon>
            </Flex>
            <Divider my="md" />
            <Text size="sm" c="dimmed">
              Total value: ₹{inventoryValue.toLocaleString()}
            </Text>
          </Card>
        </motion.div>

        {/* Low Stock */}
        <motion.div whileHover="hover" variants={cardHover}>
          <Card withBorder radius="md" shadow="sm">
            <Flex justify="space-between" align="center">
              <Box>
                <Text c="dimmed" size="sm" fw={500}>
                  Low Stock Items
                </Text>
                <Title order={3} mt={4} c="orange">
                  {lowStockItems}
                </Title>
                <Badge color="orange" variant="light" mt="sm">
                  Requires attention
                </Badge>
              </Box>
              <ThemeIcon color="orange" variant="light" size="lg" radius="xl">
                <IconAlertCircle size={24} />
              </ThemeIcon>
            </Flex>
            <Divider my="md" />
            <Progress
              value={totalItems > 0 ? (lowStockItems / totalItems) * 100 : 0}
              color="orange"
              size="sm"
            />
          </Card>
        </motion.div>

        {/* Out of Stock */}
        <motion.div whileHover="hover" variants={cardHover}>
          <Card withBorder radius="md" shadow="sm">
            <Flex justify="space-between" align="center">
              <Box>
                <Text c="dimmed" size="sm" fw={500}>
                  Out of Stock
                </Text>
                <Title order={3} mt={4} c="red">
                  {outOfStockItems}
                </Title>
                <Badge color="red" variant="light" mt="sm">
                  Urgent
                </Badge>
              </Box>
              <ThemeIcon color="red" variant="light" size="lg" radius="xl">
                <IconAlertCircle size={24} />
              </ThemeIcon>
            </Flex>
            <Divider my="md" />
            <Progress
              value={totalItems > 0 ? (outOfStockItems / totalItems) * 100 : 0}
              color="red"
              size="sm"
            />
          </Card>
        </motion.div>

        {/* Inventory Health */}
        <motion.div whileHover="hover" variants={cardHover}>
          <Card withBorder radius="md" shadow="sm">
            <Flex justify="space-between" align="center">
              <Box>
                <Text c="dimmed" size="sm" fw={500}>
                  Inventory Health
                </Text>
                <Title order={3} mt={4} c="green">
                  {stockDistribution.inStock}%
                </Title>
                <Badge color="green" variant="light" mt="sm">
                  {stockDistribution.inStock > 70
                    ? "Excellent"
                    : stockDistribution.inStock > 40
                    ? "Good"
                    : "Needs Improvement"}
                </Badge>
              </Box>
              <RingProgress
                size={60}
                thickness={6}
                sections={[
                  {
                    value: stockDistribution.inStock,
                    color:
                      stockDistribution.inStock > 70
                        ? "#10b981"
                        : stockDistribution.inStock > 40
                        ? "#f59e0b"
                        : "#ef4444",
                  },
                ]}
                label={
                  <Text ta="center" size="sm">
                    Health
                  </Text>
                }
              />
            </Flex>
            <Divider my="md" />
            <Group gap={4}>
              <Badge color="green" variant="light" size="sm">
                In: {totalItems - lowStockItems - outOfStockItems}
              </Badge>
              <Badge color="orange" variant="light" size="sm">
                Low: {lowStockItems}
              </Badge>
              <Badge color="red" variant="light" size="sm">
                Out: {outOfStockItems}
              </Badge>
            </Group>
          </Card>
        </motion.div>
      </SimpleGrid>

      {/* Main Content */}
      <Grid gutter="xl">
        {/* Sales Performance */}
        <Grid.Col span={{ base: 12, lg: 8 }}>
          <Card withBorder radius="md" shadow="sm">
            <Flex justify="space-between" align="center" mb="md">
              <Box>
                <Title order={3}>Sales Performance</Title>
                <Text c="dimmed" size="sm">
                  Revenue and sales volume trends
                </Text>
              </Box>
              <Group>
                <Badge color="blue" variant="light">
                  {new Date().getFullYear()}
                </Badge>
                <Button variant="subtle" size="sm">
                  View Details
                </Button>
              </Group>
            </Flex>
            <div style={{ height: 300 }}>
              <Line
                data={salesChartConfig}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: {
                    mode: "index",
                    intersect: false,
                  },
                  plugins: {
                    legend: {
                      position: "top",
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          let label = context.dataset.label || "";
                          if (label) {
                            label += ": ";
                          }
                          if (context.datasetIndex === 0) {
                            label += context.raw;
                          } else {
                            label += "₹" + context.raw?.toLocaleString();
                          }
                          return label;
                        },
                      },
                    },
                  },
                  scales: {
                    y: {
                      type: "linear",
                      display: true,
                      position: "left",
                      title: {
                        display: true,
                        text: "Sales Count",
                      },
                    },
                    y1: {
                      type: "linear",
                      display: true,
                      position: "right",
                      grid: {
                        drawOnChartArea: false,
                      },
                      title: {
                        display: true,
                        text: "Revenue (₹)",
                      },
                      ticks: {
                        callback: (value) => "₹" + value,
                      },
                    },
                  },
                }}
              />
            </div>
            <Divider my="md" />
            <SimpleGrid cols={{ base: 1, sm: 3 }}>
              <Box>
                <Text size="sm" c="dimmed">
                  Total Sales
                </Text>
                <Text fw={600} size="lg">
                  {monthlySales.reduce((a, b) => a + b, 0).toLocaleString()}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed">
                  Total Revenue
                </Text>
                <Text fw={600} size="lg" c="green">
                  ₹{totalRevenue.toLocaleString()}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed">
                  Profit Margin
                </Text>
                <Text fw={600} size="lg" c={profitMargin > 0 ? "green" : "red"}>
                  {profitMargin.toFixed(1)}%
                </Text>
              </Box>
            </SimpleGrid>
          </Card>
        </Grid.Col>

        {/* Stock Distribution */}
        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Card withBorder radius="md" shadow="sm">
            <Flex justify="space-between" align="center" mb="md">
              <Box>
                <Title order={3}>Stock Distribution</Title>
                <Text c="dimmed" size="sm">
                  Current inventory status
                </Text>
              </Box>
              <Badge color="blue" variant="light">
                Live
              </Badge>
            </Flex>
            <div style={{ height: 250 }}>
              <Doughnut
                data={stockChartConfig}
                options={{
                  cutout: "70%",
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: {
                        usePointStyle: true,
                        padding: 20,
                      },
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          return `${context.label}: ₹${context.raw}%`;
                        },
                      },
                    },
                  },
                }}
              />
            </div>
            <Divider my="md" />
            <SimpleGrid cols={3}>
              <Box ta="center">
                <Text size="sm" c="dimmed">
                  In Stock
                </Text>
                <Text fw={600}>{stockDistribution.inStock}%</Text>
              </Box>
              <Box ta="center">
                <Text size="sm" c="dimmed">
                  Low Stock
                </Text>
                <Text fw={600}>{stockDistribution.lowStock}%</Text>
              </Box>
              <Box ta="center">
                <Text size="sm" c="dimmed">
                  Out of Stock
                </Text>
                <Text fw={600}>{stockDistribution.outOfStock}%</Text>
              </Box>
            </SimpleGrid>
          </Card>
        </Grid.Col>

        {/* Category Distribution */}
        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Card withBorder radius="md" shadow="sm">
            <Flex justify="space-between" align="center" mb="md">
              <Box>
                <Title order={3}>Category Distribution</Title>
                <Text c="dimmed" size="sm">
                  Inventory value by category
                </Text>
              </Box>
              <Badge color="blue" variant="light">
                ₹{inventoryValue.toLocaleString()}
              </Badge>
            </Flex>
            <div style={{ height: 300 }}>
              <Pie
                data={categoryChartConfig}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "right",
                      labels: {
                        usePointStyle: true,
                        padding: 20,
                      },
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const value = context.raw as number;
                          return `${context.label}: ₹${value.toLocaleString()}`;
                        },
                      },
                    },
                  },
                }}
              />
            </div>
            <Divider my="md" />
            <Group gap="xs">
              {categoryDistribution.slice(0, 4).map((category, index) => (
                <Badge
                  key={index}
                  color={
                    [
                      "blue",
                      "violet",
                      "pink",
                      "orange",
                      "green",
                      "cyan",
                      "indigo",
                      "grape",
                    ][index]
                  }
                  variant="light"
                >
                  {category.category}: ₹{category.value.toLocaleString()}
                </Badge>
              ))}
            </Group>
          </Card>
        </Grid.Col>

        {/* Recent Activity & Top Products */}
        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Grid gutter="md">
            {/* Recent Activity */}
            <Grid.Col span={12}>
              <Card withBorder radius="md" shadow="sm">
                <Title order={3} mb="md">
                  Recent Activity
                </Title>
                <Stack>
                  {recentActivities.map((activity) => (
                    <Paper key={activity.id} withBorder p="sm" radius="md">
                      <Flex gap="sm" align="center">
                        <Avatar
                          color={
                            activity.status === "success"
                              ? "green"
                              : activity.status === "warning"
                              ? "orange"
                              : "blue"
                          }
                          size="sm"
                        >
                          {activity.icon}
                        </Avatar>
                        <Box>
                          <Text fw={500}>{activity.action}</Text>
                          <Text size="sm" c="dimmed">
                            {activity.item}
                          </Text>
                        </Box>
                        <Text size="xs" c="dimmed">
                          {activity.time}
                        </Text>
                      </Flex>
                    </Paper>
                  ))}
                </Stack>
              </Card>
            </Grid.Col>

            {/* Top Products */}
            <Grid.Col span={12}>
              <Card withBorder radius="md" shadow="sm">
                <Title order={3} mb="md">
                  Top Products by Value
                </Title>
                <Stack>
                  {topProducts.map((product, index) => (
                    <Box key={index}>
                      <Flex justify="space-between" mb={4}>
                        <Text fw={500} lineClamp={1}>
                          {product.name}
                        </Text>
                        <Text fw={600}>₹{product.value.toLocaleString()}</Text>
                      </Flex>
                      <Progress
                        value={
                          (product.value / (topProducts[0]?.value || 1)) * 100
                        }
                        color={
                          index === 0
                            ? "blue"
                            : index === 1
                            ? "green"
                            : "orange"
                        }
                        size="sm"
                      />
                      <Flex justify="space-between" mt={4}>
                        <Text size="sm" c="dimmed">
                          {product.stock} in stock
                        </Text>
                        <Text size="sm" c="dimmed">
                          ₹{product.value.toLocaleString()}
                        </Text>
                      </Flex>
                    </Box>
                  ))}
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>
        </Grid.Col>
      </Grid>
    </Box>
  );
};

export default InventoryDashboard;
