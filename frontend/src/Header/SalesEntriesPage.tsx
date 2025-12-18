import React from "react";
import { DatePickerInput } from "@mantine/dates";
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
  FileInput,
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
  IconCheck,
  IconUpload,
} from "@tabler/icons-react";
import { useAppDispatch, useAppSelector } from "../Slices/StoreHook";
import {
  fetchSalesByBusinessId,
  importSalesFromExcel,
} from "../Slices/saleSlice";
import { SaleResponse, ProductSaleResponse } from "../Services/types";
import { useSelector } from "react-redux";
import { notifications } from "@mantine/notifications";
import * as XLSX from "xlsx";

const SalesEntriesPage = () => {
  const dispatch = useAppDispatch();
  const { sales, loading, error } = useAppSelector((state) => state.sales);
  const user = useSelector((state: any) => state.user);
  const businessId = user.profileid;

  React.useEffect(() => {
    if (businessId) {
      dispatch(fetchSalesByBusinessId(businessId));
    }
  }, [dispatch, businessId]);

  const [page, setPage] = React.useState(1);
  const [itemsPerPage, setItemsPerPage] = React.useState(10);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [dateRange, setDateRange] = React.useState<[Date | null, Date | null]>([
    null,
    null,
  ]);
  const [paymentStatusFilter, setPaymentStatusFilter] = React.useState<
    string | null
  >(null);
  const [timePeriodFilter, setTimePeriodFilter] =
    React.useState<string>("currentMonth");
  const [
    invoiceModalOpened,
    { open: openInvoiceModal, close: closeInvoiceModal },
  ] = useDisclosure(false);
  const [
    importModalOpened,
    { open: openImportModal, close: closeImportModal },
  ] = useDisclosure(false);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [selectedSale, setSelectedSale] = React.useState<SaleResponse | null>(
    null
  );

  // Filter logic
  const filteredSales = React.useMemo(() => {
    let baseSales = [...sales];

    // Apply time period filter
    const now = new Date();
    switch (timePeriodFilter) {
      case "currentMonth":
        const currentMonthStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          1
        );
        baseSales = baseSales.filter(
          (sale) => new Date(sale.saleDate) >= currentMonthStart
        );
        break;
      case "lastThreeMonths":
        const threeMonthsAgo = new Date(
          now.getFullYear(),
          now.getMonth() - 3,
          1
        );
        baseSales = baseSales.filter(
          (sale) => new Date(sale.saleDate) >= threeMonthsAgo
        );
        break;
      case "allTime":
        // No date filtering needed
        break;
    }

    return baseSales.filter((sale: SaleResponse) => {
      // Handle search matching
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

      // Handle date range matching
      const matchesDate =
        !dateRange[0] ||
        !dateRange[1] ||
        (new Date(sale.saleDate) >= new Date(dateRange[0]) &&
          new Date(sale.saleDate) <= new Date(dateRange[1]));

      // Handle payment status matching
      const matchesPaymentStatus =
        !paymentStatusFilter ||
        sale.paymentStatus === paymentStatusFilter.toUpperCase();

      return matchesSearch && matchesDate && matchesPaymentStatus;
    });
  }, [sales, searchQuery, dateRange, paymentStatusFilter, timePeriodFilter]);

  // Pagination logic
  const paginatedSales = filteredSales.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const formatDate = (dateInput: string | Date) => {
    const date = new Date(dateInput);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPaymentStatusBadge = (status: string) => {
    const normalizedStatus = status.charAt(0) + status.slice(1).toLowerCase();

    switch (normalizedStatus) {
      case "Paid":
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
      case "Unpaid":
        return (
          <Badge color="red" variant="light" radius="sm">
            Unpaid
          </Badge>
        );
      case "Partial":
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

  const handleFileUpload = (file: File | null) => {
    setSelectedFile(file);
  };

  const handleImportSubmit = async () => {
    if (!selectedFile) return;

    try {
      const data = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

      // Transform the Excel data to match your SaleRequest type
      const salesData = jsonData.map((item) => ({
        businessId: businessId,
        customerInfo: {
          customerName: item["Customer Name"] || "",
          customerPhone: item["Customer Phone"] || "",
        },
        products: [
          {
            productId: item["Product ID"] || "",
            name: item["Product Name"] || "",
            quantitySold: item["Quantity"] || 0,
            sellingPrice: item["Price"] || 0,
          },
        ],
        totalRevenue: item["Total"] || 0,
        paymentStatus: item["Payment Status"] || "UNPAID",
      }));

      dispatch(importSalesFromExcel(salesData as any))
        .unwrap()
        .then(() => {
          notifications.show({
            title: "Import Successful",
            message: "Sales data imported successfully",
            color: "green",
          });
          dispatch(fetchSalesByBusinessId(businessId));
          closeImportModal();
        })
        .catch((error) => {
          notifications.show({
            title: "Import Failed",
            message: error || "Failed to import sales data",
            color: "red",
          });
        });
    } catch (error) {
      notifications.show({
        title: "Import Failed",
        message: "Error processing Excel file",
        color: "red",
      });
    }
  };

  const calculateProfitMargin = (revenue: number, profit: number) => {
    return ((profit / revenue) * 100).toFixed(1);
  };

  if (loading) {
    return (
      <Box p="md" bg="gray.0" className="font-['poppins']">
        <Card shadow="sm" radius="md" withBorder>
          <Text>Loading sales data...</Text>
        </Card>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p="md" bg="gray.0" className="font-['poppins']">
        <Card shadow="sm" radius="md" withBorder>
          <Text color="red">Error loading sales: {error}</Text>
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
              Sales Entries
            </Title>
            <Text size="sm" c="dimmed">
              Manage and review your sales transactions
            </Text>
          </Box>

          <Group>
            <Button
              leftSection={<IconPlus size={18} />}
              variant="filled"
              color="blue"
            >
              New Sale
            </Button>
            <Button
              leftSection={<IconUpload size={18} />}
              variant="outline"
              onClick={openImportModal}
            >
              Import from Excel
            </Button>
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

        <Paper withBorder p="md" mb="lg" radius="md">
          <Flex
            gap="md"
            wrap="wrap"
            align={{ base: "stretch", sm: "flex-end" }}
            direction={{ base: "column", sm: "row" }}
          >
            <TextInput
              placeholder="Search sales, customers, products..."
              leftSection={<IconSearch size={16} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.currentTarget.value)}
              flex={1}
            />

            <Select
              label="Time Period"
              value={timePeriodFilter}
              onChange={(value) => {
                setTimePeriodFilter(value || "currentMonth");
                setPage(1);
              }}
              data={[
                { value: "currentMonth", label: "Current Month" },
                { value: "lastThreeMonths", label: "Last 3 Months" },
                { value: "allTime", label: "All Time" },
              ]}
              flex={0.5}
            />

            <DatePickerInput
              type="range"
              label="Custom Date Range"
              value={dateRange}
              onChange={setDateRange}
              size="md"
              clearable
              flex={1}
              leftSection={<IconCalendar size={16} />}
              leftSectionPointerEvents="none"
            />

            <Select
              label="Payment status"
              placeholder="Filter by status"
              data={[
                { value: "PAID", label: "Paid" },
                { value: "UNPAID", label: "Unpaid" },
                { value: "PARTIAL", label: "Partial" },
              ]}
              value={paymentStatusFilter}
              onChange={setPaymentStatusFilter}
              clearable
              flex={1}
            />

            <Button
              variant="outline"
              leftSection={<IconFilter size={16} />}
              onClick={() => {
                setSearchQuery("");
                setDateRange([null, null]);
                setPaymentStatusFilter(null);
                setTimePeriodFilter("currentMonth");
              }}
            >
              Clear Filters
            </Button>
          </Flex>
        </Paper>

        <Group mb="lg" grow>
          <Paper withBorder p="md" radius="md">
            <Text size="sm" c="dimmed">
              Total Sales
            </Text>
            <Title order={3} c="blue.7">
              {filteredSales.length}
            </Title>
          </Paper>
          <Paper withBorder p="md" radius="md">
            <Text size="sm" c="dimmed">
              Total Revenue
            </Text>
            <Title order={3} c="green.7">
              ₹
              {filteredSales
                .reduce(
                  (sum: number, sale: SaleResponse) => sum + sale.totalRevenue,
                  0
                )
                .toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
            </Title>
          </Paper>
          <Paper withBorder p="md" radius="md">
            <Text size="sm" c="dimmed">
              Total Profit
            </Text>
            <Title order={3} c="teal.7">
              ₹
              {filteredSales
                .reduce(
                  (sum: number, sale: SaleResponse) => sum + sale.profitLoss,
                  0
                )
                .toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
            </Title>
          </Paper>
          <Paper withBorder p="md" radius="md">
            <Text size="sm" c="dimmed">
              Avg. Profit Margin
            </Text>
            <Title order={3} c="orange.7">
              {filteredSales.length > 0
                ? calculateProfitMargin(
                    filteredSales.reduce(
                      (sum: number, sale: SaleResponse) =>
                        sum + sale.totalRevenue,
                      0
                    ),
                    filteredSales.reduce(
                      (sum: number, sale: SaleResponse) =>
                        sum + sale.profitLoss,
                      0
                    )
                  )
                : "0.0"}
              %
            </Title>
          </Paper>
        </Group>

        <Box style={{ overflowX: "auto" }}>
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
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
                          <Text fw={500}>{sale.customerInfo.customerName}</Text>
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
                        <Text>{sale.products?.length ?? 0} items</Text>
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {sale.products
                            ?.filter((p) => p?.name)
                            ?.map((p: ProductSaleResponse) => p.name)
                            ?.join(", ") || "No products"}
                        </Text>
                      </Stack>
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
                    <Table.Td>
                      <Text
                        fw={500}
                        c={sale.profitLoss >= 0 ? "green.7" : "red.7"}
                      >
                        ₹
                        {sale.profitLoss.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                        <Text span size="xs" c="dimmed" ml={4}>
                          (
                          {calculateProfitMargin(
                            sale.totalRevenue,
                            sale.profitLoss
                          )}
                          %)
                        </Text>
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Flex align="center" gap="xs">
                        {getPaymentStatusBadge(sale.paymentStatus)}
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
                            <IconReceipt size={18} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Edit">
                          <ActionIcon variant="subtle" color="orange">
                            <IconEdit size={18} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Delete">
                          <ActionIcon variant="subtle" color="red">
                            <IconTrash size={18} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={8}>
                    <Box py="xl" ta="center">
                      <IconReceipt size={48} color="gray" />
                      <Text size="lg" c="dimmed" mt="md">
                        No sales found
                      </Text>
                      <Text size="sm" c="dimmed" mt="xs">
                        Try adjusting your search or filters
                      </Text>
                      <Button
                        variant="outline"
                        mt="md"
                        leftSection={<IconPlus size={16} />}
                      >
                        Create New Sale
                      </Button>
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
      </Card>

      {/* Invoice Modal */}
      <Modal
        opened={invoiceModalOpened}
        onClose={closeInvoiceModal}
        title={`Invoice - ${selectedSale?.saleId}`}
        size="xl"
        zIndex={99999}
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
                  <Text>{formatDate(selectedSale.saleDate)}</Text>
                  <Text fw={600} mt="sm" mb="xs">
                    Due Date:
                  </Text>
                  <Text>
                    {selectedSale.paymentDueDate
                      ? formatDate(selectedSale.paymentDueDate)
                      : formatDate(
                          new Date(
                            new Date(selectedSale.saleDate).setDate(
                              new Date(selectedSale.saleDate).getDate() + 30
                            )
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

      {/* Import Modal */}
      <Modal
        opened={importModalOpened}
        onClose={closeImportModal}
        title="Import Sales from Excel"
        size="md"
        zIndex={99999}
      >
        <Stack>
          <Text size="sm" c="dimmed">
            Upload an Excel file (.xlsx, .xls) with your sales data. The file
            should include columns for:
          </Text>
          <Text size="sm" c="dimmed">
            - Customer Name
            <br />
            - Customer Phone
            <br />
            - Product ID
            <br />
            - Product Name
            <br />
            - Quantity
            <br />
            - Price
            <br />
            - Total
            <br />- Payment Status
          </Text>

          <FileInput
            placeholder="Select Excel file"
            accept=".xlsx,.xls"
            value={selectedFile}
            onChange={handleFileUpload}
            leftSection={<IconUpload size={16} />}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="outline" onClick={closeImportModal}>
              Cancel
            </Button>
            <Button
              onClick={handleImportSubmit}
              disabled={!selectedFile}
              leftSection={<IconUpload size={16} />}
            >
              Import Data
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
};

export default SalesEntriesPage;
