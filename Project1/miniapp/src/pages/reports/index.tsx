import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import styles from './index.module.scss'
import { mockVitalSigns } from '@/data/mockVitalSigns'

const ReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('bloodPressure')
  const [timeRange, setTimeRange] = useState(7)

  const filteredData = useMemo(() => {
    return mockVitalSigns.slice(0, timeRange).reverse()
  }, [timeRange])

  const stats = useMemo(() => {
    const data = filteredData
    const sbps = data.map(d => d.systolicPressure)
    const dbps = data.map(d => d.diastolicPressure)
    const fastings = data.map(d => d.bloodSugarFasting)

    return {
      avgSystolic: Math.round(sbps.reduce((a, b) => a + b, 0) / sbps.length),
      avgDiastolic: Math.round(dbps.reduce((a, b) => a + b, 0) / dbps.length),
      avgFasting: (fastings.reduce((a, b) => a + b, 0) / fastings.length).toFixed(1),
      maxSystolic: Math.max(...sbps),
      minSystolic: Math.min(...sbps)
    }
  }, [filteredData])

  const maxBp = 160
  const minBp = 60
  const maxSugar = 12
  const minSugar = 3

  const timeRanges = [
    { label: '近7天', value: 7 },
    { label: '近30天', value: 14 },
    { label: '近90天', value: 14 }
  ]

  return (
    <ScrollView scrollY className={styles.reportsPage}>
      <View className={styles.tabs}>
        <View
          className={`${styles.tabItem} ${activeTab === 'bloodPressure' ? styles.active : ''}`}
          onClick={() => setActiveTab('bloodPressure')}
        >
          血压趋势
        </View>
        <View
          className={`${styles.tabItem} ${activeTab === 'bloodSugar' ? styles.active : ''}`}
          onClick={() => setActiveTab('bloodSugar')}
        >
          血糖趋势
        </View>
      </View>

      <View className={styles.timeFilter}>
        {timeRanges.map(range => (
          <View
            key={range.value}
            className={`${styles.filterItem} ${timeRange === range.value ? styles.active : ''}`}
            onClick={() => setTimeRange(range.value)}
          >
            {range.label}
          </View>
        ))}
      </View>

      {activeTab === 'bloodPressure' && (
        <>
          <View className={styles.chartCard}>
            <View className={styles.header}>
              <View className={styles.title}>血压趋势图</View>
              <View className={styles.unit}>单位: mmHg</View>
            </View>
            <View className={styles.chartArea}>
              {filteredData.map((item, index) => {
                const systolicHeight = ((item.systolicPressure - minBp) / (maxBp - minBp)) * 100
                const diastolicHeight = ((item.diastolicPressure - minBp) / (maxBp - minBp)) * 100
                return (
                  <View key={index} className={styles.barGroup}>
                    <View className={styles.barWrapper}>
                      <View
                        className={`${styles.bar} ${styles.systolic}`}
                        style={{ height: `${systolicHeight}%` }}
                      />
                      <View
                        className={`${styles.bar} ${styles.diastolic}`}
                        style={{ height: `${diastolicHeight}%` }}
                      />
                    </View>
                    <View className={styles.dateLabel}>
                      {item.recordDate.slice(5)}
                    </View>
                  </View>
                )
              })}
            </View>
            <View className={styles.legend}>
              <View className={styles.legendItem}>
                <View className={`${styles.dot} ${styles.red}`} />
                <Text>收缩压</Text>
              </View>
              <View className={styles.legendItem}>
                <View className={`${styles.dot} ${styles.blue}`} />
                <Text>舒张压</Text>
              </View>
            </View>
          </View>

          <View className={styles.summaryCard}>
            <View className={styles.title}>血压统计</View>
            <View className={styles.summaryGrid}>
              <View className={styles.summaryItem}>
                <View className={styles.value}>{stats.avgSystolic}</View>
                <View className={styles.label}>平均收缩压</View>
              </View>
              <View className={styles.summaryItem}>
                <View className={styles.value}>{stats.avgDiastolic}</View>
                <View className={styles.label}>平均舒张压</View>
              </View>
              <View className={`${styles.summaryItem} ${styles.warning}`}>
                <View className={styles.value}>{stats.maxSystolic}</View>
                <View className={styles.label}>最高收缩压</View>
              </View>
            </View>
          </View>
        </>
      )}

      {activeTab === 'bloodSugar' && (
        <>
          <View className={styles.chartCard}>
            <View className={styles.header}>
              <View className={styles.title}>血糖趋势图</View>
              <View className={styles.unit}>单位: mmol/L</View>
            </View>
            <View className={styles.chartArea}>
              {filteredData.map((item, index) => {
                const fastingHeight = ((item.bloodSugarFasting - minSugar) / (maxSugar - minSugar)) * 100
                return (
                  <View key={index} className={styles.barGroup}>
                    <View className={styles.barWrapper}>
                      <View
                        className={`${styles.bar} ${styles.sugar}`}
                        style={{ height: `${fastingHeight}%` }}
                      />
                    </View>
                    <View className={styles.dateLabel}>
                      {item.recordDate.slice(5)}
                    </View>
                  </View>
                )
              })}
            </View>
            <View className={styles.legend}>
              <View className={styles.legendItem}>
                <View className={`${styles.dot} ${styles.orange}`} />
                <Text>空腹血糖</Text>
              </View>
            </View>
          </View>

          <View className={styles.summaryCard}>
            <View className={styles.title}>血糖统计</View>
            <View className={styles.summaryGrid}>
              <View className={styles.summaryItem}>
                <View className={styles.value}>{stats.avgFasting}</View>
                <View className={styles.label}>平均空腹血糖</View>
              </View>
              <View className={`${styles.summaryItem} ${styles.danger}`}>
                <View className={styles.value}>7.8</View>
                <View className={styles.label}>最高血糖</View>
              </View>
              <View className={styles.summaryItem}>
                <View className={styles.value}>5.2</View>
                <View className={styles.label}>最低血糖</View>
              </View>
            </View>
          </View>
        </>
      )}

      <View className={styles.historyList}>
        <View className={styles.listTitle}>历史记录</View>
        {filteredData.slice(0, 7).map((item, index) => (
          <View key={index} className={styles.listItem}>
            <View className={styles.left}>
              <View className={styles.date}>{item.recordDate}</View>
              <View className={styles.source}>{item.recordSource}</View>
            </View>
            <View className={styles.right}>
              <View className={styles.bp}>
                {item.systolicPressure}/{item.diastolicPressure} mmHg
              </View>
              <View className={styles.sugar}>
                空腹 {item.bloodSugarFasting?.toFixed(1)} mmol/L
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

export default ReportsPage
