import axios from "axios";
const base_url = "http://localhost:8080/";

const getAllProduct = async () => {
  return axios
    .get(`${base_url}product`)
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};

const getAllBuinessProduct = async (buisnessId: string) => {
  return axios
    .get(`${base_url}product/${buisnessId}`)
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};

const addProduct = async (productdata: any) => {
  return axios
    .post(`${base_url}product-management/add`, productdata)
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};

const updateProduct = async (productId: string, productData: any) => {
  return axios
    .put(`${base_url}product-management/update/${productId}`, productData)
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};

// Delete product
const deleteProduct = async (productId: string) => {
  return axios
    .delete(`${base_url}product-management/delete/${productId}`)
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};

const uploadExcelFile = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);

  return axios
    .post(`${base_url}productexcel`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data)
    .catch((error) => {
      throw error.response?.data || "Unknown error occurred";
    });
};
/*const addSupplierToProduct = async (productId: string, supplierId: string) => {
  return axios
    .post(`${base_url}product/${productId}/suppliers/${supplierId}`)
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};*/

// In ProductService.ts
const addSupplierToProduct = async (
  productId: string,
  supplierId: string,
  purchasePrice: number,
  priority: number
) => {
  return axios
    .post(
      `${base_url}product/${productId}/suppliers/${supplierId}`,
      { purchasePrice, priority },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    )
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};

export {
  getAllProduct,
  addProduct,
  updateProduct,
  deleteProduct,
  uploadExcelFile,
  getAllBuinessProduct,
  addSupplierToProduct,
};
