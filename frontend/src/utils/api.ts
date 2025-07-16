const API_BASE_URL = 'http://localhost:8080';

export interface ApiOptions {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
}

export async function apiCall(endpoint: string, options: ApiOptions = {}): Promise<Response> {
  const { method = 'GET', body, headers = {} } = options;
  
  // Get the token from localStorage
  const token = localStorage.getItem('token');
  
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  };
  
  // Add Authorization header if token exists
  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }
  
  const requestInit: RequestInit = {
    method,
    headers: requestHeaders,
  };
  
  if (body) {
    requestInit.body = JSON.stringify(body);
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, requestInit);
  
  return response;
}

export async function apiGet(endpoint: string): Promise<Response> {
  return apiCall(endpoint);
}

export async function apiPost(endpoint: string, data: any): Promise<Response> {
  return apiCall(endpoint, { method: 'POST', body: data });
}

export async function apiPut(endpoint: string, data: any): Promise<Response> {
  return apiCall(endpoint, { method: 'PUT', body: data });
}

export async function apiDelete(endpoint: string): Promise<Response> {
  return apiCall(endpoint, { method: 'DELETE' });
}
