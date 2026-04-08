import axios from 'axios';

const API_URL = '/api';

const getAuthHeader = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    return { Authorization: 'Bearer ' + user.token };
  }
  return {};
};

class FileService {
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    return axios.post(`${API_URL}/documents/upload`, formData, {
      headers: {
        ...getAuthHeader(),
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  async getMyDocuments() {
    return axios.get(`${API_URL}/documents`, {
      headers: getAuthHeader(),
    });
  }

  /**
   * Secure download flow:
   * 1. Backend verifies JWT auth + checks ownership/sharing access
   * 2. Backend returns a time-limited presigned S3 URL (expires in 15 min)
   * 3. Browser opens the presigned URL directly (no CORS needed)
   */
  async downloadDocument(id, fileName) {
    // Step 1: Get presigned URL from backend (auth check happens here)
    const response = await axios.get(`${API_URL}/documents/download/${id}`, {
      headers: getAuthHeader(),
    });

    const { downloadUrl } = response.data;

    // Step 2: Open presigned URL directly — triggers native browser download
    // Content-Disposition: attachment is already set in the presigned URL
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', fileName);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async deleteDocument(id) {
    return axios.delete(`${API_URL}/documents/${id}`, {
      headers: getAuthHeader(),
    });
  }

  async shareDocument(id, shareCode) {
    return axios.post(`${API_URL}/documents/${id}/share?shareCode=${encodeURIComponent(shareCode)}`, {}, {
      headers: getAuthHeader(),
    });
  }
}

export default new FileService();
