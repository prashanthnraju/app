// API Service Layer
const API_BASE_URL = 'https://power-file-hub.preview.emergentagent.com/api';

interface AuthResponse {
  access_token: string;
  token_type: string;
  user: {
    id: string;
    email: string;
    name: string;
    assigned_power_stations: string[];
  };
}

interface FileSystemItem {
  id: string;
  name: string;
  type: string;
  parent_id: string | null;
  upload_date: string;
  size?: string;
  author?: string;
}

class APIService {
  private token: string | null = null;

  constructor() {
    // Load token from localStorage on initialization
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  getToken() {
    return this.token;
  }

  private async fetchWithAuth(url: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      // Token expired or invalid
      this.clearToken();
      throw new Error('Authentication required');
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
      throw new Error(error.detail || 'An error occurred');
    }

    return response;
  }

  // Authentication
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Login failed' }));
      throw new Error(error.detail || 'Login failed');
    }

    const data: AuthResponse = await response.json();
    this.setToken(data.access_token);
    return data;
  }

  async register(email: string, name: string, password: string, assignedPowerStations: string[]): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        name,
        password,
        assigned_power_stations: assignedPowerStations,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Registration failed' }));
      throw new Error(error.detail || 'Registration failed');
    }

    const data: AuthResponse = await response.json();
    this.setToken(data.access_token);
    return data;
  }

  async getMe() {
    const response = await this.fetchWithAuth('/auth/me');
    return response.json();
  }

  // Power Stations
  async getPowerStations() {
    const response = await this.fetchWithAuth('/power-stations');
    return response.json();
  }

  // File System
  async getFileSystemItems(parentId: string | null, powerStationId: string | null): Promise<FileSystemItem[]> {
    const params = new URLSearchParams();
    if (parentId) params.append('parent_id', parentId);
    if (powerStationId) params.append('power_station_id', powerStationId);

    const response = await this.fetchWithAuth(`/filesystem?${params.toString()}`);
    return response.json();
  }

  // Upload Document
  async uploadDocument(file: File, folderId: string | null, powerStationId: string | null) {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId) formData.append('folder_id', folderId);
    if (powerStationId) formData.append('power_station_id', powerStationId);

    const response = await this.fetchWithAuth('/documents/upload', {
      method: 'POST',
      body: formData,
    });

    return response.json();
  }

  // View Document (for PDFs)
  getDocumentViewUrl(documentId: string): string {
    return `${API_BASE_URL}/documents/${documentId}/view?token=${this.token}`;
  }

  // Download Document
  async downloadDocument(documentId: string, filename: string) {
    const response = await this.fetchWithAuth(`/documents/${documentId}/download`);
    const blob = await response.blob();
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

  // Create Folder
  async createFolder(name: string, parentId: string | null, powerStationId: string | null) {
    const formData = new FormData();
    formData.append('name', name);
    if (parentId) formData.append('parent_id', parentId);
    if (powerStationId) formData.append('power_station_id', powerStationId);

    const response = await this.fetchWithAuth('/folders', {
      method: 'POST',
      body: formData,
    });

    return response.json();
  }

  // Delete Document
  async deleteDocument(documentId: string) {
    const response = await this.fetchWithAuth(`/documents/${documentId}`, {
      method: 'DELETE',
    });
    return response.json();
  }
}

export const apiService = new APIService();
export type { AuthResponse, FileSystemItem };
