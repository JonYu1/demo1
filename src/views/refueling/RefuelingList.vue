<template>
  <div class="refueling-list">
    <el-card>
      <!-- 搜索区域 -->
      <div class="search-bar">
        <el-form :model="queryParams" inline>
          <el-form-item label="加油日期">
            <el-date-picker
                v-model="queryParams.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
                style="width: 240px"
            />
          </el-form-item>

          <el-form-item label="车牌号">
            <el-input
                v-model="queryParams.licensePlate"
                placeholder="请输入车牌号"
                style="width: 180px"
            />
          </el-form-item>

          <el-form-item label="司机">
            <el-select
                v-model="queryParams.driverId"
                placeholder="请选择司机"
                style="width: 180px"
                clearable
            >
              <el-option
                  v-for="driver in driverList"
                  :key="driver.id"
                  :label="driver.driverName"
                  :value="driver.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 操作按钮 -->
      <div class="action-bar">
        <el-button type="primary" @click="handleAdd" icon="Plus">
          新增记录
        </el-button>
        <el-button type="success" @click="handleImport" icon="Upload">
          导入Excel
        </el-button>
        <el-button type="warning" @click="handleExport" icon="Download">
          导出Excel
        </el-button>
        <el-button
            type="danger"
            :disabled="multipleSelection.length === 0"
            @click="handleBatchDelete"
            icon="Delete"
        >
          批量删除
        </el-button>
      </div>

      <!-- 数据表格 -->
      <el-table
          v-loading="loading"
          :data="tableData"
          @selection-change="handleSelectionChange"
          style="width: 100%"
      >
        <el-table-column type="selection" width="55" />

        <el-table-column prop="refuelDate" label="日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.refuelDate) }}
          </template>
        </el-table-column>

        <el-table-column prop="licensePlate" label="车牌号" width="120" />

        <el-table-column prop="driverName" label="司机" width="120" />

        <el-table-column prop="publicRentalFee" label="公租费(元)" width="120">
          <template #default="{ row }">
            {{ formatCurrency(row.publicRentalFee) }}
          </template>
        </el-table-column>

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

        <el-table-column prop="remarks" label="备注" show-overflow-tooltip />

        <el-table-column prop="driverSignature" label="司机签字" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.driverSignature" type="success" size="small">
              已签
            </el-tag>
            <el-tag v-else type="warning" size="small">未签</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="warehouseSignature" label="仓库签字" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.warehouseSignature" type="success" size="small">
              已签
            </el-tag>
            <el-tag v-else type="warning" size="small">未签</el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
                type="primary"
                size="small"
                @click="handleEdit(row)"
                icon="Edit"
            >
              编辑
            </el-button>
            <el-button
                type="danger"
                size="small"
                @click="handleDelete(row)"
                icon="Delete"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
            v-model:current-page="queryParams.pageNum"
            v-model:page-size="queryParams.pageSize"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 删除确认对话框 -->
    <el-dialog
        v-model="deleteDialogVisible"
        title="确认删除"
        width="400px"
    >
      <span>确定要删除选中的 {{ multipleSelection.length }} 条记录吗？</span>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDelete">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getRefuelingList,
  deleteRefueling,
  batchDelete,
  exportExcel
} from '@/api/refueling'
import { getDriverList } from '@/api/driver'
import { formatDate, formatCurrency } from '@/utils/format'

const router = useRouter()

// 数据
const loading = ref(false)
const tableData = ref([])
const driverList = ref([])
const total = ref(0)

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  dateRange: [],
  licensePlate: '',
  driverId: null
})

// 多选
const multipleSelection = ref([])
const deleteDialogVisible = ref(false)

// 获取加油记录列表
const fetchRefuelingList = async () => {
  try {
    loading.value = true

    const params = {
      ...queryParams,
      startDate: queryParams.dateRange?.[0] || '',
      endDate: queryParams.dateRange?.[1] || ''
    }

    const response = await getRefuelingList(params)
    tableData.value = response.data.list
    total.value = response.data.total
  } catch (error) {
    console.error('Failed to fetch refueling list:', error)
  } finally {
    loading.value = false
  }
}

// 获取司机列表
const fetchDriverList = async () => {
  try {
    const response = await getDriverList({ pageSize: 100 })
    driverList.value = response.data.list
  } catch (error) {
    console.error('Failed to fetch driver list:', error)
  }
}

// 表格选择变化
const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

// 搜索
const handleSearch = () => {
  queryParams.pageNum = 1
  fetchRefuelingList()
}

// 重置
const handleReset = () => {
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    dateRange: [],
    licensePlate: '',
    driverId: null
  })
  fetchRefuelingList()
}

// 新增记录
const handleAdd = () => {
  router.push('/refueling/add')
}

// 编辑记录
const handleEdit = (row) => {
  router.push(`/refueling/edit/${row.id}`)
}

// 删除记录
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await deleteRefueling(row.id)
      ElMessage.success('删除成功')
      fetchRefuelingList()
    } catch (error) {
      console.error('Failed to delete:', error)
    }
  })
}

// 批量删除
const handleBatchDelete = () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning('请选择要删除的记录')
    return
  }
  deleteDialogVisible.value = true
}

const confirmDelete = async () => {
  try {
    const ids = multipleSelection.value.map(item => item.id)
    await batchDelete(ids)
    ElMessage.success('删除成功')
    deleteDialogVisible.value = false
    fetchRefuelingList()
    multipleSelection.value = []
  } catch (error) {
    console.error('Failed to batch delete:', error)
  }
}

// 导入Excel
const handleImport = () => {
  router.push('/refueling/import')
}

// 导出Excel
const handleExport = async () => {
  try {
    const params = {
      startDate: queryParams.dateRange?.[0] || '',
      endDate: queryParams.dateRange?.[1] || '',
      licensePlate: queryParams.licensePlate,
      driverId: queryParams.driverId
    }

    const response = await exportExcel(params)

    // 创建下载链接
    const blob = new Blob([response], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `加油记录_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)

    ElMessage.success('导出成功')
  } catch (error) {
    console.error('Failed to export:', error)
    ElMessage.error('导出失败')
  }
}

// 分页大小变化
const handleSizeChange = (val) => {
  queryParams.pageSize = val
  fetchRefuelingList()
}

// 页码变化
const handleCurrentChange = (val) => {
  queryParams.pageNum = val
  fetchRefuelingList()
}

// 初始化
onMounted(() => {
  fetchRefuelingList()
  fetchDriverList()
})
</script>

<style scoped>
.search-bar {
  margin-bottom: 20px;
}

.action-bar {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>