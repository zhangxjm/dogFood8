import type { Patient } from '@/types/health'

export const mockPatient: Patient = {
  id: 1,
  name: '赵建国',
  idCard: '110101195501010001',
  phone: '13900000001',
  gender: '男',
  age: 68,
  birthday: '1955-01-01',
  address: '北京市朝阳区幸福小区1号楼',
  diseaseType: '高血压合并糖尿病',
  medicalHistory: '患高血压15年，糖尿病10年，长期服药治疗',
  allergyHistory: '青霉素过敏',
  primaryDoctorId: 1,
  status: 'ACTIVE',
  createTime: '2023-01-15 09:30:00'
}
