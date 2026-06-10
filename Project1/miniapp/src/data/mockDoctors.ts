import type { Doctor } from '@/types/health'

export const mockDoctors: Doctor[] = [
  {
    id: 1,
    name: '张伟',
    employeeNo: 'DOC0001',
    phone: '13800000001',
    gender: '男',
    age: 45,
    department: '内科',
    title: '主任医师',
    specialty: '擅长高血压、冠心病等心血管疾病的诊治',
    status: 'ACTIVE'
  },
  {
    id: 2,
    name: '李芳',
    employeeNo: 'DOC0002',
    phone: '13800000002',
    gender: '女',
    age: 40,
    department: '内科',
    title: '副主任医师',
    specialty: '擅长糖尿病、甲状腺疾病等内分泌疾病诊治',
    status: 'ACTIVE'
  },
  {
    id: 3,
    name: '王强',
    employeeNo: 'DOC0003',
    phone: '13800000003',
    gender: '男',
    age: 38,
    department: '全科',
    title: '主治医师',
    specialty: '擅长全科医疗、慢性病管理与健康指导',
    status: 'ACTIVE'
  },
  {
    id: 4,
    name: '刘洋',
    employeeNo: 'DOC0004',
    phone: '13800000004',
    gender: '女',
    age: 35,
    department: '全科',
    title: '主治医师',
    specialty: '擅长老年慢性病管理、康复指导',
    status: 'ACTIVE'
  },
  {
    id: 5,
    name: '陈静',
    employeeNo: 'DOC0005',
    phone: '13800000005',
    gender: '女',
    age: 42,
    department: '慢病管理科',
    title: '副主任医师',
    specialty: '擅长高血压、糖尿病等慢性病的长期管理',
    status: 'ACTIVE'
  }
]
