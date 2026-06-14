from sqlalchemy.orm import Session
try:
    from . import models, schemas
except ImportError:
    import models, schemas
from datetime import datetime, timedelta
import math
import json
from typing import List, Optional, Dict, Any
import hashlib


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed


def haversine_distance(lon1: float, lat1: float, lon2: float, lat2: float) -> float:
    R = 6371.0
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    dlat = lat2_rad - lat1_rad
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dlon / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


def estimate_travel_time(distance_km: float, avg_speed_kmh: float = 50) -> int:
    return max(1, int(math.ceil(distance_km / avg_speed_kmh * 60)))


def get_user(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()


def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(
        username=user.username,
        password=hash_password(user.password),
        real_name=user.real_name,
        role=user.role,
        department=user.department,
        phone=user.phone,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def get_departments(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Department).offset(skip).limit(limit).all()


def create_department(db: Session, dept: schemas.DepartmentCreate):
    db_dept = models.Department(**dept.model_dump())
    db.add(db_dept)
    db.commit()
    db.refresh(db_dept)
    return db_dept


def get_resources(db: Session, skip: int = 0, limit: int = 100, type_filter: Optional[str] = None,
                  status_filter: Optional[str] = None, department_id: Optional[int] = None):
    query = db.query(models.EmergencyResource)
    if type_filter:
        query = query.filter(models.EmergencyResource.type == type_filter)
    if status_filter:
        query = query.filter(models.EmergencyResource.status == status_filter)
    if department_id:
        query = query.filter(models.EmergencyResource.department_id == department_id)
    return query.offset(skip).limit(limit).all()


def get_resource(db: Session, resource_id: int):
    return db.query(models.EmergencyResource).filter(models.EmergencyResource.id == resource_id).first()


def create_resource(db: Session, resource: schemas.ResourceCreate):
    db_resource = models.EmergencyResource(**resource.model_dump())
    db.add(db_resource)
    db.commit()
    db.refresh(db_resource)
    return db_resource


def update_resource(db: Session, resource_id: int, resource_update: schemas.ResourceUpdate):
    db_resource = get_resource(db, resource_id)
    if not db_resource:
        return None
    update_data = resource_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_resource, key, value)
    db.commit()
    db.refresh(db_resource)
    return db_resource


def get_incidents(db: Session, skip: int = 0, limit: int = 100, status_filter: Optional[str] = None,
                  type_filter: Optional[str] = None, level_filter: Optional[str] = None):
    query = db.query(models.Incident).order_by(models.Incident.created_at.desc())
    if status_filter:
        query = query.filter(models.Incident.status == status_filter)
    if type_filter:
        query = query.filter(models.Incident.type == type_filter)
    if level_filter:
        query = query.filter(models.Incident.level == level_filter)
    return query.offset(skip).limit(limit).all()


def get_incident(db: Session, incident_id: int):
    return db.query(models.Incident).filter(models.Incident.id == incident_id).first()


def create_incident(db: Session, incident: schemas.IncidentCreate):
    db_incident = models.Incident(**incident.model_dump(), status=schemas.IncidentStatus.pending.value)
    db.add(db_incident)
    db.commit()
    db.refresh(db_incident)
    return db_incident


def update_incident(db: Session, incident_id: int, incident_update: schemas.IncidentUpdate):
    db_incident = get_incident(db, incident_id)
    if not db_incident:
        return None
    update_data = incident_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_incident, key, value)
    if update_data.get("status") == schemas.IncidentStatus.closed.value:
        db_incident.closed_at = datetime.now()
    db.commit()
    db.refresh(db_incident)
    return db_incident


def plan_route(db: Session, resource_id: int, incident_id: int) -> Optional[schemas.RoutePlan]:
    resource = get_resource(db, resource_id)
    incident = get_incident(db, incident_id)
    if not resource or not incident:
        return None

    r_lon = resource.longitude if resource.longitude is not None else 116.39723
    r_lat = resource.latitude if resource.latitude is not None else 39.9075
    i_lon = incident.longitude
    i_lat = incident.latitude

    distance = haversine_distance(r_lon, r_lat, i_lon, i_lat)
    est_minutes = estimate_travel_time(distance)

    mid_lon = (r_lon + i_lon) / 2
    mid_lat = (r_lat + i_lat) / 2

    waypoints = [
        schemas.RoutePoint(longitude=r_lon, latitude=r_lat, name="出发位置"),
        schemas.RoutePoint(longitude=mid_lon, latitude=mid_lat, name="中途点"),
        schemas.RoutePoint(longitude=i_lon, latitude=i_lat, name="事发地点"),
    ]

    return schemas.RoutePlan(
        distance_km=round(distance, 2),
        estimated_minutes=est_minutes,
        waypoints=waypoints,
        traffic_info="道路畅通，无明显拥堵",
    )


def create_dispatch(db: Session, dispatch: schemas.DispatchCreate):
    resource = get_resource(db, dispatch.resource_id)
    incident = get_incident(db, dispatch.incident_id)
    if not resource or not incident:
        return None

    route = plan_route(db, dispatch.resource_id, dispatch.incident_id)
    route_info = json.dumps(route.model_dump(), ensure_ascii=False) if route else None
    est_arrival = None
    if route:
        est_arrival = datetime.now() + timedelta(minutes=route.estimated_minutes)

    db_dispatch = models.DispatchRecord(
        incident_id=dispatch.incident_id,
        resource_id=dispatch.resource_id,
        status=schemas.DispatchStatus.dispatched.value,
        route_info=route_info,
        estimated_arrival=est_arrival,
        notes=dispatch.notes,
    )

    resource.status = schemas.ResourceStatus.dispatched.value

    if incident.status == schemas.IncidentStatus.pending.value:
        incident.status = schemas.IncidentStatus.dispatching.value

    db.add(db_dispatch)
    db.commit()
    db.refresh(db_dispatch)
    return db_dispatch


def update_dispatch(db: Session, dispatch_id: int, dispatch_update: schemas.DispatchUpdate):
    db_dispatch = db.query(models.DispatchRecord).filter(models.DispatchRecord.id == dispatch_id).first()
    if not db_dispatch:
        return None
    update_data = dispatch_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_dispatch, key, value)

    if update_data.get("status") == schemas.DispatchStatus.arrived.value:
        db_dispatch.actual_arrival = datetime.now()
        incident = get_incident(db, db_dispatch.incident_id)
        if incident and incident.status == schemas.IncidentStatus.dispatching.value:
            incident.status = schemas.IncidentStatus.in_progress.value
    if update_data.get("status") == schemas.DispatchStatus.completed.value:
        db_dispatch.completed_at = datetime.now()
        resource = get_resource(db, db_dispatch.resource_id)
        if resource:
            resource.status = schemas.ResourceStatus.available.value

    db.commit()
    db.refresh(db_dispatch)
    return db_dispatch


def get_dispatches(db: Session, incident_id: Optional[int] = None, skip: int = 0, limit: int = 100):
    query = db.query(models.DispatchRecord).order_by(models.DispatchRecord.created_at.desc())
    if incident_id:
        query = query.filter(models.DispatchRecord.incident_id == incident_id)
    return query.offset(skip).limit(limit).all()


def one_click_dispatch(db: Session, incident_id: int) -> schemas.OneClickDispatchResponse:
    incident = get_incident(db, incident_id)
    if not incident:
        return schemas.OneClickDispatchResponse(success=False, message="事件不存在", dispatches=[], total_resources=0)

    required_types = get_required_resources(incident.type, incident.level)

    created_dispatches = []
    for res_type, count in required_types.items():
        resources = (
            db.query(models.EmergencyResource)
            .filter(
                models.EmergencyResource.type == res_type,
                models.EmergencyResource.status == schemas.ResourceStatus.available.value,
            )
            .all()
        )

        if not resources:
            continue

        for resource in resources[:count]:
            r_lon = resource.longitude if resource.longitude is not None else incident.longitude
            r_lat = resource.latitude if resource.latitude is not None else incident.latitude
            dist = haversine_distance(r_lon, r_lat, incident.longitude, incident.latitude)
            resources_with_dist = [(r, haversine_distance(
                r.longitude if r.longitude is not None else incident.longitude,
                r.latitude if r.latitude is not None else incident.latitude,
                incident.longitude, incident.latitude,
            )) for r in resources]
            resources_with_dist.sort(key=lambda x: x[1])

        for resource, _ in resources_with_dist[:count]:
            dispatch = create_dispatch(db, schemas.DispatchCreate(
                incident_id=incident_id,
                resource_id=resource.id,
                notes=f"一键调度 - {incident.title}",
            ))
            if dispatch:
                created_dispatches.append(dispatch)

    return schemas.OneClickDispatchResponse(
        success=len(created_dispatches) > 0,
        message=f"已调度 {len(created_dispatches)} 个资源单位" if created_dispatches else "暂无可用资源",
        dispatches=created_dispatches,
        total_resources=len(created_dispatches),
    )


def get_required_resources(incident_type: str, level: str) -> Dict[str, int]:
    base_map = {
        schemas.IncidentType.fire.value: {
            schemas.ResourceType.fire_truck.value: 2,
            schemas.ResourceType.ambulance.value: 1,
            schemas.ResourceType.police_car.value: 1,
        },
        schemas.IncidentType.traffic_accident.value: {
            schemas.ResourceType.traffic_patrol.value: 2,
            schemas.ResourceType.ambulance.value: 2,
            schemas.ResourceType.police_car.value: 1,
        },
        schemas.IncidentType.medical_emergency.value: {
            schemas.ResourceType.ambulance.value: 2,
            schemas.ResourceType.medical_equipment.value: 1,
        },
        schemas.IncidentType.natural_disaster.value: {
            schemas.ResourceType.rescue_team.value: 2,
            schemas.ResourceType.helicopter.value: 1,
            schemas.ResourceType.ambulance.value: 2,
            schemas.ResourceType.supplies.value: 2,
            schemas.ResourceType.fire_truck.value: 1,
        },
        schemas.IncidentType.public_safety.value: {
            schemas.ResourceType.police_car.value: 3,
            schemas.ResourceType.ambulance.value: 1,
        },
        schemas.IncidentType.chemical_leak.value: {
            schemas.ResourceType.fire_truck.value: 3,
            schemas.ResourceType.rescue_team.value: 2,
            schemas.ResourceType.ambulance.value: 2,
            schemas.ResourceType.police_car.value: 2,
        },
    }

    multiplier = {
        schemas.IncidentLevel.general.value: 1,
        schemas.IncidentLevel.important.value: 2,
        schemas.IncidentLevel.major.value: 3,
        schemas.IncidentLevel.catastrophic.value: 5,
    }

    base = base_map.get(incident_type, {
        schemas.ResourceType.police_car.value: 1,
        schemas.ResourceType.ambulance.value: 1,
    })
    mult = multiplier.get(level, 1)
    return {k: v * mult for k, v in base.items()}


def get_videos(db: Session, incident_id: Optional[int] = None, is_active: Optional[bool] = None):
    query = db.query(models.LiveVideo).order_by(models.LiveVideo.created_at.desc())
    if incident_id:
        query = query.filter(models.LiveVideo.incident_id == incident_id)
    if is_active is not None:
        query = query.filter(models.LiveVideo.is_active == is_active)
    return query.all()


def create_video(db: Session, video: schemas.VideoCreate):
    db_video = models.LiveVideo(**video.model_dump())
    db.add(db_video)
    db.commit()
    db.refresh(db_video)
    return db_video


def get_statistics(db: Session) -> schemas.StatsResponse:
    total_incidents = db.query(models.Incident).count()
    pending_incidents = db.query(models.Incident).filter(models.Incident.status.in_(
        [schemas.IncidentStatus.pending.value, schemas.IncidentStatus.dispatching.value]
    )).count()
    in_progress_incidents = db.query(models.Incident).filter(
        models.Incident.status == schemas.IncidentStatus.in_progress.value
    ).count()

    total_resources = db.query(models.EmergencyResource).count()
    available_resources = db.query(models.EmergencyResource).filter(
        models.EmergencyResource.status == schemas.ResourceStatus.available.value
    ).count()
    dispatched_resources = db.query(models.EmergencyResource).filter(
        models.EmergencyResource.status == schemas.ResourceStatus.dispatched.value
    ).count()
    total_dispatches = db.query(models.DispatchRecord).count()

    by_type = []
    for inc_type in schemas.IncidentType:
        count = db.query(models.Incident).filter(models.Incident.type == inc_type.value).count()
        by_type.append(schemas.AnalyticsDataPoint(label=inc_type.value, value=count, count=count))

    by_level = []
    for level in schemas.IncidentLevel:
        count = db.query(models.Incident).filter(models.Incident.level == level.value).count()
        by_level.append(schemas.AnalyticsDataPoint(label=level.value, value=count, count=count))

    by_department = []
    for dept in db.query(models.Department).all():
        count = db.query(models.EmergencyResource).filter(
            models.EmergencyResource.department_id == dept.id
        ).count()
        by_department.append(schemas.AnalyticsDataPoint(label=dept.name, value=count, count=count))

    monthly_trend = []
    now = datetime.now()
    for i in range(6):
        month_start = datetime(now.year, now.month - i, 1) if now.month - i > 0 else datetime(
            now.year - 1, 12 + (now.month - i), 1
        )
        if now.month - i > 0:
            next_month = datetime(now.year, now.month - i + 1, 1)
        else:
            next_month = datetime(now.year, 1, 1) if now.month - i == 0 else datetime(
                now.year - 1, 13 + (now.month - i), 1
            )
        count = db.query(models.Incident).filter(
            models.Incident.created_at >= month_start,
            models.Incident.created_at < next_month,
        ).count()
        monthly_trend.append(schemas.AnalyticsDataPoint(
            label=month_start.strftime("%Y-%m"), value=count, count=count
        ))
    monthly_trend.reverse()

    return schemas.StatsResponse(
        total_incidents=total_incidents,
        pending_incidents=pending_incidents,
        in_progress_incidents=in_progress_incidents,
        total_resources=total_resources,
        available_resources=available_resources,
        dispatched_resources=dispatched_resources,
        total_dispatches=total_dispatches,
        by_type=by_type,
        by_level=by_level,
        by_department=by_department,
        monthly_trend=monthly_trend,
    )


def log_analytics(db: Session, action: str, params: str = "", result: str = "", duration_ms: int = 0):
    log = models.AnalyticsLog(
        action=action,
        params=params,
        result=result,
        duration_ms=duration_ms,
    )
    db.add(log)
    db.commit()
