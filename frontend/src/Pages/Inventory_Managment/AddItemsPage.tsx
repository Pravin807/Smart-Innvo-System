import React, { useState } from "react";

interface Item {
  sku: string;
  productName: string;
  category: string;
  price: number;
  stock: number;
  supplier: string;
  reorderLevel: number;
}

interface ItemErrors {
  sku?: string;
  productName?: string;
  category?: string;
  price?: string;
  stock?: string;
  supplier?: string;
  reorderLevel?: string;
}

const AddItemsPage: React.FC = () => {
  const [item, setItem] = useState<Item>({
    sku: "",
    productName: "",
    category: "",
    price: 0,
    stock: 0,
    supplier: "",
    reorderLevel: 0,
  });

  const [errors, setErrors] = useState<ItemErrors>({});

  const validateForm = () => {
    const newErrors: ItemErrors = {};

    if (!item.sku) newErrors.sku = "SKU is required";
    if (!item.productName) newErrors.productName = "Product Name is required";
    if (!item.category) newErrors.category = "Category is required";
    if (item.price <= 0) newErrors.price = "Price must be greater than 0";
    if (item.stock < 0) newErrors.stock = "Stock cannot be negative";
    if (!item.supplier) newErrors.supplier = "Supplier is required";
    if (item.reorderLevel < 0)
      newErrors.reorderLevel = "Reorder Level cannot be negative";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      // Submit the form (e.g., send data to an API)
      console.log("Item submitted:", item);
      alert("Item added successfully!");
      // Reset the form
      setItem({
        sku: "",
        productName: "",
        category: "",
        price: 0,
        stock: 0,
        supplier: "",
        reorderLevel: 0,
      });
    } else {
      console.log("Form has errors");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setItem((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "stock" || name === "reorderLevel"
          ? Number(value)
          : value,
    }));
  };

  return (
    <div className="p-6 bg-gray-100 dark:bg-slate-900 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Add New Item</h1>
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* SKU */}
          <div className="flex flex-col">
            <label className="font-medium mb-2">SKU</label>
            <input
              type="text"
              name="sku"
              value={item.sku}
              onChange={handleChange}
              className={`p-2 border rounded-lg ${
                errors.sku ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter SKU"
            />
            {errors.sku && (
              <p className="text-red-500 text-sm mt-1">{errors.sku}</p>
            )}
          </div>

          {/* Product Name */}
          <div className="flex flex-col">
            <label className="font-medium mb-2">Product Name</label>
            <input
              type="text"
              name="productName"
              value={item.productName}
              onChange={handleChange}
              className={`p-2 border rounded-lg ${
                errors.productName ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter Product Name"
            />
            {errors.productName && (
              <p className="text-red-500 text-sm mt-1">{errors.productName}</p>
            )}
          </div>

          {/* Category */}
          <div className="flex flex-col">
            <label className="font-medium mb-2">Category</label>
            <select
              name="category"
              value={item.category}
              onChange={handleChange}
              className={`p-2 border rounded-lg ${
                errors.category ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="">Select Category</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Groceries">Groceries</option>
              <option value="Furniture">Furniture</option>
            </select>
            {errors.category && (
              <p className="text-red-500 text-sm mt-1">{errors.category}</p>
            )}
          </div>

          {/* Price */}
          <div className="flex flex-col">
            <label className="font-medium mb-2">Price (₹)</label>
            <input
              type="number"
              name="price"
              value={item.price}
              onChange={handleChange}
              className={`p-2 border rounded-lg ${
                errors.price ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter Price"
            />
            {errors.price && (
              <p className="text-red-500 text-sm mt-1">{errors.price}</p>
            )}
          </div>

          {/* Stock */}
          <div className="flex flex-col">
            <label className="font-medium mb-2">Stock</label>
            <input
              type="number"
              name="stock"
              value={item.stock}
              onChange={handleChange}
              className={`p-2 border rounded-lg ${
                errors.stock ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter Stock"
            />
            {errors.stock && (
              <p className="text-red-500 text-sm mt-1">{errors.stock}</p>
            )}
          </div>

          {/* Supplier */}
          <div className="flex flex-col">
            <label className="font-medium mb-2">Supplier</label>
            <input
              type="text"
              name="supplier"
              value={item.supplier}
              onChange={handleChange}
              className={`p-2 border rounded-lg ${
                errors.supplier ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter Supplier"
            />
            {errors.supplier && (
              <p className="text-red-500 text-sm mt-1">{errors.supplier}</p>
            )}
          </div>

          {/* Reorder Level */}
          <div className="flex flex-col">
            <label className="font-medium mb-2">Reorder Level</label>
            <input
              type="number"
              name="reorderLevel"
              value={item.reorderLevel}
              onChange={handleChange}
              className={`p-2 border rounded-lg ${
                errors.reorderLevel ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter Reorder Level"
            />
            {errors.reorderLevel && (
              <p className="text-red-500 text-sm mt-1">{errors.reorderLevel}</p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-6">
          <button
            type="submit"
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition duration-300"
          >
            Add Item
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddItemsPage;
