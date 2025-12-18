import React, { useState } from "react";
import { Table, Pagination, Input } from "@mantine/core";

const initialData = [
  {
    id: 1,
    date: "2025-02-17",
    salesOrder: "SO12345",
    reference: "REF9876",
    customerName: "John Doe",
    orderStatus: "Shipped",
    invoicedPayment: "$500",
    paymentStatus: "Paid",
    deliveryDate: "2025-02-20",
  },
  {
    id: 2,
    date: "2025-02-17",
    salesOrder: "SO12345",
    reference: "REF9876",
    customerName: "John Doe",
    orderStatus: "Shipped",
    invoicedPayment: "$500",
    paymentStatus: "Paid",
    deliveryDate: "2025-02-20",
  },
  {
    id: 3,
    date: "2025-02-16",
    salesOrder: "SO12346",
    reference: "REF9877",
    customerName: "Jane Smith",
    orderStatus: "Pending",
    invoicedPayment: "$300",
    paymentStatus: "Unpaid",
    deliveryDate: "2025-02-19",
  },
  {
    id: 4,
    date: "2025-02-17",
    salesOrder: "SO12345",
    reference: "REF9876",
    customerName: "John Doe",
    orderStatus: "Shipped",
    invoicedPayment: "$500",
    paymentStatus: "Paid",
    deliveryDate: "2025-02-20",
  },
  {
    id: 5,
    date: "2025-02-17",
    salesOrder: "SO12345",
    reference: "REF9876",
    customerName: "John Doe",
    orderStatus: "Shipped",
    invoicedPayment: "$500",
    paymentStatus: "Paid",
    deliveryDate: "2025-02-20",
  },
  {
    id: 6,
    date: "2025-02-16",
    salesOrder: "SO12346",
    reference: "REF9877",
    customerName: "Jane Smith",
    orderStatus: "Pending",
    invoicedPayment: "$300",
    paymentStatus: "Unpaid",
    deliveryDate: "2025-02-19",
  },
  {
    id: 7,
    date: "2025-02-17",
    salesOrder: "SO12345",
    reference: "REF9876",
    customerName: "John Doe",
    orderStatus: "Shipped",
    invoicedPayment: "$500",
    paymentStatus: "Paid",
    deliveryDate: "2025-02-20",
  },
  {
    id: 8,
    date: "2025-02-17",
    salesOrder: "SO12345",
    reference: "REF9876",
    customerName: "John Doe",
    orderStatus: "Shipped",
    invoicedPayment: "$500",
    paymentStatus: "Paid",
    deliveryDate: "2025-02-20",
  },
  {
    id: 9,
    date: "2025-02-16",
    salesOrder: "SO12346",
    reference: "REF9877",
    customerName: "Jane Smith",
    orderStatus: "Pending",
    invoicedPayment: "$300",
    paymentStatus: "Unpaid",
    deliveryDate: "2025-02-19",
  },
  {
    id: 10,
    date: "2025-02-17",
    salesOrder: "SO12345",
    reference: "REF9876",
    customerName: "John Doe",
    orderStatus: "Shipped",
    invoicedPayment: "$500",
    paymentStatus: "Paid",
    deliveryDate: "2025-02-20",
  },
  {
    id: 11,
    date: "2025-02-17",
    salesOrder: "SO12345",
    reference: "REF9876",
    customerName: "John Doe",
    orderStatus: "Shipped",
    invoicedPayment: "$500",
    paymentStatus: "Paid",
    deliveryDate: "2025-02-20",
  },
  {
    id: 12,
    date: "2025-02-16",
    salesOrder: "SO12346",
    reference: "REF9877",
    customerName: "Jane Smith",
    orderStatus: "Pending",
    invoicedPayment: "$300",
    paymentStatus: "Unpaid",
    deliveryDate: "2025-02-19",
  },
  // Add more data as needed
];

export default function Reports() {
  const [data, setData] = useState(initialData);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);

  // Add new data
 

  return (
    <div className="flex flex-col dark:bg-gray-900 dark:text-white p-4">
      {/* Search and Filters */}
      <div className="flex justify-between mb-4">
        <Input
          placeholder="Search..."
          className="w-64"
          rightSection={
            <svg
              className="h-4 w-4 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" />
            </svg>
          }
        />
        <button
          
          className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
        >
          Add Data
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto shadow-md rounded-lg">
        <Table striped highlightOnHover className="dark:bg-gray-800">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300 min-w-[120px]">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Sales Order
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Reference
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Customer Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Order Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Invoiced
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Payment Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Delivery Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Delivery Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Delivery Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-300">
                Delivery Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {currentItems.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.date}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.salesOrder}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.reference}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.customerName}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.orderStatus}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.invoicedPayment}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.paymentStatus}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.deliveryDate}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.deliveryDate}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.deliveryDate}</td>
                <td className="px-2 py-2 text-sm text-gray-800 dark:text-gray-200">{item.deliveryDate}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex justify-center">
        <Pagination
          total={Math.ceil(data.length / itemsPerPage)}
          value={currentPage}
          onChange={setCurrentPage}
          className="dark:text-white"
        />
      </div>
    </div>
  );
}