import { useState, useEffect } from 'react';
import {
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
  NumberInput,
  Button,
  Select,
  LoadingOverlay,
  Paper
} from '@mantine/core';
import { IconTrash, IconPlus, IconCheck, IconX, IconShoppingCart } from '@tabler/icons-react';

interface Product {
  id: string;
  name: string;
  price: number;
  sku: string;
  stock: number;
}

interface Supplier {
  id: string;
  name: string;
  products: Product[];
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
  items: OrderItem[];
  total: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  createdAt: Date;
}

const OrderPage = () => {
  // Mock data for suppliers and products
  const [suppliers, setSuppliers] = useState<Supplier[]>([
    {
      id: '1',
      name: 'Global Electronics',
      products: [
        { id: 'p1', name: 'Laptop', price: 45000, sku: 'ELEC-LP-001', stock: 50 },
        { id: 'p2', name: 'Monitor', price: 12000, sku: 'ELEC-MN-002', stock: 30 },
      ],
    },
    {
      id: '2',
      name: 'Premium Textiles',
      products: [
        { id: 'p3', name: 'Cotton Fabric', price: 850, sku: 'TEXT-CF-101', stock: 200 },
        { id: 'p4', name: 'Silk Saree', price: 3500, sku: 'TEXT-SS-102', stock: 45 },
      ],
    },
  ]);

  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'ord-1',
      supplierId: '1',
      supplierName: 'Global Electronics',
      items: [
        { productId: 'p1', name: 'Laptop', price: 45000, quantity: 2, sku: 'ELEC-LP-001' },
      ],
      total: 90000,
      status: 'approved',
      createdAt: new Date('2023-05-15'),
    },
  ]);

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [currentOrder, setCurrentOrder] = useState<OrderItem[]>([]);
  const [orderModalOpened, setOrderModalOpened] = useState(false);
  const [viewOrderModalOpened, setViewOrderModalOpened] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [notification, setNotification] = useState<{show: boolean, message: string, type: 'success' | 'error'}>({show: false, message: '', type: 'success'});

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({...notification, show: false}), 5000);
  };

  const addToOrder = (product: Product) => {
    setCurrentOrder(prev => {
      const existingItem = prev.find(item => item.productId === product.id);
      if (existingItem) {
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prev, {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          sku: product.sku
        }];
      }
    });
    showNotification('Product added to order', 'success');
  };

  const removeFromOrder = (productId: string) => {
    setCurrentOrder(prev => prev.filter(item => item.productId !== productId));
    showNotification('Product removed from order', 'success');
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setCurrentOrder(prev =>
      prev.map(item =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const submitOrder = () => {
    if (!selectedSupplier || currentOrder.length === 0) {
      showNotification('Please select products to order', 'error');
      return;
    }

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      supplierId: selectedSupplier.id,
      supplierName: selectedSupplier.name,
      items: [...currentOrder],
      total: currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      status: 'submitted',
      createdAt: new Date(),
    };

    setOrders([...orders, newOrder]);
    setCurrentOrder([]);
    setSelectedSupplier(null);
    setOrderModalOpened(false);
    showNotification('Order submitted successfully!', 'success');
  };

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'draft':
        return <Badge color="gray">Draft</Badge>;
      case 'submitted':
        return <Badge color="blue">Submitted</Badge>;
      case 'approved':
        return <Badge color="green">Approved</Badge>;
      case 'rejected':
        return <Badge color="red">Rejected</Badge>;
      default:
        return <Badge color="gray">Unknown</Badge>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {notification.show && (
        <div className="fixed top-4 right-4 z-50 w-80">
          <Notification 
            color={notification.type === 'success' ? 'teal' : 'red'}
            icon={notification.type === 'success' ? <IconCheck size="1.1rem" /> : <IconX size="1.1rem" />}
            onClose={() => setNotification({...notification, show: false})}
          >
            {notification.message}
          </Notification>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <Title order={1} className="text-3xl font-bold text-gray-800">
          Order Management
        </Title>
        <Button
          leftSection={<IconPlus size={16} />}
          onClick={() => setOrderModalOpened(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          Create New Order
        </Button>
      </div>

      {/* Orders List */}
      <Paper withBorder p="md" radius="md" className="mb-8">
        <Title order={2} className="text-xl font-semibold mb-4">
          Recent Orders
        </Title>
        
        {orders.length === 0 ? (
          <Text className="text-gray-500 text-center py-8">No orders found</Text>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Order ID</Table.Th>
                <Table.Th>Supplier</Table.Th>
                <Table.Th>Items</Table.Th>
                <Table.Th>Total</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Date</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {orders.map(order => (
                <Table.Tr key={order.id}>
                  <Table.Td>#{order.id.slice(-6)}</Table.Td>
                  <Table.Td>{order.supplierName}</Table.Td>
                  <Table.Td>{order.items.length}</Table.Td>
                  <Table.Td>₹{order.total.toLocaleString()}</Table.Td>
                  <Table.Td>{getStatusBadge(order.status)}</Table.Td>
                  <Table.Td>{order.createdAt.toLocaleDateString()}</Table.Td>
                  <Table.Td>
                    <Button
                      variant="subtle"
                      size="sm"
                      onClick={() => {
                        setSelectedOrder(order);
                        setViewOrderModalOpened(true);
                      }}
                    >
                      View
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>

      {/* Create Order Modal */}
      <Modal
        opened={orderModalOpened}
        onClose={() => {
          setOrderModalOpened(false);
          setSelectedSupplier(null);
          setCurrentOrder([]);
        }}
        title="Create New Order"
        size="xl"
      >
        <div className="space-y-6">
          <Select
            label="Select Supplier"
            placeholder="Choose a supplier"
            data={suppliers.map(s => ({ value: s.id, label: s.name }))}
            value={selectedSupplier?.id || null}
            onChange={(value) => {
              const supplier = suppliers.find(s => s.id === value);
              setSelectedSupplier(supplier || null);
              setCurrentOrder([]);
            }}
            required
          />

          {selectedSupplier && (
            <>
              <Divider />
              <Title order={4} className="text-lg font-medium">
                Available Products
              </Title>
              
              <Table striped>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>SKU</Table.Th>
                    <Table.Th>Price</Table.Th>
                    <Table.Th>Stock</Table.Th>
                    <Table.Th>Action</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {selectedSupplier.products.map(product => (
                    <Table.Tr key={product.id}>
                      <Table.Td>{product.name}</Table.Td>
                      <Table.Td>{product.sku}</Table.Td>
                      <Table.Td>₹{product.price.toLocaleString()}</Table.Td>
                      <Table.Td>{product.stock}</Table.Td>
                      <Table.Td>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addToOrder(product)}
                        >
                          Add to Order
                        </Button>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </>
          )}

          {currentOrder.length > 0 && (
            <>
              <Divider />
              <Title order={4} className="text-lg font-medium">
                Current Order Items
              </Title>
              
              <Table striped>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Price</Table.Th>
                    <Table.Th>Quantity</Table.Th>
                    <Table.Th>Total</Table.Th>
                    <Table.Th>Action</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {currentOrder.map(item => (
                    <Table.Tr key={item.productId}>
                      <Table.Td>{item.name}</Table.Td>
                      <Table.Td>₹{item.price.toLocaleString()}</Table.Td>
                      <Table.Td>
                        <NumberInput
                          min={1}
                          value={item.quantity}
                          onChange={(value) => updateQuantity(item.productId, Number(value))}
                          className="w-20"
                        />
                      </Table.Td>
                      <Table.Td>₹{(item.price * item.quantity).toLocaleString()}</Table.Td>
                      <Table.Td>
                        <ActionIcon
                          color="red"
                          variant="outline"
                          onClick={() => removeFromOrder(item.productId)}
                        >
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>

              <div className="flex justify-between items-center mt-4">
                <Text size="lg" fw={500}>
                  Order Total: ₹{currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString()}
                </Text>
                <Button
                  leftSection={<IconShoppingCart size={16} />}
                  onClick={submitOrder}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Submit Order
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* View Order Modal */}
      <Modal
        opened={viewOrderModalOpened}
        onClose={() => setViewOrderModalOpened(false)}
        title={`Order #${selectedOrder?.id.slice(-6)} Details`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-4">
            <Grid>
              <Grid.Col span={6}>
                <Text fw={500}>Supplier:</Text>
                <Text>{selectedOrder.supplierName}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text fw={500}>Status:</Text>
                {getStatusBadge(selectedOrder.status)}
              </Grid.Col>
              <Grid.Col span={6}>
                <Text fw={500}>Date:</Text>
                <Text>{selectedOrder.createdAt.toLocaleDateString()}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text fw={500}>Total:</Text>
                <Text>₹{selectedOrder.total.toLocaleString()}</Text>
              </Grid.Col>
            </Grid>

            <Divider />

            <Title order={4} className="text-lg font-medium">
              Order Items ({selectedOrder.items.length})
            </Title>

            <Table striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Product</Table.Th>
                  <Table.Th>SKU</Table.Th>
                  <Table.Th>Price</Table.Th>
                  <Table.Th>Qty</Table.Th>
                  <Table.Th>Total</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {selectedOrder.items.map(item => (
                  <Table.Tr key={item.productId}>
                    <Table.Td>{item.name}</Table.Td>
                    <Table.Td>{item.sku}</Table.Td>
                    <Table.Td>₹{item.price.toLocaleString()}</Table.Td>
                    <Table.Td>{item.quantity}</Table.Td>
                    <Table.Td>₹{(item.price * item.quantity).toLocaleString()}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>

            {selectedOrder.status === 'submitted' && (
              <Group justify="flex-end" mt="xl">
                <Button
                  variant="outline"
                  color="red"
                  onClick={() => {
                    // Handle reject
                    setOrders(orders.map(o => 
                      o.id === selectedOrder.id ? { ...o, status: 'rejected' } : o
                    ));
                    setViewOrderModalOpened(false);
                    showNotification('Order rejected', 'success');
                  }}
                >
                  Reject Order
                </Button>
                <Button
                  color="green"
                  onClick={() => {
                    // Handle approve
                    setOrders(orders.map(o => 
                      o.id === selectedOrder.id ? { ...o, status: 'approved' } : o
                    ));
                    setViewOrderModalOpened(false);
                    showNotification('Order approved', 'success');
                  }}
                >
                  Approve Order
                </Button>
              </Group>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrderPage;