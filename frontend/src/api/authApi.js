import axiosClient from "./axiosClient";

export const authApi = {
  async login(credentials) {
    const { data } = await axiosClient.post("/auth/login", credentials);
    return data.data;
  },

  async getMe() {
    const { data } = await axiosClient.get("/auth/me");
    return data.data.admin;
  },

  async logout() {
    const { data } = await axiosClient.post("/auth/logout");
    return data;
  },
};
