"use client";

import { Card, Grid, Title, Text, Table, Badge } from "@mantine/core";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { DollarSign, TrendingUp, Package, AlertCircle } from "lucide-react";

const salesData = [
  { month: "Jan", sales: 12000, profit: 4000 },
  { month: "Feb", sales: 15000, profit: 6000 },
  { month: "Mar", sales: 18000, profit: 7500 },
  { month: "Apr", sales: 20000, profit: 9000 },
  { month: "May", sales: 22000, profit: 11000 },
];

const topProducts = [
  { name: "Product A", sales: 500 },
  { name: "Product B", sales: 350 },
  { name: "Product C", sales: 300 },
];

const deadstock = [
  { name: "Old Product X", quantity: 100 },
  { name: "Outdated Product Y", quantity: 75 },
];

export default function Dashboard() {
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <Title order={2} className="mb-6 text-blue-700">
        📊 Business Dashboard
      </Title>

      {/* Summary Cards */}
      <Grid gutter="lg">
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card shadow="sm" p="lg" className="rounded-2xl bg-white">
            <div className="flex items-center gap-4">
              <DollarSign size={32} className="text-green-500" />
              <div>
                <Text className="text-lg font-semibold">Total Revenue</Text>
                <Text className="text-xl font-bold">$120,000</Text>
              </div>
            </div>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card shadow="sm" p="lg" className="rounded-2xl bg-white">
            <div className="flex items-center gap-4">
              <TrendingUp size={32} className="text-blue-500" />
              <div>
                <Text className="text-lg font-semibold">Net Profit</Text>
                <Text className="text-xl font-bold">$45,000</Text>
              </div>
            </div>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card shadow="sm" p="lg" className="rounded-2xl bg-white">
            <div className="flex items-center gap-4">
              <Package size={32} className="text-yellow-500" />
              <div>
                <Text className="text-lg font-semibold">Total Products</Text>
                <Text className="text-xl font-bold">1,200</Text>
              </div>
            </div>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card shadow="sm" p="lg" className="rounded-2xl bg-white">
          <Title order={4} className="mb-4 text-blue-700">
            Sales & Profit Trend
          </Title>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={salesData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#3b82f6"
                strokeWidth={3}
              />
              <Line
                type="monotone"
                dataKey="profit"
                stroke="#10b981"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card shadow="sm" p="lg" className="rounded-2xl bg-white">
          <Title order={4} className="mb-4 text-blue-700">
            Profit Comparison
          </Title>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={salesData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="profit" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Selling Products & Deadstock */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card shadow="sm" p="lg" className="rounded-2xl bg-white">
          <Title order={4} className="mb-4 text-blue-700">
            Top Selling Products
          </Title>
          <Table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Sales</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product, index) => (
                <tr key={index}>
                  <td>{product.name}</td>
                  <td>{product.sales}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card shadow="sm" p="lg" className="rounded-2xl bg-white">
          <Title order={4} className="mb-4 text-red-600">
            Deadstock Alerts
          </Title>
          <Table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {deadstock.map((item, index) => (
                <tr key={index}>
                  <td>{item.name}</td>
                  <td>
                    <Badge color="red">{item.quantity}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
