import type { FollowUp } from '@/types/health'

const today = new Date()
const generateDate = (daysAgo: number) => {
  const d = new Date(today)
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().split('T')[0]
}

export const mockFollowUps: FollowUp[] = [
  {
    id: 1,
    patientId: 1,
    doctorId: 1,
    followUpDate: generateDate(0),
    followUpType: '常规随访',
    followUpWay: '门诊',
    content: '患者病情稳定，血压血糖控制良好',
    symptoms: '偶有头晕，休息后缓解',
    diagnosis: '原发性高血压2级、2型糖尿病',
    treatment: '继续口服降压药、降糖药',
    advice: '低盐低脂饮食，适量运动，保持心情舒畅',
    nextFollowUpDate: generateDate(-30),
    status: 'COMPLETED'
  },
  {
    id: 2,
    patientId: 1,
    doctorId: 1,
    followUpDate: generateDate(30),
    followUpType: '用药调整',
    followUpWay: '电话',
    content: '根据近期血压血糖情况调整用药',
    symptoms: '血糖控制不理想',
    diagnosis: '2型糖尿病血糖控制不佳',
    treatment: '增加二甲双胍剂量',
    advice: '注意饮食控制，加强运动',
    nextFollowUpDate: generateDate(0),
    status: 'COMPLETED'
  },
  {
    id: 3,
    patientId: 1,
    doctorId: 2,
    followUpDate: generateDate(60),
    followUpType: '专项检查',
    followUpWay: '门诊',
    content: '定期复查生化指标',
    symptoms: '无明显不适',
    diagnosis: '高血压、糖尿病定期复查',
    treatment: '维持原治疗方案',
    advice: '继续规律服药，定期复查',
    nextFollowUpDate: generateDate(-30),
    status: 'COMPLETED'
  }
]
