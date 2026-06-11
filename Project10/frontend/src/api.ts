import axios, { AxiosInstance } from 'axios';

const request: AxiosInstance = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

request.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    console.error('API Error:', error?.message || error);
    return Promise.reject(error);
  },
);

export interface Device {
  id: string;
  name: string;
  type: string;
  status: 'online' | 'offline' | 'warning';
  latitude: number;
  longitude: number;
  last_seen: number;
  cpu_usage: number;
  memory_usage: number;
  temperature: number;
  location: string;
}

export interface Intersection {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  total_vehicles: number;
  average_speed: number;
  congestion_level: number;
  traffic_light: string;
  remaining_time: number;
}

export interface Warning {
  warning_id: string;
  timestamp: number;
  type: string;
  severity: number;
  description: string;
  latitude: number;
  longitude: number;
  related_vehicles: string[];
  status: string;
}

export interface TrafficFlowItem {
  hour: string;
  timestamp: number;
  vehicles: number;
  avg_speed: number;
}

export interface RecentVehicle {
  id: string;
  plate: string;
  type: string;
  speed: number;
  latitude: number;
  longitude: number;
  heading: number;
  status: string;
  last_seen: number;
  intersection: string;
}

export interface DashboardStats {
  online_devices: number;
  warning_devices: number;
  offline_devices: number;
  total_devices: number;
  total_vehicles: number;
  average_speed: number;
  active_warnings: number;
  total_warnings: number;
  intersections: number;
  messages_per_sec: number;
  data_rate_mbps: number;
}

export interface MetricsSummary {
  radar_messages: number;
  camera_messages: number;
  trafficlight_messages: number;
  vehicle_messages: number;
  grpc_requests: number;
  api_requests: number;
  avg_grpc_latency_ms: number;
  mqtt_connected: boolean;
  influxdb_connected: boolean;
  uptime_seconds: number;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  return request.get('/dashboard/stats');
};

export const getDeviceList = async (params?: {
  type?: string;
  status?: string;
}): Promise<{ data: Device[]; total: number }> => {
  return request.get('/devices', { params });
};

export const getDevices = getDeviceList;

export const getDeviceById = async (id: string): Promise<Device> => {
  return request.get(`/devices/${id}`);
};

export const getDeviceLogs = async (id: string): Promise<{ data: any[] }> => {
  return request.get(`/devices/${id}/logs`);
};

export const restartDevice = async (id: string): Promise<{ success: boolean }> => {
  return request.post(`/devices/${id}/restart`);
};

export const getIntersectionList = async (): Promise<{ data: Intersection[]; total: number }> => {
  return request.get('/intersections');
};

export const getIntersections = getIntersectionList;

export const getIntersectionById = async (id: string): Promise<any> => {
  return request.get(`/intersections/${id}`);
};

export const getWarningList = async (): Promise<{ data: Warning[]; total: number }> => {
  return request.get('/warnings');
};

export const getWarnings = getWarningList;

export const acknowledgeWarning = async (id: string): Promise<{ success: boolean }> => {
  return request.post(`/warnings/${id}/ack`);
};

export const getTrafficFlow = async (): Promise<{ data: TrafficFlowItem[] }> => {
  return request.get('/traffic/flow');
};

export const getRecentVehicles = async (): Promise<{ data: RecentVehicle[]; total: number }> => {
  return request.get('/vehicles/recent');
};

export const getVehicles = getRecentVehicles;

export const getMetricsSummary = async (): Promise<MetricsSummary> => {
  return request.get('/metrics/summary');
};

export const getMetrics = getMetricsSummary;

export default request;
