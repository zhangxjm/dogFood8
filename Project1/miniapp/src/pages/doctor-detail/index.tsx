import React, { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import styles from './index.module.scss'
import { mockDoctors } from '@/data/mockDoctors'

const DoctorDetailPage: React.FC = () => {
  const router = useRouter()
  const doctorId = Number(router.params.doctorId) || 1
  const doctor = mockDoctors.find(d => d.id === doctorId) || mockDoctors[0]

  const [isCollected, setIsCollected] = useState(false)

  const scheduleData = [
    { date: '今天 (6月10日)', slots: ['上午', '下午'] },
    { date: '明天 (6月11日)', slots: ['上午'] },
    { date: '周四 (6月12日)', slots: ['上午', '下午'] },
    { date: '周五 (6月13日)', slots: ['下午'] },
    { date: '下周一 (6月16日)', slots: ['上午', '下午'] }
  ]

  const handleAppointment = () => {
    Taro.navigateTo({
      url: `/pages/appointment-detail/index?doctorId=${doctor.id}`
    })
  }

  const handleCollect = () => {
    setIsCollected(!isCollected)
    Taro.showToast({
      title: isCollected ? '已取消收藏' : '收藏成功',
      icon: 'success'
    })
  }

  return (
    <ScrollView scrollY className={styles.doctorDetailPage}>
      <View className={styles.doctorHeader}>
        <View className={styles.avatar}>{doctor.name.charAt(0)}</View>
        <View className={styles.info}>
          <View className={styles.name}>{doctor.name}</View>
          <View className={styles.titleDept}>
            {doctor.title} · {doctor.department}
          </View>
          <View className={styles.specialty}>{doctor.specialty}</View>
        </View>
      </View>

      <View className={styles.infoCard}>
        <View className={styles.stats}>
          <View className={styles.statItem}>
            <View className={styles.number}>1500+</View>
            <View className={styles.label}>接诊人次</View>
          </View>
          <View className={styles.statItem}>
            <View className={styles.number}>98%</View>
            <View className={styles.label}>好评率</View>
          </View>
          <View className={styles.statItem}>
            <View className={styles.number}>20年</View>
            <View className={styles.label}>从业经验</View>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>医生简介</View>
        <View className={styles.content}>
          {doctor.specialty}。从事临床工作{doctor.age - 25}年，
          在{doctor.department}领域具有丰富的临床经验，尤其擅长慢性病的长期管理和健康教育。
        </View>
      </View>

      <View className={styles.scheduleSection}>
        <View className={styles.sectionTitle}>近期排班</View>
        <View className={styles.scheduleList}>
          {scheduleData.map((item, index) => (
            <View key={index} className={styles.scheduleItem}>
              <Text className={styles.date}>{item.date}</Text>
              <View className={styles.slots}>
                {item.slots.map((slot, i) => (
                  <View key={i} className={`${styles.slot} ${styles.available}`}>
                    {slot}
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.collectBtn} onClick={handleCollect}>
          <Text className={styles.icon}>{isCollected ? '⭐' : '☆'}</Text>
          <Text>{isCollected ? '已收藏' : '收藏'}</Text>
        </View>
        <View className={styles.appointmentBtn} onClick={handleAppointment}>
          立即预约
        </View>
      </View>
    </ScrollView>
  )
}

export default DoctorDetailPage
