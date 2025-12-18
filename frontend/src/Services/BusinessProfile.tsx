import axios from "axios";
const base_url = "http://localhost:8080/business/";

const getBusinessProfile = async (userId: string) => {
  return axios
    .get(`${base_url}${userId}`)
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};

const updateBusinessProfile = async (profileData: any) => {
  return axios
    .put(`${base_url}update`, profileData)
    .then((res) => res.data)
    .catch((error) => {
      throw error;
    });
};

export { getBusinessProfile, updateBusinessProfile };
