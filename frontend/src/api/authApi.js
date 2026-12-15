import axiosClient from "./axiosClient";

export const authApi = {
  async login(credentials) {
    const { data } = await axiosClient.post("/auth/login", credentials);
    return data.data;
  },

  async register(payload) {
    const { data } = await axiosClient.post("/auth/register", payload);
    return data.data;
  },

  async getPublicDepartments() {
    const { data } = await axiosClient.get("/auth/departments");
    return data.data;
  },

  async getMe() {
    const { data } = await axiosClient.get("/auth/me");
    return data.data.user;
  },

  async logout() {
    const { data } = await axiosClient.post("/auth/logout");
    return data;
  },
};
