import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSellers } from "../../Slices/sellerSlice";
import {
  createStockRequest,
  clearStockRequestError,
  resetStatusUpdate,
  fetchStockRequestsByBusiness,
  updateStockRequestStatus,
} from "../../Slices/stockRequestSlice";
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
  Stepper,
  NumberInput,
  Avatar,
  LoadingOverlay,
  Alert,
  Grid,
  rem,
  Modal,
  Image,
  SimpleGrid,
} from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import {
  IconSearch,
  IconDownload,
  IconEye,
  IconReceipt,
  IconChevronDown,
  IconPrinter,
  IconFileExport,
  IconTrash,
  IconPlus,
  IconCheck,
  IconX,
  IconShoppingCart,
  IconInfoCircle,
  IconAlertCircle,
  IconChevronRight,
  IconTruck,
  IconClipboardCheck,
  IconMailForward,
  IconBox,
  IconCircleCheck,
  IconCurrencyRupee,
} from "@tabler/icons-react";
import { modals } from "@mantine/modals";
import { AppDispatch, RootState } from "../../store";
import { SuccesNotification } from "../../Services/Notificationserve";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

interface Supplier {
  id: string;
  name: string;
  email: string;
  products: {
    productId: string;
    productName: string;
    price: number;
    image?: string;
  }[];
}

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  sku: string;
  image?: string;
}

interface AuditItem {
  productId: string;
  name: string;
  orderedQty: number;
  receivedQty: number;
  orderedPrice: number;
  receivedPrice: number;
  notes: string;
}

interface StockRequest {
  id: string;
  businessId: string;
  supplierId: string;
  products: {
    productId: string;
    productName: string;
    quantity: number;
    pricePerUnit: number;
  }[];
  status: string;
  billAmount: number;
  createdAt: string;
  confirmedAt: string | null;
  receivedAt: string | null;
  completedAt: string | null;
}

const OrderCreationPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user);
  const businessId = user.profileid;
  const isMobile = useMediaQuery("(max-width: 768px)");
  const {
    requests,
    loading: stockRequestLoading,
    error,
    statusUpdate,
  } = useSelector((state: RootState) => state.stockRequest);

  // State for suppliers
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [receiptData, setReceiptData] = useState<StockRequest | null>(null);
  const [
    receiptModalOpened,
    { open: openReceiptModal, close: closeReceiptModal },
  ] = useDisclosure(false);
  const [viewModalOpened, { open: openViewModal, close: closeViewModal }] =
    useDisclosure(false);
  const [selectedOrder, setSelectedOrder] = useState<StockRequest | null>(null);

  // Order creation state
  const [activeStep, setActiveStep] = useState(0);
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Stock audit state
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditItems, setAuditItems] = useState<AuditItem[]>([]);
  const [auditRemarks, setAuditRemarks] = useState("");
  const [auditStep, setAuditStep] = useState(0);

  // Fetch suppliers and orders on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [sellersAction, ordersAction] = await Promise.all([
          dispatch(fetchSellers(businessId)),
          dispatch(fetchStockRequestsByBusiness(businessId)),
        ]);

        if (fetchSellers.fulfilled.match(sellersAction)) {
          const apiSellers = sellersAction.payload;
          const convertedSuppliers: Supplier[] = apiSellers.map(
            (seller: any) => ({
              id: seller._id || seller.id || "",
              name: seller.name || "",
              email: seller.email || "",
              products: seller.products || [],
            })
          );
          setSuppliers(convertedSuppliers);
        }
      } catch (error) {
        SuccesNotification("Error", "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dispatch, businessId]);

  useEffect(() => {
    if (statusUpdate === "succeeded") {
      SuccesNotification("Success", "Operation completed successfully!");
      dispatch(fetchStockRequestsByBusiness(businessId));
      dispatch(resetStatusUpdate());

      // Reset audit state if we were auditing
      if (isAuditing) {
        setIsAuditing(false);
        setAuditItems([]);
        setAuditRemarks("");
        setAuditStep(0);
      }
    } else if (statusUpdate === "failed") {
      SuccesNotification("Error", error || "Operation failed");
      dispatch(resetStatusUpdate());
    }
  }, [statusUpdate, error, dispatch, businessId, isAuditing]);

  const resetOrderCreation = () => {
    setOrderItems([]);
    setSelectedSupplierId("");
    setActiveStep(0);
    setIsCreatingOrder(false);
    dispatch(clearStockRequestError());
  };

  const selectedSupplier = suppliers.find((s) => s.id === selectedSupplierId);
  const selectedSupplierProducts = selectedSupplier?.products || [];

  // Filter and pagination logic for orders table
  const filteredOrders = requests.filter((order: StockRequest) => {
    const searchTerm = searchQuery.toLowerCase();
    return (
      order.id.toLowerCase().includes(searchTerm) ||
      (suppliers.find((s) => s.id === order.supplierId)?.name || "")
        .toLowerCase()
        .includes(searchTerm) ||
      order.products.some((p) =>
        p.productName.toLowerCase().includes(searchTerm)
      )
    );
  });

  const paginatedOrders = filteredOrders.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const formatDate = (dateString: string) => {
    return dayjs(dateString).format("DD MMM YYYY, hh:mm A");
  };

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case "DRAFT":
        return <Badge color="gray">Draft</Badge>;
      case "CONFIRMED":
        return <Badge color="blue">Confirmed</Badge>;
      case "RECEIVED":
        return <Badge color="orange">Received</Badge>;
      case "COMPLETED":
        return <Badge color="green">Completed</Badge>;
      case "CANCELLED":
        return <Badge color="red">Cancelled</Badge>;
      default:
        return <Badge color="gray">Unknown</Badge>;
    }
  };

  const handleAddItem = () => {
    const selectedProduct = selectedSupplierProducts.find(
      (p) => p.productId === selectedProductId
    );

    if (!selectedProduct) return;

    const existingItemIndex = orderItems.findIndex(
      (item) => item.productId === selectedProductId
    );

    if (existingItemIndex >= 0) {
      const updatedItems = [...orderItems];
      updatedItems[existingItemIndex].quantity += quantity;
      setOrderItems(updatedItems);
    } else {
      setOrderItems([
        ...orderItems,
        {
          productId: selectedProduct.productId,
          name: selectedProduct.productName,
          price: selectedProduct.price,
          quantity,
          sku: selectedProduct.productId,
          image: selectedProduct.image,
        },
      ]);
    }

    setSelectedProductId("");
    setQuantity(1);
  };

  const handleRemoveItem = (productId: string) => {
    modals.openConfirmModal({
      title: "Remove item from order",
      children: (
        <Text size="sm">
          Are you sure you want to remove this item from the order?
        </Text>
      ),
      labels: { confirm: "Remove", cancel: "Cancel" },
      confirmProps: { color: "red" },
      onConfirm: () =>
        setOrderItems(
          orderItems.filter((item) => item.productId !== productId)
        ),
    });
  };

  const handleCreateOrder = async () => {
    if (!selectedSupplier) {
      SuccesNotification("Error", "No supplier selected");
      return;
    }

    if (orderItems.length === 0) {
      SuccesNotification("Error", "No items in order");
      return;
    }

    try {
      setIsCreatingOrder(true);
      const products = orderItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        pricePerUnit: item.price,
      }));

      const stockRequestData = {
        businessId,
        supplierId: selectedSupplier.id,
        products,
      };

      const result = await dispatch(createStockRequest(stockRequestData));

      if (createStockRequest.fulfilled.match(result)) {
        setReceiptData(result.payload);
        openReceiptModal();
        resetOrderCreation();
        // Refresh the orders list
        await dispatch(fetchStockRequestsByBusiness(businessId));
      }
    } catch (error) {
      SuccesNotification("Error", "Failed to create order");
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const openConfirmModal = () => {
    modals.openConfirmModal({
      title: "Confirm Order Creation",
      children: (
        <Stack gap="sm">
          <Text size="sm">
            You are about to create an order with {orderItems.length} items.
          </Text>
          <Text size="sm" fw={500}>
            Total Amount: ₹
            {orderItems
              .reduce((sum, item) => sum + item.price * item.quantity, 0)
              .toLocaleString()}
          </Text>
        </Stack>
      ),
      labels: { confirm: "Confirm", cancel: "Cancel" },
      confirmProps: { color: "green" },
      onConfirm: handleCreateOrder,
    });
  };

  const handleConfirmOrder = (orderId: string) => {
    modals.openConfirmModal({
      title: "Confirm Order",
      children: (
        <Text size="sm">
          This will send the order to the supplier and cannot be undone.
          Continue?
        </Text>
      ),
      labels: { confirm: "Confirm", cancel: "Cancel" },
      confirmProps: { color: "blue" },
      onConfirm: () =>
        dispatch(
          updateStockRequestStatus({
            requestId: orderId,
            status: "CONFIRMED",
          })
        ),
    });
  };

  // Stock Audit Functions
  const handleStartAudit = (order: StockRequest) => {
    const initialAuditItems = order.products.map((product) => ({
      productId: product.productId,
      name: product.productName,
      orderedQty: product.quantity,
      receivedQty: product.quantity, // Start with ordered quantity
      orderedPrice: product.pricePerUnit,
      receivedPrice: product.pricePerUnit, // Start with ordered price
      notes: "",
    }));
    setAuditItems(initialAuditItems);
    setSelectedOrder(order);
    setIsAuditing(true);
  };

  const handleAuditQtyChange = (productId: string, value: number) => {
    setAuditItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, receivedQty: Math.max(0, value) }
          : item
      )
    );
  };

  const handleAuditPriceChange = (productId: string, value: number) => {
    setAuditItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, receivedPrice: Math.max(0, value) }
          : item
      )
    );
  };

  const handleAuditNotesChange = (productId: string, value: string) => {
    setAuditItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, notes: value } : item
      )
    );
  };

  const calculateVariance = (ordered: number, received: number) => {
    return received - ordered;
  };

  const getVarianceColor = (variance: number) => {
    if (variance > 0) return "green";
    if (variance < 0) return "red";
    return "gray";
  };

  const getVarianceIcon = (variance: number) => {
    if (variance > 0) return <IconCircleCheck color="green" size={18} />;
    if (variance < 0) return <IconAlertCircle color="red" size={18} />;
    return <IconCheck color="gray" size={18} />;
  };

  const handleCompleteAudit = () => {
    if (!selectedOrder) return;

    modals.openConfirmModal({
      title: "Confirm Stock Receipt",
      children: (
        <Stack gap="sm">
          <Text size="sm">
            Are you sure you want to update this stock receipt with the
            following values?
          </Text>

          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Product</Table.Th>
                <Table.Th>Received Qty</Table.Th>
                <Table.Th>Received Price</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {auditItems.map((item) => (
                <Table.Tr key={item.productId}>
                  <Table.Td>{item.name}</Table.Td>
                  <Table.Td>{item.receivedQty}</Table.Td>
                  <Table.Td>₹{item.receivedPrice.toFixed(2)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Stack>
      ),
      labels: { confirm: "Confirm", cancel: "Cancel" },
      confirmProps: { color: "green" },
      onConfirm: () => {
        const updatedProducts = auditItems.map((item) => ({
          productId: item.productId,
          quantity: item.receivedQty, // This is the actual received quantity
          pricePerUnit: item.receivedPrice, // This is the actual received price
        }));
        console.log("Sending to backend:", {
          requestId: selectedOrder.id,
          status: "RECEIVED",
          products: updatedProducts,
        });
        dispatch(
          updateStockRequestStatus({
            requestId: selectedOrder.id,
            status: "RECEIVED",
            products: updatedProducts, // Send the updated quantities and prices
          })
        ).then((action) => {
          if (updateStockRequestStatus.fulfilled.match(action)) {
            SuccesNotification("Success", "Stock receipt updated successfully");
            // Refresh the orders list
            dispatch(fetchStockRequestsByBusiness(businessId));
          }
        });
      },
    });
  };

  /*const handleCompleteAudit = () => {
    if (!selectedOrder) return;

    const updatedProducts = auditItems.map((item) => ({
      productId: item.productId,
      quantity: item.receivedQty, // ACTUAL received quantity
      pricePerUnit: item.receivedPrice, // ACTUAL received price
    }));

    dispatch(
      updateStockRequestStatus({
        requestId: selectedOrder.id,
        status: "RECEIVED",
        products: updatedProducts,
        updateInventory: true, // Explicitly request inventory update
      })
    )
      .unwrap()
      .then((updatedRequest) => {
        console.log("Updated request:", updatedRequest);
        // Verify the response contains updated quantities
        if (
          updatedRequest.products.some(
            (p) =>
              p.quantity !==
              updatedProducts.find((up) => up.productId === p.productId)
                ?.quantity
          )
        ) {
          SuccesNotification("Success", "Inventory updated successfully");
        } else {
          SuccesNotification(
            "Warning",
            "Request updated but inventory not changed"
          );
        }
      })
      .catch((error) => {
        console.error("Update error:", error);
        SuccesNotification("Error", error.message || "Failed to update stock");
      });
  };*/
  // Updated Stepper Steps

  const handleCompleteOrder = (orderId: string) => {
    modals.openConfirmModal({
      title: "Complete Order",
      children: (
        <Text size="sm">
          This will update inventory and finalize the order. Continue?
        </Text>
      ),
      labels: { confirm: "Complete", cancel: "Cancel" },
      confirmProps: { color: "green" },
      onConfirm: () =>
        dispatch(
          updateStockRequestStatus({
            requestId: orderId,
            status: "COMPLETED",
          })
        ),
    });
  };

  const handleViewOrder = (order: StockRequest) => {
    setSelectedOrder(order);
    openViewModal();
  };

  const handleCancelAudit = () => {
    setIsAuditing(false);
    setAuditItems([]);
    setAuditRemarks("");
    setAuditStep(0);
  };

  if (isAuditing && selectedOrder) {
    return (
      <Box p="md">
        <Card shadow="sm" radius="md" withBorder>
          <Flex justify="space-between" align="center" mb="lg">
            <Box>
              <Title order={2} c="gray.8">
                Stock Receipt Verification
              </Title>
              <Text size="sm" c="dimmed">
                Verify received items against purchase order #{selectedOrder.id}
              </Text>
            </Box>
            <Button variant="subtle" color="gray" onClick={handleCancelAudit}>
              Cancel Verification
            </Button>
          </Flex>

          <Stepper
            active={auditStep}
            onStepClick={setAuditStep}
            mb="xl"
            allowNextStepsSelect={false}
          >
            <Stepper.Step label="Verify Quantities" />
            <Stepper.Step label="Review Discrepancies" />
            <Stepper.Step label="Complete Receipt" />
          </Stepper>

          {auditStep === 0 && (
            <Stack gap="md">
              <Alert icon={<IconInfoCircle />} color="blue" variant="light">
                Enter the actual quantities and prices received.
              </Alert>

              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Received Qty</Table.Th>
                    <Table.Th>Received Price</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {auditItems.map((item) => (
                    <Table.Tr key={item.productId}>
                      <Table.Td>{item.name}</Table.Td>
                      <Table.Td>
                        <NumberInput
                          value={item.receivedQty}
                          onChange={(value) =>
                            handleAuditQtyChange(item.productId, Number(value))
                          }
                          min={0}
                        />
                      </Table.Td>
                      <Table.Td>
                        <NumberInput
                          value={item.receivedPrice}
                          onChange={(value) =>
                            handleAuditPriceChange(
                              item.productId,
                              Number(value)
                            )
                          }
                          min={0}
                          decimalScale={2}
                        />
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>

              <Group justify="flex-end" mt="md">
                <Button
                  onClick={() => setAuditStep(1)}
                  rightSection={<IconChevronRight size={16} />}
                  disabled={auditItems.length === 0}
                >
                  Next: Review
                </Button>
              </Group>
            </Stack>
          )}

          {auditStep === 1 && (
            <Stack gap="md">
              <Alert
                icon={<IconClipboardCheck />}
                color="green"
                variant="light"
              >
                Review the received items before submission.
              </Alert>

              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Received Qty</Table.Th>
                    <Table.Th>Received Price</Table.Th>
                    <Table.Th>Total</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {auditItems.map((item) => (
                    <Table.Tr key={item.productId}>
                      <Table.Td>{item.name}</Table.Td>
                      <Table.Td>{item.receivedQty}</Table.Td>
                      <Table.Td>₹{item.receivedPrice.toFixed(2)}</Table.Td>
                      <Table.Td>
                        ₹{(item.receivedQty * item.receivedPrice).toFixed(2)}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
                <Table.Tfoot>
                  <Table.Tr>
                    <Table.Th colSpan={3}>Total Amount:</Table.Th>
                    <Table.Th>
                      ₹
                      {auditItems
                        .reduce(
                          (sum, item) =>
                            sum + item.receivedQty * item.receivedPrice,
                          0
                        )
                        .toFixed(2)}
                    </Table.Th>
                  </Table.Tr>
                </Table.Tfoot>
              </Table>

              <Group justify="space-between" mt="md">
                <Button
                  variant="default"
                  onClick={() => setAuditStep(0)}
                  leftSection={
                    <IconChevronRight size={16} style={{ rotate: "180deg" }} />
                  }
                >
                  Back
                </Button>
                <Button
                  onClick={handleCompleteAudit}
                  color="green"
                  loading={stockRequestLoading}
                  rightSection={<IconCheck size={16} />}
                >
                  Complete Receipt
                </Button>
              </Group>
            </Stack>
          )}

          {auditStep === 2 && (
            <Stack gap="md">
              <Alert
                icon={<IconClipboardCheck />}
                color="green"
                variant="light"
              >
                Final confirmation before updating inventory and order details.
              </Alert>

              <Paper withBorder p="md" radius="md">
                <Text fw={500} mb="sm">
                  Final Order Summary
                </Text>
                <Table>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Product</Table.Th>
                      <Table.Th>Final Qty</Table.Th>
                      <Table.Th>Final Price</Table.Th>
                      <Table.Th>Total</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {auditItems.map((item) => (
                      <Table.Tr key={item.productId}>
                        <Table.Td>{item.name}</Table.Td>
                        <Table.Td>{item.receivedQty}</Table.Td>
                        <Table.Td>₹{item.receivedPrice.toFixed(2)}</Table.Td>
                        <Table.Td>
                          ₹{(item.receivedQty * item.receivedPrice).toFixed(2)}
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                  <Table.Tfoot>
                    <Table.Tr>
                      <Table.Th colSpan={3}>New Total Amount:</Table.Th>
                      <Table.Th>
                        ₹
                        {auditItems
                          .reduce(
                            (sum, item) =>
                              sum + item.receivedQty * item.receivedPrice,
                            0
                          )
                          .toFixed(2)}
                      </Table.Th>
                    </Table.Tr>
                  </Table.Tfoot>
                </Table>
              </Paper>

              <Group justify="space-between" mt="md">
                <Button
                  variant="default"
                  onClick={() => setAuditStep(1)}
                  leftSection={
                    <IconChevronRight size={16} style={{ rotate: "180deg" }} />
                  }
                >
                  Back to Review
                </Button>
                <Button
                  onClick={handleCompleteAudit}
                  color="green"
                  loading={stockRequestLoading}
                  rightSection={<IconCheck size={16} />}
                >
                  Complete Receipt
                </Button>
              </Group>
            </Stack>
          )}
        </Card>
      </Box>
    );
  }

  if (!isCreatingOrder) {
    return (
      <Box p="md" bg="gray.0">
        <Card shadow="sm" radius="md" withBorder>
          <Flex justify="space-between" align="center" mb="lg">
            <Box>
              <Title order={2} c="gray.8">
                Purchase Orders
              </Title>
              <Text size="sm" c="dimmed">
                Manage and review your purchase orders
              </Text>
            </Box>

            <Group>
              <Button
                leftSection={<IconPlus size={18} />}
                variant="filled"
                color="blue"
                onClick={() => setIsCreatingOrder(true)}
              >
                New Order
              </Button>
            </Group>
          </Flex>

          <Paper withBorder p="md" mb="lg" radius="md">
            <TextInput
              placeholder="Search orders, suppliers, products..."
              leftSection={<IconSearch size={16} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.currentTarget.value)}
            />
          </Paper>

          <Box style={{ overflowX: "auto" }}>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Order ID</Table.Th>
                  <Table.Th>Date</Table.Th>
                  <Table.Th>Supplier</Table.Th>
                  <Table.Th>Items</Table.Th>
                  <Table.Th>Total</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedOrders.map((order: StockRequest) => (
                  <Table.Tr key={order.id}>
                    <Table.Td>
                      <Text fw={500} c="blue.7">
                        {order.id}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{formatDate(order.createdAt)}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text>
                        {suppliers.find((s) => s.id === order.supplierId)
                          ?.name || order.supplierId}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text>{order.products.length} items</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text fw={500}>₹{order.billAmount.toLocaleString()}</Text>
                    </Table.Td>
                    <Table.Td>{getStatusBadge(order.status)}</Table.Td>
                    <Table.Td>
                      <Group gap={4} wrap="nowrap">
                        <Tooltip label="View details">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => handleViewOrder(order)}
                          >
                            <IconEye size={18} />
                          </ActionIcon>
                        </Tooltip>
                        {order.status === "DRAFT" && (
                          <Tooltip label="Confirm order">
                            <ActionIcon
                              variant="subtle"
                              color="blue"
                              onClick={() => handleConfirmOrder(order.id)}
                            >
                              <IconMailForward size={18} />
                            </ActionIcon>
                          </Tooltip>
                        )}
                        {order.status === "CONFIRMED" && (
                          <Tooltip label="Mark as received">
                            <ActionIcon
                              variant="subtle"
                              color="orange"
                              onClick={() => handleStartAudit(order)}
                            >
                              <IconBox size={18} />
                            </ActionIcon>
                          </Tooltip>
                        )}
                        {order.status === "RECEIVED" && (
                          <Tooltip label="Complete order">
                            <ActionIcon
                              variant="subtle"
                              color="green"
                              onClick={() => handleCompleteOrder(order.id)}
                            >
                              <IconCircleCheck size={18} />
                            </ActionIcon>
                          </Tooltip>
                        )}
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Box>

          {filteredOrders.length === 0 && (
            <Box py="xl" ta="center">
              <IconShoppingCart size={48} color="gray" />
              <Text size="lg" c="dimmed" mt="md">
                No orders found
              </Text>
              <Text size="sm" c="dimmed" mt="xs">
                Try adjusting your search or create a new order
              </Text>
              <Button
                variant="outline"
                mt="md"
                leftSection={<IconPlus size={16} />}
                onClick={() => setIsCreatingOrder(true)}
              >
                Create New Order
              </Button>
            </Box>
          )}

          {filteredOrders.length > 0 && (
            <Flex
              justify="space-between"
              align="center"
              mt="lg"
              direction={{ base: "column", sm: "row" }}
              gap={{ base: "md", sm: 0 }}
            >
              <Text size="sm" c="dimmed">
                Showing {(page - 1) * itemsPerPage + 1} to{" "}
                {Math.min(page * itemsPerPage, filteredOrders.length)} of{" "}
                {filteredOrders.length} entries
              </Text>

              <Flex align="center" gap="md">
                <Select
                  value={itemsPerPage.toString()}
                  onChange={(value) => {
                    setItemsPerPage(Number(value));
                    setPage(1);
                  }}
                  data={[
                    { value: "5", label: "5 per page" },
                    { value: "10", label: "10 per page" },
                    { value: "20", label: "20 per page" },
                    { value: "50", label: "50 per page" },
                  ]}
                  size="sm"
                  style={{ width: "130px" }}
                />
                <Pagination
                  value={page}
                  onChange={setPage}
                  total={Math.ceil(filteredOrders.length / itemsPerPage)}
                  siblings={1}
                  boundaries={1}
                  withEdges
                  size="sm"
                />
              </Flex>
            </Flex>
          )}
        </Card>

        {/* View Order Details Modal */}
        <Modal
          opened={viewModalOpened}
          onClose={closeViewModal}
          title={`Order Details - ${selectedOrder?.id}`}
          size="lg"
          zIndex={999999}
        >
          {selectedOrder && (
            <Stack>
              <Group justify="space-between">
                <Text fw={500}>Order Status:</Text>
                {getStatusBadge(selectedOrder.status)}
              </Group>

              <Group justify="space-between">
                <Text fw={500}>Order Date:</Text>
                <Text>{formatDate(selectedOrder.createdAt)}</Text>
              </Group>

              {selectedOrder.confirmedAt && (
                <Group justify="space-between">
                  <Text fw={500}>Confirmed At:</Text>
                  <Text>{formatDate(selectedOrder.confirmedAt)}</Text>
                </Group>
              )}

              {selectedOrder.receivedAt && (
                <Group justify="space-between">
                  <Text fw={500}>Received At:</Text>
                  <Text>{formatDate(selectedOrder.receivedAt)}</Text>
                </Group>
              )}

              {selectedOrder.completedAt && (
                <Group justify="space-between">
                  <Text fw={500}>Completed At:</Text>
                  <Text>{formatDate(selectedOrder.completedAt)}</Text>
                </Group>
              )}

              <Divider />
              <Group justify="space-between">
                <Text fw={500}>Supplier:</Text>
                <Text>
                  {suppliers.find((s) => s.id === selectedOrder.supplierId)
                    ?.name || selectedOrder.supplierId}
                </Text>
              </Group>

              <Divider />
              <Text fw={500}>Products:</Text>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Qty</Table.Th>
                    <Table.Th>Price</Table.Th>
                    <Table.Th>Total</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {selectedOrder.products.map((product) => (
                    <Table.Tr key={product.productId}>
                      <Table.Td>{product.productName}</Table.Td>
                      <Table.Td>{product.quantity}</Table.Td>
                      <Table.Td>₹{product.pricePerUnit.toFixed(2)}</Table.Td>
                      <Table.Td>
                        ₹{(product.quantity * product.pricePerUnit).toFixed(2)}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>

              <Divider />
              <Group justify="space-between">
                <Text fw={500}>Subtotal:</Text>
                <Text>₹{selectedOrder.billAmount.toFixed(2)}</Text>
              </Group>

              <Group justify="flex-end" mt="md">
                <Button variant="outline" onClick={closeViewModal}>
                  Close
                </Button>
                {selectedOrder.status === "CONFIRMED" && (
                  <Button
                    leftSection={<IconBox size={16} />}
                    onClick={() => {
                      closeViewModal();
                      handleStartAudit(selectedOrder);
                    }}
                  >
                    Receive Stock
                  </Button>
                )}
              </Group>
            </Stack>
          )}
        </Modal>
      </Box>
    );
  }

  return (
    <>
      <Box p="md" bg="gray.0">
        <Card shadow="sm" radius="md" withBorder>
          <Flex justify="space-between" align="center" mb="lg">
            <Box>
              <Title order={2} c="gray.8">
                Create New Order
              </Title>
              <Text size="sm" c="dimmed">
                Select products from your supplier
              </Text>
            </Box>
            <Button
              variant="subtle"
              color="gray"
              onClick={() => {
                if (orderItems.length > 0) {
                  modals.openConfirmModal({
                    title: "Discard current order?",
                    children: (
                      <Text size="sm">
                        You have {orderItems.length} items in this order. Are
                        you sure you want to discard them?
                      </Text>
                    ),
                    labels: { confirm: "Discard", cancel: "Cancel" },
                    confirmProps: { color: "red" },
                    onConfirm: resetOrderCreation,
                  });
                } else {
                  resetOrderCreation();
                }
              }}
            >
              Cancel
            </Button>
          </Flex>

          <LoadingOverlay
            visible={stockRequestLoading || loading}
            overlayProps={{ blur: 2 }}
          />

          <Stepper
            active={activeStep}
            onStepClick={setActiveStep}
            mb="xl"
            allowNextStepsSelect={false}
          >
            <Stepper.Step
              label="Select Supplier"
              description="Choose a supplier"
            />
            <Stepper.Step label="Add Products" description="Select items" />
            <Stepper.Step label="Review" description="Verify order" />
          </Stepper>

          {activeStep === 0 && (
            <Stack gap="md">
              <TextInput
                placeholder="Search suppliers..."
                leftSection={<IconSearch size={16} />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.currentTarget.value)}
              />

              <Select
                label="Select Supplier"
                placeholder="Choose a supplier"
                data={suppliers.map((supplier) => ({
                  value: supplier.id,
                  label: supplier.name,
                }))}
                value={selectedSupplierId}
                onChange={(value) => setSelectedSupplierId(value || "")}
                required
                searchable
                nothingFoundMessage="No suppliers found"
              />

              {selectedSupplier && (
                <Card withBorder p="sm" radius="sm">
                  <Group>
                    <Avatar size="md" color="blue" radius="sm">
                      {selectedSupplier.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Text fw={500}>{selectedSupplier.name}</Text>
                      <Text size="sm" c="dimmed">
                        {selectedSupplier.email}
                      </Text>
                    </Box>
                  </Group>
                </Card>
              )}

              <Group justify="flex-end" mt="md">
                <Button
                  onClick={() => setActiveStep(1)}
                  disabled={!selectedSupplierId}
                  rightSection={<IconChevronRight size={16} />}
                >
                  Continue
                </Button>
              </Group>
            </Stack>
          )}

          {activeStep === 1 && (
            <Stack gap="md">
              <Grid gutter="md">
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <Stack gap="sm">
                    <Text fw={500}>Add Products</Text>
                    <Select
                      placeholder="Search products..."
                      data={selectedSupplierProducts.map((product) => ({
                        value: product.productId,
                        label: `${
                          product.productName
                        } (₹${product.price.toLocaleString()})`,
                      }))}
                      value={selectedProductId}
                      onChange={(value) => setSelectedProductId(value || "")}
                      searchable
                      nothingFoundMessage="No products found"
                      disabled={!selectedSupplierId}
                    />
                  </Stack>
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 4 }}>
                  <NumberInput
                    label="Quantity"
                    min={1}
                    value={quantity}
                    onChange={(value) => setQuantity(Number(value))}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 2 }}>
                  <Button
                    onClick={handleAddItem}
                    disabled={!selectedProductId}
                    variant="light"
                    fullWidth
                    style={{ marginTop: rem(25) }}
                  >
                    Add
                  </Button>
                </Grid.Col>
              </Grid>

              {orderItems.length > 0 && (
                <Box>
                  <Text fw={500} mb="sm">
                    Order Items ({orderItems.length})
                  </Text>
                  <Table verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Product</Table.Th>
                        <Table.Th>Price</Table.Th>
                        <Table.Th>Quantity</Table.Th>
                        <Table.Th>Total</Table.Th>
                        <Table.Th>Actions</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {orderItems.map((item) => (
                        <Table.Tr key={item.productId}>
                          <Table.Td>
                            <Group gap="sm">
                              {item.image ? (
                                <Image
                                  src={item.image}
                                  width={40}
                                  height={40}
                                  radius="sm"
                                />
                              ) : (
                                <Avatar size={40} radius="sm" color="blue">
                                  {item.name.charAt(0)}
                                </Avatar>
                              )}
                              <Box>
                                <Text fw={500}>{item.name}</Text>
                                <Text size="xs" c="dimmed">
                                  SKU: {item.sku}
                                </Text>
                              </Box>
                            </Group>
                          </Table.Td>
                          <Table.Td>₹{item.price.toLocaleString()}</Table.Td>
                          <Table.Td>{item.quantity}</Table.Td>
                          <Table.Td>
                            ₹{(item.price * item.quantity).toLocaleString()}
                          </Table.Td>
                          <Table.Td>
                            <Group gap={4}>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleRemoveItem(item.productId)}
                              >
                                <IconTrash size={16} />
                              </ActionIcon>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>

                  <Paper withBorder p="md" mt="md" bg="gray.0">
                    <Group justify="space-between">
                      <Text fw={500}>Subtotal</Text>
                      <Text fw={500}>
                        ₹
                        {orderItems
                          .reduce(
                            (sum, item) => sum + item.price * item.quantity,
                            0
                          )
                          .toLocaleString()}
                      </Text>
                    </Group>
                  </Paper>
                </Box>
              )}

              <Group justify="space-between" mt="md">
                <Button
                  variant="default"
                  onClick={() => setActiveStep(0)}
                  leftSection={
                    <IconChevronRight size={16} style={{ rotate: "180deg" }} />
                  }
                >
                  Back
                </Button>
                <Button
                  onClick={() => setActiveStep(2)}
                  disabled={orderItems.length === 0}
                  rightSection={<IconChevronRight size={16} />}
                >
                  Review Order
                </Button>
              </Group>
            </Stack>
          )}

          {activeStep === 2 && (
            <Stack gap="md">
              <Alert
                icon={<IconAlertCircle />}
                title="Review your order"
                color="blue"
                variant="light"
              >
                Please verify all details before submitting your purchase order
              </Alert>

              <Card withBorder p="md" radius="sm">
                <Group justify="space-between" mb="sm">
                  <Text fw={500}>Supplier:</Text>
                  <Text>{selectedSupplier?.name}</Text>
                </Group>
                <Group justify="space-between">
                  <Text fw={500}>Contact:</Text>
                  <Text>{selectedSupplier?.email}</Text>
                </Group>
              </Card>

              <Text fw={500}>Order Items:</Text>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Price</Table.Th>
                    <Table.Th>Quantity</Table.Th>
                    <Table.Th>Total</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {orderItems.map((item) => (
                    <Table.Tr key={item.productId}>
                      <Table.Td>
                        <Group gap="sm">
                          {item.image ? (
                            <Image
                              src={item.image}
                              width={40}
                              height={40}
                              radius="sm"
                            />
                          ) : (
                            <Avatar size={40} radius="sm" color="blue">
                              {item.name.charAt(0)}
                            </Avatar>
                          )}
                          <Box>
                            <Text fw={500}>{item.name}</Text>
                            <Text size="xs" c="dimmed">
                              SKU: {item.sku}
                            </Text>
                          </Box>
                        </Group>
                      </Table.Td>
                      <Table.Td>₹{item.price.toLocaleString()}</Table.Td>
                      <Table.Td>{item.quantity}</Table.Td>
                      <Table.Td>
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>

              <Paper withBorder p="md" mt="md">
                <Group justify="space-between" mb="sm">
                  <Text fw={500}>Subtotal:</Text>
                  <Text>
                    ₹
                    {orderItems
                      .reduce(
                        (sum, item) => sum + item.price * item.quantity,
                        0
                      )
                      .toLocaleString()}
                  </Text>
                </Group>
                <Divider my="sm" />
                <Group justify="space-between">
                  <Text fw={600} size="lg">
                    Order Total:
                  </Text>
                  <Text fw={600} size="lg">
                    ₹
                    {orderItems
                      .reduce(
                        (sum, item) => sum + item.price * item.quantity,
                        0
                      )
                      .toLocaleString()}
                  </Text>
                </Group>
              </Paper>

              <Group justify="space-between" mt="md">
                <Button
                  variant="default"
                  onClick={() => setActiveStep(1)}
                  leftSection={
                    <IconChevronRight size={16} style={{ rotate: "180deg" }} />
                  }
                >
                  Back
                </Button>
                <Button
                  onClick={openConfirmModal}
                  loading={stockRequestLoading}
                >
                  Confirm Order
                </Button>
              </Group>
            </Stack>
          )}
        </Card>
      </Box>

      {/* Receipt Modal */}
      <Modal
        opened={receiptModalOpened}
        onClose={closeReceiptModal}
        title={`Order Receipt - ${receiptData?.id}`}
        size="lg"
        zIndex={99999999}
      >
        {receiptData && (
          <Stack>
            <Card withBorder shadow="sm" radius="md">
              <SimpleGrid cols={2} spacing="md">
                <Box>
                  <Text fw={600} size="lg" mb="sm">
                    Purchase Order
                  </Text>
                  <Text fw={500}>PO Number:</Text>
                  <Text mb="sm">{receiptData.id}</Text>
                  <Text fw={500}>Order Date:</Text>
                  <Text>{formatDate(receiptData.createdAt)}</Text>
                </Box>
                <Box>
                  <Text fw={600} size="lg" mb="sm">
                    Supplier
                  </Text>
                  <Text fw={500}>
                    {suppliers.find((s) => s.id === receiptData.supplierId)
                      ?.name || receiptData.supplierId}
                  </Text>
                  <Text c="dimmed">
                    {suppliers.find((s) => s.id === receiptData.supplierId)
                      ?.email || ""}
                  </Text>
                </Box>
              </SimpleGrid>
            </Card>

            <Paper withBorder p="md" radius="md" mt="md">
              <Text fw={600} size="lg" mb="md">
                Order Summary
              </Text>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Item</Table.Th>
                    <Table.Th ta="right">Price</Table.Th>
                    <Table.Th ta="right">Qty</Table.Th>
                    <Table.Th ta="right">Total</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {receiptData.products.map((product) => (
                    <Table.Tr key={product.productId}>
                      <Table.Td>
                        <Text fw={500}>{product.productName}</Text>
                        <Text size="sm" c="dimmed">
                          SKU: {product.productId}
                        </Text>
                      </Table.Td>
                      <Table.Td ta="right">
                        ₹{product.pricePerUnit.toFixed(2)}
                      </Table.Td>
                      <Table.Td ta="right">{product.quantity}</Table.Td>
                      <Table.Td ta="right">
                        ₹{(product.quantity * product.pricePerUnit).toFixed(2)}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
                <Table.Tfoot>
                  <Table.Tr>
                    <Table.Th colSpan={3}>Subtotal</Table.Th>
                    <Table.Th ta="right">
                      ₹{receiptData.billAmount.toFixed(2)}
                    </Table.Th>
                  </Table.Tr>
                  <Table.Tr>
                    <Table.Th colSpan={3}>Tax (0%)</Table.Th>
                    <Table.Th ta="right">₹0.00</Table.Th>
                  </Table.Tr>
                  <Table.Tr>
                    <Table.Th colSpan={3}>Total</Table.Th>
                    <Table.Th ta="right">
                      ₹{receiptData.billAmount.toFixed(2)}
                    </Table.Th>
                  </Table.Tr>
                </Table.Tfoot>
              </Table>
            </Paper>

            <Group justify="space-between" mt="md">
              <Button
                variant="outline"
                leftSection={<IconPrinter size={16} />}
                onClick={() => window.print()}
              >
                Print Receipt
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  closeReceiptModal();
                  setIsCreatingOrder(false);
                }}
              >
                Close
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </>
  );
};

export default OrderCreationPage;
