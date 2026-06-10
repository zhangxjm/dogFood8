import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { mockPatient } from '@/data/mockPatient'
import { latestVitalSigns, mockVitalSigns } from '@/data/mockVitalSigns'
import { mockFollowUps } from '@/data/mockFollowUps'

const HomePage: React.FC = () => {
  const [patient] = useState(mockPatient)
  const [vital] = useState(latestVitalSigns)
  const [nextFollowUp, setNextFollowUp] = useState<any>(null)

  useEffect(() => {
    const upcoming = mockFollowUps.find(f => f.status === 'PENDING') || mockFollowUps[0]
    setNextFollowUp(upcoming)
  }, [])

  const handleAction = (action: string) => {
    const routes: Record<string, string> = {
      appointment: '/pages/appointment/index',
      reports: '/pages/reports/index',
      medication: '/pages/mine/index',
      followup: '/pages/mine/index'
    }
    if (routes[action]) {
      Taro.switchTab({ url: routes[action] })
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return '早上好'
    if (hour < 18) return '下午好'
    return '晚上好'
  }

  return (
    <ScrollView scrollY className={styles.homePage}>
      <View className={styles.header}>
        <View className={styles.greeting}>{getGreeting()}，{patient.name}</View>
        <View className={styles.subtitle}>今天也要好好照顾自己哦～</View>
      </View>

      <View className={styles.healthOverview}>
        <View className={styles.title}>今日健康概览</View>
        <View className={styles.vitalGrid}>
          <View className={`${styles.vitalItem} ${styles.bloodPressure}`}>
            <View>
              <Text className={styles.value}>{vital.systolicPressure}</Text>
              <Text className={styles.unit}>/ {vital.diastolicPressure}</Text>
            </View>
            <View className={styles.label}>血压(mmHg)</View>
          </View>
          <View className={`${styles.vitalItem} ${styles.bloodSugar}`}>
            <View>
              <Text className={styles.value}>{vital.bloodSugarFasting?.toFixed(1)}</Text>
              <Text className={styles.unit}>mmol/L</Text>
            </View>
            <View className={styles.label}>空腹血糖</View>
          </View>
          <View className={`${styles.vitalItem} ${styles.heartRate}`}>
            <View>
              <Text className={styles.value}>{vital.heartRate}</Text>
              <Text className={styles.unit}>次/分</Text>
            </View>
            <View className={styles.label}>心率</View>
          </View>
        </View>
      </View>

      <View className={styles.quickActions}>
        <View className={styles.title}>快捷功能</View>
        <View className={styles.actionGrid}>
          <View className={styles.actionItem} onClick={() => handleAction('appointment')}>
            <View className={styles.icon}>📅</View>
            <View className={styles.label}>预约挂号</View>
          </View>
          <View className={styles.actionItem} onClick={() => handleAction('reports')}>
            <View className={`${styles.icon} ${styles.blue}`}>📊</View>
            <View className={styles.label}>健康报告</View>
          </View>
          <View className={styles.actionItem} onClick={() => handleAction('medication')}>
            <View className={`${styles.icon} ${styles.orange}`}>💊</View>
            <View className={styles.label}>用药提醒</View>
          </View>
          <View className={styles.actionItem} onClick={() => handleAction('followup')}>
            <View className={`${styles.icon} ${styles.red}`}>📝</View>
            <View className={styles.label}>随访记录</View>
          </View>
        </View>
      </View>

      {nextFollowUp && (
        <View className={styles.reminderCard}>
          <View className={styles.headerRow}>
            <View className={styles.title}>下次随访提醒</View>
            <View className={styles.tag}>待随访</View>
          </View>
          <View className={styles.content}>
            {nextFollowUp.followUpType} - {nextFollowUp.followUpWay}随访
          </View>
          <View className={styles.date}>
            预计日期：{nextFollowUp.nextFollowUpDate || nextFollowUp.followUpDate}
          </View>
        </View>
      )}

      <View className={styles.tipsCard}>
        <View className={styles.title}>💡 健康小贴士</View>
        <View className={styles.content}>
          高血压患者应坚持低盐低脂饮食，每天食盐摄入量不超过6克。
          适量运动，保持心情舒畅，规律作息有助于控制血压血糖。
        </View>
      </View>
    </ScrollView>
  )
}

export default HomePage
