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
  Grid,
  ScrollArea,
  ActionIcon,
  Group,
  Badge,
  Flex,
  Box,
  Paper,
  Stack,
  Divider,
  Tooltip,
  Menu,
} from "@mantine/core";
import { useDispatch, useSelector } from "react-redux";
import {
  IconSearch,
  IconPlus,
  IconTrash,
  IconEdit,
  IconUpload,
  IconChevronDown,
  IconFileExport,
  IconPrinter,
} from "@tabler/icons-react";
import {
  fetchProducts,
  createProduct,
  removeProduct,
  modifyProduct,
  importProductsFromExcel,
} from "../Slices/ProductSlice";
import { RootState, AppDispatch } from "../store";
import { useModal } from "../hooks/useModal";
import { useForm } from "@mantine/form";
import {
  errorNotification,
  SuccesNotification,
} from "../Services/Notificationserve";
import { toBeDisabled } from "@testing-library/jest-dom/matchers";
import { normalize } from "path";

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

interface Productdetails {
  product: {
    businessId: string;
    currentStock: number;
    reorderPoint: number;
    safetyStock: number;
    leadTime: number;
    cogs: number;
    avgDailySales: number;
  };
  productDetails: {
    name: string;
    category: string;
    description: string;
    price: number;
  };
}

const ProductTable: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error, importStatus } = useSelector(
    (state: RootState) => state.Product
  );

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const { isOpen, openModal, closeModal } = useModal();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const user = useSelector((state: any) => state.user);

  const itemsPerPage = 12;

  const form = useForm({
    initialValues: {
      id: "",
      productName: "",
      category: "",
      description: "",
      price: 0,
      currentStock: 0,
      reorderPoint: 0,
      safetyStock: 0,
      leadTime: 0,
      cogs: 0,
      avgDailySales: 0,
    },
    validate: {
      productName: (value: string) =>
        value.trim() ? null : "Product Name is required",
      category: (value: string) =>
        value.trim() ? null : "Category is required",
      description: (value: string) =>
        value.trim() ? null : "Description is required",
      price: (value: number) =>
        value > 0 ? null : "Price must be greater than zero",
      currentStock: (value: number) =>
        value >= 0 ? null : "Current stock cannot be negative",
      reorderPoint: (value: number) =>
        value >= 0 ? null : "Reorder point cannot be negative",
      safetyStock: (value: number) =>
        value >= 0 ? null : "Safety stock cannot be negative",
      leadTime: (value: number) =>
        value >= 0 ? null : "Lead time cannot be negative",
      cogs: (value: number) => (value >= 0 ? null : "COGS cannot be negative"),
      avgDailySales: (value: number) =>
        value >= 0 ? null : "Average daily sales cannot be negative",
    },
  });

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const filteredProducts = products.filter((product: Product) => {
    const productName = product?.productName || "";
    return productName.toLowerCase().includes(search.toLowerCase());
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handleSubmit = async () => {
    if (!form.isValid()) return;

    const newProduct: Productdetails = {
      product: {
        businessId: user.profileid,
        currentStock: Number(form.values.currentStock),
        reorderPoint: Number(form.values.reorderPoint),
        safetyStock: Number(form.values.safetyStock),
        leadTime: Number(form.values.leadTime),
        cogs: Number(form.values.cogs),
        avgDailySales: Number(form.values.avgDailySales),
      },
      productDetails: {
        name: form.values.productName.trim(),
        category: form.values.category.trim(),
        description: form.values.description.trim(),
        price: Number(form.values.price),
      },
    };

    try {
      if (isEditModalOpen && currentProduct) {
        await dispatch(
          modifyProduct({
            id: currentProduct.id,
            data: newProduct,
          })
        );
        SuccesNotification("Product Updated", "Product updated successfully!");
      } else {
        await dispatch(createProduct(newProduct));
        SuccesNotification("Product Added", "New product added successfully!");
      }
      form.reset();
      closeModal();
      setIsEditModalOpen(false);
      dispatch(fetchProducts());
    } catch (error) {
      errorNotification("Error", "Failed to save product.");
    }
  };

  const handleEditClick = (product: Product) => {
    setCurrentProduct(product);
    form.setValues({
      id: product.id,
      productName: product.productName,
      category: product.category,
      description: product.description,
      price: product.price,
      currentStock: product.currentStock,
      reorderPoint: product.reorderPoint,
      safetyStock: product.safetyStock,
      leadTime: product.leadTime,
      cogs: product.cogs,
      avgDailySales: product.avgDailySales,
    });
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (productId: string) => {
    setProductToDelete(productId);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;

    try {
      await dispatch(removeProduct(productToDelete));
      SuccesNotification("Deleted", "Product deleted successfully!");
      dispatch(fetchProducts());
    } catch (error) {
      errorNotification("Error", "Failed to delete product.");
    } finally {
      setDeleteModalOpen(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleImportSubmit = async () => {
    if (!file) return;

    try {
      console.log("called");
      await dispatch(importProductsFromExcel(file)).unwrap();

      SuccesNotification("Success", "Products imported successfully!");
      dispatch(fetchProducts());
    } catch (error: any) {
      errorNotification(
        "Error",
        error?.message || "Failed to import products."
      );
    } finally {
      setImportModalOpen(false);
      setFile(null);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error)
    return <div className="text-red-500">Error: {error.toString()}</div>;

  const getStockStatus = (current: number, reorder: number) => {
    if (current <= 0) return "out-of-stock";
    if (current <= reorder) return "low-stock";
    return "in-stock";
  };

  const getStockBadge = (current: number, reorder: number) => {
    const status = getStockStatus(current, reorder);
    const badgeStyle = {
      fontSize: "0.4rem",
      padding: "0.1rem 0.3rem",
      height: "auto",
      lineHeight: "1.2",
    };
    switch (status) {
      case "out-of-stock":
        return (
          <Badge color="red" style={badgeStyle}>
            Out of Stock
          </Badge>
        );
      case "low-stock":
        return (
          <Badge color="yellow" style={badgeStyle}>
            Low Stock
          </Badge>
        );
      default:
        return (
          <Badge color="green" style={badgeStyle}>
            In Stock
          </Badge>
        );
    }
  };

  return (
    <Box p="md" bg="gray.0" className="font-['poppins']">
      <Card shadow="sm" radius="md" withBorder>
        {/* Header */}
        <Flex justify="space-between" align="center" mb="lg">
          <Box>
            <Title order={2} c="gray.8">
              Product Inventory
            </Title>
            <Text size="sm" c="dimmed">
              Manage your product catalog and inventory
            </Text>
          </Box>

          <Group>
            <Menu position="bottom-end">
              <Menu.Target>
                <Button
                  variant="outline"
                  color="gray"
                  leftSection={<IconUpload size={16} />}
                  rightSection={<IconChevronDown size={16} />}
                  loading={importStatus === "loading"}
                >
                  Import/Export
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<IconFileExport size={16} />}>
                  Export as CSV
                </Menu.Item>
                <Menu.Item leftSection={<IconFileExport size={16} />}>
                  Export as Excel
                </Menu.Item>
                <Menu.Item
                  leftSection={<IconUpload size={16} />}
                  onClick={() => setImportModalOpen(true)}
                >
                  Import Products
                </Menu.Item>
                <Menu.Item leftSection={<IconPrinter size={16} />}>
                  Print Inventory
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={openModal}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Add Product
            </Button>
          </Group>
        </Flex>

        {/* Filters */}
        <Paper withBorder p="md" mb="lg" radius="md">
          <Flex gap="md" align="flex-end">
            <TextInput
              placeholder="Search products..."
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

        {/* Products Table */}
        <Box style={{ overflowX: "auto" }}>
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>ID</Table.Th>
                <Table.Th>Product</Table.Th>
                <Table.Th>Category</Table.Th>
                <Table.Th>Price</Table.Th>
                <Table.Th>Stock</Table.Th>
                <Table.Th>Reorder</Table.Th>
                <Table.Th>Safety</Table.Th>
                <Table.Th>Lead Time</Table.Th>
                <Table.Th>COGS</Table.Th>
                <Table.Th>Avg Sales</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {currentProducts.map((product: Product) => (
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
                    {product.description && (
                      <Text size="xs" c="dimmed" lineClamp={1}>
                        {product.description}
                      </Text>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Badge size="sm" variant="light" color="gray">
                      {product.category}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      $
                      {product.price.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Flex align="center" gap="xs">
                      {getStockBadge(
                        product.currentStock,
                        product.reorderPoint
                      )}
                      <Text size="sm">{product.currentStock}</Text>
                    </Flex>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{product.reorderPoint}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{product.safetyStock}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{product.leadTime}d</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      $
                      {product.cogs.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {Number(product.avgDailySales).toFixed(2)}/day
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Group gap={4} wrap="nowrap">
                      <Tooltip label="Edit">
                        <ActionIcon
                          variant="subtle"
                          color="blue"
                          onClick={() => handleEditClick(product)}
                          size="sm"
                        >
                          <IconEdit size={16} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Delete">
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() => handleDeleteClick(product.id)}
                          size="sm"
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
        </Box>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <Box py="xl" ta="center">
            <Text size="lg" c="dimmed" mt="md">
              No products found
            </Text>
            <Text size="sm" c="dimmed" mt="xs">
              Try adjusting your search or add a new product
            </Text>
            <Button
              variant="outline"
              mt="md"
              leftSection={<IconPlus size={16} />}
              onClick={openModal}
            >
              Add Product
            </Button>
          </Box>
        )}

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

            <Flex align="center" gap="md">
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
          </Flex>
        )}
      </Card>

      {/* Add/Edit Product Modal */}
      <Modal
        opened={isOpen || isEditModalOpen}
        onClose={() => {
          closeModal();
          setIsEditModalOpen(false);
        }}
        title={isEditModalOpen ? "Edit Product" : "Add New Product"}
        size="lg"
        centered
        zIndex={9999}
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="Product Name"
                {...form.getInputProps("productName")}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput label="Category" {...form.getInputProps("category")} />
            </Grid.Col>
            <Grid.Col span={12}>
              <TextInput
                label="Description"
                {...form.getInputProps("description")}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput
                label="Price"
                {...form.getInputProps("price")}
                min={0}
                prefix="$"
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput
                label="Current Stock"
                {...form.getInputProps("currentStock")}
                min={0}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput
                label="Reorder Point"
                {...form.getInputProps("reorderPoint")}
                min={0}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput
                label="Safety Stock"
                {...form.getInputProps("safetyStock")}
                min={0}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput
                label="Lead Time (days)"
                {...form.getInputProps("leadTime")}
                min={0}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput
                label="Cost of Goods Sold (COGS)"
                {...form.getInputProps("cogs")}
                min={0}
                prefix="$"
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput
                label="Avg Daily Sales"
                {...form.getInputProps("avgDailySales")}
                min={0}
              />
            </Grid.Col>
          </Grid>
          <Group justify="flex-end" mt="xl">
            <Button
              variant="default"
              onClick={() => {
                closeModal();
                setIsEditModalOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isEditModalOpen ? "Update Product" : "Add Product"}
            </Button>
          </Group>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        opened={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Delete"
        size="sm"
        centered
        zIndex={9999}
      >
        <Text>Are you sure you want to delete this product?</Text>
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={() => setDeleteModalOpen(false)}>
            Cancel
          </Button>
          <Button color="red" onClick={confirmDelete}>
            Delete
          </Button>
        </Group>
      </Modal>

      {/* Import Modal */}
      <Modal
        opened={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Import Products"
        size="md"
        centered
        zIndex={9999}
      >
        <Stack>
          <Text size="sm" c="dimmed">
            Upload a CSV or Excel file with product data
          </Text>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
          <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={() => setImportModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleImportSubmit}
              disabled={!file || importStatus === "loading"}
              loading={importStatus === "loading"}
            >
              Import
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
};

export default ProductTable;
