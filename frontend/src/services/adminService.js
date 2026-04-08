import axios from 'axios';

const API_URL = '/api/admin';

const getAuthHeader = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    return { Authorization: 'Bearer ' + user.token };
  }
  return {};
};

class AdminService {
  async getStats() {
    return axios.get(`${API_URL}/stats`, { headers: getAuthHeader() });
  }

  async getAllUsers() {
    return axios.get(`${API_URL}/users`, { headers: getAuthHeader() });
  }

  async deleteUser(id) {
    return axios.delete(`${API_URL}/users/${id}`, { headers: getAuthHeader() });
  }

  async updateUserRole(id, role) {
    return axios.put(`${API_URL}/users/${id}/role`, { role }, { headers: getAuthHeader() });
  }

  async getAllDocuments() {
    return axios.get(`${API_URL}/documents`, { headers: getAuthHeader() });
  }
}

export default new AdminService();
