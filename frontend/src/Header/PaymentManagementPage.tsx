import React from "react";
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
  Radio,
  Tabs,
  NumberInput,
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
  IconCreditCard,
  IconCash,
  IconHistory,
  IconCheck,
  IconAlertCircle,
  IconReceipt2,
} from "@tabler/icons-react";
import { DatePickerInput } from "@mantine/dates";
import { useAppDispatch, useAppSelector } from "../Slices/StoreHook";
import {
  fetchSalesByBusinessId,
  recordPayment,
  fetchPendingPayments,
  fetchPaymentAlerts,
} from "../Slices/saleSlice";
import { SaleResponse, ProductSaleResponse } from "../Services/types";
import { useSelector } from "react-redux";
import { notifications } from "@mantine/notifications";

const PaymentManagementPage = () => {
  const dispatch = useAppDispatch();
  const { sales, pendingPayments, paymentAlerts, loading, error } =
    useAppSelector((state) => state.sales);
  const user = useSelector((state: any) => state.user);
  const businessId = user.profileid;

  React.useEffect(() => {
    if (businessId) {
      dispatch(fetchSalesByBusinessId(businessId));
      dispatch(fetchPendingPayments(businessId));
      dispatch(fetchPaymentAlerts(businessId));
    }
  }, [dispatch, businessId]);

  const [page, setPage] = React.useState(1);
  const [itemsPerPage, setItemsPerPage] = React.useState(10);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [dateRange, setDateRange] = React.useState<[Date | null, Date | null]>([
    null,
    null,
  ]);
  const [
    invoiceModalOpened,
    { open: openInvoiceModal, close: closeInvoiceModal },
  ] = useDisclosure(false);
  const [paymentOpened, { open: openPayment, close: closePayment }] =
    useDisclosure(false);
  const [selectedSale, setSelectedSale] = React.useState<SaleResponse | null>(
    null
  );
  const [paymentMethod, setPaymentMethod] = React.useState<string>("CASH");
  const [amountPaid, setAmountPaid] = React.useState<number>(0);
  const [activeTab, setActiveTab] = React.useState<string>("unpaid");

  const handleTabChange = (value: string | null) => {
    if (value) {
      setActiveTab(value);
      setPage(1);
    }
  };

  // Filter sales based on tab
  const filteredSales = React.useMemo(() => {
    let baseSales: SaleResponse[] = [];

    switch (activeTab) {
      case "unpaid":
        baseSales = pendingPayments.filter(
          (sale) => sale.paymentStatus === "UNPAID"
        );
        break;
      case "alerts":
        baseSales = paymentAlerts.filter(
          (sale) =>
            sale.paymentStatus === "UNPAID" ||
            (sale.paymentStatus === "PARTIAL" &&
              sale.paymentDueDate &&
              new Date(sale.paymentDueDate) < new Date())
        );
        break;
      case "paid":
        baseSales = sales.filter((sale) => sale.paymentStatus === "PAID");
        break;
      default:
        baseSales = [...sales];
    }

    return baseSales.filter((sale: SaleResponse) => {
      const searchTerm = searchQuery.toLowerCase();
      const matchesSearch =
        (sale.saleId?.toLowerCase() || "").includes(searchTerm) ||
        (sale.customerInfo?.customerName?.toLowerCase() || "").includes(
          searchTerm
        ) ||
        (sale.businessId?.toLowerCase() || "").includes(searchTerm) ||
        (sale.products || []).some((p: ProductSaleResponse) =>
          (p.name?.toLowerCase() || "").includes(searchTerm)
        );

      const matchesDate =
        !dateRange[0] ||
        !dateRange[1] ||
        (new Date(sale.saleDate) >= new Date(dateRange[0]) &&
          new Date(sale.saleDate) <= new Date(dateRange[1]));

      return matchesSearch && matchesDate;
    });
  }, [
    activeTab,
    sales,
    pendingPayments,
    paymentAlerts,
    searchQuery,
    dateRange,
  ]);

  // Pagination logic
  const paginatedSales = filteredSales.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const formatDate = (dateInput: string | Date | number) => {
    const date =
      typeof dateInput === "number" ? new Date(dateInput) : new Date(dateInput);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return (
          <Badge
            color="green"
            variant="light"
            radius="sm"
            leftSection={<IconCheck size={12} />}
          >
            Paid
          </Badge>
        );
      case "UNPAID":
        return (
          <Badge color="red" variant="light" radius="sm">
            Unpaid
          </Badge>
        );
      case "PARTIAL":
        return (
          <Badge color="yellow" variant="light" radius="sm">
            Partial
          </Badge>
        );
      default:
        return (
          <Badge color="gray" variant="light" radius="sm">
            Unknown
          </Badge>
        );
    }
  };

  const handleViewInvoice = (sale: SaleResponse) => {
    setSelectedSale(sale);
    openInvoiceModal();
  };

  const handlePayment = (sale: SaleResponse) => {
    setSelectedSale(sale);
    setAmountPaid(calculateDueAmount(sale));
    openPayment();
  };

  const handleSubmitPayment = () => {
    if (!selectedSale) return;

    const paymentRecord = {
      paymentDate: new Date(),
      amount: amountPaid,
      paymentMethod,
      notes: `Payment recorded for sale ${selectedSale.saleId}`,
    };

    dispatch(
      recordPayment({
        saleId: selectedSale.saleId,
        paymentRecord,
      })
    )
      .unwrap()
      .then(() => {
        notifications.show({
          title: "Payment Successful",
          message: `Payment of ₹${amountPaid.toFixed(2)} has been recorded`,
          color: "green",
          icon: <IconCheck />,
        });
        closePayment();
        dispatch(fetchSalesByBusinessId(businessId));
        dispatch(fetchPendingPayments(businessId));
        dispatch(fetchPaymentAlerts(businessId));
      })
      .catch((error) => {
        notifications.show({
          title: "Payment Failed",
          message: error?.message || "Failed to record payment",
          color: "red",
          icon: <IconAlertCircle />,
        });
      });
  };

  const handleDownloadInvoice = () => {
    if (!selectedSale) return;

    notifications.show({
      title: "Invoice Downloaded",
      message: `Invoice for sale ${selectedSale.saleId} has been generated`,
      color: "green",
      icon: <IconDownload size={18} />,
    });
    closeInvoiceModal();
  };

  const calculateDueAmount = (sale: SaleResponse) => {
    if (sale.paymentStatus === "PAID") return 0;

    const totalPaid =
      sale.paymentRecords?.reduce((sum, record) => sum + record.amount, 0) || 0;
    return sale.totalRevenue - totalPaid;
  };

  const getTotalAmount = (type: "due" | "paid") => {
    return filteredSales.reduce((sum, sale) => {
      if (type === "due") {
        return sum + calculateDueAmount(sale);
      } else {
        const paid =
          sale.paymentRecords?.reduce(
            (sum, record) => sum + record.amount,
            0
          ) || 0;
        return (
          sum +
          (paid || (sale.paymentStatus === "PAID" ? sale.totalRevenue : 0))
        );
      }
    }, 0);
  };

  if (loading) {
    return (
      <Box p="md" bg="gray.0" className="font-['poppins']">
        <Card shadow="sm" radius="md" withBorder>
          <Text>Loading payment data...</Text>
        </Card>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p="md" bg="gray.0" className="font-['poppins']">
        <Card shadow="sm" radius="md" withBorder>
          <Text color="red">
            Error loading payments:{" "}
            {typeof error === "string" ? error : "Unknown error occurred"}
          </Text>
        </Card>
      </Box>
    );
  }

  return (
    <Box p="md" bg="gray.0" className="font-['poppins']">
      <Card shadow="sm" radius="md" withBorder>
        <Flex justify="space-between" align="center" mb="lg">
          <Box>
            <Title order={2} c="gray.8">
              Payment Management
            </Title>
            <Text size="sm" c="dimmed">
              Track and process customer payments
            </Text>
          </Box>

          <Group>
            <Menu position="bottom-end">
              <Menu.Target>
                <Button
                  variant="outline"
                  color="gray"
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

        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tabs.List>
            <Tabs.Tab value="unpaid" leftSection={<IconReceipt size={16} />}>
              Unpaid Payments
              {pendingPayments.length > 0 && (
                <Badge ml="sm" circle size="xs" color="red">
                  {pendingPayments.length}
                </Badge>
              )}
            </Tabs.Tab>
            <Tabs.Tab
              value="alerts"
              leftSection={<IconAlertCircle size={16} />}
            >
              Payment Alerts
              {paymentAlerts.length > 0 && (
                <Badge ml="sm" circle size="xs" color="red">
                  {paymentAlerts.length}
                </Badge>
              )}
            </Tabs.Tab>
            <Tabs.Tab value="paid" leftSection={<IconHistory size={16} />}>
              Payment History
            </Tabs.Tab>
          </Tabs.List>

          <Paper withBorder p="md" my="lg" radius="md">
            <Flex
              gap="md"
              wrap="wrap"
              align={{ base: "stretch", sm: "flex-end" }}
              direction={{ base: "column", sm: "row" }}
            >
              <TextInput
                placeholder="Search sales, customers..."
                leftSection={<IconSearch size={16} />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.currentTarget.value)}
                flex={1}
              />

              <DatePickerInput
                type="range"
                label="Date range"
                value={dateRange}
                onChange={setDateRange}
                size="md"
                clearable
                flex={1}
                leftSection={<IconCalendar size={16} />}
                leftSectionPointerEvents="none"
              />

              <Button
                variant="outline"
                leftSection={<IconFilter size={16} />}
                onClick={() => {
                  setSearchQuery("");
                  setDateRange([null, null]);
                }}
              >
                Clear Filters
              </Button>
            </Flex>
          </Paper>

          <Group mb="lg" grow>
            <Paper withBorder p="md" radius="md">
              <Text size="sm" c="dimmed">
                Total{" "}
                {activeTab === "paid"
                  ? "Completed"
                  : activeTab === "alerts"
                  ? "Overdue"
                  : "Pending"}{" "}
                Payments
              </Text>
              <Title
                order={3}
                c={
                  activeTab === "alerts"
                    ? "red.7"
                    : activeTab === "paid"
                    ? "green.7"
                    : "orange.7"
                }
              >
                {filteredSales.length}
              </Title>
            </Paper>
            <Paper withBorder p="md" radius="md">
              <Text size="sm" c="dimmed">
                Total {activeTab === "paid" ? "Paid" : "Due"} Amount
              </Text>
              <Title order={3} c={activeTab === "paid" ? "teal.7" : "red.7"}>
                ₹
                {getTotalAmount(
                  activeTab === "paid" ? "paid" : "due"
                ).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Title>
            </Paper>
            {activeTab !== "paid" && (
              <Paper withBorder p="md" radius="md">
                <Text size="sm" c="dimmed">
                  {activeTab === "alerts" ? "Oldest Overdue" : "Oldest Pending"}
                </Text>
                <Title order={3} c="gray.7">
                  {filteredSales.length > 0
                    ? formatDate(
                        Math.min(
                          ...filteredSales.map((s) =>
                            new Date(s.saleDate).getTime()
                          )
                        )
                      )
                    : "N/A"}
                </Title>
              </Paper>
            )}
            {activeTab === "paid" && (
              <Paper withBorder p="md" radius="md">
                <Text size="sm" c="dimmed">
                  Last Payment
                </Text>
                <Title order={3} c="gray.7">
                  {filteredSales.length > 0
                    ? formatDate(
                        Math.max(
                          ...filteredSales.map((s) =>
                            new Date(s.saleDate).getTime()
                          )
                        )
                      )
                    : "N/A"}
                </Title>
              </Paper>
            )}
          </Group>

          <Box style={{ overflowX: "auto" }}>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Sale ID</Table.Th>
                  <Table.Th>Date</Table.Th>
                  <Table.Th>Customer</Table.Th>
                  <Table.Th>Total</Table.Th>
                  {activeTab !== "paid" && <Table.Th>Due</Table.Th>}
                  {activeTab === "paid" && <Table.Th>Paid</Table.Th>}
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedSales.length > 0 ? (
                  paginatedSales.map((sale: SaleResponse) => (
                    <Table.Tr key={sale.saleId}>
                      <Table.Td>
                        <Text fw={500} c="blue.7">
                          {sale.saleId}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">{formatDate(sale.saleDate)}</Text>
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
                        <Text fw={500}>
                          ₹
                          {sale.totalRevenue.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </Text>
                      </Table.Td>
                      {activeTab !== "paid" && (
                        <Table.Td>
                          <Text fw={500} c="red.7">
                            ₹
                            {calculateDueAmount(sale).toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </Text>
                        </Table.Td>
                      )}
                      {activeTab === "paid" && (
                        <Table.Td>
                          <Text fw={500} c="green.7">
                            ₹
                            {(
                              sale.paymentRecords?.reduce(
                                (sum, record) => sum + record.amount,
                                0
                              ) || sale.totalRevenue
                            ).toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </Text>
                        </Table.Td>
                      )}
                      <Table.Td>
                        <Flex align="center" gap="xs">
                          {getPaymentStatusBadge(sale.paymentStatus)}
                          {activeTab === "alerts" && sale.paymentDueDate && (
                            <Tooltip
                              label={`Due on ${formatDate(
                                sale.paymentDueDate
                              )}`}
                            >
                              <IconAlertCircle size={16} color="red" />
                            </Tooltip>
                          )}
                        </Flex>
                      </Table.Td>
                      <Table.Td>
                        <Group gap={4} wrap="nowrap">
                          <Tooltip label="View invoice">
                            <ActionIcon
                              variant="subtle"
                              color="blue"
                              onClick={() => handleViewInvoice(sale)}
                            >
                              <IconEye size={18} />
                            </ActionIcon>
                          </Tooltip>
                          {activeTab !== "paid" && (
                            <Tooltip label="Record payment">
                              <ActionIcon
                                variant="subtle"
                                color="green"
                                onClick={() => handlePayment(sale)}
                              >
                                <IconCash size={18} />
                              </ActionIcon>
                            </Tooltip>
                          )}
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))
                ) : (
                  <Table.Tr>
                    <Table.Td colSpan={activeTab === "paid" ? 6 : 7}>
                      <Box py="xl" ta="center">
                        <IconReceipt size={48} color="gray" />
                        <Text size="lg" c="dimmed" mt="md">
                          No{" "}
                          {activeTab === "paid"
                            ? "completed"
                            : activeTab === "alerts"
                            ? "overdue"
                            : "pending"}{" "}
                          payments found
                        </Text>
                        <Text size="sm" c="dimmed" mt="xs">
                          Try adjusting your search or filters
                        </Text>
                      </Box>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Box>

          {filteredSales.length > 0 && (
            <Flex
              justify="space-between"
              align="center"
              mt="lg"
              direction={{ base: "column", sm: "row" }}
              gap={{ base: "md", sm: 0 }}
            >
              <Text size="sm" c="dimmed">
                Showing {(page - 1) * itemsPerPage + 1} to{" "}
                {Math.min(page * itemsPerPage, filteredSales.length)} of{" "}
                {filteredSales.length} entries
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
                  total={Math.ceil(filteredSales.length / itemsPerPage)}
                  siblings={1}
                  boundaries={1}
                  withEdges
                  size="sm"
                />
              </Flex>
            </Flex>
          )}
        </Tabs>
      </Card>

      {/* Payment Modal */}
      <Modal
        opened={paymentOpened}
        onClose={closePayment}
        title={`Record Payment - ${selectedSale?.saleId}`}
        size="md"
        centered
      >
        {selectedSale && (
          <Stack>
            <Group justify="space-between">
              <Text fw={500}>Total Amount:</Text>
              <Text fw={700}>₹{selectedSale.totalRevenue.toFixed(2)}</Text>
            </Group>

            {selectedSale.paymentRecords &&
              selectedSale.paymentRecords.length > 0 && (
                <Group justify="space-between">
                  <Text fw={500}>Previously Paid:</Text>
                  <Text>
                    ₹
                    {selectedSale.paymentRecords
                      .reduce((sum, record) => sum + record.amount, 0)
                      .toFixed(2)}
                  </Text>
                </Group>
              )}

            <Group justify="space-between">
              <Text fw={500}>Amount Due:</Text>
              <Text fw={700} c="red.7">
                ₹{calculateDueAmount(selectedSale).toFixed(2)}
              </Text>
            </Group>

            <Divider />

            <NumberInput
              label="Amount Paid"
              description="Enter the amount being paid now"
              value={amountPaid}
              onChange={(value) => setAmountPaid(Number(value))}
              min={0.01}
              max={calculateDueAmount(selectedSale)}
              step={10}
              prefix="₹"
              decimalScale={2}
              allowNegative={false}
              required
            />

            <Radio.Group
              name="paymentMethod"
              label="Payment Method"
              value={paymentMethod}
              onChange={setPaymentMethod}
              withAsterisk
            >
              <Group mt="xs">
                <Radio
                  value="CASH"
                  label="Cash"
                  icon={() => <IconCash size={16} />}
                />
                <Radio
                  value="CARD"
                  label="Card"
                  icon={() => <IconCreditCard size={16} />}
                />
                <Radio value="UPI" label="UPI" />
                <Radio value="BANK_TRANSFER" label="Bank Transfer" />
              </Group>
            </Radio.Group>

            <Divider />

            <Group justify="flex-end" mt="md">
              <Button variant="outline" onClick={closePayment}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmitPayment}
                disabled={
                  amountPaid <= 0 ||
                  amountPaid > calculateDueAmount(selectedSale)
                }
              >
                Confirm Payment
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>

      {/* Invoice Modal */}
      <Modal
        opened={invoiceModalOpened}
        onClose={closeInvoiceModal}
        title={`Invoice - ${selectedSale?.saleId}`}
        size="xl"
      >
        {selectedSale && (
          <div className="space-y-6">
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <Text size="xl" fw={700}>
                    INVOICE
                  </Text>
                  <Text c="dimmed">#{selectedSale.saleId}</Text>
                </div>
                <div className="text-right">
                  <Text size="xl" fw={700}>
                    {user.businessName || "Your Business"}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {user.businessAddress || "123 Business Street"}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {user.businessCity || "City, Country"}
                  </Text>
                  <Text size="sm" c="dimmed">
                    Tax ID: {user.taxId || "XX-XXXXXXX"}
                  </Text>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <Text fw={600} mb="xs">
                    Bill To:
                  </Text>
                  <Text>
                    {selectedSale.customerInfo?.customerName ||
                      "Walk-in Customer"}
                  </Text>
                  {selectedSale.customerInfo?.customerPhone && (
                    <Text c="dimmed">
                      Phone: {selectedSale.customerInfo.customerPhone}
                    </Text>
                  )}
                </div>
                <div className="text-right">
                  <Text fw={600} mb="xs">
                    Invoice Date:
                  </Text>
                  <Text>{formatDate(new Date().toISOString())}</Text>
                  <Text fw={600} mt="sm" mb="xs">
                    Due Date:
                  </Text>
                  <Text>
                    {selectedSale.paymentDueDate
                      ? formatDate(selectedSale.paymentDueDate)
                      : formatDate(
                          new Date(
                            new Date().setDate(new Date().getDate() + 30)
                          ).toISOString()
                        )}
                  </Text>
                </div>
              </div>

              <Table withTableBorder withColumnBorders>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSale.products.map((product, index) => (
                    <tr key={index}>
                      <td>{product.name || product.productId}</td>
                      <td>{product.quantitySold}</td>
                      <td>₹{product.sellingPrice.toFixed(2)}</td>
                      <td>
                        ₹
                        {(product.quantitySold * product.sellingPrice).toFixed(
                          2
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3} className="text-right font-bold">
                      Subtotal
                    </td>
                    <td>₹{selectedSale.totalRevenue.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="text-right font-bold">
                      Tax (0%)
                    </td>
                    <td>₹0.00</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="text-right font-bold">
                      Total
                    </td>
                    <td>₹{selectedSale.totalRevenue.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </Table>

              <Divider my="md" />

              <div className="text-center text-sm text-gray-500">
                <Text>Thank you for your business!</Text>
                <Text>Terms: Payment due within 30 days</Text>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="default" onClick={closeInvoiceModal}>
                Close
              </Button>
              <Button
                color="teal"
                leftSection={<IconDownload size={18} />}
                onClick={handleDownloadInvoice}
              >
                Download Invoice
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Box>
  );
};

export default PaymentManagementPage;
