from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class ResourceType(str, Enum):
    fire_truck = "fire_truck"
    ambulance = "ambulance"
    police_car = "police_car"
    traffic_patrol = "traffic_patrol"
    rescue_team = "rescue_team"
    helicopter = "helicopter"
    medical_equipment = "medical_equipment"
    supplies = "supplies"


class DepartmentType(str, Enum):
    fire = "fire"
    police = "police"
    medical = "medical"
    traffic = "traffic"
    emergency = "emergency"


class IncidentType(str, Enum):
    fire = "fire"
    traffic_accident = "traffic_accident"
    medical_emergency = "medical_emergency"
    natural_disaster = "natural_disaster"
    public_safety = "public_safety"
    chemical_leak = "chemical_leak"


class IncidentLevel(str, Enum):
    general = "general"
    important = "important"
    major = "major"
    catastrophic = "catastrophic"


class IncidentStatus(str, Enum):
    pending = "pending"
    dispatching = "dispatching"
    in_progress = "in_progress"
    resolved = "resolved"
    closed = "closed"


class DispatchStatus(str, Enum):
    dispatched = "dispatched"
    en_route = "en_route"
    arrived = "arrived"
    completed = "completed"
    cancelled = "cancelled"


class ResourceStatus(str, Enum):
    available = "available"
    dispatched = "dispatched"
    in_use = "in_use"
    maintenance = "maintenance"
    unavailable = "unavailable"


class DepartmentBase(BaseModel):
    name: str
    type: DepartmentType
    contact: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    longitude: Optional[float] = None
    latitude: Optional[float] = None


class DepartmentCreate(DepartmentBase):
    pass


class Department(DepartmentBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ResourceBase(BaseModel):
    name: str
    type: ResourceType
    status: ResourceStatus = ResourceStatus.available
    department_id: Optional[int] = None
    quantity: int = 1
    longitude: Optional[float] = None
    latitude: Optional[float] = None
    capacity: Optional[int] = None
    equipment: Optional[str] = None


class ResourceCreate(ResourceBase):
    pass


class ResourceUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[ResourceType] = None
    status: Optional[ResourceStatus] = None
    quantity: Optional[int] = None
    longitude: Optional[float] = None
    latitude: Optional[float] = None
    capacity: Optional[int] = None
    equipment: Optional[str] = None


class Resource(ResourceBase):
    id: int
    created_at: datetime
    department: Optional[Department] = None

    class Config:
        from_attributes = True


class IncidentBase(BaseModel):
    title: str
    type: IncidentType
    level: IncidentLevel = IncidentLevel.general
    description: Optional[str] = None
    longitude: float
    latitude: float
    address: Optional[str] = None
    reporter: Optional[str] = None
    reporter_phone: Optional[str] = None
    casualties: int = 0


class IncidentCreate(IncidentBase):
    pass


class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    type: Optional[IncidentType] = None
    level: Optional[IncidentLevel] = None
    description: Optional[str] = None
    status: Optional[IncidentStatus] = None
    casualties: Optional[int] = None


class Incident(IncidentBase):
    id: int
    status: IncidentStatus
    created_at: datetime
    updated_at: datetime
    closed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DispatchBase(BaseModel):
    incident_id: int
    resource_id: int
    notes: Optional[str] = None


class DispatchCreate(DispatchBase):
    pass


class DispatchUpdate(BaseModel):
    status: Optional[DispatchStatus] = None
    notes: Optional[str] = None


class Dispatch(DispatchBase):
    id: int
    status: DispatchStatus
    route_info: Optional[str] = None
    estimated_arrival: Optional[datetime] = None
    actual_arrival: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime
    resource: Optional[Resource] = None

    class Config:
        from_attributes = True


class VideoBase(BaseModel):
    incident_id: int
    title: str
    source: Optional[str] = None
    stream_url: Optional[str] = None
    is_active: bool = True


class VideoCreate(VideoBase):
    pass


class Video(VideoBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class UserBase(BaseModel):
    username: str
    real_name: Optional[str] = None
    role: str = "operator"
    department: Optional[str] = None
    phone: Optional[str] = None


class UserCreate(UserBase):
    password: str


class User(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class RoutePoint(BaseModel):
    longitude: float
    latitude: float
    name: Optional[str] = None


class RoutePlan(BaseModel):
    distance_km: float
    estimated_minutes: int
    waypoints: List[RoutePoint]
    traffic_info: Optional[str] = None


class OneClickDispatchRequest(BaseModel):
    incident_id: int


class OneClickDispatchResponse(BaseModel):
    success: bool
    message: str
    dispatches: List[Dispatch] = []
    total_resources: int = 0


class AnalyticsDataPoint(BaseModel):
    label: str
    value: float
    count: Optional[int] = None


class StatsResponse(BaseModel):
    total_incidents: int
    pending_incidents: int
    in_progress_incidents: int
    total_resources: int
    available_resources: int
    dispatched_resources: int
    total_dispatches: int
    by_type: List[AnalyticsDataPoint] = []
    by_level: List[AnalyticsDataPoint] = []
    by_department: List[AnalyticsDataPoint] = []
    monthly_trend: List[AnalyticsDataPoint] = []


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    username: str
    password: str
