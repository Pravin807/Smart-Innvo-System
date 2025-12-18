import React, { useState, useEffect } from "react";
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
} from "@mantine/core";
import {
  IconSearch,
  IconPlus,
  IconMinus,
  IconTrash,
  IconCreditCard,
  IconCash,
  IconReceipt,
  IconUserSearch,
} from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts, fetchBuisnessProducts } from "../Slices/ProductSlice";
import { RootState, AppDispatch } from "../store";

import { createSale } from "../Slices/saleSlice";
import {
  errorNotification,
  SuccesNotification,
} from "../Services/Notificationserve";

import { SaleRequest } from "../Services/types";
interface Product {
  id: string;
  productName: string;
  category: string;
  description: string;
  price: number;
  currentStock: number;
  reorderPoint: number;
  safetyStock: number;
  leadTime: number;
  cogs: number;
  avgDailySales: number;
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

const BillingDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error } = useSelector(
    (state: RootState) => state.Product
  );

  const [customers] = useState<Customer[]>([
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
  ]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [customerInfo, setCustomerInfo] = useState<Omit<Customer, "id">>({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [opened, { open, close }] = useDisclosure(false);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const user = useSelector((state: any) => state.user);

  const businessId = user.profileid;

  useEffect(() => {
    if (businessId) {
      dispatch(fetchBuisnessProducts(businessId));
    }
  }, [dispatch, businessId]);

  /*useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);*/

  const filteredProducts = products.filter(
    (product: Product) =>
      product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.code &&
        product.code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
  };

  const updateQuantity = (id: string, value: number) => {
    if (value < 1) return;
    const product = products.find((p) => p.id === id);
    if (product && value > product.currentStock) value = product.currentStock;

    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: value } : item))
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCustomerSelect = (customerName: string) => {
    const customer = customers.find((c) => c.name === customerName);
    if (customer) {
      setCustomerInfo(customer);
      setShowCustomerForm(true);
    }
  };

  const generateBill = async () => {
    if (paymentMethod !== "cash" && !customerInfo.name) {
      setShowCustomerForm(true);
      return;
    }

    setIsProcessing(true);
    try {
      const saleData: SaleRequest = {
        businessId: businessId,
        products: cart.map((item) => ({
          productId: item.id,
          name: item.productName, // Added
          quantitySold: item.quantity,
          sellingPrice: item.price, // Added
          purchasePrice: item.cogs || 0, // Added with fallback
        })),
        paymentStatus: paymentMethod === "cash" ? "PAID" : "UNPAID", // Uppercase
        saleDate: new Date().toISOString(),
        customerInfo:
          paymentMethod !== "cash" || customerInfo.name
            ? {
                customerName: customerInfo.name, // Changed field name
                customerPhone: customerInfo.phone, // Changed field name
                customerEmail: customerInfo.email,
                customerAddress: customerInfo.address,
                dueAmount: paymentMethod === "cash" ? 0 : total,
              }
            : null, // Changed from undefined to null
      };

      console.log("Sending:", JSON.stringify(saleData, null, 2));

      const resultAction = await dispatch(createSale(saleData));

      if (createSale.fulfilled.match(resultAction)) {
        SuccesNotification("Sale completed!", "Sale recorded successfully");
        await dispatch(fetchBuisnessProducts(businessId));
        resetForm();
        close();
      } else {
        throw new Error(resultAction.payload as string);
      }
    } catch (error: any) {
      console.error("Full error:", error);
      errorNotification(
        "Sale failed",
        error.response?.data?.message ||
          error.message ||
          "Failed to record sale"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setCart([]);
    setCustomerInfo({
      name: "",
      phone: "",
      email: "",
      address: "",
    });
    setPaymentMethod("cash");
    setShowCustomerForm(false);
    setCustomerSearch("");
  };

  const getStockBadgeColor = (stock: number) => {
    if (stock <= 0) return "red";
    if (stock <= 2) return "orange";
    return "green";
  };

  if (error) {
    return <div className="text-red-500">Error: {error.toString()}</div>;
  }

  return (
    <div className="p-2 bg-gray-50 min-h-screen" style={{ fontSize: "0.8rem" }}>
      <LoadingOverlay visible={loading} />
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-2">
        {/* Products Section */}
        <div className="lg:col-span-1">
          <Card shadow="sm" withBorder padding="xs">
            <Group justify="space-between" className="mb-1">
              <Title order={5}>Products</Title>
              <TextInput
                placeholder="Search..."
                leftSection={<IconSearch size={14} />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="xs"
                className="w-40"
              />
            </Group>
            <div className="overflow-y-auto" style={{ maxHeight: "65vh" }}>
              <Table striped>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Code</Table.Th>
                    <Table.Th>Name</Table.Th>
                    <Table.Th>Price</Table.Th>
                    <Table.Th>Stock</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {filteredProducts.map((product: Product) => (
                    <Table.Tr
                      key={product.id}
                      className="cursor-pointer hover:bg-gray-100"
                      onClick={() => addToCart(product)}
                    >
                      <Table.Td>{product.id || "N/A"}</Table.Td>
                      <Table.Td>{product.productName}</Table.Td>
                      <Table.Td>₹{product.price.toFixed(2)}</Table.Td>
                      <Table.Td>
                        <Badge
                          color={getStockBadgeColor(product.currentStock)}
                          size="xs"
                        >
                          {product.currentStock}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </div>
          </Card>
        </div>

        {/* Billing Section */}
        <div className="lg:col-span-2">
          <Card shadow="sm" withBorder padding="xs">
            <Title order={5} className="mb-1">
              Billing
            </Title>

            {/* Customer Search */}
            <Group className="mb-1">
              <Autocomplete
                placeholder="Search customer..."
                data={customers.map((c) => c.name)}
                value={customerSearch}
                onChange={(value) => {
                  setCustomerSearch(value);
                  handleCustomerSelect(value);
                }}
                leftSection={<IconUserSearch size={14} />}
                size="xs"
                className="flex-1"
              />
            </Group>

            {/* Payment Method */}
            <Card withBorder className="mb-1" padding="xs">
              <Group justify="space-between">
                <Text size="xs">Payment:</Text>
                <Radio.Group
                  value={paymentMethod}
                  onChange={(value) => {
                    setPaymentMethod(value);
                    if (value === "cash") setShowCustomerForm(false);
                  }}
                  name="paymentMethod"
                  size="xs"
                >
                  <Group gap="xs">
                    <Radio value="cash" label="Cash" size="xs" />
                    <Radio value="credit" label="Credit" size="xs" />
                  </Group>
                </Radio.Group>
              </Group>
            </Card>

            {/* Customer Info - Only for credit or when manually requested */}
            {(paymentMethod !== "cash" || showCustomerForm) && (
              <Card withBorder className="mb-1" padding="xs">
                <Text size="xs" className="mb-1">
                  Customer:
                </Text>
                <div className="grid grid-cols-2 gap-1">
                  <TextInput
                    placeholder="Name"
                    value={customerInfo.name}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, name: e.target.value })
                    }
                    required
                    size="xs"
                  />
                  <TextInput
                    placeholder="Phone"
                    value={customerInfo.phone}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        phone: e.target.value,
                      })
                    }
                    required
                    size="xs"
                  />
                  <TextInput
                    placeholder="Email"
                    value={customerInfo.email}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        email: e.target.value,
                      })
                    }
                    size="xs"
                  />
                  <TextInput
                    placeholder="Address"
                    value={customerInfo.address}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        address: e.target.value,
                      })
                    }
                    size="xs"
                  />
                </div>
              </Card>
            )}

            {/* Cart Items Table */}
            <div className="mb-1 overflow-auto" style={{ maxHeight: "40vh" }}>
              <Table striped>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Item</Table.Th>
                    <Table.Th>Price</Table.Th>
                    <Table.Th>Qty</Table.Th>
                    <Table.Th>Total</Table.Th>
                    <Table.Th>Action</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {cart.map((item) => {
                    const product = products.find((p) => p.id === item.id);
                    const stockLeft = product
                      ? product.currentStock - item.quantity
                      : 0;

                    return (
                      <Table.Tr key={item.id}>
                        <Table.Td>
                          <Group gap={4}>
                            {item.productName}
                            {stockLeft <= 2 && (
                              <Badge color="orange" size="xs">
                                {stockLeft} left
                              </Badge>
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>₹{item.price.toFixed(2)}</Table.Td>
                        <Table.Td>
                          <NumberInput
                            value={item.quantity}
                            onChange={(value) =>
                              updateQuantity(item.id, Number(value))
                            }
                            min={1}
                            max={product?.currentStock || 1}
                            size="xs"
                            className="w-16"
                            styles={{
                              input: { height: "1.5rem", padding: "0 0.3rem" },
                            }}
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
                            size="sm"
                          >
                            <IconTrash size={14} />
                          </ActionIcon>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </div>

            {/* Total Section */}
            <Box className="mb-1 p-1 bg-gray-100 rounded">
              <Group justify="space-between">
                <Text size="xs" fw={500}>
                  Total:
                </Text>
                <Text size="sm" fw={700}>
                  ₹{total.toFixed(2)}
                </Text>
              </Group>
            </Box>

            {/* Action Buttons */}
            <Group gap="xs">
              <Button
                variant="outline"
                onClick={resetForm}
                disabled={cart.length === 0}
                size="xs"
                px={8}
              >
                Clear
              </Button>
              {paymentMethod === "cash" && !showCustomerForm && (
                <Button
                  variant="light"
                  onClick={() => setShowCustomerForm(true)}
                  size="xs"
                  px={8}
                >
                  Add Customer
                </Button>
              )}
              <Button
                leftSection={<IconReceipt size={14} />}
                onClick={generateBill}
                disabled={cart.length === 0}
                size="xs"
                px={8}
              >
                Generate Bill
              </Button>
            </Group>
          </Card>
        </div>
      </div>

      {/* Bill Modal */}
      <Modal
        opened={opened}
        onClose={close}
        size="sm"
        title="Invoice"
        padding="xs"
      >
        <LoadingOverlay visible={isProcessing} />
        <div className="space-y-2">
          <Box className="text-center mb-1 p-1 bg-gray-100 rounded">
            <Text size="sm" fw={700}>
              INVOICE
            </Text>
            <Text size="xs">#{Date.now().toString().slice(-6)}</Text>
            <Text size="xs">{new Date().toLocaleString()}</Text>
          </Box>

          {(paymentMethod !== "cash" || customerInfo.name) && (
            <Box className="mb-1 p-1 border rounded">
              <Text size="xs" fw={500}>
                Customer:
              </Text>
              <Text size="xs">{customerInfo.name}</Text>
              <Text size="xs">{customerInfo.phone}</Text>
              {customerInfo.email && (
                <Text size="xs">{customerInfo.email}</Text>
              )}
              {customerInfo.address && (
                <Text size="xs">{customerInfo.address}</Text>
              )}
            </Box>
          )}

          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Item</Table.Th>
                <Table.Th>Qty</Table.Th>
                <Table.Th>Amount</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {cart.map((item) => (
                <Table.Tr key={item.id}>
                  <Table.Td>{item.productName}</Table.Td>
                  <Table.Td>{item.quantity}</Table.Td>
                  <Table.Td>
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
            <Table.Tfoot>
              <Table.Tr>
                <Table.Th colSpan={2}>Total</Table.Th>
                <Table.Th>₹{total.toFixed(2)}</Table.Th>
              </Table.Tr>
            </Table.Tfoot>
          </Table>

          <Box className="mt-2 p-1 border-t">
            <Text size="xs" className="text-center">
              Payment: {paymentMethod === "cash" ? "Cash" : "Credit"}
            </Text>
            <Text size="xs" className="text-center" c="dimmed">
              Thank you for your business!
            </Text>
          </Box>

          <Group justify="center" mt="sm" gap="xs">
            <Button variant="outline" onClick={close} size="xs">
              Close
            </Button>
            <Button onClick={() => window.print()} size="xs">
              Print Bill
            </Button>
          </Group>
        </div>
      </Modal>
    </div>
  );
};

export default BillingDashboard;
/*function fetchBusinessProducts(businessId: string): any {
  throw new Error("Function not implemented.");
}*/
