import {
  Table,
  Badge,
  ActionIcon,
  Group,
  Text,
  Tooltip,
  Modal,
  TextInput,
  Select,
  Button,
  Textarea,
  Divider,
} from "@mantine/core";
import {
  IconEdit,
  IconReceipt2,
  IconTrash,
  IconInfoCircle,
  IconDownload,
} from "@tabler/icons-react";
import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useDisclosure } from "@mantine/hooks";

interface Product {
  productId: string;
  name?: string;
  quantitySold: number;
  sellingPrice: number;
  purchasePrice: number;
}

interface SaleEntry {
  id: string;
  businessId: string;
  businessName?: string;
  products: Product[];
  totalRevenue: number;
  totalCost: number;
  profitLoss: number;
  date: string;
  status: "paid" | "pending" | "cancelled";
  customerNotes?: string;
}

const SalesEntriesTable = () => {
  const [entries, setEntries] = useState<SaleEntry[]>([
    {
      id: "SALE000000032",
      businessId: "INNVOB00003",
      businessName: "Acme Corporation",
      products: [
        {
          productId: "PRODUCT00010",
          name: "Premium Widget",
          quantitySold: 999,
          sellingPrice: 125.0,
          purchasePrice: 2.0,
        },
        {
          productId: "PRODUCT00011",
          name: "Deluxe Gadget",
          quantitySold: 1,
          sellingPrice: 125.0,
          purchasePrice: 2.0,
        },
      ],
      totalRevenue: 125000.0,
      totalCost: 2000.0,
      profitLoss: 123000.0,
      date: "2023-05-15",
      status: "paid",
      customerNotes: "Priority shipping requested",
    },
    {
      id: "SALE000000033",
      businessId: "INNVOB00004",
      businessName: "Globex Inc.",
      products: [
        {
          productId: "PRODUCT00012",
          name: "Basic Component",
          quantitySold: 50,
          sellingPrice: 45.0,
          purchasePrice: 15.0,
        },
      ],
      totalRevenue: 2250.0,
      totalCost: 750.0,
      profitLoss: 1500.0,
      date: "2023-05-16",
      status: "pending",
    },
  ]);

  const [selectedEntry, setSelectedEntry] = useState<SaleEntry | null>(null);
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] =
    useDisclosure(false);
  const [
    invoiceModalOpened,
    { open: openInvoiceModal, close: closeInvoiceModal },
  ] = useDisclosure(false);

  const handleEdit = (entry: SaleEntry) => {
    setSelectedEntry(entry);
    openEditModal();
  };

  const handleSave = (updatedEntry: SaleEntry) => {
    setEntries(
      entries.map((entry) =>
        entry.id === updatedEntry.id ? updatedEntry : entry
      )
    );
    closeEditModal();
    notifications.show({
      title: "Changes Saved",
      message: `Sale ${updatedEntry.id} has been updated`,
      color: "teal",
    });
  };

  const handleGenerateInvoice = (entry: SaleEntry) => {
    setSelectedEntry(entry);
    openInvoiceModal();
  };

  const handleDownloadInvoice = () => {
    notifications.show({
      title: "Invoice Downloaded",
      message: `Invoice for ${selectedEntry?.id} has been generated`,
      color: "green",
      icon: <IconDownload size={18} />,
    });
    closeInvoiceModal();
  };

  const handleDelete = (entryId: string) => {
    setEntries(entries.filter((entry) => entry.id !== entryId));
    notifications.show({
      title: "Sale Deleted",
      message: `Sale ${entryId} has been removed`,
      color: "red",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge color="teal" variant="light" radius="sm">
            Paid
          </Badge>
        );
      case "pending":
        return (
          <Badge color="yellow" variant="light" radius="sm">
            Pending
          </Badge>
        );
      case "cancelled":
        return (
          <Badge color="red" variant="light" radius="sm">
            Cancelled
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-light text-gray-800">
            Sales Transactions
          </h1>
          <Text c="dimmed" size="sm">
            Manage your business sales records
          </Text>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <Table verticalSpacing="md" horizontalSpacing="lg">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4">Sale ID</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Client</th>
              <th className="px-6 py-4">Products</th>
              <th className="px-6 py-4 text-right">Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="border-t border-gray-100 hover:bg-gray-50/50"
              >
                <td className="px-6 py-4">
                  <Text size="sm" className="font-mono text-gray-700">
                    {entry.id}
                  </Text>
                </td>
                <td className="px-6 py-4">
                  <Text size="sm" className="text-gray-600">
                    {formatDate(entry.date)}
                  </Text>
                </td>
                <td className="px-6 py-4">
                  <Text size="sm" className="font-medium">
                    {entry.businessName || entry.businessId}
                  </Text>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    {entry.products.map((product, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Text size="sm" className="font-medium text-gray-700">
                          {product.name || product.productId}
                        </Text>
                        <Text size="xs" className="text-gray-500">
                          ×{product.quantitySold}
                        </Text>
                        <Tooltip
                          label={`Price: ${formatCurrency(
                            product.sellingPrice
                          )}`}
                        >
                          <IconInfoCircle size={14} className="text-gray-400" />
                        </Tooltip>
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <Text size="sm" className="font-medium text-gray-700">
                    {formatCurrency(entry.totalRevenue)}
                  </Text>
                </td>
                <td className="px-6 py-4">{getStatusBadge(entry.status)}</td>
                <td className="px-6 py-4">
                  <Group gap="xs" justify="flex-end" wrap="nowrap">
                    <Tooltip label="Edit" position="top" withArrow>
                      <ActionIcon
                        variant="subtle"
                        color="blue"
                        onClick={() => handleEdit(entry)}
                        className="hover:bg-blue-50"
                      >
                        <IconEdit size={18} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Generate Invoice" position="top" withArrow>
                      <ActionIcon
                        variant="subtle"
                        color="green"
                        onClick={() => handleGenerateInvoice(entry)}
                        className="hover:bg-green-50"
                      >
                        <IconReceipt2 size={18} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Delete" position="top" withArrow>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => handleDelete(entry.id)}
                        className="hover:bg-red-50"
                      >
                        <IconTrash size={18} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {entries.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            <Text size="lg">No sales transactions found</Text>
            <Text size="sm" className="mt-2">
              Create your first sale to get started
            </Text>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        opened={editModalOpened}
        onClose={closeEditModal}
        title="Edit Sale"
        size="lg"
      >
        {selectedEntry && (
          <div className="space-y-4">
            <TextInput label="Sale ID" value={selectedEntry.id} disabled />

            <div className="grid grid-cols-2 gap-4">
              <TextInput
                label="Business ID"
                value={selectedEntry.businessId}
                onChange={(e) =>
                  setSelectedEntry({
                    ...selectedEntry,
                    businessId: e.target.value,
                  })
                }
              />
              <TextInput
                label="Business Name"
                value={selectedEntry.businessName || ""}
                onChange={(e) =>
                  setSelectedEntry({
                    ...selectedEntry,
                    businessName: e.target.value,
                  })
                }
              />
            </div>

            <Select
              label="Status"
              value={selectedEntry.status}
              onChange={(value) =>
                setSelectedEntry({ ...selectedEntry, status: value as any })
              }
              data={[
                { value: "paid", label: "Paid" },
                { value: "pending", label: "Pending" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />

            <Textarea
              label="Customer Notes"
              value={selectedEntry.customerNotes || ""}
              onChange={(e) =>
                setSelectedEntry({
                  ...selectedEntry,
                  customerNotes: e.target.value,
                })
              }
              autosize
              minRows={2}
            />

            <Divider my="md" />

            <div className="flex justify-end gap-2">
              <Button variant="default" onClick={closeEditModal}>
                Cancel
              </Button>
              <Button color="teal" onClick={() => handleSave(selectedEntry)}>
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Invoice Modal */}
      <Modal
        opened={invoiceModalOpened}
        onClose={closeInvoiceModal}
        title="Generate Invoice"
        size="xl"
      >
        {selectedEntry && (
          <div className="space-y-6">
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <Text size="xl" fw={700}>
                    INVOICE
                  </Text>
                  <Text c="dimmed">#{selectedEntry.id}</Text>
                </div>
                <div className="text-right">
                  <Text size="xl" fw={700}>
                    ACME CORP
                  </Text>
                  <Text size="sm" c="dimmed">
                    123 Business Ave, Suite 100
                  </Text>
                  <Text size="sm" c="dimmed">
                    New York, NY 10001
                  </Text>
                  <Text size="sm" c="dimmed">
                    Tax ID: 12-3456789
                  </Text>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <Text fw={600} mb="xs">
                    Bill To:
                  </Text>
                  <Text>
                    {selectedEntry.businessName || selectedEntry.businessId}
                  </Text>
                  <Text c="dimmed">Client ID: {selectedEntry.businessId}</Text>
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
                    {formatDate(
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
                  {selectedEntry.products.map((product, index) => (
                    <tr key={index}>
                      <td>{product.name || product.productId}</td>
                      <td>{product.quantitySold}</td>
                      <td>{formatCurrency(product.sellingPrice)}</td>
                      <td>
                        {formatCurrency(
                          product.quantitySold * product.sellingPrice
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
                    <td>{formatCurrency(selectedEntry.totalRevenue)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="text-right font-bold">
                      Tax (0%)
                    </td>
                    <td>{formatCurrency(0)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="text-right font-bold">
                      Total
                    </td>
                    <td>{formatCurrency(selectedEntry.totalRevenue)}</td>
                  </tr>
                </tfoot>
              </Table>

              {selectedEntry.customerNotes && (
                <div className="mt-6">
                  <Text fw={600} mb="xs">
                    Customer Notes:
                  </Text>
                  <Text c="dimmed">{selectedEntry.customerNotes}</Text>
                </div>
              )}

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
    </div>
  );
};

export default SalesEntriesTable;
