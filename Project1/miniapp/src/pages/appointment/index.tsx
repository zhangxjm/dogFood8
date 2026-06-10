import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { mockDoctors } from '@/data/mockDoctors'

const AppointmentPage: React.FC = () => {
  const [activeDepartment, setActiveDepartment] = useState('全部')

  const departments = ['全部', '内科', '全科', '慢病管理科']

  const filteredDoctors = useMemo(() => {
    if (activeDepartment === '全部') {
      return mockDoctors
    }
    return mockDoctors.filter(d => d.department === activeDepartment)
  }, [activeDepartment])

  const handleAppointment = (doctorId: number) => {
    Taro.navigateTo({
      url: `/pages/appointment-detail/index?doctorId=${doctorId}`
    })
  }

  const handleDoctorDetail = (doctorId: number) => {
    Taro.navigateTo({
      url: `/pages/doctor-detail/index?doctorId=${doctorId}`
    })
  }

  return (
    <ScrollView scrollY className={styles.appointmentPage}>
      <View className={styles.sectionTitle}>选择科室</View>
      <ScrollView scrollX className={styles.departmentTabs}>
        {departments.map(dept => (
          <View
            key={dept}
            className={`${styles.tabItem} ${activeDepartment === dept ? styles.active : ''}`}
            onClick={() => setActiveDepartment(dept)}
          >
            {dept}
          </View>
        ))}
      </ScrollView>

      <View className={styles.sectionTitle}>
        可预约医生
        <Text style={{ fontSize: '24rpx', color: '#9CA3AF', fontWeight: 'normal', marginLeft: '12rpx' }}>
          共{filteredDoctors.length}位
        </Text>
      </View>

      <View className={styles.doctorList}>
        {filteredDoctors.map(doctor => (
          <View key={doctor.id} className={styles.doctorCard}>
            <View
              className={styles.avatar}
              onClick={() => handleDoctorDetail(doctor.id)}
            >
              {doctor.name.charAt(0)}
            </View>
            <View className={styles.info} onClick={() => handleDoctorDetail(doctor.id)}>
              <View className={styles.nameRow}>
                <Text className={styles.name}>{doctor.name}</Text>
                <Text className={styles.title}>{doctor.title}</Text>
              </View>
              <View className={styles.department}>{doctor.department}</View>
              <View className={styles.specialty}>{doctor.specialty}</View>
            </View>
            <View className={styles.action}>
              <View
                className={styles.appointmentBtn}
                onClick={() => handleAppointment(doctor.id)}
              >
                预约
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

export default AppointmentPage
