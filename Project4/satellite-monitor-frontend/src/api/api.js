import axios from 'axios'

const request = axios.create({
  baseURL: 'http://localhost:9000',
  timeout: 10000
})

request.interceptors.request.use(
  config => {
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

request.interceptors.response.use(
  response => {
    const res = response.data
    if (res && res.code === 200 && 'data' in res) {
      return res.data
    }
    return res
  },
  error => {
    return Promise.reject(error)
  }
)

const mockSatellites = [
  {
    id: 'SAT001',
    name: '东方红五号',
    status: 'normal',
    statusText: '正常运行',
    orbitType: '地球同步轨道',
    altitude: 35786,
    battery: 98,
    temperature: 15,
    lastUpdate: '2024-01-15 14:30:25'
  },
  {
    id: 'SAT002',
    name: '北斗三号G3',
    status: 'normal',
    statusText: '正常运行',
    orbitType: '中地球轨道',
    altitude: 21500,
    battery: 95,
    temperature: 12,
    lastUpdate: '2024-01-15 14:31:10'
  },
  {
    id: 'SAT003',
    name: '高分七号',
    status: 'warning',
    statusText: '异常告警',
    orbitType: '太阳同步轨道',
    altitude: 506,
    battery: 76,
    temperature: 28,
    lastUpdate: '2024-01-15 14:29:55'
  }
]

const mockAlerts = [
  {
    id: 1,
    satelliteId: 'SAT003',
    satelliteName: '高分七号',
    level: '严重',
    type: '温度异常',
    description: '卫星舱内温度超过阈值',
    time: '2024-01-15 14:20:00',
    status: '未处理'
  },
  {
    id: 2,
    satelliteId: 'SAT001',
    satelliteName: '东方红五号',
    level: '一般',
    type: '姿态偏差',
    description: '姿态角偏差超出正常范围',
    time: '2024-01-15 13:45:00',
    status: '已处理'
  },
  {
    id: 3,
    satelliteId: 'SAT002',
    satelliteName: '北斗三号G3',
    level: '警告',
    type: '电量偏低',
    description: '蓄电池电量低于90%',
    time: '2024-01-15 12:30:00',
    status: '处理中'
  }
]

const mockFaults = [
  {
    id: 1,
    code: 'F20240115001',
    satelliteId: 'SAT003',
    satelliteName: '高分七号',
    level: '严重',
    subsystem: '热控分系统',
    description: '舱内温度持续偏高，达到32°C',
    occurTime: '2024-01-15 14:15:00',
    status: '未处理',
    handler: null,
    suggestion: '检查热控系统，启动备用散热装置'
  },
  {
    id: 2,
    code: 'F20240115002',
    satelliteId: 'SAT001',
    satelliteName: '东方红五号',
    level: '一般',
    subsystem: '姿态控制分系统',
    description: '滚动角偏差0.8°',
    occurTime: '2024-01-15 13:30:00',
    status: '已处理',
    handler: '张工',
    suggestion: '进行姿态校准'
  },
  {
    id: 3,
    code: 'F20240114003',
    satelliteId: 'SAT002',
    satelliteName: '北斗三号G3',
    level: '警告',
    subsystem: '电源分系统',
    description: '太阳能电池板输出功率波动',
    occurTime: '2024-01-15 11:20:00',
    status: '处理中',
    handler: '李工',
    suggestion: '监测太阳能电池板工作状态'
  }
]

const mockCommands = [
  {
    id: 1,
    code: 'CMD20240115001',
    satelliteId: 'SAT001',
    satelliteName: '东方红五号',
    type: '姿态调整',
    params: '滚动角: -0.5°',
    sendTime: '2024-01-15 14:00:00',
    status: '执行成功',
    operator: '王工'
  },
  {
    id: 2,
    code: 'CMD20240115002',
    satelliteId: 'SAT002',
    satelliteName: '北斗三号G3',
    type: '数据下传',
    params: '遥测数据全量下传',
    sendTime: '2024-01-15 13:00:00',
    status: '执行成功',
    operator: '张工'
  }
]

const mockStations = [
  {
    id: 1,
    name: '北京测控站',
    code: 'BJ-001',
    location: '北京市海淀区',
    longitude: 116.397,
    latitude: 39.908,
    status: '运行中',
    contact: '张主任',
    phone: '010-12345678'
  },
  {
    id: 2,
    name: '西安测控站',
    code: 'XA-002',
    location: '陕西省西安市',
    longitude: 108.939,
    latitude: 34.341,
    status: '运行中',
    contact: '李主任',
    phone: '029-87654321'
  },
  {
    id: 3,
    name: '三亚测控站',
    code: 'SY-003',
    location: '海南省三亚市',
    longitude: 109.512,
    latitude: 18.252,
    status: '维护中',
    contact: '王主任',
    phone: '0898-11112222'
  }
]

function generateTimeLabels() {
  const labels = []
  const now = new Date()
  for (let i = 11; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 5 * 60 * 1000)
    labels.push(`${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`)
  }
  return labels
}

function randomValue(base, range) {
  return Array.from({ length: 12 }, () => Number((base + (Math.random() - 0.5) * range).toFixed(2)))
}

function randomDataType() {
  const types = ['遥测数据', '图像数据', '通信数据', '科学数据', '状态数据']
  return types[Math.floor(Math.random() * types.length)]
}

const api = {
  getSatellites() {
    return request.get('/diagnosis/api/satellites').catch(() => mockSatellites)
  },
  getSatelliteById(id) {
    return request.get(`/diagnosis/api/satellites/${id}`).catch(() => mockSatellites.find(s => s.id === id))
  },
  getAlerts() {
    return request.get('/diagnosis/api/alerts').catch(() => mockAlerts)
  },
  getFaults(params = {}) {
    return request.get('/diagnosis/api/faults', { params }).catch(() => {
      if (params.level) {
        return mockFaults.filter(f => f.level === params.level)
      }
      return mockFaults
    })
  },
  getCommands(params = {}) {
    return request.get('/command/api/commands', { params }).catch(() => mockCommands)
  },
  sendCommand(data) {
    return request.post('/command/api/commands', data).catch(() => {
      const newCmd = {
        id: mockCommands.length + 1,
        ...data,
        code: 'CMD' + Date.now(),
        sendTime: new Date().toLocaleString(),
        status: '执行中',
        operator: '当前用户'
      }
      mockCommands.unshift(newCmd)
      return newCmd
    })
  },
  getStations() {
    return request.get('/collection/api/station/list').catch(() => mockStations)
  },
  addStation(data) {
    return request.post('/collection/api/station', data).catch(() => {
      const newStation = { id: mockStations.length + 1, ...data }
      mockStations.push(newStation)
      return newStation
    })
  },
  updateStation(id, data) {
    return request.put('/collection/api/station', data).catch(() => {
      const index = mockStations.findIndex(s => s.id === id)
      if (index !== -1) {
        mockStations[index] = { ...mockStations[index], ...data }
      }
      return mockStations[index]
    })
  },
  deleteStation(id) {
    return request.delete(`/collection/api/station/${id}`).catch(() => {
      const index = mockStations.findIndex(s => s.id === id)
      if (index !== -1) {
        mockStations.splice(index, 1)
      }
      return { success: true }
    })
  },
  handleFault(id, handleResult) {
    return request.put(`/diagnosis/api/diagnosis/handle/${id}?handleResult=${encodeURIComponent(handleResult || '已处理')}`).catch(() => {
      const fault = mockFaults.find(f => f.id === id)
      if (fault) {
        fault.status = '处理中'
        fault.handler = '当前用户'
      }
      return fault
    })
  },
  getDataTrace(params = {}) {
    const satelliteId = params.satelliteId || 'SAT001'
    let url = `/trace/api/trace/satellite/${satelliteId}`
    if (params.startTime) url += `?startTime=${encodeURIComponent(params.startTime)}`
    if (params.endTime) url += `${params.startTime ? '&' : '?'}endTime=${encodeURIComponent(params.endTime)}`
    return request.get(url).catch(() => {
      const traces = []
      const satId = params.satelliteId || 'SAT001'
      const sat = mockSatellites.find(s => s.id === satId)
      const satName = sat ? sat.name : '东方红五号'
      for (let i = 0; i < 20; i++) {
        traces.push({
          id: i + 1,
          satelliteId: satId,
          satelliteName: satName,
          dataType: randomDataType(),
          size: Number((Math.random() * 100 + 10).toFixed(2)),
          source: '星载计算机',
          target: '地面站',
          time: new Date(Date.now() - i * 60000).toLocaleString(),
          status: '正常'
        })
      }
      return traces
    })
  },
  getAttitudeData() {
    return request.get('/processor/api/processor/attitude/list').then(data => {
      if (Array.isArray(data) && data.length > 0) {
        const list = data.slice(-20)
        return {
          time: list.map(d => d.collectTime || d.createTime || ''),
          roll: list.map(d => d.rollAngle || 0),
          pitch: list.map(d => d.pitchAngle || 0),
          yaw: list.map(d => d.yawAngle || 0)
        }
      }
      return {
        time: generateTimeLabels(),
        roll: randomValue(0, 2),
        pitch: randomValue(0, 2),
        yaw: randomValue(0, 2)
      }
    }).catch(() => ({
      time: generateTimeLabels(),
      roll: randomValue(0, 2),
      pitch: randomValue(0, 2),
      yaw: randomValue(0, 2)
    }))
  },
  getOrbitData() {
    return request.get('/processor/api/processor/orbit/list').then(data => {
      if (Array.isArray(data) && data.length > 0) {
        const latest = data[data.length - 1]
        return {
          indicators: ['半长轴(km)', '偏心率', '轨道倾角(°)', '升交点赤经(°)', '近地点幅角(°)', '真近点角(°)'],
          values: [
            latest.semiMajorAxis || 7000,
            latest.eccentricity || 0.001,
            latest.inclination || 97.5,
            latest.raan || 120,
            latest.argPerigee || 45,
            latest.trueAnomaly || 180
          ],
          maxValues: [10000, 0.01, 180, 360, 360, 360]
        }
      }
      return {
        indicators: ['半长轴(km)', '偏心率', '轨道倾角(°)', '升交点赤经(°)', '近地点幅角(°)', '真近点角(°)'],
        values: [7000, 0.001, 97.5, 120, 45, 180],
        maxValues: [10000, 0.01, 180, 360, 360, 360]
      }
    }).catch(() => ({
      indicators: ['半长轴(km)', '偏心率', '轨道倾角(°)', '升交点赤经(°)', '近地点幅角(°)', '真近点角(°)'],
      values: [7000, 0.001, 97.5, 120, 45, 180],
      maxValues: [10000, 0.01, 180, 360, 360, 360]
    }))
  },
  getDataVolume() {
    return request.get('/trace/api/trace/statistics/volume').then(data => {
      if (data && Array.isArray(data)) {
        return {
          dates: data.map(d => d.date || d.statDate || ''),
          volumes: data.map(d => d.volume || d.totalSize || 0)
        }
      }
      if (data && data.dates) return data
      return {
        dates: ['01-09', '01-10', '01-11', '01-12', '01-13', '01-14', '01-15'],
        volumes: [120, 145, 132, 168, 155, 189, 176]
      }
    }).catch(() => ({
      dates: ['01-09', '01-10', '01-11', '01-12', '01-13', '01-14', '01-15'],
      volumes: [120, 145, 132, 168, 155, 189, 176]
    }))
  },
  getFaultLevelStats() {
    return request.get('/diagnosis/api/diagnosis/statistics/level').then(data => {
      if (Array.isArray(data)) return data
      if (data && data.levelStats) return data.levelStats
      if (data && data.faultLevelStats) return data.faultLevelStats
      if (data) {
        return [
          { value: data.level1 || 1, name: '严重' },
          { value: data.level2 || 3, name: '警告' },
          { value: data.level3 || 5, name: '一般' },
          { value: data.level4 || 2, name: '轻微' }
        ]
      }
      return [
        { value: 1, name: '严重' },
        { value: 3, name: '警告' },
        { value: 5, name: '一般' },
        { value: 2, name: '轻微' }
      ]
    }).catch(() => [
      { value: 1, name: '严重' },
      { value: 3, name: '警告' },
      { value: 5, name: '一般' },
      { value: 2, name: '轻微' }
    ])
  },
  getPayloadStatus() {
    return request.get('/processor/api/processor/payload/list').then(data => {
      if (Array.isArray(data) && data.length > 0) {
        const list = data.slice(-20)
        return {
          time: list.map(d => d.collectTime || d.createTime || ''),
          camera: list.map(d => {
            if (d.payloadName && d.payloadName.includes('相机')) {
              return 100 - Math.min(20, (d.operatingTemperature || 25) - 25)
            }
            return 85 + Math.random() * 10
          }),
          communication: list.map(d => {
            if (d.payloadName && d.payloadName.includes('通信')) {
              return Math.min(100, 80 + Math.random() * 15)
            }
            return 90 + Math.random() * 8
          }),
          sensor: list.map(d => {
            if (d.payloadName && d.payloadName.includes('传感')) {
              return Math.min(100, 75 + Math.random() * 20)
            }
            return 80 + Math.random() * 15
          })
        }
      }
      return {
        time: generateTimeLabels(),
        camera: randomValue(85, 10),
        communication: randomValue(92, 5),
        sensor: randomValue(78, 8)
      }
    }).catch(() => ({
      time: generateTimeLabels(),
      camera: randomValue(85, 10),
      communication: randomValue(92, 5),
      sensor: randomValue(78, 8)
    }))
  }
}

export default api
