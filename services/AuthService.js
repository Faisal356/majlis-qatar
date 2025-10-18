const { authAPI, jsonConfig, multipartConfig } = require("./axios-instance");

class AuthService {
  async register(data) {
    const res = await jsonConfig.authAPI.post("/users/register", data);
    return res.data;
  }

  async login(data) {
    const res = await jsonConfig.authAPI.post("/users/login", data);
    return res.data;
  }

  async googleLogin(data) {
    const res = await jsonConfig.authAPI.post("/users/auth/google/token", data);
    return res.data;
  }

  async forgotEmail(data) {
    const res = await jsonConfig.authAPI.post("users/forgot-password", data);
    return res.data;
  }

  async resetPassword(data) {
    const res = await jsonConfig.authAPI.post("users/reset-password", data);
    return res.data;
  }

  async checkMethod(type, value) {
    const res = await jsonConfig.authAPI.get(
      `users/check-availability?type=${type}&value=${value}`
    );
    return res.data;
  }

  async verifyOTP(data) {
    const res = await jsonConfig.authAPI.post(`users/verify_otp`, data);
    return res.data;
  }

  async verifyForgotOTP(data) {
    const res = await jsonConfig.authAPI.post(
      `users/password/verify-otp`,
      data
    );
    return res.data;
  }

  async sendOTP(data) {
    const res = await jsonConfig.authAPI.post(`users/send_otp`, data);
    return res.data;
  }

  async changeProfile(data) {
    const res = await jsonConfig.authAPI.put(`users/profileUpdate`, data);
    return res.data;
  }

  async changeProfileImage(data) {
    const res = await multipartConfig.authAPI.put(`users/profileUpdate`, data);
    return res.data;
  }

  async changePassword(data) {
    const res = await jsonConfig.authAPI.post(`users/change-password`, data);
    return res.data;
  }

  async deleteAccount() {
    const res = await jsonConfig.authAPI.delete(`users/delete/account`);
    return res.data;
  }

  async restoreAccount() {
    const res = await jsonConfig.authAPI.put(`users/restore/account`);
    return res.data;
  }
}

export default new AuthService();
