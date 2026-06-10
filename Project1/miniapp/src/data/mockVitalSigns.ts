import type { VitalSigns } from '@/types/health'

const today = new Date()
const generateDate = (daysAgo: number) => {
  const d = new Date(today)
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().split('T')[0]
}

export const mockVitalSigns: VitalSigns[] = Array.from({ length: 14 }, (_, i) => ({
  id: 14 - i,
  patientId: 1,
  recordDate: generateDate(i),
  systolicPressure: 125 + Math.floor(Math.random() * 20),
  diastolicPressure: 75 + Math.floor(Math.random() * 15),
  bloodSugarFasting: +(5.8 + Math.random() * 2.5).toFixed(1),
  bloodSugarPostprandial: +(7.5 + Math.random() * 3).toFixed(1),
  heartRate: 72 + Math.floor(Math.random() * 15),
  weight: +(68 + Math.random() * 3).toFixed(1),
  height: 170,
  bmi: +(23.5 + Math.random() * 1).toFixed(1),
  recordSource: i % 3 === 0 ? '医院测量' : '居家自测',
  remarks: ''
}))

export const latestVitalSigns = mockVitalSigns[0]
