export interface Patient {
  id: number
  name: string
  idCard: string
  phone: string
  gender: string
  age: number
  birthday: string
  address: string
  diseaseType: string
  medicalHistory: string
  allergyHistory: string
  primaryDoctorId: number
  status: string
  createTime: string
}

export interface VitalSigns {
  id: number
  patientId: number
  recordDate: string
  systolicPressure: number
  diastolicPressure: number
  bloodSugarFasting: number
  bloodSugarPostprandial: number
  heartRate: number
  weight: number
  height: number
  bmi: number
  recordSource: string
  remarks: string
}

export interface Medication {
  id: number
  patientId: number
  doctorId: number
  medicationName: string
  specification: string
  dosage: string
  frequency: string
  startDate: string
  endDate: string | null
  notes: string
  status: string
}

export interface Doctor {
  id: number
  name: string
  employeeNo: string
  phone: string
  gender: string
  age: number
  department: string
  title: string
  specialty: string
  status: string
}

export interface FollowUp {
  id: number
  patientId: number
  doctorId: number
  followUpDate: string
  followUpType: string
  followUpWay: string
  content: string
  symptoms: string
  diagnosis: string
  treatment: string
  advice: string
  nextFollowUpDate: string
  status: string
}

export interface Appointment {
  id: number
  patientId: number
  doctorId: number
  scheduleId: number
  appointmentDate: string
  appointmentTime: string
  reason: string
  status: string
}
