import axiosClient from "./axiosClient";

export const departmentApi = {
  async getAll() {
    const { data } = await axiosClient.get("/departments");
    return data.data;
  },

  async create(payload) {
    const { data } = await axiosClient.post("/departments", payload);
    return data.data;
  },

  async update(id, payload) {
    const { data } = await axiosClient.put(`/departments/${id}`, payload);
    return data.data;
  },

  async remove(id) {
    const { data } = await axiosClient.delete(`/departments/${id}`);
    return data;
  },
};
