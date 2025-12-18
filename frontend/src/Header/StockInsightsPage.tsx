import React, { useEffect, useState } from "react";
import {
  Table,
  Card,
  Text,
  Title,
  Group,
  Badge,
  Pagination,
  Select,
  TextInput,
  Button,
  ActionIcon,
  Flex,
  Box,
  Paper,
  Stack,
  Divider,
  Tooltip,
  Menu,
  Modal,
  Progress,
  SegmentedControl,
  Center,
  RingProgress,
  SimpleGrid,
  ThemeIcon,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconSearch,
  IconFilter,
  IconDownload,
  IconEye,
  IconReceipt,
  IconCalendar,
  IconChevronDown,
  IconPrinter,
  IconFileExport,
  IconTrash,
  IconEdit,
  IconPlus,
  IconCategory,
  IconBox,
  IconAlertCircle,
  IconTrendingUp,
  IconTrendingDown,
} from "@tabler/icons-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../Slices/ProductSlice";
import { RootState, AppDispatch } from "../store";

interface Product {
  id: string;
  businessId: string;
  supplierId: string;
  currentStock: number;
  reorderPoint: number;
  safetyStock: number;
  leadTime: number;
  cogs: number;
  avgDailySales: number;
  lastReorderDate: string;
  createdAt: string;
  updatedAt: string;
  productName: string;
  category: string;
  description: string;
  price: number;
}

const StockInsightsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error } = useSelector(
    (state: RootState) => state.Product
  );
  const user = useSelector((state: RootState) => state.user);

  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [stockStatusFilter, setStockStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"list" | "categories">("list");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [opened, { open, close }] = useDisclosure(false);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  // Get all unique categories
  // const categories = [...new Set(products.map((p) => p.category))];
  const categories = Array.from(new Set(products.map((p) => p.category)));

  // Filter logic
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      !categoryFilter || product.category === categoryFilter;

    const matchesStockStatus =
      stockStatusFilter === "all" ||
      (stockStatusFilter === "out-of-stock" && product.currentStock <= 0) ||
      (stockStatusFilter === "low-stock" &&
        product.currentStock > 0 &&
        product.currentStock <= product.reorderPoint) ||
      (stockStatusFilter === "in-stock" &&
        product.currentStock > product.reorderPoint);

    return matchesSearch && matchesCategory && matchesStockStatus;
  });

  // Pagination logic
  const paginatedProducts = filteredProducts.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  // Category statistics
  const categoryStats = categories.map((category) => {
    const categoryProducts = products.filter((p) => p.category === category);
    const totalItems = categoryProducts.length;
    const totalStock = categoryProducts.reduce(
      (sum, p) => sum + p.currentStock,
      0
    );
    const outOfStock = categoryProducts.filter(
      (p) => p.currentStock <= 0
    ).length;
    const lowStock = categoryProducts.filter(
      (p) => p.currentStock > 0 && p.currentStock <= p.reorderPoint
    ).length;
    const inStock = categoryProducts.filter(
      (p) => p.currentStock > p.reorderPoint
    ).length;

    return {
      category,
      totalItems,
      totalStock,
      outOfStock,
      lowStock,
      inStock,
      percentage: totalItems > 0 ? (inStock / totalItems) * 100 : 0,
    };
  });

  const getStockStatus = (current: number, reorder: number) => {
    if (current <= 0) return "out-of-stock";
    if (current <= reorder) return "low-stock";
    return "in-stock";
  };

  const getStockBadge = (current: number, reorder: number) => {
    const status = getStockStatus(current, reorder);
    switch (status) {
      case "out-of-stock":
        return (
          <Badge size="xs" color="red">
            Out
          </Badge>
        );
      case "low-stock":
        return (
          <Badge size="xs" color="yellow">
            Low
          </Badge>
        );
      default:
        return (
          <Badge size="xs" color="green">
            In
          </Badge>
        );
    }
  };

  const getStockProgressColor = (percentage: number) => {
    if (percentage < 25) return "red";
    if (percentage < 50) return "orange";
    if (percentage < 75) return "yellow";
    return "green";
  };

  const calculateDaysOfStock = (
    currentStock: number,
    avgDailySales: number
  ) => {
    return avgDailySales > 0 ? Math.floor(currentStock / avgDailySales) : 0;
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    open();
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.toString()}</div>;

  return (
    <Box p="md" bg="gray.0" className="font-['poppins']">
      <Card shadow="sm" radius="md" withBorder>
        {/* Header */}
        <Flex justify="space-between" align="center" mb="lg">
          <Box>
            <Title order={2} c="gray.8">
              Stock Insights
            </Title>
            <Text size="sm" c="dimmed">
              Analyze inventory levels and product categories
            </Text>
          </Box>

          <Group>
            <Button
              leftSection={<IconDownload size={18} />}
              variant="outline"
              color="gray"
            >
              Export
            </Button>
            <Button
              leftSection={<IconPlus size={18} />}
              variant="filled"
              color="blue"
            >
              Add Product
            </Button>
          </Group>
        </Flex>

        {/* View Mode Toggle */}
        <Center mb="lg">
          <SegmentedControl
            value={viewMode}
            onChange={(value) => setViewMode(value as "list" | "categories")}
            data={[
              {
                value: "list",
                label: (
                  <Center>
                    <IconBox size={16} />
                    <Box ml={10}>Product List</Box>
                  </Center>
                ),
              },
              {
                value: "categories",
                label: (
                  <Center>
                    <IconCategory size={16} />
                    <Box ml={10}>Category View</Box>
                  </Center>
                ),
              },
            ]}
          />
        </Center>

        {/* Filters */}
        <Paper withBorder p="md" mb="lg" radius="md">
          <Flex gap="md" wrap="wrap">
            <TextInput
              placeholder="Search products..."
              leftSection={<IconSearch size={16} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.currentTarget.value)}
              flex={1}
            />

            <Select
              placeholder="Filter by category"
              data={categories.map((c) => ({ value: c, label: c }))}
              value={categoryFilter}
              onChange={setCategoryFilter}
              clearable
              flex={1}
            />

            <Select
              placeholder="Filter by stock status"
              data={[
                { value: "all", label: "All Stock" },
                { value: "in-stock", label: "In Stock" },
                { value: "low-stock", label: "Low Stock" },
                { value: "out-of-stock", label: "Out of Stock" },
              ]}
              value={stockStatusFilter}
              onChange={(value) => setStockStatusFilter(value ?? "")}
              //onChange={setStockStatusFilter}
              flex={1}
            />

            <Button
              variant="outline"
              leftSection={<IconFilter size={16} />}
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter(null);
                setStockStatusFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </Flex>
        </Paper>

        {/* Summary Cards */}
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} mb="lg">
          <Paper withBorder p="md" radius="md">
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Total Products
              </Text>
              <ThemeIcon variant="light" color="blue" size="sm">
                <IconBox size={18} />
              </ThemeIcon>
            </Group>
            <Title order={3} mt="xs">
              {products.length}
            </Title>
            <Text size="xs" c="dimmed" mt={4}>
              Across {categories.length} categories
            </Text>
          </Paper>

          <Paper withBorder p="md" radius="md">
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Out of Stock
              </Text>
              <ThemeIcon variant="light" color="red" size="sm">
                <IconAlertCircle size={18} />
              </ThemeIcon>
            </Group>
            <Title order={3} mt="xs" c="red">
              {products.filter((p) => p.currentStock <= 0).length}
            </Title>
            <Text size="xs" c="dimmed" mt={4}>
              {products.length > 0
                ? (
                    (products.filter((p) => p.currentStock <= 0).length /
                      products.length) *
                    100
                  ).toFixed(1)
                : 0}
              % of inventory
            </Text>
          </Paper>

          <Paper withBorder p="md" radius="md">
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Low Stock Items
              </Text>
              <ThemeIcon variant="light" color="yellow" size="sm">
                <IconTrendingDown size={18} />
              </ThemeIcon>
            </Group>
            <Title order={3} mt="xs" c="yellow">
              {
                products.filter(
                  (p) => p.currentStock > 0 && p.currentStock <= p.reorderPoint
                ).length
              }
            </Title>
            <Text size="xs" c="dimmed" mt={4}>
              Needs reordering soon
            </Text>
          </Paper>

          <Paper withBorder p="md" radius="md">
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Healthy Stock
              </Text>
              <ThemeIcon variant="light" color="green" size="sm">
                <IconTrendingUp size={18} />
              </ThemeIcon>
            </Group>
            <Title order={3} mt="xs" c="green">
              {products.filter((p) => p.currentStock > p.reorderPoint).length}
            </Title>
            <Text size="xs" c="dimmed" mt={4}>
              Above reorder point
            </Text>
          </Paper>
        </SimpleGrid>

        {/* Category View */}
        {viewMode === "categories" && (
          <>
            <Title order={4} mb="md">
              Category Analysis
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} mb="lg">
              {categoryStats.map((stat) => (
                <Paper withBorder p="md" radius="md" key={stat.category}>
                  <Group justify="space-between" mb="xs">
                    <Text fw={500}>{stat.category}</Text>
                    <Badge variant="light" color="gray">
                      {stat.totalItems} items
                    </Badge>
                  </Group>
                  <Progress
                    value={stat.percentage}
                    color={getStockProgressColor(stat.percentage)}
                    size="lg"
                    mb="xs"
                  />
                  <Group justify="space-between">
                    <Box>
                      <Text size="sm" c="dimmed">
                        Stock Levels
                      </Text>
                      <Group gap="xs" mt={4}>
                        <Badge size="xs" color="green">
                          {stat.inStock} In
                        </Badge>
                        <Badge size="xs" color="yellow">
                          {stat.lowStock} Low
                        </Badge>
                        <Badge size="xs" color="red">
                          {stat.outOfStock} Out
                        </Badge>
                      </Group>
                    </Box>
                    <RingProgress
                      size={60}
                      thickness={6}
                      sections={[
                        {
                          value: stat.percentage,
                          color: getStockProgressColor(stat.percentage),
                        },
                      ]}
                      label={
                        <Text ta="center" size="xs">
                          {Math.round(stat.percentage)}%
                        </Text>
                      }
                    />
                  </Group>
                </Paper>
              ))}
            </SimpleGrid>
          </>
        )}

        {/* Product List View */}
        {viewMode === "list" && (
          <>
            <Title order={4} mb="md">
              Product Inventory
            </Title>
            <Box style={{ overflowX: "auto" }}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>ID</Table.Th>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Category</Table.Th>
                    <Table.Th>Stock</Table.Th>
                    <Table.Th>Days Left</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedProducts.map((product) => (
                    <Table.Tr key={product.id}>
                      <Table.Td>
                        <Text size="sm" fw={500} c="blue.7">
                          {product.id}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {product.productName}
                        </Text>
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {product.description}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge size="sm" variant="light" color="gray">
                          {product.category}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">
                          {product.currentStock} /{" "}
                          {product.reorderPoint + product.safetyStock}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">
                          {calculateDaysOfStock(
                            product.currentStock,
                            product.avgDailySales
                          )}{" "}
                          days
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        {getStockBadge(
                          product.currentStock,
                          product.reorderPoint
                        )}
                      </Table.Td>
                      <Table.Td>
                        <Group gap={4} wrap="nowrap">
                          <Tooltip label="View details">
                            <ActionIcon
                              variant="subtle"
                              color="blue"
                              onClick={() => handleViewDetails(product)}
                              size="sm"
                            >
                              <IconEye size={16} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Edit">
                            <ActionIcon
                              variant="subtle"
                              color="orange"
                              size="sm"
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Box>
          </>
        )}

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <Box py="xl" ta="center">
            <IconBox size={48} color="gray" />
            <Text size="lg" c="dimmed" mt="md">
              No products found
            </Text>
            <Text size="sm" c="dimmed" mt="xs">
              Try adjusting your search or filters
            </Text>
          </Box>
        )}

        {/* Pagination */}
        {filteredProducts.length > 0 && viewMode === "list" && (
          <Flex
            justify="space-between"
            align="center"
            mt="lg"
            direction={{ base: "column", sm: "row" }}
            gap={{ base: "md", sm: 0 }}
          >
            <Text size="sm" c="dimmed">
              Showing {(page - 1) * itemsPerPage + 1} to{" "}
              {Math.min(page * itemsPerPage, filteredProducts.length)} of{" "}
              {filteredProducts.length} products
            </Text>

            <Flex align="center" gap="md">
              <Pagination
                value={page}
                onChange={setPage}
                total={Math.ceil(filteredProducts.length / itemsPerPage)}
                siblings={1}
                boundaries={1}
                withEdges
                size="sm"
              />
            </Flex>
          </Flex>
        )}
      </Card>

      {/* Product Details Modal */}
      <Modal
        opened={opened}
        onClose={close}
        title={`Product Details - ${selectedProduct?.productName}`}
        size="lg"
        centered
      >
        {selectedProduct && (
          <Stack>
            <Group justify="space-between">
              <Text fw={500}>Product ID:</Text>
              <Text>{selectedProduct.id}</Text>
            </Group>

            <Group justify="space-between">
              <Text fw={500}>Category:</Text>
              <Badge variant="light" color="gray">
                {selectedProduct.category}
              </Badge>
            </Group>

            <Divider />

            <Group justify="space-between">
              <Text fw={500}>Current Stock:</Text>
              <Text>{selectedProduct.currentStock} units</Text>
            </Group>

            <Group justify="space-between">
              <Text fw={500}>Reorder Point:</Text>
              <Text>{selectedProduct.reorderPoint} units</Text>
            </Group>

            <Group justify="space-between">
              <Text fw={500}>Safety Stock:</Text>
              <Text>{selectedProduct.safetyStock} units</Text>
            </Group>

            <Group justify="space-between">
              <Text fw={500}>Days of Stock Remaining:</Text>
              <Text>
                {calculateDaysOfStock(
                  selectedProduct.currentStock,
                  selectedProduct.avgDailySales
                )}{" "}
                days
              </Text>
            </Group>

            <Progress
              value={
                (selectedProduct.currentStock /
                  (selectedProduct.reorderPoint +
                    selectedProduct.safetyStock)) *
                100
              }
              color={getStockProgressColor(
                (selectedProduct.currentStock /
                  (selectedProduct.reorderPoint +
                    selectedProduct.safetyStock)) *
                  100
              )}
              size="lg"
              mt="md"
            />

            <Divider />

            <Group justify="space-between">
              <Text fw={500}>Average Daily Sales:</Text>
              <Text>{selectedProduct.avgDailySales} units/day</Text>
            </Group>

            <Group justify="space-between">
              <Text fw={500}>Lead Time:</Text>
              <Text>{selectedProduct.leadTime} days</Text>
            </Group>

            <Group justify="space-between">
              <Text fw={500}>Last Reorder Date:</Text>
              <Text>
                {new Date(selectedProduct.lastReorderDate).toLocaleDateString()}
              </Text>
            </Group>

            <Divider />

            <Group justify="space-between">
              <Text fw={500}>Price:</Text>
              <Text>${selectedProduct.price.toFixed(2)}</Text>
            </Group>

            <Group justify="space-between">
              <Text fw={500}>Cost of Goods:</Text>
              <Text>${selectedProduct.cogs.toFixed(2)}</Text>
            </Group>

            <Group justify="flex-end" mt="md">
              <Button variant="outline" onClick={close}>
                Close
              </Button>
              <Button leftSection={<IconEdit size={16} />}>Edit Product</Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Box>
  );
};

export default StockInsightsPage;
