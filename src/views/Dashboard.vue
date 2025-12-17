<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #409eff;">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ formatCurrency(stats.totalFuelCost) }}</div>
              <div class="stat-label">本月加油费用</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #67c23a;">
              <el-icon><Coin /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ formatCurrency(stats.totalRentalFee) }}</div>
              <div class="stat-label">本月公租费用</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #e6a23c;">
              <el-icon><Van /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.vehicleCount }}</div>
              <div class="stat-label">车辆总数</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #f56c6c;">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.driverCount }}</div>
              <div class="stat-label">司机总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <span>月度费用趋势</span>
          </template>
          <div ref="chart1" class="chart-container"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>车辆加油排行</span>
          </template>
          <div ref="chart2" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近记录 -->
    <el-row :gutter="20" class="recent-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <span>最近加油记录</span>
            <el-button type="primary" text @click="gotoRefueling">查看全部</el-button>
          </template>
          <el-table :data="recentRecords" style="width: 100%">
            <el-table-column prop="refuelDate" label="日期" width="120" />
            <el-table-column prop="licensePlate" label="车牌号" width="120" />
            <el-table-column prop="driverName" label="司机" width="120" />
            <el-table-column prop="refuelingFee" label="加油费(元)" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.refuelingFee) }}
              </template>
            </el-table-column>
            <el-table-column prop="refuelingAmount" label="加油量" width="100">
              <template #default="{ row }">
                {{ row.refuelingAmount }} {{ row.refuelingUnit }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag v-if="row.driverSignature && row.warehouseSignature" type="success" size="small">
                  已完成
                </el-tag>
                <el-tag v-else type="warning" size="small">待签字</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { Money, Coin, Van, User } from '@element-plus/icons-vue'
import { getStatistics, getRefuelingList } from '@/api/refueling'
import { formatCurrency } from '@/utils/format'

const router = useRouter()

// 数据
const stats = ref({
  totalFuelCost: 0,
  totalRentalFee: 0,
  vehicleCount: 0,
  driverCount: 0
})

const recentRecords = ref([])

// 图表实例
const chart1 = ref(null)
const chart2 = ref(null)
let chartInstance1 = null
let chartInstance2 = null

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const response = await getStatistics({
      startDate: getMonthStartDate(),
      endDate: new Date().toISOString().split('T')[0]
    })
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch statistics:', error)
  }
}

// 获取最近记录
const fetchRecentRecords = async () => {
  try {
    const response = await getRefuelingList({
      pageNum: 1,
      pageSize: 10
    })
    recentRecords.value = response.data.list
  } catch (error) {
    console.error('Failed to fetch recent records:', error)
  }
}

// 获取当月第一天
const getMonthStartDate = () => {
  const date = new Date()
  date.setDate(1)
  return date.toISOString().split('T')[0]
}

// 初始化图表
const initCharts = () => {
  if (chart1.value) {
    chartInstance1 = echarts.init(chart1.value)

    const option1 = {
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['加油费', '公租费']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '加油费',
          type: 'line',
          data: [120, 132, 101, 134, 90, 230, 210]
        },
        {
          name: '公租费',
          type: 'line',
          data: [220, 182, 191, 234, 290, 330, 310]
        }
      ]
    }

    chartInstance1.setOption(option1)
  }

  if (chart2.value) {
    chartInstance2 = echarts.init(chart2.value)

    const option2 = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '加油次数',
          type: 'pie',
          radius: '50%',
          data: [
            { value: 1048, name: '浙A12345' },
            { value: 735, name: '浙B67890' },
            { value: 580, name: '浙C11223' },
            { value: 484, name: '浙D33445' },
            { value: 300, name: '浙E55667' }
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    }

    chartInstance2.setOption(option2)
  }
}

// 跳转到加油记录页面
const gotoRefueling = () => {
  router.push('/refueling')
}

// 窗口大小变化时重绘图表
const handleResize = () => {
  if (chartInstance1) {
    chartInstance1.resize()
  }
  if (chartInstance2) {
    chartInstance2.resize()
  }
}

// 初始化
onMounted(() => {
  fetchStatistics()
  fetchRecentRecords()

  nextTick(() => {
    initCharts()
  })

  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)

  if (chartInstance1) {
    chartInstance1.dispose()
  }
  if (chartInstance2) {
    chartInstance2.dispose()
  }
})
</script>

<style scoped>
.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  height: 120px;
}

.stat-item {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
}

.stat-icon .el-icon {
  font-size: 30px;
  color: white;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.chart-row {
  margin-bottom: 20px;
}

.chart-container {
  height: 300px;
}

.recent-row {
  margin-bottom: 20px;
}
</style>