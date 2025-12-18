import React, { useState, useEffect, useMemo } from "react";
import {
  TextInput,
  Button,
  Card,
  Title,
  Text,
  Group,
  ActionIcon,
  NumberInput,
  Radio,
  Table,
  Modal,
  Badge,
  Autocomplete,
  Box,
  LoadingOverlay,
  Paper,
  Stack,
  Divider,
  Tabs,
  Flex,
  SimpleGrid,
  ScrollArea,
  Tooltip,
  Menu,
  Pagination,
  Grid,
  Select,
} from "@mantine/core";
import {
  IconSearch,
  IconPlus,
  IconTrash,
  IconCreditCard,
  IconCash,
  IconReceipt,
  IconUserSearch,
  IconEdit,
  IconHistory,
  IconAlertCircle,
  IconX,
  IconFileExport,
  IconChevronDown,
  IconPrinter,
  IconCheck,
  IconCurrencyRupee,
  IconArrowLeft,
} from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import { useDispatch, useSelector } from "react-redux";
import { fetchBuisnessProducts } from "../Slices/ProductSlice";
import { RootState, AppDispatch } from "../store";
import {
  createSale,
  fetchSalesByBusinessId,
  cancelSale,
  recordPayment,
  updateSale,
} from "../Slices/saleSlice";
import { SaleResponse } from "../Services/types";
import {
  errorNotification,
  SuccesNotification,
} from "../Services/Notificationserve";
import { DatePickerInput } from "@mantine/dates";
import { format } from "date-fns";

interface Product {
  id: string;
  productName: string;
  price: number;
  currentStock: number;
  cogs: number;
  code?: string;
}

interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
}

interface CartItem extends Product {
  quantity: number;
}

const Bill = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading: productsLoading } = useSelector(
    (state: RootState) => state.Product
  );
  const { sales, loading: salesLoading } = useSelector(
    (state: RootState) => state.sales
  );

  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CREDIT">("CASH");
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [
    invoiceModalOpened,
    { open: openInvoiceModal, close: closeInvoiceModal },
  ] = useDisclosure(false);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [dueDate, setDueDate] = useState<Date | null>(
    new Date(new Date().setDate(new Date().getDate() + 15))
  );
  const [activeTab, setActiveTab] = useState<string>("today");
  const [editSale, setEditSale] = useState<SaleResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string | null>(
    null
  );
  const [deleteConfirmOpened, setDeleteConfirmOpened] = useState(false);
  const [saleToDelete, setSaleToDelete] = useState<string | null>(null);

  const user = useSelector((state: any) => state.user);
  const businessId = user.profileid;

  useEffect(() => {
    if (businessId) {
      dispatch(fetchBuisnessProducts(businessId));
      dispatch(fetchSalesByBusinessId(businessId));
    }
  }, [dispatch, businessId]);

  // Filter products based on search term (only in-stock items)
  const filteredProducts = useMemo(() => {
    return products
      .filter((product: Product) => {
        const matchesName = product.productName
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
        const matchesCode = product.code
          ? product.code.toLowerCase().includes(searchTerm.toLowerCase())
          : false;
        return (matchesName || matchesCode) && product.currentStock > 0;
      })
      .sort((a: Product, b: Product) =>
        a.productName.localeCompare(b.productName)
      );
  }, [products, searchTerm]);

  // Filter sales for today only
  const todaysSales = useMemo(() => {
    return sales.filter(
      (sale) =>
        new Date(sale.saleDate).toDateString() === new Date().toDateString()
    );
  }, [sales]);

  // Calculate sales statistics
  const salesStats = useMemo(() => {
    return todaysSales.reduce(
      (acc, sale) => {
        acc.totalSales += sale.totalRevenue;
        acc.totalProfit += sale.profitLoss;

        if (sale.paymentStatus === "PAID") {
          acc.totalPaid += sale.totalRevenue;
        } else if (sale.paymentStatus === "UNPAID") {
          acc.totalUnpaid += sale.customerInfo?.dueAmount || sale.totalRevenue;
        } else if (sale.paymentStatus === "PARTIAL") {
          acc.totalPaid +=
            sale.totalRevenue - (sale.customerInfo?.dueAmount || 0);
          acc.totalUnpaid += sale.customerInfo?.dueAmount || 0;
        }

        return acc;
      },
      {
        totalSales: 0,
        totalProfit: 0,
        totalPaid: 0,
        totalUnpaid: 0,
        totalItemsSold: todaysSales.reduce(
          (sum, sale) =>
            sum +
            sale.products.reduce(
              (productSum, product) => productSum + product.quantitySold,
              0
            ),
          0
        ),
      }
    );
  }, [todaysSales]);

  // Filter sales based on payment status
  const filteredSales = useMemo(() => {
    let result = [...todaysSales];
    if (paymentStatusFilter) {
      result = result.filter(
        (sale) => sale.paymentStatus === paymentStatusFilter
      );
    }
    return result;
  }, [todaysSales, paymentStatusFilter]);

  // Paginated sales
  const paginatedSales = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredSales.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSales, currentPage, itemsPerPage]);

  // Add product to cart
  const addToCart = (product: Product) => {
    if (product.currentStock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.currentStock) return prev;
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setSearchTerm(""); // Clear search after adding to cart
  };

  // Update product quantity in cart
  const updateQuantity = (id: string, value: number) => {
    if (value < 1) return;
    const product = products.find((p) => p.id === id);
    if (product && value > product.currentStock) value = product.currentStock;

    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: value } : item))
    );
  };

  // Remove product from cart
  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Calculate cart total
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Handle customer selection
  const handleCustomerSelect = (customerName: string) => {
    const customer = customers.find((c) => c.name === customerName);
    if (customer) {
      setCustomerInfo(customer);
      setShowCustomerForm(true);
    }
  };

  // Process the sale
  const processSale = async () => {
    if (paymentMethod === "CREDIT" && !customerInfo.name) {
      setShowCustomerForm(true);
      return;
    }

    setIsProcessing(true);
    try {
      const saleData = {
        businessId,
        products: cart.map((item) => ({
          productId: item.id,
          name: item.productName,
          quantitySold: item.quantity,
          sellingPrice: item.price,
          purchasePrice: item.cogs || 0,
        })),
        paymentStatus: paymentMethod === "CASH" ? "PAID" : "UNPAID",
        saleDate: new Date().toISOString(),
        customerInfo:
          paymentMethod === "CREDIT" || customerInfo.name
            ? {
                customerName: customerInfo.name,
                customerPhone: customerInfo.phone,
                customerEmail: customerInfo.email,
                customerAddress: customerInfo.address,
                dueAmount: paymentMethod === "CASH" ? 0 : total,
              }
            : null,
        paymentDueDate:
          paymentMethod === "CREDIT" ? dueDate?.toISOString() : undefined,
      };

      await dispatch(createSale(saleData as any)).unwrap();
      SuccesNotification("Sale completed!", "Sale recorded successfully");
      await dispatch(fetchBuisnessProducts(businessId));
      resetForm();
      closeInvoiceModal();
    } catch (error: any) {
      errorNotification(
        "Sale failed",
        error.message || "Failed to record sale"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Update sale
  const handleUpdateSale = async () => {
    if (!editSale) return;

    setIsProcessing(true);
    try {
      const updatedSale = {
        saleId: editSale.saleId,
        businessId: editSale.businessId,
        products: editSale.products.map((product) => ({
          productId: product.productId,
          name: product.name,
          quantitySold: Number(product.quantitySold),
          sellingPrice: Number(product.sellingPrice),
          purchasePrice: Number(product.purchasePrice),
        })),
        paymentStatus: editSale.paymentStatus,
        saleDate: editSale.saleDate,
        customerInfo: editSale.customerInfo
          ? {
              customerName: editSale.customerInfo.customerName,
              customerPhone: editSale.customerInfo.customerPhone,
              customerEmail: editSale.customerInfo.customerEmail,
              customerAddress: editSale.customerInfo.customerAddress,
              dueAmount: Number(editSale.customerInfo.dueAmount || 0),
            }
          : null,
        paymentDueDate: editSale.paymentDueDate,
        totalRevenue: editSale.products.reduce(
          (sum, product) =>
            sum + Number(product.sellingPrice) * Number(product.quantitySold),
          0
        ),
        totalCost: editSale.products.reduce(
          (sum, product) =>
            sum + Number(product.purchasePrice) * Number(product.quantitySold),
          0
        ),
        profitLoss: editSale.products.reduce(
          (sum, product) =>
            sum +
            (Number(product.sellingPrice) - Number(product.purchasePrice)) *
              Number(product.quantitySold),
          0
        ),
      };

      await dispatch(
        updateSale({ saleId: editSale.saleId, updatedSale })
      ).unwrap();
      SuccesNotification("Sale updated!", "Sale updated successfully");
      await dispatch(fetchSalesByBusinessId(businessId));
      setEditSale(null);
    } catch (error: any) {
      errorNotification(
        "Update failed",
        error.message || "Failed to update sale"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Record payment for unpaid sale
  const handleRecordPayment = async (saleId: string) => {
    setIsProcessing(true);
    try {
      const paymentRecord = {
        paymentDate: new Date().toISOString(),
        amount: total,
        paymentMethod: paymentMethod,
        notes: `Payment recorded for sale ${saleId}`,
      };

      await dispatch(recordPayment({ saleId, paymentRecord })).unwrap();
      SuccesNotification("Payment recorded!", "Payment successfully recorded");
      await dispatch(fetchSalesByBusinessId(businessId));
      setEditSale(null);
    } catch (error: any) {
      errorNotification(
        "Payment failed",
        error.message || "Failed to record payment"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Confirm sale deletion
  const confirmDeleteSale = async () => {
    if (!saleToDelete) return;

    setIsProcessing(true);
    try {
      await dispatch(cancelSale(saleToDelete)).unwrap();
      SuccesNotification("Sale cancelled!", "Sale successfully cancelled");
      await dispatch(fetchSalesByBusinessId(businessId));
      setDeleteConfirmOpened(false);
      setSaleToDelete(null);
    } catch (error: any) {
      errorNotification(
        "Cancellation failed",
        error.message || "Failed to cancel sale"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setCart([]);
    setCustomerInfo({
      name: "",
      phone: "",
      email: "",
      address: "",
    });
    setPaymentMethod("CASH");
    setShowCustomerForm(false);
    setCustomerSearch("");
    setDueDate(new Date(new Date().setDate(new Date().getDate() + 15)));
  };

  // Sample customers data
  const customers: Customer[] = [
    {
      id: 1,
      name: "John Doe",
      phone: "9876543210",
      email: "john@example.com",
      address: "123 Main St",
    },
    {
      id: 2,
      name: "Jane Smith",
      phone: "9876543211",
      email: "jane@example.com",
      address: "456 Oak Ave",
    },
  ];

  // Format date
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd MMM yyyy, hh:mm a");
  };

  // Handle edit sale changes
  const handleEditSaleChange = (field: string, value: any) => {
    if (!editSale) return;

    if (field.startsWith("products.")) {
      const [_, index, prop] = field.split(".");
      const updatedProducts = [...editSale.products];
      updatedProducts[parseInt(index)] = {
        ...updatedProducts[parseInt(index)],
        [prop]: value,
      };
      setEditSale({
        ...editSale,
        products: updatedProducts,
        totalRevenue: updatedProducts.reduce(
          (sum, item) =>
            sum + Number(item.sellingPrice) * Number(item.quantitySold),
          0
        ),
        totalCost: updatedProducts.reduce(
          (sum, item) =>
            sum + Number(item.purchasePrice) * Number(item.quantitySold),
          0
        ),
        profitLoss: updatedProducts.reduce(
          (sum, item) =>
            sum +
            (Number(item.sellingPrice) - Number(item.purchasePrice)) *
              Number(item.quantitySold),
          0
        ),
      });
    } else if (field.startsWith("customerInfo.")) {
      const prop = field.split(".")[1];
      setEditSale({
        ...editSale,
        customerInfo: editSale.customerInfo
          ? {
              ...editSale.customerInfo,
              [prop]: value,
            }
          : null,
      });
    } else {
      setEditSale({
        ...editSale,
        [field]: value,
      });
    }
  };

  // Get payment status badge
  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return (
          <Badge
            color="green"
            variant="light"
            leftSection={<IconCheck size={12} />}
          >
            Paid
          </Badge>
        );
      case "UNPAID":
        return (
          <Badge color="red" variant="light">
            Unpaid
          </Badge>
        );
      case "PARTIAL":
        return (
          <Badge color="yellow" variant="light">
            Partial
          </Badge>
        );
      default:
        return (
          <Badge color="gray" variant="light">
            Unknown
          </Badge>
        );
    }
  };

  return (
    <Box p="md" className="font-['poppins']">
      <Title order={2} mb="md">
        Bill Dashboard
      </Title>

      {editSale ? (
        <Box>
          <Button
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
            onClick={() => setEditSale(null)}
            mb="md"
          >
            Back to Sales
          </Button>

          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Title order={3} mb="md">
              Edit Sale #{editSale.saleId.substring(0, 8)}...
            </Title>

            <Grid>
              <Grid.Col span={6}>
                <Text fw={500}>Sale Date:</Text>
                <Text>{formatDate(editSale.saleDate)}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text fw={500}>Status:</Text>
                <Badge
                  color={
                    editSale.paymentStatus === "PAID"
                      ? "green"
                      : editSale.paymentStatus === "PARTIAL"
                      ? "yellow"
                      : "red"
                  }
                >
                  {editSale.paymentStatus}
                </Badge>
              </Grid.Col>
            </Grid>

            {editSale.customerInfo && editSale.paymentStatus !== "PAID" && (
              <Box mt="md">
                <Title order={5} mb="sm">
                  Customer Information
                </Title>
                <Grid>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Customer Name"
                      value={editSale.customerInfo.customerName || ""}
                      onChange={(e) =>
                        handleEditSaleChange(
                          "customerInfo.customerName",
                          e.target.value
                        )
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Phone"
                      value={editSale.customerInfo.customerPhone || ""}
                      onChange={(e) =>
                        handleEditSaleChange(
                          "customerInfo.customerPhone",
                          e.target.value
                        )
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Email"
                      value={editSale.customerInfo.customerEmail || ""}
                      onChange={(e) =>
                        handleEditSaleChange(
                          "customerInfo.customerEmail",
                          e.target.value
                        )
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <NumberInput
                      label="Due Amount"
                      value={editSale.customerInfo.dueAmount || 0}
                      onChange={(value) =>
                        handleEditSaleChange(
                          "customerInfo.dueAmount",
                          Number(value)
                        )
                      }
                    />
                  </Grid.Col>
                </Grid>
              </Box>
            )}

            <Box mt="md">
              <Title order={5} mb="sm">
                Products
              </Title>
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
                  {editSale.products.map((product, index) => (
                    <Table.Tr key={`${product.productId}-${index}`}>
                      <Table.Td>{product.name}</Table.Td>
                      <Table.Td>
                        <NumberInput
                          value={Number(product.sellingPrice)}
                          onChange={(value) =>
                            handleEditSaleChange(
                              `products.${index}.sellingPrice`,
                              value
                            )
                          }
                          min={0}
                          disabled={editSale.paymentStatus === "PAID"}
                        />
                      </Table.Td>
                      <Table.Td>
                        <NumberInput
                          value={Number(product.quantitySold)}
                          onChange={(value) =>
                            handleEditSaleChange(
                              `products.${index}.quantitySold`,
                              value
                            )
                          }
                          min={1}
                        />
                      </Table.Td>
                      <Table.Td>
                        ₹
                        {(
                          Number(product.sellingPrice) *
                          Number(product.quantitySold)
                        ).toFixed(2)}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Box>

            <Divider my="md" />

            <Grid>
              <Grid.Col span={4}>
                <Text fw={500}>Total Revenue:</Text>
                <Text>₹{editSale.totalRevenue.toFixed(2)}</Text>
              </Grid.Col>
              <Grid.Col span={4}>
                <Text fw={500}>Total Cost:</Text>
                <Text>₹{editSale.totalCost.toFixed(2)}</Text>
              </Grid.Col>
              <Grid.Col span={4}>
                <Text fw={500}>Profit/Loss:</Text>
                <Text color={editSale.profitLoss >= 0 ? "green" : "red"}>
                  ₹{editSale.profitLoss.toFixed(2)}
                </Text>
              </Grid.Col>
            </Grid>

            <Group justify="space-between" mt="xl">
              {editSale.paymentStatus !== "PAID" && (
                <Button
                  variant="light"
                  color="red"
                  onClick={() => {
                    setSaleToDelete(editSale.saleId);
                    setDeleteConfirmOpened(true);
                  }}
                >
                  Cancel Sale
                </Button>
              )}
              <Group>
                <Button variant="outline" onClick={() => setEditSale(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateSale}>Save Changes</Button>
              </Group>
            </Group>
          </Card>
        </Box>
      ) : (
        <Tabs
          value={activeTab}
          onChange={(value) => setActiveTab(value || "today")}
        >
          <Tabs.List>
            <Tabs.Tab value="new" leftSection={<IconPlus size={16} />}>
              New Sale
            </Tabs.Tab>
            <Tabs.Tab value="today" leftSection={<IconHistory size={16} />}>
              Today's Sales
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="new">
            <Box mt="md">
              <Card shadow="sm" padding="lg" radius="md" withBorder>
                {/* Product Search Bar */}
                <Group justify="space-between" mb="md">
                  <Title order={4}>New Sale</Title>
                  <TextInput
                    placeholder="Search products by name or code..."
                    leftSection={<IconSearch size={16} />}
                    rightSection={
                      searchTerm && (
                        <ActionIcon onClick={() => setSearchTerm("")}>
                          <IconX size={16} />
                        </ActionIcon>
                      )
                    }
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    size="md"
                    style={{ width: "100%", maxWidth: "500px" }}
                  />
                </Group>

                {/* Search Results */}
                {searchTerm && (
                  <Paper withBorder p="sm" mb="md" shadow="sm">
                    <Title order={5} mb="sm">
                      Available Products
                    </Title>
                    {filteredProducts.length === 0 ? (
                      <Text c="dimmed" ta="center" py="md">
                        No products found
                      </Text>
                    ) : (
                      <SimpleGrid
                        cols={{ base: 2, sm: 3, md: 4, lg: 5 }}
                        spacing="md"
                      >
                        {filteredProducts.map((product: Product) => (
                          <Paper
                            key={product.id}
                            p="sm"
                            withBorder
                            radius="md"
                            shadow="xs"
                            style={{ cursor: "pointer" }}
                            onClick={() => addToCart(product)}
                          >
                            <Text fw={500} truncate>
                              {product.productName}
                            </Text>
                            <Text c="dimmed" size="sm">
                              ₹{product.price.toFixed(2)}
                            </Text>
                            <Badge color="green" variant="light">
                              In Stock: {product.currentStock}
                            </Badge>
                          </Paper>
                        ))}
                      </SimpleGrid>
                    )}
                  </Paper>
                )}

                <Flex gap="md" direction={{ base: "column", md: "row" }}>
                  {/* Cart Section */}
                  <Box style={{ flex: 1 }}>
                    <Paper withBorder p="sm" shadow="sm">
                      <Group justify="space-between" mb="md">
                        <Title order={5}>Order Summary</Title>
                        <Text fw={500}>{cart.length} items</Text>
                      </Group>

                      {cart.length === 0 ? (
                        <Text c="dimmed" ta="center" py="md">
                          Your cart is empty
                        </Text>
                      ) : (
                        <>
                          <ScrollArea h={300} mb="md">
                            <Table>
                              <Table.Thead>
                                <Table.Tr>
                                  <Table.Th>Product</Table.Th>
                                  <Table.Th>Price</Table.Th>
                                  <Table.Th>Qty</Table.Th>
                                  <Table.Th>Total</Table.Th>
                                  <Table.Th>Action</Table.Th>
                                </Table.Tr>
                              </Table.Thead>
                              <Table.Tbody>
                                {cart.map((item) => (
                                  <Table.Tr key={item.id}>
                                    <Table.Td>{item.productName}</Table.Td>
                                    <Table.Td>
                                      ₹{item.price.toFixed(2)}
                                    </Table.Td>
                                    <Table.Td>
                                      <NumberInput
                                        value={item.quantity}
                                        onChange={(value) =>
                                          updateQuantity(item.id, Number(value))
                                        }
                                        min={1}
                                        max={item.currentStock}
                                        size="xs"
                                        style={{ width: "70px" }}
                                      />
                                    </Table.Td>
                                    <Table.Td>
                                      ₹{(item.price * item.quantity).toFixed(2)}
                                    </Table.Td>
                                    <Table.Td>
                                      <ActionIcon
                                        variant="light"
                                        color="red"
                                        onClick={() => removeFromCart(item.id)}
                                      >
                                        <IconTrash size={16} />
                                      </ActionIcon>
                                    </Table.Td>
                                  </Table.Tr>
                                ))}
                              </Table.Tbody>
                            </Table>
                          </ScrollArea>

                          <Divider my="sm" />

                          <Group justify="space-between" mb="md">
                            <Text fw={500}>Subtotal:</Text>
                            <Text fw={700}>₹{total.toFixed(2)}</Text>
                          </Group>

                          <Radio.Group
                            value={paymentMethod}
                            onChange={(value) =>
                              setPaymentMethod(value as "CASH" | "CREDIT")
                            }
                            name="paymentMethod"
                            mb="md"
                          >
                            <Group>
                              <Radio value="CASH" label="Cash" />
                              <Radio value="CREDIT" label="Credit" />
                            </Group>
                          </Radio.Group>

                          {paymentMethod === "CREDIT" && (
                            <Box mb="md">
                              <DatePickerInput
                                label="Due Date"
                                value={dueDate}
                                onChange={setDueDate}
                                minDate={new Date()}
                                clearable={false}
                              />
                            </Box>
                          )}

                          {(paymentMethod === "CREDIT" || showCustomerForm) && (
                            <Box mb="md">
                              <Text size="sm" fw={500} mb="xs">
                                Customer Information
                              </Text>
                              <Autocomplete
                                label="Customer"
                                placeholder="Search customer..."
                                data={customers.map((c) => c.name)}
                                value={customerSearch}
                                onChange={(value) => {
                                  setCustomerSearch(value);
                                  handleCustomerSelect(value);
                                }}
                                leftSection={<IconUserSearch size={16} />}
                                mb="xs"
                              />
                              <TextInput
                                label="Name"
                                value={customerInfo.name}
                                onChange={(e) =>
                                  setCustomerInfo({
                                    ...customerInfo,
                                    name: e.target.value,
                                  })
                                }
                                required
                                mb="xs"
                              />
                              <TextInput
                                label="Phone"
                                value={customerInfo.phone}
                                onChange={(e) =>
                                  setCustomerInfo({
                                    ...customerInfo,
                                    phone: e.target.value,
                                  })
                                }
                                required
                                mb="xs"
                              />
                              <TextInput
                                label="Email"
                                value={customerInfo.email}
                                onChange={(e) =>
                                  setCustomerInfo({
                                    ...customerInfo,
                                    email: e.target.value,
                                  })
                                }
                                mb="xs"
                              />
                              <TextInput
                                label="Address"
                                value={customerInfo.address}
                                onChange={(e) =>
                                  setCustomerInfo({
                                    ...customerInfo,
                                    address: e.target.value,
                                  })
                                }
                              />
                            </Box>
                          )}

                          <Button
                            fullWidth
                            size="md"
                            leftSection={<IconReceipt size={18} />}
                            onClick={() => {
                              if (cart.length > 0) openInvoiceModal();
                            }}
                            disabled={cart.length === 0}
                          >
                            Process Sale (₹{total.toFixed(2)})
                          </Button>
                        </>
                      )}
                    </Paper>
                  </Box>
                </Flex>
              </Card>
            </Box>
          </Tabs.Panel>

          {/* Today's Sales Panel */}
          <Tabs.Panel value="today">
            <Box mt="md">
              <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Flex justify="space-between" align="center" mb="md">
                  <Title order={4}>Today's Sales</Title>
                  <Group>
                    <Select
                      placeholder="Filter by status"
                      data={[
                        { value: "PAID", label: "Paid" },
                        { value: "UNPAID", label: "Unpaid" },
                        { value: "PARTIAL", label: "Partial" },
                      ]}
                      value={paymentStatusFilter}
                      onChange={setPaymentStatusFilter}
                      clearable
                    />
                    <Menu position="bottom-end">
                      <Menu.Target>
                        <Button
                          variant="outline"
                          color="gray"
                          leftSection={<IconFileExport size={16} />}
                          rightSection={<IconChevronDown size={16} />}
                        >
                          Export
                        </Button>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Item leftSection={<IconFileExport size={16} />}>
                          Export as CSV
                        </Menu.Item>
                        <Menu.Item leftSection={<IconFileExport size={16} />}>
                          Export as Excel
                        </Menu.Item>
                        <Menu.Item leftSection={<IconPrinter size={16} />}>
                          Print Report
                        </Menu.Item>
                      </Menu.Dropdown>
                    </Menu>
                  </Group>
                </Flex>

                {/* Sales Summary Cards */}
                <SimpleGrid
                  cols={{ base: 1, sm: 2, md: 4 }}
                  spacing="md"
                  mb="md"
                >
                  <Paper withBorder p="md" radius="md">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">
                        Total Sales
                      </Text>
                      <IconCurrencyRupee
                        size={20}
                        color="var(--mantine-color-blue-6)"
                      />
                    </Group>
                    <Text fw={700} size="xl">
                      ₹{salesStats.totalSales.toFixed(2)}
                    </Text>
                  </Paper>

                  <Paper withBorder p="md" radius="md">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">
                        Total Profit
                      </Text>
                      <IconCurrencyRupee
                        size={20}
                        color="var(--mantine-color-green-6)"
                      />
                    </Group>
                    <Text
                      fw={700}
                      size="xl"
                      c={salesStats.totalProfit >= 0 ? "green" : "red"}
                    >
                      ₹{salesStats.totalProfit.toFixed(2)}
                    </Text>
                  </Paper>

                  <Paper withBorder p="md" radius="md">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">
                        Total Paid
                      </Text>
                      <IconCurrencyRupee
                        size={20}
                        color="var(--mantine-color-green-6)"
                      />
                    </Group>
                    <Text fw={700} size="xl" c="green">
                      ₹{salesStats.totalPaid.toFixed(2)}
                    </Text>
                  </Paper>

                  <Paper withBorder p="md" radius="md">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">
                        Total Unpaid
                      </Text>
                      <IconCurrencyRupee
                        size={20}
                        color="var(--mantine-color-red-6)"
                      />
                    </Group>
                    <Text fw={700} size="xl" c="red">
                      ₹{salesStats.totalUnpaid.toFixed(2)}
                    </Text>
                  </Paper>
                </SimpleGrid>

                {filteredSales.length === 0 ? (
                  <Paper withBorder p="md" ta="center">
                    <Text c="dimmed">No sales recorded today</Text>
                  </Paper>
                ) : (
                  <>
                    <ScrollArea>
                      <Table striped highlightOnHover>
                        <Table.Thead>
                          <Table.Tr>
                            <Table.Th>#</Table.Th>
                            <Table.Th>Sale ID</Table.Th>
                            <Table.Th>Date</Table.Th>
                            <Table.Th>Customer</Table.Th>
                            <Table.Th>Items</Table.Th>
                            <Table.Th>Total</Table.Th>
                            <Table.Th>Profit</Table.Th>
                            <Table.Th>Status</Table.Th>
                            <Table.Th>Actions</Table.Th>
                          </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                          {paginatedSales.map((sale, index) => (
                            <Table.Tr key={sale.saleId}>
                              <Table.Td>
                                {(currentPage - 1) * itemsPerPage + index + 1}
                              </Table.Td>
                              <Table.Td>
                                <Text fw={500} c="blue.7">
                                  {sale.saleId.substring(0, 8)}...
                                </Text>
                              </Table.Td>
                              <Table.Td>
                                <Text size="sm">
                                  {formatDate(sale.saleDate)}
                                </Text>
                              </Table.Td>
                              <Table.Td>
                                {sale.customerInfo ? (
                                  <Stack gap={0}>
                                    <Text fw={500}>
                                      {sale.customerInfo.customerName}
                                    </Text>
                                    <Text size="xs" c="dimmed">
                                      {sale.customerInfo.customerPhone}
                                    </Text>
                                  </Stack>
                                ) : (
                                  <Text c="dimmed">Walk-in</Text>
                                )}
                              </Table.Td>
                              <Table.Td>
                                <Stack gap={0}>
                                  <Text>
                                    {sale.products?.length ?? 0} items
                                  </Text>
                                  <Text size="xs" c="dimmed" lineClamp={1}>
                                    {sale.products
                                      ?.map((p) => p.name)
                                      ?.join(", ") || "No products"}
                                  </Text>
                                </Stack>
                              </Table.Td>
                              <Table.Td>
                                <Text fw={500}>
                                  ₹{sale.totalRevenue.toFixed(2)}
                                </Text>
                              </Table.Td>
                              <Table.Td>
                                <Text
                                  fw={500}
                                  c={sale.profitLoss >= 0 ? "green.7" : "red.7"}
                                >
                                  ₹{sale.profitLoss.toFixed(2)}
                                </Text>
                              </Table.Td>
                              <Table.Td>
                                {getPaymentStatusBadge(sale.paymentStatus)}
                                {sale.paymentStatus === "UNPAID" && (
                                  <Text size="xs" c="red">
                                    Due: ₹
                                    {sale.customerInfo?.dueAmount?.toFixed(2) ||
                                      sale.totalRevenue.toFixed(2)}
                                  </Text>
                                )}
                                {sale.paymentStatus === "PARTIAL" && (
                                  <Text size="xs" c="orange">
                                    Due: ₹
                                    {sale.customerInfo?.dueAmount?.toFixed(2)}
                                  </Text>
                                )}
                              </Table.Td>
                              <Table.Td>
                                <Group gap={4} wrap="nowrap">
                                  <Tooltip label="Edit">
                                    <ActionIcon
                                      variant="subtle"
                                      color="blue"
                                      onClick={() => {
                                        setEditSale(sale);
                                      }}
                                    >
                                      <IconEdit size={16} />
                                    </ActionIcon>
                                  </Tooltip>
                                  <Tooltip label="Delete">
                                    <ActionIcon
                                      variant="subtle"
                                      color="red"
                                      onClick={() => {
                                        setSaleToDelete(sale.saleId);
                                        setDeleteConfirmOpened(true);
                                      }}
                                    >
                                      <IconTrash size={16} />
                                    </ActionIcon>
                                  </Tooltip>
                                </Group>
                              </Table.Td>
                            </Table.Tr>
                          ))}
                        </Table.Tbody>
                      </Table>
                    </ScrollArea>

                    <Flex justify="space-between" align="center" mt="md">
                      <Select
                        value={itemsPerPage.toString()}
                        onChange={(value) => setItemsPerPage(Number(value))}
                        data={[
                          { value: "5", label: "5 per page" },
                          { value: "10", label: "10 per page" },
                          { value: "20", label: "20 per page" },
                          { value: "50", label: "50 per page" },
                        ]}
                        style={{ width: "150px" }}
                      />
                      <Pagination
                        value={currentPage}
                        onChange={setCurrentPage}
                        total={Math.ceil(filteredSales.length / itemsPerPage)}
                      />
                    </Flex>
                  </>
                )}
              </Card>
            </Box>
          </Tabs.Panel>
        </Tabs>
      )}

      {/* Invoice Modal */}
      <Modal
        opened={invoiceModalOpened}
        onClose={closeInvoiceModal}
        title="Confirm Sale"
        size="lg"
        zIndex={99999}
      >
        <LoadingOverlay visible={isProcessing} />
        <Box>
          <Text size="sm" mb="md">
            Please review the sale details before confirming:
          </Text>

          <Box mb="md">
            <Text fw={500}>Products:</Text>
            {cart.map((item) => (
              <Text key={item.id} size="sm">
                {item.productName} × {item.quantity} @ ₹{item.price.toFixed(2)}{" "}
                = ₹{(item.price * item.quantity).toFixed(2)}
              </Text>
            ))}
          </Box>

          <Divider my="sm" />

          <Group justify="space-between" mb="md">
            <Text fw={500}>Total Amount:</Text>
            <Text fw={700}>₹{total.toFixed(2)}</Text>
          </Group>

          <Group justify="space-between" mb="md">
            <Text fw={500}>Payment Method:</Text>
            <Badge color={paymentMethod === "CASH" ? "green" : "orange"}>
              {paymentMethod === "CASH" ? "Cash" : "Credit"}
            </Badge>
          </Group>

          {paymentMethod === "CREDIT" && (
            <Group justify="space-between" mb="md">
              <Text fw={500}>Due Date:</Text>
              <Text>
                {dueDate ? format(dueDate, "dd MMM yyyy") : "Not set"}
              </Text>
            </Group>
          )}

          {customerInfo.name && (
            <Box mb="md">
              <Text fw={500}>Customer:</Text>
              <Text size="sm">{customerInfo.name}</Text>
              <Text size="sm">{customerInfo.phone}</Text>
              {customerInfo.email && (
                <Text size="sm">{customerInfo.email}</Text>
              )}
            </Box>
          )}

          <Group justify="flex-end" mt="xl">
            <Button variant="outline" onClick={closeInvoiceModal}>
              Cancel
            </Button>
            <Button onClick={processSale}>Confirm Sale</Button>
          </Group>
        </Box>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        opened={deleteConfirmOpened}
        onClose={() => setDeleteConfirmOpened(false)}
        title="Confirm Sale Cancellation"
        zIndex={99999}
      >
        <LoadingOverlay visible={isProcessing} />
        <Text mb="md">
          Are you sure you want to cancel this sale? This action cannot be
          undone.
        </Text>
        <Group justify="flex-end">
          <Button
            variant="outline"
            onClick={() => setDeleteConfirmOpened(false)}
          >
            Cancel
          </Button>
          <Button color="red" onClick={confirmDeleteSale}>
            Confirm Cancellation
          </Button>
        </Group>
      </Modal>
    </Box>
  );
};

export default Bill;
