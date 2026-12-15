import axiosClient from "./axiosClient";

export const studentApi = {
  async getAll(params = {}) {
    const cleanParams = {};
    if (params.search?.trim()) cleanParams.search = params.search.trim();
    if (params.departmentId && params.departmentId !== "ALL") {
      cleanParams.departmentId = params.departmentId;
    }
    if (params.status && params.status !== "ALL") {
      cleanParams.status = params.status;
    }

    const { data } = await axiosClient.get("/students", { params: cleanParams });
    return data.data;
  },

  async getMyProfile() {
    const { data } = await axiosClient.get("/students/me");
    return data.data;
  },

  async updateMyProfile(payload) {
    const { data } = await axiosClient.put("/students/me", payload);
    return data.data;
  },

  async create(payload) {
    const { data } = await axiosClient.post("/students", payload);
    return data.data;
  },

  async update(id, payload) {
    const { data } = await axiosClient.put(`/students/${id}`, payload);
    return data.data;
  },

  async remove(id) {
    const { data } = await axiosClient.delete(`/students/${id}`);
    return data;
  },
};
