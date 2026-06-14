import os
import sys
import random
from datetime import datetime, timedelta

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import engine, Base, SessionLocal
from models import Department, EmergencyResource, Incident, DispatchRecord, LiveVideo, User
from crud import hash_password
from schemas import ResourceType, DepartmentType, IncidentType, IncidentLevel, IncidentStatus, \
    DispatchStatus, ResourceStatus

Base.metadata.create_all(bind=engine)

BEIJING_CENTER = (116.39723, 39.9075)

DEPARTMENTS_DATA = [
    {"name": "北京市消防救援总队朝阳支队", "type": DepartmentType.fire.value,
     "contact": "张建国", "phone": "010-65123456",
     "address": "北京市朝阳区建国路88号", "longitude": 116.4682, "latitude": 39.9089},
    {"name": "北京市消防救援总队海淀支队", "type": DepartmentType.fire.value,
     "contact": "李明辉", "phone": "010-82123456",
     "address": "北京市海淀区中关村大街27号", "longitude": 116.3158, "latitude": 39.9847},
    {"name": "北京市公安局朝阳分局", "type": DepartmentType.police.value,
     "contact": "王志强", "phone": "010-85912345",
     "address": "北京市朝阳区道家园1号", "longitude": 116.4832, "latitude": 39.9345},
    {"name": "北京市公安局海淀分局", "type": DepartmentType.police.value,
     "contact": "赵文斌", "phone": "010-82512345",
     "address": "北京市海淀区长春桥路15号", "longitude": 116.2897, "latitude": 39.9608},
    {"name": "北京急救中心朝阳分中心", "type": DepartmentType.medical.value,
     "contact": "陈医生", "phone": "120-8001",
     "address": "北京市朝阳区工体南路8号", "longitude": 116.4497, "latitude": 39.9321},
    {"name": "北京急救中心海淀分中心", "type": DepartmentType.medical.value,
     "contact": "刘医生", "phone": "120-8002",
     "address": "北京市海淀区复兴路28号", "longitude": 116.2897, "latitude": 39.9078},
    {"name": "北京市公安交通管理局朝阳交通支队", "type": DepartmentType.traffic.value,
     "contact": "孙队长", "phone": "010-68312345",
     "address": "北京市朝阳区百子湾西里303号", "longitude": 116.4895, "latitude": 39.8891},
    {"name": "北京市应急管理局指挥中心", "type": DepartmentType.emergency.value,
     "contact": "周主任", "phone": "010-55512345",
     "address": "北京市东城区工体西路1号", "longitude": 116.4247, "latitude": 39.9339},
]

RESOURCE_TEMPLATES = [
    ("水罐消防车-01号", ResourceType.fire_truck.value, 0, 4, "高压水泵,水炮,灭火器"),
    ("水罐消防车-02号", ResourceType.fire_truck.value, 0, 4, "高压水泵,泡沫喷射,破拆工具"),
    ("登高平台消防车-01号", ResourceType.fire_truck.value, 0, 3, "54米云梯,救生篮,水枪"),
    ("泡沫消防车-01号", ResourceType.fire_truck.value, 0, 4, "泡沫液罐,泡沫炮,干粉"),
    ("救护车-急救01", ResourceType.ambulance.value, 4, 3, "除颤仪,呼吸机,急救药箱"),
    ("救护车-急救02", ResourceType.ambulance.value, 4, 3, "监护仪,氧气瓶,担架"),
    ("救护车-急救03", ResourceType.ambulance.value, 5, 3, "新生儿转运箱,手术包"),
    ("巡逻警车-巡逻A组", ResourceType.police_car.value, 2, 4, "警灯,警笛,执法记录仪"),
    ("巡逻警车-巡逻B组", ResourceType.police_car.value, 3, 4, "警灯,警笛,执法记录仪"),
    ("特警装甲车-01号", ResourceType.police_car.value, 3, 8, "防弹装甲,夜视系统,催泪弹"),
    ("交警巡逻车-01号", ResourceType.traffic_patrol.value, 6, 2, "测速仪,拖车钩,警示灯"),
    ("交警巡逻车-02号", ResourceType.traffic_patrol.value, 6, 2, "事故勘察箱,测速仪"),
    ("交警清障车-01号", ResourceType.traffic_patrol.value, 6, 2, "吊车,清障设备"),
    ("山地救援队-01组", ResourceType.rescue_team.value, 7, 6, "绳索,生命探测仪,破拆"),
    ("水域救援队-01组", ResourceType.rescue_team.value, 7, 5, "救生衣,冲锋舟,潜水装备"),
    ("救援直升机-01号", ResourceType.helicopter.value, 7, 3, "救援吊篮,医疗担架,扩音器"),
    ("移动ICU设备车", ResourceType.medical_equipment.value, 5, 2, "便携式ICU,超声,X光机"),
    ("应急物资车-01号", ResourceType.supplies.value, 7, 2, "饮用水,食品,帐篷,毛毯"),
    ("应急物资车-02号", ResourceType.supplies.value, 7, 2, "发电设备,照明,通信设备"),
    ("水罐消防车-03号", ResourceType.fire_truck.value, 1, 4, "高压水泵,干粉灭火器"),
    ("救护车-急救04", ResourceType.ambulance.value, 5, 3, "AED,急救包,脊柱板"),
    ("巡逻警车-巡逻C组", ResourceType.police_car.value, 2, 4, "警灯,执法记录仪"),
    ("交警巡逻车-03号", ResourceType.traffic_patrol.value, 6, 2, "酒精测试仪,测速仪"),
]

INCIDENT_SAMPLES = [
    {"type": IncidentType.fire.value, "prefix": "高层建筑火灾",
     "streets": ["朝阳区国贸附近某写字楼", "海淀区中关村某科技园区", "东城区王府井商业区",
                 "西城区金融街办公楼", "丰台区丽泽商务区"]},
    {"type": IncidentType.traffic_accident.value, "prefix": "多车连环追尾事故",
     "streets": ["东三环国贸桥", "北四环中关村桥", "西二环复兴门桥", "南三环玉泉营桥", "京藏高速清河段"]},
    {"type": IncidentType.medical_emergency.value, "prefix": "突发心脑血管疾病",
     "streets": ["某居民小区家中", "地铁10号线车厢内", "某商场餐饮区", "某写字楼办公室", "某公园晨练区"]},
    {"type": IncidentType.natural_disaster.value, "prefix": "极端暴雨内涝灾害",
     "streets": ["回龙观地区", "天通苑地区", "亦庄经济开发区", "通州副中心", "大兴黄村地区"]},
    {"type": IncidentType.public_safety.value, "prefix": "群体性聚集事件",
     "streets": ["某大型演唱会现场", "某体育中心球赛散场", "某大型商场促销活动", "地铁换乘站高峰时段"]},
    {"type": IncidentType.chemical_leak.value, "prefix": "化工厂化学品泄漏",
     "streets": ["亦庄化工园区", "房山工业园区", "通州物流基地", "大兴经济开发区"]},
]

VIDEO_SOURCES = [
    ("现场无人机航拍", "drone"),
    ("消防车载摄像头", "fire_truck_cam"),
    ("警员执法记录仪", "body_cam"),
    ("路口监控摄像头", "traffic_cam"),
    ("救护车车载监控", "ambulance_cam"),
    ("群众手机直播", "mobile_stream"),
]


def rand_point(center_lon, center_lat, radius_km=8):
    import math
    r = radius_km * math.sqrt(random.random())
    theta = random.random() * 2 * math.pi
    dx = r * math.cos(theta)
    dy = r * math.sin(theta)
    lon = center_lon + (dx / 111.32) / math.cos(math.radians(center_lat))
    lat = center_lat + (dy / 110.574)
    return round(lon, 6), round(lat, 6)


def init_departments(db):
    if db.query(Department).count() > 0:
        print("  部门数据已存在，跳过")
        return
    for d in DEPARTMENTS_DATA:
        dept = Department(**d)
        db.add(dept)
    db.commit()
    print(f"  已创建 {len(DEPARTMENTS_DATA)} 个部门")


def init_resources(db):
    if db.query(EmergencyResource).count() > 0:
        print("  资源数据已存在，跳过")
        return
    depts = db.query(Department).all()
    dept_map = {d.type: d for d in depts}

    for name, rtype, dept_idx_offset, capacity, equipment in RESOURCE_TEMPLATES:
        target_depts = [d for d in depts]
        dept = target_depts[dept_idx_offset % len(target_depts)] if target_depts else None

        lon = dept.longitude if dept else BEIJING_CENTER[0]
        lat = dept.latitude if dept else BEIJING_CENTER[1]
        lon, lat = rand_point(lon, lat, 2)

        resource = EmergencyResource(
            name=name,
            type=rtype,
            status=ResourceStatus.available.value,
            department_id=dept.id if dept else None,
            quantity=1,
            longitude=lon,
            latitude=lat,
            capacity=capacity,
            equipment=equipment,
        )
        db.add(resource)
    db.commit()
    print(f"  已创建 {len(RESOURCE_TEMPLATES)} 个应急资源")


def init_users(db):
    if db.query(User).count() > 0:
        print("  用户数据已存在，跳过")
        return
    users_data = [
        {"username": "admin", "password": "admin123", "real_name": "系统管理员", "role": "admin",
         "department": "应急指挥中心", "phone": "010-55500000"},
        {"username": "commander", "password": "cmd123", "real_name": "总指挥", "role": "commander",
         "department": "应急指挥中心", "phone": "010-55500001"},
        {"username": "operator1", "password": "op123", "real_name": "调度员小李", "role": "operator",
         "department": "调度科", "phone": "010-55500010"},
        {"username": "fire_chief", "password": "fire123", "real_name": "消防队长", "role": "department_head",
         "department": "消防救援总队", "phone": "010-55500119"},
        {"username": "police_chief", "password": "police123", "real_name": "公安局长", "role": "department_head",
         "department": "公安局", "phone": "010-55500110"},
    ]
    for u in users_data:
        user = User(
            username=u["username"],
            password=hash_password(u["password"]),
            real_name=u["real_name"],
            role=u["role"],
            department=u["department"],
            phone=u["phone"],
        )
        db.add(user)
    db.commit()
    print(f"  已创建 {len(users_data)} 个系统用户")


def init_incidents_and_dispatches(db):
    if db.query(Incident).count() > 0:
        print("  事件数据已存在，跳过")
        return

    now = datetime.now()
    resources = db.query(EmergencyResource).all()
    incidents_created = 0
    dispatches_created = 0
    videos_created = 0

    for days_ago in range(30, -1, -1):
        n_events = random.randint(1, 4)
        for _ in range(n_events):
            sample = random.choice(INCIDENT_SAMPLES)
            street = random.choice(sample["streets"])
            level = random.choices(
                [IncidentLevel.general.value, IncidentLevel.important.value,
                 IncidentLevel.major.value, IncidentLevel.catastrophic.value],
                weights=[0.55, 0.30, 0.12, 0.03],
            )[0]

            lon, lat = rand_point(BEIJING_CENTER[0], BEIJING_CENTER[1], 15)

            hours = random.randint(0, 23)
            minutes = random.randint(0, 59)
            incident_time = (now - timedelta(days=days_ago)).replace(
                hour=hours, minute=minutes, second=random.randint(0, 59)
            )
            if incident_time > now:
                continue

            casualties = 0
            if level != IncidentLevel.general.value:
                casualties = random.randint(1, {"important": 3, "major": 8, "catastrophic": 20}.get(level, 5))

            status = IncidentStatus.closed.value
            if days_ago <= 1:
                status = random.choice([
                    IncidentStatus.pending.value,
                    IncidentStatus.dispatching.value,
                    IncidentStatus.in_progress.value,
                    IncidentStatus.resolved.value,
                    IncidentStatus.closed.value,
                ])

            incident = Incident(
                title=f"{sample['prefix']} - {street}",
                type=sample["type"],
                level=level,
                description=f"接报{sample['prefix']}，位于{street}附近。请相关部门立即响应。",
                longitude=lon,
                latitude=lat,
                address=street,
                reporter=random.choice(["市民王先生", "110接警台", "119接警台", "120急救中心", "路人报警"]),
                reporter_phone=f"138{random.randint(10000000, 99999999)}",
                status=status,
                casualties=casualties,
                created_at=incident_time,
                updated_at=incident_time,
                closed_at=(incident_time + timedelta(hours=random.randint(1, 8))) if status == IncidentStatus.closed.value else None,
            )
            db.add(incident)
            db.flush()
            incidents_created += 1

            if status in [IncidentStatus.dispatching.value, IncidentStatus.in_progress.value,
                          IncidentStatus.resolved.value, IncidentStatus.closed.value]:
                n_dispatches = random.randint(2, 6)
                shuffled_res = resources[:]
                random.shuffle(shuffled_res)
                for res in shuffled_res[:n_dispatches]:
                    dispatch_time = incident_time + timedelta(minutes=random.randint(1, 10))

                    d_status = DispatchStatus.completed.value
                    if status == IncidentStatus.dispatching.value:
                        d_status = random.choice([DispatchStatus.dispatched.value, DispatchStatus.en_route.value])
                    elif status == IncidentStatus.in_progress.value:
                        d_status = random.choice([DispatchStatus.en_route.value, DispatchStatus.arrived.value])
                    elif status == IncidentStatus.resolved.value:
                        d_status = DispatchStatus.completed.value

                    est_arrival = dispatch_time + timedelta(minutes=random.randint(5, 25))
                    actual_arrival = None
                    completed_at = None
                    if d_status in [DispatchStatus.arrived.value, DispatchStatus.completed.value]:
                        delay = random.randint(-5, 15)
                        actual_arrival = est_arrival + timedelta(minutes=delay)
                    if d_status == DispatchStatus.completed.value:
                        completed_at = actual_arrival + timedelta(minutes=random.randint(30, 300))

                    route_info = {
                        "distance_km": round(random.uniform(2, 18), 1),
                        "estimated_minutes": int((est_arrival - dispatch_time).total_seconds() / 60),
                        "traffic_info": random.choice(["道路畅通", "轻度拥堵", "中度拥堵，已选择备选路线"]),
                    }

                    dispatch = DispatchRecord(
                        incident_id=incident.id,
                        resource_id=res.id,
                        status=d_status,
                        route_info=str(route_info).replace("'", '"'),
                        estimated_arrival=est_arrival,
                        actual_arrival=actual_arrival,
                        completed_at=completed_at,
                        notes=f"响应{incident.title}，由{res.name}前往处置。",
                        created_at=dispatch_time,
                    )
                    db.add(dispatch)
                    dispatches_created += 1

            if status != IncidentStatus.pending.value:
                n_videos = random.randint(1, 3)
                for _ in range(n_videos):
                    video_title, source = random.choice(VIDEO_SOURCES)
                    video = LiveVideo(
                        incident_id=incident.id,
                        title=f"{video_title}-{incident.id}",
                        source=source,
                        stream_url=f"rtsp://stream.example.com/live/{incident.id}_{source}_{random.randint(1000, 9999)}",
                        is_active=(status in [IncidentStatus.in_progress.value, IncidentStatus.dispatching.value]),
                        created_at=incident_time + timedelta(minutes=random.randint(5, 15)),
                    )
                    db.add(video)
                    videos_created += 1

    db.commit()
    print(f"  已创建 {incidents_created} 个突发事件")
    print(f"  已创建 {dispatches_created} 条调度记录")
    print(f"  已创建 {videos_created} 路现场视频")


def sync_to_iceberg():
    try:
        from data_lake import get_iceberg_lake
        lake = get_iceberg_lake()
        db = SessionLocal()

        incidents = db.query(Incident).all()
        if incidents:
            import pandas as pd
            rows = []
            for inc in incidents:
                rows.append({
                    "id": inc.id, "title": inc.title, "type": inc.type,
                    "level": inc.level, "status": inc.status,
                    "longitude": inc.longitude, "latitude": inc.latitude,
                    "casualties": inc.casualties or 0,
                    "created_at": inc.created_at.isoformat() if inc.created_at else None,
                })
            df = pd.DataFrame(rows)
            now = datetime.now()
            partition = {"year": now.year, "month": f"{now.month:02d}", "day": f"{now.day:02d}"}
            result = lake.write_data("incidents", df, partition_values=partition)
            print(f"  Iceberg: 写入 incidents 表 {result.get('records_written', 0)} 条")

        resources = db.query(EmergencyResource).all()
        if resources:
            import pandas as pd
            rows = []
            for r in resources:
                rows.append({
                    "id": r.id, "name": r.name, "type": r.type,
                    "status": r.status, "department_id": r.department_id or 0,
                    "capacity": r.capacity or 0,
                })
            df = pd.DataFrame(rows)
            result = lake.write_data("emergency_resources", df)
            print(f"  Iceberg: 写入 emergency_resources 表 {result.get('records_written', 0)} 条")
        db.close()
    except Exception as e:
        print(f"  Iceberg同步跳过: {e}")


def init_all():
    print("=" * 60)
    print("应急指挥调度大数据中台 - 数据初始化")
    print("=" * 60)
    db = SessionLocal()
    try:
        print("\n[1/6] 初始化部门数据...")
        init_departments(db)

        print("\n[2/6] 初始化应急资源数据...")
        init_resources(db)

        print("\n[3/6] 初始化系统用户数据...")
        init_users(db)

        print("\n[4/6] 生成历史突发事件与调度记录...")
        init_incidents_and_dispatches(db)

        print("\n[5/6] 湖仓一体 Iceberg 数据同步...")
        sync_to_iceberg()

        print("\n[6/6] 数据初始化完成!")
        print("=" * 60)
        print("\n默认账户:")
        print("  管理员  : admin / admin123")
        print("  总指挥  : commander / cmd123")
        print("  调度员  : operator1 / op123")
        print("  消防队长: fire_chief / fire123")
        print("  公安局长: police_chief / police123")
        print("\n" + "=" * 60)
    finally:
        db.close()


if __name__ == "__main__":
    init_all()
