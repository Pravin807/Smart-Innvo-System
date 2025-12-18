import React, { useState } from 'react';
import { Table, Button, NumberInput, Select } from '@mantine/core';
import { notifications } from '@mantine/notifications';

interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

const Billing: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  // Mock product data (replace with API call in real app)
  const availableProducts: Product[] = [
    { id: '1', name: 'Paracetamol', price: 10, quantity: 100 },
    { id: '2', name: 'Notebook', price: 20, quantity: 50 },
    { id: '3', name: 'Pen', price: 5, quantity: 200 },
  ];

  const handleAddProduct = () => {
    const product = availableProducts.find((p) => p.id === selectedProduct);
    if (product) {
      // Check if the product already exists in the bill
      const existingProductIndex = products.findIndex((p) => p.id === product.id);

      if (existingProductIndex !== -1) {
        // If the product exists, update its quantity
        const updatedProducts = [...products];
        updatedProducts[existingProductIndex].quantity += quantity;
        setProducts(updatedProducts);
      } else {
        // If the product doesn't exist, add it as a new entry
        setProducts([...products, { ...product, quantity }]);
      }

      setSelectedProduct('');
      setQuantity(1);
      notifications.show({
        title: 'Product Added',
        message: `${product.name} added to the bill.`,
        color: 'green',
      });
    }
  };

  const handleGenerateBill = () => {
    const total = products.reduce((sum, item) => sum + item.price * item.quantity, 0);
    notifications.show({
      title: 'Bill Generated',
      message: `Total Amount: $${total}`,
      color: 'blue',
    });
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Billing Page</h1>

      {/* Product Selection */}
      <div className="mb-4">
        <Select
          label="Select Product"
          placeholder="Choose a product"
          data={availableProducts.map((p) => ({ value: p.id, label: p.name }))}
          value={selectedProduct}
          onChange={(value) => setSelectedProduct(value || '')}
        />
        <NumberInput
          label="Quantity"
          value={quantity}
          onChange={(value) => setQuantity(typeof value === 'number' ? value : 1)}
          min={1}
          className="mt-2"
        />
        <Button onClick={handleAddProduct} className="mt-4">
          Add Product
        </Button>
      </div>

      {/* Bill Table */}
      <Table striped className="mt-4">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.name}</td>
              <td>${product.price}</td>
              <td>{product.quantity}</td>
              <td>${product.price * product.quantity}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Generate Bill Button */}
      <Button onClick={handleGenerateBill} className="mt-4">
        Generate Bill
      </Button>
    </div>
  );
};

export default Billing;