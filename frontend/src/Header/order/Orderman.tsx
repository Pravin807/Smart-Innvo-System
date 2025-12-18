import { useState, useEffect } from "react";
import {
  Modal,
  Notification,
  Title,
  Button,
  Table,
  Badge,
  Group,
  Text,
  Card,
  ActionIcon,
  Container,
  LoadingOverlay,
  Box,
  Stack,
  Select,
  NumberInput,
  Divider,
  Alert,
  Stepper,
  TextInput,
  Paper,
} from "@mantine/core";
import { fetchSellers } from "../../Slices/sellerSlice";
import { fetchProducts } from "../../Slices/ProductSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  IconCheck,
  IconX,
  IconPlus,
  IconReceipt,
  IconShoppingCart,
  IconAlertCircle,
  IconMail,
  IconEdit,
  IconClipboardCheck,
} from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";

interface Product {
  id: string;
  name: string;
  price: number;
  sku: string;
  currentStock: number;
  minStockLevel: number;
}

interface Supplier {
  id: string;
  businessId: string;
  name: string;
  email: string;
  gstNo: string;
  address: string;
  phone: string;
  contact: string;
  products: {
    sku: any;
    name: any;
    id: any;
    minStockLevel: number;
    currentStock: number;
    productId: string;
    productName: string;
    price: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  sku: string;
}

interface Order {
  id: string;
  supplierId: string;
  supplierName: string;
  supplierEmail: string;
  items: OrderItem[];
  receivedItems?: OrderItem[];
  total: number;
  receivedTotal?: number;
  status: "draft" | "ordered" | "received" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const Orderman = () => {
  // Sample data
  const [suppliers, setSuppliers] = useState<Supplier[]>();

  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [opened, { open, close }] = useDisclosure(false);
  const [confirmOpened, { open: openConfirm, close: closeConfirm }] =
    useDisclosure(false);
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });
  const [loading, setLoading] = useState(false);
  const [auditOpened, { open: openAudit, close: closeAudit }] =
    useDisclosure(false);

  // Order creation state
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editedQuantity, setEditedQuantity] = useState<number>(1);

  const [
    mailPreviewOpened,
    { open: openMailPreview, close: closeMailPreview },
  ] = useDisclosure(false);

  const user = useSelector((state: any) => state.user);
  const businessId = user.profileid;
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [sellersAction] = await Promise.all([
          dispatch(fetchSellers(businessId) as any),
          dispatch(fetchProducts() as any),
        ]);

        if (fetchSellers.fulfilled.match(sellersAction)) {
          const apiSellers = sellersAction.payload;
          const convertedSuppliers: Supplier[] = apiSellers.map(
            (seller: any) => ({
              id: seller._id || seller.id || "",
              businessId: seller.businessId || "",
              name: seller.name || "",
              email: seller.email || "",
              gstNo: seller.gstNo || "",
              address: seller.address || "",
              phone: seller.phone || "",
              contact: seller.contact || seller.phone || "",
              products: seller.products || [],
              createdAt: seller.createdAt
                ? new Date(seller.createdAt)
                : new Date(),
              updatedAt: seller.updatedAt
                ? new Date(seller.updatedAt)
                : new Date(),
            })
          );
          setSuppliers(convertedSuppliers);
        }
      } catch (error) {
        showNotification("Failed to fetch suppliers", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dispatch, businessId]);

  const OrderConfirmationModal = ({
    order,
    onConfirm,
    onCancel,
  }: {
    order: Order;
    onConfirm: (items: OrderItem[]) => void;
    onCancel: () => void;
  }) => {
    const [receivedQuantities, setReceivedQuantities] = useState<
      Record<string, number>
    >(() => {
      const initialQuantities: Record<string, number> = {};
      order.items.forEach((item) => {
        initialQuantities[item.productId] = item.quantity;
      });
      return initialQuantities;
    });

    const [notes, setNotes] = useState("");

    const handleQuantityChange = (productId: string, value: number) => {
      const numericValue = Number(value);
      if (isNaN(numericValue) || numericValue < 0) return;

      const orderedItem = order.items.find((i) => i.productId === productId);
      const maxQuantity = orderedItem?.quantity || 0;

      setReceivedQuantities((prev) => ({
        ...prev,
        [productId]: Math.min(numericValue, maxQuantity),
      }));
    };

    const getItemStatus = (item: OrderItem) => {
      const receivedQty = receivedQuantities[item.productId] ?? 0;
      const orderedQty = item.quantity;

      if (receivedQty === 0) return { color: "red", text: "Missing" };
      if (receivedQty < orderedQty) return { color: "orange", text: "Partial" };
      return { color: "green", text: "Complete" };
    };

    const calculateReceivedTotal = () => {
      return order.items.reduce((total, item) => {
        const receivedQty = receivedQuantities[item.productId] ?? 0;
        return total + item.price * receivedQty;
      }, 0);
    };

    const handleSubmit = () => {
      const receivedItems = order.items.map((item) => ({
        ...item,
        quantity: receivedQuantities[item.productId] ?? 0,
      }));
      onConfirm(receivedItems);
    };

    return (
      <Stack gap="md">
        <Alert
          icon={<IconAlertCircle size={16} />}
          title="Verify Received Items"
          color="blue"
        >
          Adjust quantities for any missing or incorrect items
        </Alert>

        <Table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Ordered</th>
              <th>Received</th>
              <th>Price</th>
              <th>Line Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => {
              const status = getItemStatus(item);
              const receivedQty = receivedQuantities[item.productId] ?? 0;
              const lineTotal = item.price * receivedQty;

              return (
                <tr key={item.productId}>
                  <td>
                    {item.name} ({item.sku})
                  </td>
                  <td>{item.quantity}</td>
                  <td>
                    <NumberInput
                      value={receivedQty}
                      onChange={(value) =>
                        handleQuantityChange(item.productId, Number(value))
                      }
                      min={0}
                      max={item.quantity}
                    />
                  </td>
                  <td>₹{item.price.toLocaleString()}</td>
                  <td>₹{lineTotal.toLocaleString()}</td>
                  <td>
                    <Badge color={status.color}>{status.text}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>

        <TextInput
          label="Discrepancy Notes"
          placeholder="Note any missing/damaged items"
          value={notes}
          onChange={(e) => setNotes(e.currentTarget.value)}
        />

        <Group justify="space-between">
          <Text fw={500}>Order Total: ₹{order.total.toLocaleString()}</Text>
          <Text fw={500}>
            Received Total: ₹{calculateReceivedTotal().toLocaleString()}
          </Text>
        </Group>

        <Group justify="flex-end">
          <Button variant="default" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Confirm Receipt</Button>
        </Group>
      </Stack>
    );
  };

  const confirmReceipt = (receivedItems: OrderItem[]) => {
    if (!currentOrder) return;

    setLoading(true);

    try {
      // Update inventory with actual received quantities
      const updatedSuppliers = suppliers?.map((supplier) => {
        if (supplier.id !== currentOrder.supplierId) return supplier;

        return {
          ...supplier,
          products: supplier.products.map((product) => {
            const receivedItem = receivedItems.find(
              (item) => item.productId === product.id
            );
            if (!receivedItem) return product;

            return {
              ...product,
              currentStock: product.currentStock + receivedItem.quantity,
            };
          }),
        };
      });

      // Calculate received total
      const receivedTotal = receivedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      // Update the order
      const updatedOrder: Order = {
        ...currentOrder,
        receivedItems: receivedItems,
        receivedTotal: receivedTotal,
        status: "received",
        updatedAt: new Date(),
      };

      // Update state
      setSuppliers(updatedSuppliers);
      setOrders((prev) =>
        prev.map((o) => (o.id === currentOrder.id ? updatedOrder : o))
      );

      showNotification("Order received successfully!", "success");
    } catch (error) {
      showNotification("Failed to receive order", "error");
    } finally {
      setLoading(false);
      closeConfirm();
    }
  };

  const AuditModal = ({ order }: { order: Order }) => (
    <Modal
      opened={auditOpened}
      onClose={closeAudit}
      size="xl"
      title="Order Audit"
    >
      <Stack gap="md">
        <Group justify="space-between">
          <Text fw={500}>Order ID: {order.id}</Text>
          <Badge color={getStatusColor(order.status)} size="lg">
            {order.status}
          </Badge>
        </Group>
        <Divider />

        <Table striped>
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Ordered Qty</th>
              <th>Received Qty</th>
              <th>Price</th>
              <th>Ordered Amount</th>
              <th>Received Amount</th>
              <th>Difference</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => {
              const receivedItem = order.receivedItems?.find(
                (i) => i.productId === item.productId
              );
              const receivedQty = receivedItem?.quantity || 0;
              const orderedAmount = item.price * item.quantity;
              const receivedAmount = item.price * receivedQty;
              const difference = orderedAmount - receivedAmount;
              const status =
                receivedQty === 0
                  ? "Missing"
                  : receivedQty < item.quantity
                  ? "Partial"
                  : "Complete";

              return (
                <tr key={item.productId}>
                  <td>{item.name}</td>
                  <td>{item.sku}</td>
                  <td>{item.quantity}</td>
                  <td>{receivedQty}</td>
                  <td>₹{item.price.toLocaleString()}</td>
                  <td>₹{orderedAmount.toLocaleString()}</td>
                  <td>₹{receivedAmount.toLocaleString()}</td>
                  <td>₹{difference.toLocaleString()}</td>
                  <td>
                    <Badge
                      color={
                        status === "Missing"
                          ? "red"
                          : status === "Partial"
                          ? "orange"
                          : "green"
                      }
                    >
                      {status}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>

        <Group justify="space-between" mt="md">
          <Text fw={500}>Supplier: {order.supplierName}</Text>
          <Group gap="xl">
            <Text fw={500}>Order Total: ₹{order.total.toLocaleString()}</Text>
            <Text fw={500}>
              Received Total: ₹{order.receivedTotal?.toLocaleString()}
            </Text>
            <Text fw={500} color="red">
              Difference: ₹
              {(order.total - (order.receivedTotal || 0)).toLocaleString()}
            </Text>
          </Group>
        </Group>
      </Stack>
    </Modal>
  );

  const handleNewOrderClick = () => {
    setSelectedSupplierId("");
    setOrderItems([]);
    setActiveStep(0);
    open();
  };

  const startEditing = (item: OrderItem) => {
    setEditingItemId(item.productId);
    setEditedQuantity(item.quantity);
  };

  const saveEditing = () => {
    if (!editingItemId) return;
    setOrderItems((prev) =>
      prev.map((item) =>
        item.productId === editingItemId
          ? { ...item, quantity: editedQuantity }
          : item
      )
    );
    setEditingItemId(null);
  };

  const cancelEditing = () => {
    setEditingItemId(null);
  };

  const showNotification = (message: string, type: "success" | "error") => {
    setNotification({ show: true, message, type });
    setTimeout(
      () => setNotification((prev) => ({ ...prev, show: false })),
      5000
    );
  };

  const generateSuggestedOrder = (supplierId: string): OrderItem[] => {
    const supplier = suppliers?.find((s) => s.id === supplierId);
    if (!supplier) return [];
    return supplier.products
      .filter((product) => product.currentStock < product.minStockLevel)
      .map((product) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: product.minStockLevel - product.currentStock,
        sku: product.sku,
      }));
  };

  const handleAddItem = () => {
    const supplier = suppliers?.find((s) => s.id === selectedSupplierId);
    const product = supplier?.products.find((p) => p.id === selectedProductId);

    if (!product) return;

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
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity,
          sku: product.sku,
        },
      ]);
    }

    setSelectedProductId("");
    setQuantity(1);
  };

  const handleRemoveItem = (productId: string) => {
    setOrderItems(orderItems.filter((item) => item.productId !== productId));
  };

  const handleCreateOrder = () => {
    setLoading(true);
    try {
      const supplier = suppliers?.find((s) => s.id === selectedSupplierId);
      if (!supplier) throw new Error("Supplier not found");

      const newOrder: Order = {
        id: `ORD-${Date.now()}`,
        supplierId: selectedSupplierId,
        supplierName: supplier.name,
        supplierEmail: supplier.email,
        items: orderItems,
        total: orderItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
        status: "draft",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCurrentOrder(newOrder);
      close();
      setOrderItems([]);
      setSelectedSupplierId("");
      showNotification("Order created successfully!", "success");
    } catch (error) {
      showNotification(
        "Failed to create order: " + (error as Error).message,
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const sendOrderToSupplier = (orderId: string) => {
    setLoading(true);
    setTimeout(() => {
      try {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId
              ? { ...order, status: "ordered", updatedAt: new Date() }
              : order
          )
        );
        const order = orders.find((o) => o.id === orderId);
        console.log(`Email sent to ${order?.supplierEmail} with order details`);
        showNotification("Order sent to supplier!", "success");
      } catch (error) {
        showNotification("Failed to send order", "error");
      } finally {
        setLoading(false);
      }
    }, 1500);
  };

  const handleReceiveOrder = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      setCurrentOrder(order);
      openConfirm();
    }
  };

  const handleViewAudit = (order: Order) => {
    setCurrentOrder(order);
    openAudit();
  };

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "draft":
        return "blue";
      case "ordered":
        return "yellow";
      case "received":
        return "green";
      case "cancelled":
        return "red";
      default:
        return "gray";
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const OrderPreviewModal = ({ order }: { order: Order }) => {
    return (
      <Stack gap="md">
        <Text size="lg" fw={500}>
          Order Preview
        </Text>
        <Text>Supplier: {order.supplierName}</Text>
        <Text>Email: {order.supplierEmail}</Text>

        <Table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.productId}>
                <td>
                  {item.name} ({item.sku})
                </td>
                <td>{item.quantity}</td>
                <td>₹{item.price.toLocaleString()}</td>
                <td>₹{(item.price * item.quantity).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        <Text fw={500} ta="right">
          Order Total: ₹{order.total.toLocaleString()}
        </Text>

        <Group justify="flex-end">
          <Button onClick={closeMailPreview}>Close</Button>
          <Button
            onClick={() => {
              sendOrderToSupplier(order.id);
              closeMailPreview();
            }}
            leftSection={<IconMail size={16} />}
          >
            Confirm and Send
          </Button>
        </Group>
      </Stack>
    );
  };

  const selectedSupplier = suppliers?.find((s) => s.id === selectedSupplierId);
  const selectedProduct = selectedSupplier?.products.find(
    (p) => p.id === selectedProductId
  );

  return (
    <Container size="xl" py="xl" className="min-h-screen">
      <LoadingOverlay visible={loading} overlayProps={{ blur: 2 }} />

      {notification.show && (
        <Box className="fixed top-4 right-4 z-50 w-80">
          <Notification
            color={notification.type === "success" ? "teal" : "red"}
            icon={
              notification.type === "success" ? (
                <IconCheck size="1.1rem" />
              ) : (
                <IconX size="1.1rem" />
              )
            }
            onClose={() =>
              setNotification((prev) => ({ ...prev, show: false }))
            }
            withBorder
          >
            {notification.message}
          </Notification>
        </Box>
      )}

      <Group justify="space-between" mb="xl">
        <div>
          <Title order={2} className="text-2xl font-semibold text-gray-800">
            Order Management
          </Title>
          <Text size="sm" c="dimmed">
            Manage weekly supplier orders and inventory
          </Text>
        </div>
        <Button
          leftSection={<IconPlus size={18} />}
          onClick={handleNewOrderClick}
          variant="gradient"
          gradient={{ from: "indigo", to: "cyan" }}
          className="shadow-md"
        >
          New Order
        </Button>
      </Group>

      <Card withBorder shadow="sm" radius="md" className="mb-6">
        <Group justify="space-between" mb="md">
          <Title order={3} size="h4" className="text-gray-700">
            Recent Orders
          </Title>
          <Text size="sm" c="dimmed">
            {orders.length} total orders
          </Text>
        </Group>

        {orders.length === 0 ? (
          <Card withBorder p="xl" className="text-center">
            <IconShoppingCart
              size={48}
              className="mx-auto text-gray-400 mb-4"
            />
            <Title order={3} mb="sm" c="dimmed" size="h5">
              No Orders Yet
            </Title>
            <Text mb="xl" className="text-gray-500" size="sm">
              Create your first purchase order to replenish inventory
            </Text>
            <Button
              onClick={handleNewOrderClick}
              leftSection={<IconPlus size={16} />}
            >
              Create Order
            </Button>
          </Card>
        ) : (
          <Table striped highlightOnHover>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Supplier</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="font-medium">{order.id}</td>
                  <td>{order.supplierName}</td>
                  <td>{order.items.length} items</td>
                  <td>₹{order.total.toLocaleString()}</td>
                  <td>
                    <Badge
                      color={getStatusColor(order.status)}
                      variant="light"
                      className="capitalize"
                    >
                      {order.status}
                    </Badge>
                  </td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>
                    <Group gap="xs">
                      {order.status === "draft" && (
                        <>
                          <ActionIcon
                            color="blue"
                            variant="light"
                            onClick={() => {
                              setCurrentOrder(order);
                              openMailPreview();
                            }}
                            title="Preview and Send"
                          >
                            <IconMail size={16} />
                          </ActionIcon>
                          <ActionIcon
                            color="gray"
                            variant="light"
                            title="Edit Order"
                            onClick={() => {
                              setSelectedSupplierId(order.supplierId);
                              setOrderItems(order.items);
                              setActiveStep(1);
                              open();
                            }}
                          >
                            <IconEdit size={16} />
                          </ActionIcon>
                        </>
                      )}
                      {order.status === "ordered" && (
                        <ActionIcon
                          color="green"
                          variant="light"
                          onClick={() => handleReceiveOrder(order.id)}
                          title="Mark as Received"
                        >
                          <IconCheck size={16} />
                        </ActionIcon>
                      )}
                      <ActionIcon
                        color="gray"
                        variant="light"
                        title="View Audit"
                        onClick={() => handleViewAudit(order)}
                      >
                        <IconClipboardCheck size={16} />
                      </ActionIcon>
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Modal
        opened={opened}
        onClose={close}
        title={<Title order={3}>Create New Order</Title>}
        size="xl"
        overlayProps={{ blur: 3 }}
      >
        <Stepper active={activeStep} onStepClick={setActiveStep} mb="xl">
          <Stepper.Step label="Select Supplier" />
          <Stepper.Step label="Add Products" />
          <Stepper.Step label="Review Order" />
        </Stepper>

        {activeStep === 0 && (
          <Stack gap="md">
            <Select
              label="Select Supplier"
              placeholder="Choose a supplier"
              data={suppliers?.map((supplier) => ({
                value: supplier.id,
                label: supplier.name,
              }))}
              value={selectedSupplierId}
              onChange={(value) => setSelectedSupplierId(value || "")}
              required
            />
            <Group justify="flex-end">
              <Button
                onClick={() => setActiveStep(1)}
                disabled={!selectedSupplierId}
              >
                Continue
              </Button>
            </Group>
          </Stack>
        )}

        {activeStep === 1 && (
          <Stack gap="md">
            <Group align="flex-end" grow>
              <Select
                label="Select Product"
                placeholder="Choose a product"
                data={
                  selectedSupplier?.products.map((product) => ({
                    value: product.id,
                    label: `${product.name} (${product.sku}) - Stock: ${product.currentStock}/${product.minStockLevel}`,
                  })) || []
                }
                value={selectedProductId}
                onChange={(value) => setSelectedProductId(value || "")}
              />
              <NumberInput
                label="Quantity"
                min={1}
                value={quantity}
                onChange={(value) => setQuantity(Number(value))}
              />
              <Button
                onClick={handleAddItem}
                disabled={!selectedProductId}
                variant="outline"
              >
                Add Item
              </Button>
            </Group>

            <Button
              variant="light"
              onClick={() => {
                const suggestedItems =
                  generateSuggestedOrder(selectedSupplierId);
                setOrderItems(suggestedItems);
              }}
            >
              Generate Suggested Order
            </Button>

            {orderItems.length > 0 && (
              <Box>
                <Text fw={500} mb="sm">
                  Current Items
                </Text>
                <Table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Total</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderItems.map((item) => (
                      <tr key={item.productId}>
                        <td>{item.name}</td>
                        <td>{item.sku}</td>
                        <td>₹{item.price.toLocaleString()}</td>
                        <td>
                          {editingItemId === item.productId ? (
                            <NumberInput
                              value={editedQuantity}
                              onChange={(value) =>
                                setEditedQuantity(Number(value))
                              }
                              min={1}
                            />
                          ) : (
                            item.quantity
                          )}
                        </td>
                        <td>
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </td>
                        <td>
                          {editingItemId === item.productId ? (
                            <Group gap="xs">
                              <ActionIcon
                                color="green"
                                variant="light"
                                onClick={saveEditing}
                              >
                                <IconCheck size={16} />
                              </ActionIcon>
                              <ActionIcon
                                color="red"
                                variant="light"
                                onClick={cancelEditing}
                              >
                                <IconX size={16} />
                              </ActionIcon>
                            </Group>
                          ) : (
                            <Group gap="xs">
                              <ActionIcon
                                variant="light"
                                onClick={() => startEditing(item)}
                              >
                                <IconEdit size={16} />
                              </ActionIcon>
                              <ActionIcon
                                color="red"
                                variant="light"
                                onClick={() => handleRemoveItem(item.productId)}
                              >
                                <IconX size={16} />
                              </ActionIcon>
                            </Group>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Box>
            )}

            <Group justify="space-between">
              <Button variant="default" onClick={() => setActiveStep(0)}>
                Back
              </Button>
              <Button
                onClick={() => setActiveStep(2)}
                disabled={orderItems.length === 0}
              >
                Review Order
              </Button>
            </Group>
          </Stack>
        )}

        {activeStep === 2 && (
          <Stack gap="md">
            <Paper withBorder p="md">
              <Group justify="space-between" mb="sm">
                <Text fw={500}>Supplier:</Text>
                <Text>{selectedSupplier?.name}</Text>
              </Group>
              <Group justify="space-between">
                <Text fw={500}>Contact:</Text>
                <Text>{selectedSupplier?.email}</Text>
              </Group>
            </Paper>

            <Text fw={500}>Order Items:</Text>
            <Table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {orderItems.map((item) => (
                  <tr key={item.productId}>
                    <td>{item.name}</td>
                    <td>{item.sku}</td>
                    <td>₹{item.price.toLocaleString()}</td>
                    <td>{item.quantity}</td>
                    <td>₹{(item.price * item.quantity).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <Text fw={500} ta="right">
              Order Total: ₹
              {orderItems
                .reduce((sum, item) => sum + item.price * item.quantity, 0)
                .toLocaleString()}
            </Text>

            <Group justify="space-between">
              <Button variant="default" onClick={() => setActiveStep(1)}>
                Back
              </Button>
              <Button onClick={handleCreateOrder}>Confirm Order</Button>
            </Group>
          </Stack>
        )}
      </Modal>

      <Modal
        opened={mailPreviewOpened}
        onClose={closeMailPreview}
        title="Order Preview"
        size="xl"
      >
        {currentOrder && <OrderPreviewModal order={currentOrder} />}
      </Modal>

      <Modal
        opened={confirmOpened}
        onClose={closeConfirm}
        title="Confirm Order Receipt"
        size="xl"
      >
        {currentOrder && (
          <OrderConfirmationModal
            order={currentOrder}
            onConfirm={confirmReceipt}
            onCancel={closeConfirm}
          />
        )}
      </Modal>

      {currentOrder && <AuditModal order={currentOrder} />}
    </Container>
  );
};

export default Orderman;
function dispatch(arg0: any): any {
  throw new Error("Function not implemented.");
}
