// src/components/Inventory_Management/InventoryTable.tsx
import { useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  SortingState,
  PaginationState,
} from '@tanstack/react-table';
import { InventoryItem, inventoryData } from '../../data/data';

const columnHelper = createColumnHelper<InventoryItem>();

const InventoryTable = ({ data }: { data: InventoryItem[] }) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });

  // Columns configuration
  const columns = [
    columnHelper.accessor('id', {
      header: 'SKU',
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('name', {
      header: 'Product Name',
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('category', {
      header: 'Category',
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('price', {
      header: 'Price (₹)',
      cell: (info) => `₹${info.getValue().toLocaleString()}`,
      sortingFn: (rowA, rowB, columnId) => {
        const priceA = rowA.getValue(columnId) as number;
        const priceB = rowB.getValue(columnId) as number;
        return priceA - priceB;
      },
    }),
    columnHelper.accessor('quantity', {
      header: 'Stock',
      cell: (info) => (
        <span
          className={
            info.getValue() < info.row.original.reorderThreshold
              ? 'text-red-500 dark:text-red-400'
              : ''
          }
        >
          {info.getValue().toLocaleString()}
        </span>
      ),
    }),
    columnHelper.accessor('supplier', {
      header: 'Supplier',
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('reorderThreshold', {
      header: 'Reorder Level',
      cell: (info) => info.getValue().toLocaleString(),
    }),
  ];

  // Initialize the table
  const table = useReactTable({
    data: data, // Use original data directly
    columns,
    state: {
      sorting,
      pagination,
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="p-4 dark:bg-gray-900 dark:text-white">
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Inventory Management</h1>
      </div>

      <div className="border rounded-lg overflow-hidden shadow-sm dark:border-gray-700">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300 cursor-pointer"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                    {{
                      asc: ' ↑',
                      desc: ' ↓',
                    }[header.column.getIsSorted() as string] ?? null}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300 max-w-xs truncate"
                  >
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between px-6 py-3 bg-gray-50 dark:bg-gray-800">
          <div className="flex gap-2">
            <button
              className="px-3 py-1 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </button>
            <button
              className="px-3 py-1 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </button>
          </div>
          <div className="flex items-center gap-4">
            <span className="dark:text-white">
              Page {pagination.pageIndex + 1} of {table.getPageCount()}
            </span>
            <select
              className="px-2 py-1 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              value={pagination.pageSize}
              onChange={(e) => {
                setPagination({
                  ...pagination,
                  pageSize: Number(e.target.value),
                });
              }}
            >
              {[10, 20, 50, 100].map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  Show {pageSize}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryTable;