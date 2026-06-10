import type { Medication } from '@/types/health'

export const mockMedications: Medication[] = [
  {
    id: 1,
    patientId: 1,
    doctorId: 1,
    medicationName: '硝苯地平缓释片',
    specification: '20mg',
    dosage: '1片',
    frequency: '每日1次',
    startDate: '2023-06-01',
    endDate: null,
    notes: '晨起空腹服用，定期监测血压',
    status: 'ACTIVE'
  },
  {
    id: 2,
    patientId: 1,
    doctorId: 1,
    medicationName: '二甲双胍片',
    specification: '0.5g',
    dosage: '1片',
    frequency: '每日2次',
    startDate: '2023-08-15',
    endDate: null,
    notes: '餐后服用，注意监测血糖',
    status: 'ACTIVE'
  },
  {
    id: 3,
    patientId: 1,
    doctorId: 1,
    medicationName: '阿司匹林肠溶片',
    specification: '100mg',
    dosage: '1片',
    frequency: '每日1次',
    startDate: '2024-01-10',
    endDate: null,
    notes: '晚餐后服用，预防心脑血管疾病',
    status: 'ACTIVE'
  }
]
