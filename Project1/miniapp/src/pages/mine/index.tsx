import React, { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { mockPatient } from '@/data/mockPatient'
import { mockMedications } from '@/data/mockMedications'
import { mockFollowUps } from '@/data/mockFollowUps'

const MinePage: React.FC = () => {
  const [patient] = useState(mockPatient)
  const [medications] = useState(mockMedications.slice(0, 3))
  const [followUps] = useState(mockFollowUps.slice(0, 3))

  return (
    <ScrollView scrollY className={styles.minePage}>
      <View className={styles.header}>
        <View className={styles.avatar}>{patient.name.charAt(0)}</View>
        <View className={styles.info}>
          <View className={styles.name}>{patient.name}</View>
          <View className={styles.details}>
            {patient.gender} | {patient.age}岁 | {patient.diseaseType}
          </View>
          <View className={styles.details}>
            {patient.phone}
          </View>
        </View>
      </View>

      <View className={styles.contentCard}>
        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            健康档案
            <Text className={styles.more}>查看详情 →</Text>
          </View>
          <View className={styles.healthInfo}>
            <View className={styles.infoItem}>
              <View className={styles.label}>疾病类型</View>
              <View className={styles.value}>{patient.diseaseType}</View>
            </View>
            <View className={styles.infoItem}>
              <View className={styles.label}>患病年限</View>
              <View className={styles.value}>10年+</View>
            </View>
            <View className={styles.infoItem}>
              <View className={styles.label}>既往病史</View>
              <View className={styles.value}>{patient.medicalHistory.slice(0, 10)}...</View>
            </View>
            <View className={styles.infoItem}>
              <View className={styles.label}>过敏史</View>
              <View className={styles.value}>{patient.allergyHistory}</View>
            </View>
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            用药提醒
            <Text className={styles.more}>全部 ({mockMedications.length}) →</Text>
          </View>
          <View className={styles.medicationList}>
            {medications.map(med => (
              <View key={med.id} className={styles.medicationItem}>
                <View className={styles.icon}>💊</View>
                <View className={styles.info}>
                  <View className={styles.name}>{med.medicationName}</View>
                  <View className={styles.desc}>{med.specification} · {med.dosage}</View>
                </View>
                <View className={styles.frequency}>{med.frequency}</View>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            随访记录
            <Text className={styles.more}>全部 ({mockFollowUps.length}) →</Text>
          </View>
          <View className={styles.followUpList}>
            {followUps.map(followUp => (
              <View key={followUp.id} className={styles.followUpItem}>
                <View className={styles.dateRow}>
                  <Text className={styles.date}>{followUp.followUpDate}</Text>
                  <Text className={styles.type}>{followUp.followUpType}</Text>
                </View>
                <View className={styles.content}>{followUp.content}</View>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.menuList}>
        <View className={styles.menuItem} onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}>
          <View className={styles.icon}>📋</View>
          <Text className={styles.label}>我的预约</Text>
          <Text className={styles.arrow}>›</Text>
        </View>
        <View className={styles.menuItem} onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}>
          <View className={styles.icon}>🔔</View>
          <Text className={styles.label}>消息通知</Text>
          <Text className={styles.arrow}>›</Text>
        </View>
        <View className={styles.menuItem} onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}>
          <View className={styles.icon}>⚙️</View>
          <Text className={styles.label}>设置</Text>
          <Text className={styles.arrow}>›</Text>
        </View>
        <View className={styles.menuItem} onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}>
          <View className={styles.icon}>❓</View>
          <Text className={styles.label}>帮助与反馈</Text>
          <Text className={styles.arrow}>›</Text>
        </View>
      </View>
    </ScrollView>
  )
}

export default MinePage
