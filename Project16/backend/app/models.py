from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
try:
    from .database import Base
except ImportError:
    from database import Base


class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    type = Column(String(50), nullable=False)
    contact = Column(String(50))
    phone = Column(String(30))
    address = Column(String(255))
    longitude = Column(Float)
    latitude = Column(Float)
    created_at = Column(DateTime, default=datetime.now)

    resources = relationship("EmergencyResource", back_populates="department")


class EmergencyResource(Base):
    __tablename__ = "emergency_resources"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    type = Column(String(50), nullable=False)
    status = Column(String(30), default="available")
    department_id = Column(Integer, ForeignKey("departments.id"))
    quantity = Column(Integer, default=1)
    longitude = Column(Float)
    latitude = Column(Float)
    capacity = Column(Integer)
    equipment = Column(Text)
    created_at = Column(DateTime, default=datetime.now)

    department = relationship("Department", back_populates="resources")
    dispatches = relationship("DispatchRecord", back_populates="resource")


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    type = Column(String(50), nullable=False)
    level = Column(String(20), default="general")
    description = Column(Text)
    longitude = Column(Float, nullable=False)
    latitude = Column(Float, nullable=False)
    address = Column(String(255))
    reporter = Column(String(50))
    reporter_phone = Column(String(30))
    status = Column(String(30), default="pending")
    casualties = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    closed_at = Column(DateTime)

    dispatches = relationship("DispatchRecord", back_populates="incident")
    videos = relationship("LiveVideo", back_populates="incident")


class DispatchRecord(Base):
    __tablename__ = "dispatch_records"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"))
    resource_id = Column(Integer, ForeignKey("emergency_resources.id"))
    status = Column(String(30), default="dispatched")
    route_info = Column(Text)
    estimated_arrival = Column(DateTime)
    actual_arrival = Column(DateTime)
    completed_at = Column(DateTime)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.now)

    incident = relationship("Incident", back_populates="dispatches")
    resource = relationship("EmergencyResource", back_populates="dispatches")


class LiveVideo(Base):
    __tablename__ = "live_videos"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"))
    title = Column(String(100), nullable=False)
    source = Column(String(100))
    stream_url = Column(String(500))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.now)

    incident = relationship("Incident", back_populates="videos")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False)
    password = Column(String(100), nullable=False)
    real_name = Column(String(50))
    role = Column(String(30), default="operator")
    department = Column(String(100))
    phone = Column(String(30))
    created_at = Column(DateTime, default=datetime.now)


class AnalyticsLog(Base):
    __tablename__ = "analytics_logs"

    id = Column(Integer, primary_key=True, index=True)
    action = Column(String(100), nullable=False)
    params = Column(Text)
    result = Column(Text)
    duration_ms = Column(Integer)
    created_at = Column(DateTime, default=datetime.now)
