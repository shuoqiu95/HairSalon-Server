<template>
  <div class="dashboard-page">
    <div class="stat-row">
      <div class="stat-item" v-for="s in stats" :key="s.label">
        <div class="stat-icon" :style="{ background: s.bg }">
          <el-icon :size="20" :color="s.color"><component :is="s.icon" /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ s.value }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>
    </div>
    <div class="chart-row">
      <div class="chart-col">
        <div class="chart-card">
          <div class="chart-header">近7日营收</div>
          <div class="chart-body">
            <div ref="revenueChart" class="chart-box"></div>
          </div>
        </div>
      </div>
      <div class="chart-col">
        <div class="chart-card">
          <div class="chart-header">服务类型分布</div>
          <div class="chart-body">
            <div ref="serviceChart" class="chart-box"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { TrendCharts, Calendar, Money, UserFilled } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import request from '../utils/request'

const stats = ref([
  { label: '今日营收', value: '¥0', icon: Money, color: '#409eff', bg: 'rgba(64,158,255,0.1)' },
  { label: '今日预约', value: '0', icon: Calendar, color: '#67c23a', bg: 'rgba(103,194,58,0.1)' },
  { label: '本月营收', value: '¥0', icon: TrendCharts, color: '#e6a23c', bg: 'rgba(230,162,60,0.1)' },
  { label: '总用户数', value: '0', icon: UserFilled, color: '#f56c6c', bg: 'rgba(245,108,108,0.1)' }
])
const revenueChart = ref(null)
const serviceChart = ref(null)
let revenueChartInstance = null
let serviceChartInstance = null
let resizeObserver = null

async function loadData() {
  try {
    const res = await request.get('/admin/dashboard')
    const d = res.data
    const overview = d.overview || {}
    const today = d.today || {}
    stats.value = [
      { label: '今日营收', value: '¥' + (today.revenue || 0), icon: Money, color: '#409eff', bg: 'rgba(64,158,255,0.1)' },
      { label: '今日预约', value: today.appointments || 0, icon: Calendar, color: '#67c23a', bg: 'rgba(103,194,58,0.1)' },
      { label: '总营收', value: '¥' + (overview.totalRevenue || 0), icon: TrendCharts, color: '#e6a23c', bg: 'rgba(230,162,60,0.1)' },
      { label: '总用户数', value: overview.totalUsers || 0, icon: UserFilled, color: '#f56c6c', bg: 'rgba(245,108,108,0.1)' }
    ]
    await nextTick()
    const revenue7 = d.trends?.revenue7 || []
    renderRevenueChart(revenue7)
    const serviceRanking = d.ranking?.services || []
    renderServiceChart(serviceRanking)
  } catch {}
}

function renderRevenueChart(data) {
  if (!revenueChart.value) return
  if (revenueChartInstance) revenueChartInstance.dispose()
  revenueChartInstance = echarts.init(revenueChart.value)
  const arr = Array.isArray(data) ? data : []
  const dates = arr.map(d => d.date ? d.date.slice(5) : '')
  const values = arr.map(d => d.revenue || 0)
  revenueChartInstance.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 50, right: 16, top: 20, bottom: 28 },
    xAxis: { type: 'category', data: dates, axisLabel: { fontSize: 11 } },
    yAxis: { type: 'value', axisLabel: { fontSize: 11 } },
    series: [{ data: values, type: 'line', smooth: true, areaStyle: { opacity: 0.15 }, itemStyle: { color: '#409eff' } }]
  })
}

function renderServiceChart(data) {
  if (!serviceChart.value) return
  if (serviceChartInstance) serviceChartInstance.dispose()
  serviceChartInstance = echarts.init(serviceChart.value)
  let items = Array.isArray(data) ? data : []
  if (items.length === 0) items = [{ name: '暂无数据', value: 1 }]
  else items = items.map(s => ({ name: s.name || s.category || '', value: s.sales || s.count || 0 }))
  serviceChartInstance.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, textStyle: { fontSize: 11 } },
    series: [{
      type: 'pie', radius: ['30%', '55%'],
      center: ['50%', '45%'],
      data: items,
      label: { fontSize: 11 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } }
    }]
  })
}

onMounted(() => {
  loadData()
  resizeObserver = new ResizeObserver(() => {
    if (revenueChartInstance) revenueChartInstance.resize()
    if (serviceChartInstance) serviceChartInstance.resize()
  })
  if (revenueChart.value) resizeObserver.observe(revenueChart.value)
  if (serviceChart.value) resizeObserver.observe(serviceChart.value)
})

onBeforeUnmount(() => {
  if (revenueChartInstance) { revenueChartInstance.dispose(); revenueChartInstance = null }
  if (serviceChartInstance) { serviceChartInstance.dispose(); serviceChartInstance = null }
  if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null }
})
</script>

<style scoped>
.dashboard-page {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}
.stat-row {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}
.stat-item {
  flex: 1;
  min-width: 0;
  background: #fff;
  border-radius: 8px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}
.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.stat-info {
  min-width: 0;
}
.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}
.chart-row {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 12px;
  margin-top: 12px;
}
.chart-col {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
}
.chart-card {
  width: 100%;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.chart-header {
  padding: 10px 16px 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  flex-shrink: 0;
}
.chart-body {
  flex: 1;
  min-height: 0;
  padding: 4px 8px 8px;
  overflow: hidden;
}
.chart-box {
  width: 100%;
  height: 100%;
}
</style>