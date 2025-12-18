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
  Flex,
  Box,
  Group,
  Badge,
  ActionIcon,
  Tooltip,
  Select,
  Loader,
  Alert,
  RingProgress,
  Center,
  Collapse,
} from "@mantine/core";
import { useDispatch, useSelector } from "react-redux";
import {
  IconSearch,
  IconPlus,
  IconRefresh,
  IconAlertCircle,
  IconBug,
} from "@tabler/icons-react";
import { fetchProducts } from "../Slices/ProductSlice";
import { RootState, AppDispatch } from "../store";
import { useModal } from "../hooks/useModal";
import { fetchSellers } from "../Slices/sellerSlice";
import { linkProductToSupplier } from "../Slices/productSupplierSlice";
import {
  errorNotification,
  SuccesNotification,
} from "../Services/Notificationserve";
import { useForm } from "@mantine/form";

interface SupplierInfo {
  supplierId: string;
  purchasePrice: number;
  priority: number;
}

interface Product {
  id: string;
  productName: string;
  category: string;
  price: number;
  currentStock: number;
  reorderPoint: number;
  suppliers?: SupplierInfo[];
}

interface Seller {
  id: string;
  name: string;
}

const UnassignedProductsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error } = useSelector(
    (state: RootState) => state.Product
  );
  const { sellers } = useSelector((state: RootState) => state.seller);
  const { isOpen, openModal, closeModal } = useModal();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [suppliersLoading, setSuppliersLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [showDebug, setShowDebug] = useState(false);

  const itemsPerPage = 10;
  const user = useSelector((state: any) => state.user);
  const businessId = user.profileid;

  const form = useForm({
    initialValues: {
      supplierId: "",
      purchasePrice: 0,
      priority: 1,
    },
    validate: {
      supplierId: (value: string) => (value ? null : "Supplier is required"),
      purchasePrice: (value: number) =>
        value > 0 ? null : "Must be greater than 0",
      priority: (value: number) =>
        value > 0 ? null : "Must be greater than 0",
    },
  });

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    const loadSuppliers = async () => {
      setSuppliersLoading(true);
      try {
        await dispatch(fetchSellers(businessId));
      } finally {
        setSuppliersLoading(false);
      }
    };

    if (isOpen) {
      loadSuppliers();
    }
  }, [dispatch, isOpen, businessId]);

  // STRICT filtering - only products with NO suppliers
  const unassignedProducts = products.filter((product) => {
    // No suppliers field at all
    if (!product.hasOwnProperty("suppliers")) return true;

    // Suppliers is null/undefined
    if (product.suppliers === null || product.suppliers === undefined)
      return true;

    // Suppliers is empty array
    if (Array.isArray(product.suppliers) && product.suppliers.length === 0)
      return true;

    // Has suppliers - exclude from list
    return false;
  });

  // Debug logging
  useEffect(() => {
    console.log("--- PRODUCT DEBUG INFO ---");
    console.log("Total products:", products.length);
    console.log("Unassigned products:", unassignedProducts.length);

    // Log sample products and their supplier status
    products.slice(0, 3).forEach((p) => {
      console.log(`Product ${p.id} (${p.productName}):`, {
        hasSuppliers: "suppliers" in p,
        suppliers: p.suppliers,
        isUnassigned: unassignedProducts.includes(p),
      });
    });
  }, [products, unassignedProducts]);

  const filteredProducts = unassignedProducts.filter((product) => {
    return product.productName.toLowerCase().includes(search.toLowerCase());
  });

  // Statistics
  const totalProducts = products.length;
  const unassignedCount = unassignedProducts.length;
  const assignedCount = totalProducts - unassignedCount;
  const assignmentPercentage =
    totalProducts > 0 ? Math.round((assignedCount / totalProducts) * 100) : 0;

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handleAddSupplier = (product: Product) => {
    setSelectedProduct(product);
    form.setFieldValue("purchasePrice", product.price * 0.8);
    setApiError(null);
    openModal();
  };

  const handleSubmit = async (values: typeof form.values) => {
    if (!selectedProduct) return;

    try {
      const result = await dispatch(
        linkProductToSupplier({
          productId: selectedProduct.id,
          supplierId: values.supplierId,
          purchasePrice: values.purchasePrice,
        })
      );

      if (linkProductToSupplier.rejected.match(result)) {
        const errorPayload = result.payload as { message?: string };
        throw new Error(errorPayload?.message || "Failed to add supplier");
      }

      const supplierName =
        sellers.find((s) => s.id === values.supplierId)?.name || "Supplier";
      SuccesNotification(
        "Supplier Added",
        `${supplierName} added to ${selectedProduct.productName}`
      );

      dispatch(fetchProducts());
      closeModal();
      form.reset();
    } catch (error: any) {
      setApiError(error.message || "Failed to add supplier");
      errorNotification("Error", error.message || "Failed to add supplier");
    }
  };

  const supplierOptions = sellers.map((seller) => ({
    value: seller.id,
    label: seller.name,
  }));

  if (loading) {
    return (
      <Box className="flex justify-center items-center h-64">
        <Loader size="xl" />
      </Box>
    );
  }

  if (error) {
    return (
      <Box className="text-center py-8">
        <Alert
          icon={<IconAlertCircle size={18} />}
          title="Error loading products"
          color="red"
          mb="md"
        >
          {error.toString()}
        </Alert>
        <Button
          onClick={() => dispatch(fetchProducts())}
          leftSection={<IconRefresh size={16} />}
          mt="md"
        >
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box p="md" className="font-['poppins']">
      {/* Debug toggle */}
      <Flex justify="flex-end" mb="sm">
        <Button
          size="xs"
          variant="outline"
          leftSection={<IconBug size={14} />}
          onClick={() => setShowDebug(!showDebug)}
        >
          {showDebug ? "Hide Debug" : "Show Debug"}
        </Button>
      </Flex>

      <Collapse in={showDebug}>
        <Card mb="md" withBorder>
          <Title order={4} mb="sm">
            Debug Information
          </Title>
          <Grid>
            <Grid.Col span={4}>
              <Text fw={500}>Total Products:</Text>
              <Text>{totalProducts}</Text>
            </Grid.Col>
            <Grid.Col span={4}>
              <Text fw={500}>Unassigned:</Text>
              <Text>{unassignedCount}</Text>
            </Grid.Col>
            <Grid.Col span={4}>
              <Text fw={500}>Assigned:</Text>
              <Text>{assignedCount}</Text>
            </Grid.Col>
          </Grid>

          <Text fw={500} mt="sm">
            Sample Products:
          </Text>
          <Box style={{ maxHeight: 200, overflowY: "auto" }}>
            {products.slice(0, 3).map((p) => (
              <Box key={p.id} mb="xs">
                <Text size="sm">
                  {p.productName} - Suppliers: {JSON.stringify(p.suppliers)}
                </Text>
              </Box>
            ))}
          </Box>
        </Card>
      </Collapse>

      <Card shadow="sm" radius="md" withBorder>
        <Flex justify="space-between" align="center" mb="lg">
          <Box>
            <Title order={2} className="text-gray-800">
              Products Without Suppliers
            </Title>
            <Text size="sm" className="text-gray-500">
              Showing {unassignedCount} unassigned products of {totalProducts}
            </Text>
          </Box>

          <Group>
            <RingProgress
              size={60}
              thickness={6}
              sections={[{ value: assignmentPercentage, color: "green" }]}
              label={
                <Text size="xs" ta="center">
                  {assignmentPercentage}%
                </Text>
              }
            />
            <TextInput
              placeholder="Search products..."
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              className="w-64"
            />
          </Group>
        </Flex>

        <Box className="overflow-x-auto">
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Product</Table.Th>
                <Table.Th>Category</Table.Th>
                <Table.Th>Price</Table.Th>
                <Table.Th>Stock</Table.Th>
                <Table.Th>Supplier Status</Table.Th>
                <Table.Th>Suppliers Count</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {currentProducts.length > 0 ? (
                currentProducts.map((product) => (
                  <Table.Tr key={product.id}>
                    <Table.Td>
                      <Text fw={500}>{product.productName}</Text>
                      <Text size="xs" c="dimmed">
                        ID: {product.id}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light" color="blue">
                        {product.category}
                      </Badge>
                    </Table.Td>
                    <Table.Td>${product.price.toFixed(2)}</Table.Td>
                    <Table.Td>
                      <Badge
                        color={
                          product.currentStock <= product.reorderPoint
                            ? "orange"
                            : "green"
                        }
                        variant="light"
                      >
                        {product.currentStock} / {product.reorderPoint}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color="red" variant="dot">
                        No Supplier
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="xs" c="dimmed">
                        {product.suppliers ? product.suppliers.length : "None"}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Tooltip label="Add Supplier">
                        <ActionIcon
                          variant="light"
                          color="blue"
                          onClick={() => handleAddSupplier(product)}
                        >
                          <IconPlus size={16} />
                        </ActionIcon>
                      </Tooltip>
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={7} py="xl">
                    <Text ta="center" c="dimmed">
                      {search
                        ? "No matching unassigned products found"
                        : "All products have suppliers assigned"}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Box>

        {filteredProducts.length > 0 && (
          <Flex justify="space-between" align="center" mt="md">
            <Text size="sm" c="dimmed">
              Page {currentPage} of{" "}
              {Math.ceil(filteredProducts.length / itemsPerPage)}
            </Text>
            <Pagination
              value={currentPage}
              onChange={setCurrentPage}
              total={Math.ceil(filteredProducts.length / itemsPerPage)}
            />
          </Flex>
        )}
      </Card>

      <Modal
        opened={isOpen}
        onClose={() => {
          closeModal();
          form.reset();
          setApiError(null);
        }}
        title={`Assign Supplier to ${
          selectedProduct?.productName || "Product"
        }`}
        size="md"
        centered
      >
        {apiError && (
          <Alert icon={<IconAlertCircle />} color="red" mb="md">
            {apiError}
          </Alert>
        )}

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Grid gutter="md">
            <Grid.Col span={12}>
              <Select
                label="Select Supplier"
                placeholder="Choose a supplier"
                data={supplierOptions}
                searchable
                nothingFoundMessage="No suppliers found"
                {...form.getInputProps("supplierId")}
                required
                disabled={suppliersLoading}
              />
            </Grid.Col>

            <Grid.Col span={6}>
              <NumberInput
                label="Purchase Price"
                min={0}
                decimalScale={2}
                prefix="$"
                {...form.getInputProps("purchasePrice")}
                required
              />
            </Grid.Col>

            <Grid.Col span={6}>
              <NumberInput
                label="Priority"
                min={1}
                max={10}
                {...form.getInputProps("priority")}
                required
              />
            </Grid.Col>

            <Grid.Col span={12}>
              <Group justify="flex-end" mt="md">
                <Button variant="default" onClick={closeModal}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={loading}
                  disabled={!form.isValid()}
                >
                  Assign Supplier
                </Button>
              </Group>
            </Grid.Col>
          </Grid>
        </form>
      </Modal>
    </Box>
  );
};

export default UnassignedProductsPage;
