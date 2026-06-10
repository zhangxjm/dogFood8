import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, Textarea } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import styles from './index.module.scss'
import { mockDoctors } from '@/data/mockDoctors'

const AppointmentDetailPage: React.FC = () => {
  const router = useRouter()
  const doctorId = Number(router.params.doctorId) || 1
  const doctor = mockDoctors.find(d => d.id === doctorId) || mockDoctors[0]

  const [selectedDate, setSelectedDate] = useState(0)
  const [selectedTime, setSelectedTime] = useState<number | null>(null)
  const [reason, setReason] = useState('')

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return {
      day: dayNames[d.getDay()],
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      fullDate: d.toISOString().split('T')[0],
      available: i < 5
    }
  })

  const timeSlots = [
    { time: '08:00', available: true },
    { time: '08:30', available: true },
    { time: '09:00', available: false },
    { time: '09:30', available: true },
    { time: '10:00', available: true },
    { time: '10:30', available: false },
    { time: '14:00', available: true },
    { time: '14:30', available: true },
    { time: '15:00', available: true }
  ]

  const handleSubmit = () => {
    if (selectedTime === null) {
      Taro.showToast({ title: '请选择预约时间', icon: 'none' })
      return
    }
    Taro.showModal({
      title: '预约确认',
      content: `确认预约${doctor.name}医生 ${dates[selectedDate].date} ${timeSlots[selectedTime].time}？`,
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '预约成功', icon: 'success' })
          setTimeout(() => {
            Taro.switchTab({ url: '/pages/mine/index' })
          }, 1500)
        }
      }
    })
  }

  return (
    <View className={styles.detailPage}>
      <View className={styles.doctorCard}>
        <View className={styles.avatar}>{doctor.name.charAt(0)}</View>
        <View className={styles.info}>
          <View className={styles.nameRow}>
            <Text className={styles.name}>{doctor.name}</Text>
            <Text className={styles.title}>{doctor.title}</Text>
          </View>
          <View className={`${styles.nameRow} ${styles.department}`}>
            {doctor.department}
          </View>
        </View>
      </View>

      <View className={styles.sectionCard}>
        <View className={styles.title}>选择日期</View>
        <ScrollView scrollX className={styles.dateSelector}>
          {dates.map((date, index) => (
            <View
              key={index}
              className={`${styles.dateItem} ${selectedDate === index ? styles.active : ''}`}
              onClick={() => date.available && setSelectedDate(index)}
            >
              <View className={styles.day}>{date.day}</View>
              <View className={styles.date}>{date.date}</View>
              <View className={styles.status}>{date.available ? '可约' : '已满'}</View>
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.sectionCard}>
        <View className={styles.title}>选择时段</View>
        <View className={styles.timeSlots}>
          {timeSlots.map((slot, index) => (
            <View
              key={index}
              className={`
                ${styles.timeSlot}
                ${selectedTime === index ? styles.active : ''}
                ${!slot.available ? styles.disabled : ''}
              `}
              onClick={() => slot.available && setSelectedTime(index)}
            >
              {slot.time}
            </View>
          ))}
        </View>
      </View>

      <View className={styles.sectionCard}>
        <View className={styles.title}>预约原因</View>
        <View className={styles.reasonInput}>
          <Textarea
            className={styles.textarea}
            placeholder='请描述您的症状或就诊原因...'
            value={reason}
            onInput={(e) => setReason(e.detail.value)}
            maxlength={200}
          />
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.price}>
          <Text className={styles.label}>挂号费</Text>
          <Text className={styles.amount}>¥30</Text>
        </View>
        <View className={styles.submitBtn} onClick={handleSubmit}>
          确认预约
        </View>
      </View>
    </View>
  )
}

export default AppointmentDetailPage
