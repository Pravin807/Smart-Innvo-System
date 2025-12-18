import React, { useEffect, useState } from "react";
import {
  Card,
  Text,
  Title,
  Table,
  TextInput,
  Pagination,
  Button,
  Modal,
  NumberInput,
  Flex,
  Box,
  Paper,
  Stack,
  Group,
  Badge,
  ActionIcon,
  Tooltip,
  Menu,
  Progress,
  Alert,
  Grid,
} from "@mantine/core";
import { useDispatch, useSelector } from "react-redux";
import {
  IconSearch,
  IconChevronDown,
  IconFileExport,
  IconPrinter,
  IconAlertCircle,
  IconShoppingCart,
  IconClock,
  IconChecklist,
} from "@tabler/icons-react";
import { RootState, AppDispatch } from "../store";
import { fetchReorderProducts } from "../Slices/reorderSlice";
import { SuccesNotification } from "../Services/Notificationserve";

interface SupplierInfo {
  name: string;
  contact: string;
  deliveryTime: number;
}

interface ReorderProduct {
  id: string;
  businessId: string;
  productName: string;
  currentStock: number;
  reorderPoint: number;
  safetyStock: number;
  leadTime: number;
  cogs: number;
  avgDailySales: number;
  supplierInfo?: SupplierInfo;
}

const ReorderManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { reorderProducts, loading, error } = useSelector(
    (state: RootState) => state.reorder
  );

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<ReorderProduct | null>(null);
  const [orderQuantity, setOrderQuantity] = useState(0);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isBulkOrderModalOpen, setIsBulkOrderModalOpen] = useState(false);

  const itemsPerPage = 10;

  useEffect(() => {
    dispatch(fetchReorderProducts());
  }, [dispatch]);

  // Transform and filter products
  const filteredProducts = reorderProducts
    .map(product => ({
      id: product.id,
      businessId: product.businessId,
      productName: product.productName || "Unnamed Product",
      currentStock: product.currentStock || 0,
      reorderPoint: product.reorderPoint || 10, // Default reorder point
      safetyStock: product.safetyStock || 5, // Default safety stock
      leadTime: product.leadTime || 7, // Default lead time
      cogs: product.cogs || 0,
      avgDailySales: product.avgDailySales || 1,
      supplierInfo: product.supplierInfo,
    }))
    .filter(product => {
      const searchTerm = search.toLowerCase();
      return (
        product.productName.toLowerCase().includes(searchTerm) ||
        product.id.toLowerCase().includes(searchTerm)
      );
    });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);

  // Calculate urgency level
  const calculateUrgency = (product: ReorderProduct) => {
    const stockRatio = product.currentStock / product.reorderPoint;
    if (stockRatio <= 0.3) return "critical";
    if (stockRatio <= 0.6) return "high";
    return "medium";
  };

  // Calculate days of remaining stock
  const calculateDaysOfStock = (product: ReorderProduct) => {
    if (product.avgDailySales <= 0) return Infinity;
    return Math.floor(product.currentStock / product.avgDailySales);
  };

  // Handle order placement
  const handlePlaceOrder = (product: ReorderProduct) => {
    setSelectedProduct(product);
    setOrderQuantity(Math.max(
      product.reorderPoint * 2 - product.currentStock,
      product.safetyStock
    ));
    setIsOrderModalOpen(true);
  };

  const confirmOrder = () => {
    if (!selectedProduct) return;
    
    SuccesNotification(
      "Order Placed",
      `Order for ${orderQuantity} units of ${selectedProduct.productName} has been placed`
    );
    setIsOrderModalOpen(false);
  };

  const handleBulkOrder = () => {
    SuccesNotification(
      "Bulk Order Placed",
      `Orders for ${filteredProducts.length} products have been placed`
    );
    setIsBulkOrderModalOpen(false);
  };

  if (loading) return <div>Loading reorder data...</div>;
  if (error) return <Alert color="red" title="Error">{error}</Alert>;

  return (
    <Box p="md" bg="gray.0">
      <Card shadow="sm" radius="md" withBorder>
        {/* Header */}
        <Flex justify="space-between" align="center" mb="lg">
          <Box>
            <Title order={2} c="gray.8">
              Reorder Management
            </Title>
            <Text size="sm" c="dimmed">
              Monitor and manage products needing reorder
            </Text>
          </Box>

          <Group>
            <Menu position="bottom-end">
              <Menu.Target>
                <Button
                  variant="outline"
                  color="gray"
                  leftSection={<IconChevronDown size={16} />}
                >
                  Actions
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<IconFileExport size={16} />}>
                  Export Reorder List
                </Menu.Item>
                <Menu.Item leftSection={<IconPrinter size={16} />}>
                  Print Reorder Report
                </Menu.Item>
                <Menu.Item
                  leftSection={<IconChecklist size={16} />}
                  onClick={() => setIsBulkOrderModalOpen(true)}
                  disabled={filteredProducts.length === 0}
                >
                  Bulk Reorder
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Flex>

        {/* Stats Overview */}
        <Paper withBorder p="md" mb="lg" radius="md">
          <Group justify="space-between">
            <Box>
              <Text size="sm" c="dimmed">
                Products Needing Reorder
              </Text>
              <Title order={3}>{filteredProducts.length}</Title>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                Critical Items
              </Text>
              <Title order={3}>
                {filteredProducts.filter(p => calculateUrgency(p) === "critical").length}
              </Title>
            </Box>
            <Box>
              <Text size="sm" c="dimmed">
                Avg. Lead Time
              </Text>
              <Title order={3}>
                {filteredProducts.length > 0
                  ? Math.round(
                      filteredProducts.reduce((sum, p) => sum + p.leadTime, 0) /
                      filteredProducts.length
                    )
                  : 0}{" "}
                days
              </Title>
            </Box>
          </Group>
        </Paper>

        {/* Search Filter */}
        <Paper withBorder p="md" mb="lg" radius="md">
          <Flex gap="md" align="flex-end">
            <TextInput
              placeholder="Search reorder list..."
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              flex={1}
            />
            <Button
              variant="outline"
              onClick={() => setSearch("")}
              disabled={!search}
            >
              Clear
            </Button>
          </Flex>
        </Paper>

        {/* Reorder Alert */}
        {filteredProducts.length > 0 && (
          <Alert
            icon={<IconAlertCircle size="1rem" />}
            title="Action Required"
            color="orange"
            mb="lg"
            variant="light"
          >
            {filteredProducts.length} product(s) need reordering. Review the list below and place orders as needed.
          </Alert>
        )}

        {/* Products Table */}
        <Box style={{ overflowX: "auto" }}>
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Product</Table.Th>
                <Table.Th>Stock Status</Table.Th>
                <Table.Th>Days Remaining</Table.Th>
                <Table.Th>Reorder Info</Table.Th>
                <Table.Th>Supplier</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {currentProducts.length > 0 ? (
                currentProducts.map((product) => {
                  const urgency = calculateUrgency(product);
                  const daysRemaining = calculateDaysOfStock(product);
                  
                  return (
                    <Table.Tr key={product.id}>
                      <Table.Td>
                        <Text fw={500}>{product.productName}</Text>
                        <Text size="sm" c="dimmed">
                          ID: {product.id}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Flex align="center" gap="xs">
                          <Progress
                            value={(product.currentStock / product.reorderPoint) * 100}
                            size="lg"
                            color={
                              urgency === "critical"
                                ? "red"
                                : urgency === "high"
                                ? "orange"
                                : "yellow"
                            }
                            style={{ flex: 1 }}
                          />
                          <Text size="sm" fw={500}>
                            {product.currentStock}/{product.reorderPoint}
                          </Text>
                        </Flex>
                      </Table.Td>
                      <Table.Td>
                        <Badge
                          color={
                            daysRemaining < 3
                              ? "red"
                              : daysRemaining < 7
                              ? "orange"
                              : "blue"
                          }
                          variant="light"
                          leftSection={<IconClock size={12} style={{ marginRight: 4 }} />}
                        >
                          {daysRemaining === Infinity ? "∞" : daysRemaining} days
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Stack gap={4}>
                          <Text size="sm">Safety: {product.safetyStock}</Text>
                          <Text size="sm">Lead: {product.leadTime}d</Text>
                          <Text size="sm">COGS: ${product.cogs.toFixed(2)}</Text>
                        </Stack>
                      </Table.Td>
                      <Table.Td>
                        {product.supplierInfo ? (
                          <Box>
                            <Text size="sm">{product.supplierInfo.name}</Text>
                            <Text size="xs" c="dimmed">
                              {product.supplierInfo.contact}
                            </Text>
                            <Text size="xs">
                              Delivers in {product.supplierInfo.deliveryTime}d
                            </Text>
                          </Box>
                        ) : (
                          <Text size="sm" c="dimmed">
                            No supplier
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>
                        <Tooltip label="Place Order">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => handlePlaceOrder(product)}
                          >
                            <IconShoppingCart size={16} />
                          </ActionIcon>
                        </Tooltip>
                      </Table.Td>
                    </Table.Tr>
                  );
                })
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={6} py="xl" ta="center">
                    <Text size="lg" c="dimmed" mt="md">
                      {search ? "No matching products found" : "No products needing reorder"}
                    </Text>
                    <Text size="sm" c="dimmed" mt="xs">
                      {search ? "Try adjusting your search" : "Inventory levels are healthy"}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Box>

        {/* Pagination */}
        {filteredProducts.length > 0 && (
          <Flex
            justify="space-between"
            align="center"
            mt="lg"
            direction={{ base: "column", sm: "row" }}
            gap={{ base: "md", sm: 0 }}
          >
            <Text size="sm" c="dimmed">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredProducts.length)} of{" "}
              {filteredProducts.length} products
            </Text>

            <Pagination
              value={currentPage}
              onChange={setCurrentPage}
              total={Math.ceil(filteredProducts.length / itemsPerPage)}
              siblings={1}
              boundaries={1}
              withEdges
              size="sm"
            />
          </Flex>
        )}
      </Card>

      {/* Place Order Modal */}
      <Modal
        opened={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        title={selectedProduct ? `Place Order - ${selectedProduct.productName}` : "Place Order"}
        size="md"
        centered
      >
        {selectedProduct && (
          <Stack>
            <Grid>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">
                  Current Stock
                </Text>
                <Text>{selectedProduct.currentStock}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">
                  Reorder Point
                </Text>
                <Text>{selectedProduct.reorderPoint}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">
                  Safety Stock
                </Text>
                <Text>{selectedProduct.safetyStock}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">
                  Lead Time
                </Text>
                <Text>{selectedProduct.leadTime} days</Text>
              </Grid.Col>
            </Grid>

            <NumberInput
              label="Order Quantity"
              value={orderQuantity}
              onChange={(value) => setOrderQuantity(Number(value))}
              min={selectedProduct.reorderPoint - selectedProduct.currentStock}
              description={`Recommended: ${
                selectedProduct.reorderPoint * 2 - selectedProduct.currentStock
              }`}
            />

            {selectedProduct.supplierInfo && (
              <Box mt="md">
                <Text size="sm" c="dimmed" mb="xs">
                  Supplier Information
                </Text>
                <Paper withBorder p="sm">
                  <Text>{selectedProduct.supplierInfo.name}</Text>
                  <Text size="sm" c="dimmed">
                    Contact: {selectedProduct.supplierInfo.contact}
                  </Text>
                  <Text size="sm">
                    Delivery Time: {selectedProduct.supplierInfo.deliveryTime} days
                  </Text>
                </Paper>
              </Box>
            )}

            <Group justify="flex-end" mt="xl">
              <Button
                variant="default"
                onClick={() => setIsOrderModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={confirmOrder}
                leftSection={<IconShoppingCart size={16} />}
              >
                Confirm Order
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>

      {/* Bulk Order Modal */}
      <Modal
        opened={isBulkOrderModalOpen}
        onClose={() => setIsBulkOrderModalOpen(false)}
        title="Bulk Reorder"
        size="lg"
        centered
      >
        <Stack>
          <Alert color="blue" variant="light">
            You are about to place orders for all {filteredProducts.length} products needing reorder.
          </Alert>

          <Box>
            <Text fw={500} mb="sm">
              Order Summary
            </Text>
            <Table striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Product</Table.Th>
                  <Table.Th>Current Stock</Table.Th>
                  <Table.Th>Order Qty</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {filteredProducts.slice(0, 5).map((product) => (
                  <Table.Tr key={product.id}>
                    <Table.Td>{product.productName}</Table.Td>
                    <Table.Td>{product.currentStock}</Table.Td>
                    <Table.Td>
                      {product.reorderPoint * 2 - product.currentStock}
                    </Table.Td>
                  </Table.Tr>
                ))}
                {filteredProducts.length > 5 && (
                  <Table.Tr>
                    <Table.Td c="dimmed" colSpan={3} ta="center">
                      + {filteredProducts.length - 5} more products
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Box>

          <Group justify="flex-end" mt="xl">
            <Button
              variant="default"
              onClick={() => setIsBulkOrderModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleBulkOrder}
              leftSection={<IconChecklist size={16} />}
            >
              Place Bulk Order
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
};

export default ReorderManagement;