import { useState, useEffect } from "react";
import {
  fetchSellers,
  createSeller,
  updateSeller,
  deleteSeller,
  clearSellerError,
} from "../Slices/sellerSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  TextInput,
  Button,
  Card,
  Title,
  Text,
  Grid,
  Group,
  ActionIcon,
  Table,
  Modal,
  Divider,
  Notification,
  Badge,
  SimpleGrid,
  Paper,
  Avatar,
  ScrollArea,
  Loader,
  Tooltip,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import {
  IconTrash,
  IconPlus,
  IconCheck,
  IconX,
  IconEdit,
  IconBuildingStore,
  IconAt,
  IconPhone,
  IconMapPin,
  IconId,
  IconCurrencyRupee,
  IconSearch,
} from "@tabler/icons-react";
import { fetchProducts } from "../Slices/ProductSlice";

interface Product {
  id: string;
  productName: string;
  price: number;
  category: string;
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
    productId: string;
    productName: string;
    price: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

interface RootState {
  seller: {
    sellers: any[];
    loading: boolean;
    error: string | null;
  };
  Product: {
    products: Product[];
    loading: boolean;
  };
}

const SupplierPage = () => {
  const dispatch = useDispatch();
  const {
    sellers: reduxSellers,
    loading: suppliersLoading,
    error,
  } = useSelector((state: RootState) => state.seller);
  const { products: allProducts, loading: productsLoading } = useSelector(
    (state: RootState) => state.Product
  );

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [viewModalOpened, setViewModalOpened] = useState(false);
  const [editSupplierModalOpened, setEditSupplierModalOpened] = useState(false);
  const [deleteSupplierModalOpened, setDeleteSupplierModalOpened] =
    useState(false);
  const [productSelectionModalOpened, setProductSelectionModalOpened] =
    useState(false);
  const [activeTab, setActiveTab] = useState<"list" | "add">("list");
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);

  const user = useSelector((state: any) => state.user);
  const businessId = user.profileid;

  const totalSuppliers = suppliers.length;
  const totalProducts = suppliers.reduce(
    (sum, supplier) => sum + (supplier.products?.length || 0),
    0
  );

  const supplierForm = useForm({
    initialValues: {
      businessId: businessId,
      name: "",
      email: "",
      phone: "",
      address: "",
      gstNo: "",
      products: [] as {
        productId: string;
        productName: string;
        price: number;
      }[],
    },
    validate: {
      name: (value: string) =>
        value.trim().length < 2 ? "Name must be at least 2 characters" : null,
      email: (value: string) =>
        /^\S+@\S+$/.test(value) ? null : "Invalid email",
      phone: (value: string) =>
        /^[0-9]{10,15}$/.test(value) ? null : "Phone must be 10-15 digits",
      gstNo: (value: string) =>
        value.trim().length === 15 ? null : "GST number must be 15 characters",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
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
        setIsLoading(false);
      }
    };

    fetchData();
  }, [dispatch, businessId]);

  useEffect(() => {
    if (error) {
      showNotification(error, "error");
      dispatch(clearSellerError());
    }
  }, [error, dispatch]);

  const showNotification = (message: string, type: "success" | "error") => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ ...notification, show: false }), 5000);
  };

  const handleAddSupplier = async (values: typeof supplierForm.values) => {
    try {
      setIsLoading(true);
      const payload = {
        ...values,
        contact: values.phone,
      };
      const result = await dispatch(createSeller(payload) as any).unwrap();

      const newSupplier: Supplier = {
        ...result,
        id: result._id || result.id,
        createdAt: new Date(),
        updatedAt: new Date(),
        products: result.products || values.products,
      };

      setSuppliers([...suppliers, newSupplier]);
      supplierForm.reset();
      setActiveTab("list");
      showNotification("Supplier added successfully!", "success");
    } catch (error) {
      showNotification("Failed to add supplier", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateSupplier = async (values: typeof supplierForm.values) => {
    if (!selectedSupplier) return;

    try {
      setIsLoading(true);
      const payload = {
        ...values,
        contact: values.phone,
      };
      const result = await dispatch(
        updateSeller({
          sellerId: selectedSupplier.id,
          data: payload,
        }) as any
      ).unwrap();

      const updatedSupplier: Supplier = {
        ...result,
        id: result._id || result.id || selectedSupplier.id,
        createdAt: new Date(selectedSupplier.createdAt),
        updatedAt: new Date(),
        products: result.products || values.products,
      };

      setSuppliers(
        suppliers.map((supplier) =>
          supplier.id === selectedSupplier.id ? updatedSupplier : supplier
        )
      );
      setEditSupplierModalOpened(false);
      supplierForm.reset();
      showNotification("Supplier updated successfully!", "success");
    } catch (error) {
      showNotification("Failed to update supplier", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSupplier = async () => {
    if (!selectedSupplier) return;

    try {
      await dispatch(deleteSeller(selectedSupplier.id) as any).unwrap();
      setSuppliers(suppliers.filter((s) => s.id !== selectedSupplier.id));
      setDeleteSupplierModalOpened(false);
      showNotification("Supplier deleted successfully!", "success");
    } catch (error) {
      showNotification("Failed to delete supplier", "error");
    }
  };

  const openViewModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setViewModalOpened(true);
  };

  const openEditSupplierModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    supplierForm.setValues({
      businessId: supplier.businessId,
      name: supplier.name,
      email: supplier.email,
      phone: supplier.contact,
      address: supplier.address,
      gstNo: supplier.gstNo,
      products: [...supplier.products],
    });
    setEditSupplierModalOpened(true);
  };

  const openProductSelectionModal = () => {
    setSelectedProducts(
      supplierForm.values.products.map((p) => ({
        id: p.productId,
        productName: p.productName,
        price: p.price,
        category: "",
      }))
    );
    setProductSelectionModalOpened(true);
  };

  const handleProductSelect = () => {
    supplierForm.setFieldValue(
      "products",
      selectedProducts.map((p) => ({
        productId: p.id,
        productName: p.productName,
        price: p.price,
      }))
    );
    setProductSelectionModalOpened(false);
  };

  const removeProduct = (productId: string) => {
    supplierForm.setFieldValue(
      "products",
      supplierForm.values.products.filter((p) => p.productId !== productId)
    );
  };

  const filteredSuppliers = suppliers.filter((supplier) => {
    const supplierName = supplier?.name || "";
    const searchTerm = searchQuery || "";
    return supplierName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const filteredAvailableProducts = allProducts.filter((product) => {
    const productName = product?.productName || "";
    const searchTerm = searchQuery || "";

    const isNotAlreadyAdded = !supplierForm.values.products.some(
      (p) => p.productId === product?.id
    );

    return (
      isNotAlreadyAdded &&
      productName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="container mx-auto px-4 py-8 font-['poppins']">
      {notification.show && (
        <div className="fixed top-4 right-4 z-50 w-80">
          <Notification
            color={notification.type === "success" ? "teal" : "red"}
            icon={
              notification.type === "success" ? (
                <IconCheck size="1.1rem" />
              ) : (
                <IconX size="1.1rem" />
              )
            }
            onClose={() => setNotification({ ...notification, show: false })}
          >
            {notification.message}
          </Notification>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <Title order={1} className="text-2xl text-gray-800">
          Supplier Management
        </Title>
        <Button
          onClick={() => setActiveTab("add")}
          className="bg-blue-600 hover:bg-blue-700 transition-colors"
          leftSection={<IconPlus size={16} />}
        >
          Add New Supplier
        </Button>
      </div>

      <div className="mb-6">
        <TextInput
          placeholder="Search suppliers..."
          leftSection={<IconSearch size={16} />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.currentTarget.value)}
          className="w-full md:w-1/3"
        />
      </div>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md" mb="xl">
        <Paper
          withBorder
          p="md"
          radius="md"
          className="border-l-4 border-blue-500"
        >
          <Text size="sm" color="dimmed" className="font-semibold">
            Total Suppliers
          </Text>
          <Text size="xl" className="font-bold">
            {totalSuppliers}
          </Text>
        </Paper>
        <Paper
          withBorder
          p="md"
          radius="md"
          className="border-l-4 border-green-500"
        >
          <Text size="sm" color="dimmed" className="font-semibold">
            Total Products
          </Text>
          <Text size="xl" className="font-bold">
            {totalProducts}
          </Text>
        </Paper>
        <Paper
          withBorder
          p="md"
          radius="md"
          className="border-l-4 border-purple-500"
        >
          <Text size="sm" color="dimmed" className="font-semibold">
            Avg Products/Supplier
          </Text>
          <Text size="xl" className="font-bold">
            {totalSuppliers > 0
              ? Math.round(totalProducts / totalSuppliers)
              : 0}
          </Text>
        </Paper>
      </SimpleGrid>

      {activeTab === "list" ? (
        <div className="space-y-6">
          <Title order={2} className="text-xl font-semibold text-gray-700">
            Supplier List
          </Title>

          {suppliersLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader size="xl" variant="dots" />
            </div>
          ) : filteredSuppliers.length === 0 ? (
            <Card shadow="sm" className="text-center py-10">
              <Text size="lg" className="text-gray-500">
                {searchQuery
                  ? "No suppliers match your search"
                  : "No suppliers found. Add your first supplier to get started."}
              </Text>
            </Card>
          ) : (
            <Grid gutter="md">
              {filteredSuppliers.map((supplier) => (
                <Grid.Col key={supplier.id} span={{ xs: 12, sm: 6, lg: 4 }}>
                  <Card
                    shadow="sm"
                    padding="lg"
                    radius="md"
                    withBorder
                    className="h-full flex flex-col transition-all duration-300 hover:shadow-md hover:border-blue-200 hover:scale-[1.01]"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <Title order={3} className="text-lg font-semibold">
                          {supplier.name}
                        </Title>
                        <Badge
                          color="blue"
                          variant="light"
                          className="mb-2 text-xs"
                        >
                          {supplier.businessId}
                        </Badge>
                      </div>
                      <Group gap={4}>
                        <Tooltip label="Edit">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openEditSupplierModal(supplier)}
                            size="sm"
                          >
                            <IconEdit size={16} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Delete">
                          <ActionIcon
                            color="red"
                            variant="subtle"
                            onClick={() => {
                              setSelectedSupplier(supplier);
                              setDeleteSupplierModalOpened(true);
                            }}
                            size="sm"
                          >
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </div>

                    <div className="mt-4 space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <IconAt size={16} className="text-gray-400" />
                        <span>{supplier.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <IconPhone size={16} className="text-gray-400" />
                        <span>{supplier.contact}</span>
                      </div>
                    </div>

                    <Divider my="sm" className="my-4" />

                    <div className="flex justify-between items-center mb-2">
                      <Title order={4} className="text-md font-medium">
                        Products ({supplier.products?.length || 0})
                      </Title>
                      <Button
                        variant="subtle"
                        size="xs"
                        onClick={() => openViewModal(supplier)}
                        className="text-blue-600"
                      >
                        View all
                      </Button>
                    </div>

                    {supplier.products?.length > 0 ? (
                      <div className="overflow-auto">
                        <Table striped className="text-sm">
                          <Table.Thead>
                            <Table.Tr>
                              <Table.Th>Product</Table.Th>
                              <Table.Th>Price</Table.Th>
                            </Table.Tr>
                          </Table.Thead>
                          <Table.Tbody>
                            {supplier.products.slice(0, 3).map((product) => (
                              <Table.Tr key={product.productId}>
                                <Table.Td className="py-2">
                                  {product.productName}
                                </Table.Td>
                                <Table.Td className="py-2">
                                  ₹{product.price.toLocaleString()}
                                </Table.Td>
                              </Table.Tr>
                            ))}
                            {supplier.products.length > 3 && (
                              <Table.Tr>
                                <Table.Td
                                  colSpan={2}
                                  className="text-center py-2 text-xs text-gray-500"
                                >
                                  + {supplier.products.length - 3} more products
                                </Table.Td>
                              </Table.Tr>
                            )}
                          </Table.Tbody>
                        </Table>
                      </div>
                    ) : (
                      <Text size="sm" className="text-gray-500">
                        No products added yet
                      </Text>
                    )}

                    <div className="mt-auto pt-4">
                      <Button
                        fullWidth
                        variant="outline"
                        className="border-blue-500 text-blue-500 hover:bg-blue-50"
                        onClick={() => openViewModal(supplier)}
                      >
                        View Details
                      </Button>
                    </div>
                  </Card>
                </Grid.Col>
              ))}
            </Grid>
          )}
        </div>
      ) : (
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <div className="flex justify-between items-center mb-6">
            <Title order={2} className="text-xl font-semibold">
              {selectedSupplier ? "Edit Supplier" : "Add New Supplier"}
            </Title>
            <Button
              variant="subtle"
              color="gray"
              onClick={() => {
                supplierForm.reset();
                setActiveTab("list");
                setSelectedSupplier(null);
              }}
            >
              Back to List
            </Button>
          </div>

          <form
            onSubmit={
              selectedSupplier
                ? supplierForm.onSubmit(handleUpdateSupplier)
                : supplierForm.onSubmit(handleAddSupplier)
            }
          >
            <Grid gutter="md">
              <Grid.Col span={{ xs: 12, sm: 6 }}>
                <TextInput
                  label="Supplier Name"
                  placeholder="Enter supplier name"
                  leftSection={<IconBuildingStore size={16} />}
                  {...supplierForm.getInputProps("name")}
                  required
                />
              </Grid.Col>
              <Grid.Col span={{ xs: 12, sm: 6 }}>
                <TextInput
                  label="Phone Number"
                  placeholder="Enter phone number"
                  leftSection={<IconPhone size={16} />}
                  {...supplierForm.getInputProps("phone")}
                  required
                />
              </Grid.Col>
              <Grid.Col span={{ xs: 12, sm: 6 }}>
                <TextInput
                  label="Email"
                  placeholder="Enter email address"
                  type="email"
                  leftSection={<IconAt size={16} />}
                  {...supplierForm.getInputProps("email")}
                  required
                />
              </Grid.Col>
              <Grid.Col span={{ xs: 12, sm: 6 }}>
                <TextInput
                  label="GST Number"
                  placeholder="Enter GST number"
                  leftSection={<IconId size={16} />}
                  {...supplierForm.getInputProps("gstNo")}
                  required
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <TextInput
                  label="Address"
                  placeholder="Enter full address"
                  leftSection={<IconMapPin size={16} />}
                  {...supplierForm.getInputProps("address")}
                  required
                />
              </Grid.Col>
            </Grid>

            <Divider my="xl" />

            <div className="flex justify-between items-center mb-4">
              <Title order={3} className="text-lg font-medium">
                Products ({supplierForm.values.products.length})
              </Title>
              <Button
                type="button"
                variant="outline"
                leftSection={<IconPlus size={16} />}
                onClick={openProductSelectionModal}
                loading={productsLoading}
              >
                {supplierForm.values.products.length > 0
                  ? "Add More Products"
                  : "Add Products"}
              </Button>
            </div>

            {supplierForm.values.products.length > 0 ? (
              <Table striped className="text-sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Price</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {supplierForm.values.products.map((product) => (
                    <Table.Tr key={product.productId}>
                      <Table.Td>{product.productName}</Table.Td>
                      <Table.Td>₹{product.price.toLocaleString()}</Table.Td>
                      <Table.Td>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() => removeProduct(product.productId)}
                          size="sm"
                        >
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            ) : (
              <Card withBorder className="text-center py-6">
                <Text className="text-gray-500">
                  No products added yet. Click "Add Products" to select products
                  for this supplier.
                </Text>
              </Card>
            )}

            <Group justify="flex-end" mt="xl">
              <Button
                type="button"
                variant="default"
                onClick={() => {
                  supplierForm.reset();
                  setActiveTab("list");
                  setSelectedSupplier(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700"
                loading={isLoading}
              >
                {selectedSupplier ? "Update Supplier" : "Save Supplier"}
              </Button>
            </Group>
          </form>
        </Card>
      )}

      {/* View Supplier Modal */}
      <Modal
        opened={viewModalOpened}
        onClose={() => setViewModalOpened(false)}
        title={
          <div className="flex items-center gap-2">
            <IconBuildingStore size={20} />
            <span>Supplier Details</span>
          </div>
        }
        size="lg"
        radius="md"
      >
        {selectedSupplier && (
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <Title order={3} className="text-xl font-semibold">
                  {selectedSupplier.name}
                </Title>
                <Badge color="blue" variant="light" className="mb-1 text-xs">
                  {selectedSupplier.businessId}
                </Badge>
                <Text size="sm" c="dimmed">
                  Created: {selectedSupplier.createdAt.toLocaleDateString()}
                </Text>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setViewModalOpened(false);
                  openEditSupplierModal(selectedSupplier);
                }}
                leftSection={<IconEdit size={14} />}
              >
                Edit
              </Button>
            </div>

            <Divider className="my-4" />

            <Grid>
              <Grid.Col span={6}>
                <div className="flex items-center gap-2">
                  <IconAt size={18} className="text-gray-500" />
                  <Text fw={500}>Email</Text>
                </div>
                <Text className="mt-1">{selectedSupplier.email}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <div className="flex items-center gap-2">
                  <IconPhone size={18} className="text-gray-500" />
                  <Text fw={500}>Phone</Text>
                </div>
                <Text className="mt-1">{selectedSupplier.contact}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <div className="flex items-center gap-2">
                  <IconId size={18} className="text-gray-500" />
                  <Text fw={500}>GST Number</Text>
                </div>
                <Text className="mt-1">{selectedSupplier.gstNo}</Text>
              </Grid.Col>
              <Grid.Col span={12}>
                <div className="flex items-center gap-2">
                  <IconMapPin size={18} className="text-gray-500" />
                  <Text fw={500}>Address</Text>
                </div>
                <Text className="mt-1">{selectedSupplier.address}</Text>
              </Grid.Col>
            </Grid>

            <Divider className="my-4" />

            <div className="flex justify-between items-center">
              <Title order={4} className="text-md font-medium">
                Products ({selectedSupplier.products?.length || 0})
              </Title>
            </div>

            {selectedSupplier.products?.length > 0 ? (
              <Table striped className="mt-2 text-sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Price</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {selectedSupplier.products.map((product) => (
                    <Table.Tr key={product.productId}>
                      <Table.Td>{product.productName}</Table.Td>
                      <Table.Td>₹{product.price.toLocaleString()}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            ) : (
              <Card withBorder className="text-center py-6 mt-2">
                <Text className="text-gray-500">
                  No products added yet for this supplier.
                </Text>
              </Card>
            )}

            <Group justify="space-between" mt="xl">
              <Button
                variant="outline"
                color="red"
                onClick={() => {
                  setViewModalOpened(false);
                  setDeleteSupplierModalOpened(true);
                }}
                leftSection={<IconTrash size={16} />}
              >
                Delete Supplier
              </Button>
              <Button
                onClick={() => {
                  setViewModalOpened(false);
                  openEditSupplierModal(selectedSupplier);
                }}
                className="bg-blue-600 hover:bg-blue-700"
                leftSection={<IconEdit size={16} />}
              >
                Edit Supplier
              </Button>
            </Group>
          </div>
        )}
      </Modal>

      {/* Delete Supplier Modal */}
      <Modal
        opened={deleteSupplierModalOpened}
        onClose={() => setDeleteSupplierModalOpened(false)}
        title={
          <div className="flex items-center gap-2 text-red-600">
            <IconTrash size={20} />
            <span>Delete Supplier</span>
          </div>
        }
        radius="md"
      >
        <Text>Are you sure you want to delete this supplier?</Text>
        <Text fw={500} className="mt-2">
          {selectedSupplier?.name}
        </Text>
        <Text size="sm" c="dimmed" className="mt-1">
          All associated products will also be removed.
        </Text>

        <Group justify="flex-end" mt="xl">
          <Button
            variant="default"
            onClick={() => setDeleteSupplierModalOpened(false)}
          >
            Cancel
          </Button>
          <Button color="red" onClick={handleDeleteSupplier}>
            Delete Supplier
          </Button>
        </Group>
      </Modal>

      {/* Product Selection Modal */}
      <Modal
        opened={productSelectionModalOpened}
        onClose={() => setProductSelectionModalOpened(false)}
        title="Select Products"
        size="xl"
        radius="md"
        zIndex={1000}
      >
        <div className="space-y-4">
          <TextInput
            placeholder="Search products..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            className="mb-4"
          />

          {productsLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader size="xl" variant="dots" />
            </div>
          ) : (
            <>
              <ScrollArea h={400}>
                <Table striped highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Product</Table.Th>
                      <Table.Th>Price</Table.Th>
                      <Table.Th>Action</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {filteredAvailableProducts.map((product) => (
                      <Table.Tr key={product.id}>
                        <Table.Td>
                          <div className="flex items-center gap-3">
                            <Avatar color="blue" radius="sm">
                              {product.productName.charAt(0)}
                            </Avatar>
                            <div>
                              <Text fw={500}>{product.productName}</Text>
                              <Text size="xs" c="dimmed">
                                {product.category}
                              </Text>
                            </div>
                          </div>
                        </Table.Td>
                        <Table.Td>₹{product.price.toLocaleString()}</Table.Td>
                        <Table.Td>
                          {selectedProducts.some((p) => p.id === product.id) ? (
                            <Button
                              size="xs"
                              variant="outline"
                              color="red"
                              onClick={() =>
                                setSelectedProducts(
                                  selectedProducts.filter(
                                    (p) => p.id !== product.id
                                  )
                                )
                              }
                            >
                              Remove
                            </Button>
                          ) : (
                            <Button
                              size="xs"
                              onClick={() =>
                                setSelectedProducts([
                                  ...selectedProducts,
                                  product,
                                ])
                              }
                            >
                              Add
                            </Button>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </ScrollArea>

              {selectedProducts.length > 0 && (
                <div className="mt-6">
                  <Title order={5} mb="sm">
                    Selected Products ({selectedProducts.length})
                  </Title>
                  <div className="space-y-2">
                    {selectedProducts.map((product) => (
                      <Paper
                        key={product.id}
                        p="sm"
                        withBorder
                        className="flex justify-between items-center"
                      >
                        <div>
                          <Text fw={500}>{product.productName}</Text>
                          <Text size="sm" c="dimmed">
                            ₹{product.price.toLocaleString()}
                          </Text>
                        </div>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() =>
                            setSelectedProducts(
                              selectedProducts.filter(
                                (p) => p.id !== product.id
                              )
                            )
                          }
                        >
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Paper>
                    ))}
                  </div>
                </div>
              )}

              <Group justify="flex-end" mt="xl">
                <Button
                  variant="default"
                  onClick={() => setProductSelectionModalOpened(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleProductSelect}
                  disabled={selectedProducts.length === 0}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Confirm Selection
                </Button>
              </Group>
            </>
          )}
        </div>
      </Modal>

      {/* Edit Supplier Modal */}
      <Modal
        opened={editSupplierModalOpened}
        onClose={() => {
          setEditSupplierModalOpened(false);
          supplierForm.reset();
        }}
        title={
          <div className="flex items-center gap-2">
            <IconEdit size={20} />
            <span>Edit Supplier</span>
          </div>
        }
        size="lg"
        radius="md"
      >
        <form onSubmit={supplierForm.onSubmit(handleUpdateSupplier)}>
          <Grid gutter="md">
            <Grid.Col span={{ xs: 12, sm: 6 }}>
              <TextInput
                label="Supplier Name"
                placeholder="Enter supplier name"
                leftSection={<IconBuildingStore size={16} />}
                {...supplierForm.getInputProps("name")}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ xs: 12, sm: 6 }}>
              <TextInput
                label="Phone Number"
                placeholder="Enter phone number"
                leftSection={<IconPhone size={16} />}
                {...supplierForm.getInputProps("phone")}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ xs: 12, sm: 6 }}>
              <TextInput
                label="Email"
                placeholder="Enter email address"
                type="email"
                leftSection={<IconAt size={16} />}
                {...supplierForm.getInputProps("email")}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ xs: 12, sm: 6 }}>
              <TextInput
                label="GST Number"
                placeholder="Enter GST number"
                leftSection={<IconId size={16} />}
                {...supplierForm.getInputProps("gstNo")}
                required
              />
            </Grid.Col>
            <Grid.Col span={12}>
              <TextInput
                label="Address"
                placeholder="Enter full address"
                leftSection={<IconMapPin size={16} />}
                {...supplierForm.getInputProps("address")}
                required
              />
            </Grid.Col>
          </Grid>

          <Divider my="xl" />

          <div className="flex justify-between items-center mb-4">
            <Title order={3} className="text-lg font-medium">
              Products ({supplierForm.values.products.length})
            </Title>
            <Button
              type="button"
              variant="outline"
              leftSection={<IconPlus size={16} />}
              onClick={openProductSelectionModal}
              loading={productsLoading}
            >
              {supplierForm.values.products.length > 0
                ? "Add More Products"
                : "Add Products"}
            </Button>
          </div>

          {supplierForm.values.products.length > 0 ? (
            <Table striped className="text-sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Product</Table.Th>
                  <Table.Th>Price</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {supplierForm.values.products.map((product) => (
                  <Table.Tr key={product.productId}>
                    <Table.Td>{product.productName}</Table.Td>
                    <Table.Td>₹{product.price.toLocaleString()}</Table.Td>
                    <Table.Td>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => removeProduct(product.productId)}
                        size="sm"
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          ) : (
            <Card withBorder className="text-center py-6">
              <Text className="text-gray-500">
                No products added yet. Click "Add Products" to select products
                for this supplier.
              </Text>
            </Card>
          )}

          <Group justify="flex-end" mt="xl">
            <Button
              type="button"
              variant="default"
              onClick={() => {
                setEditSupplierModalOpened(false);
                supplierForm.reset();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700"
              loading={isLoading}
            >
              Update Supplier
            </Button>
          </Group>
        </form>
      </Modal>
    </div>
  );
};

export default SupplierPage;
