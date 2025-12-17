<template>
  <div class="refueling-form">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ formTitle }}</span>
        </div>
      </template>

      <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="加油日期" prop="refuelDate">
              <el-date-picker
                  v-model="formData.refuelDate"
                  type="date"
                  placeholder="请选择日期"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="车辆" prop="vehicleId">
              <el-select
                  v-model="formData.vehicleId"
                  placeholder="请选择车辆"
                  style="width: 100%"
                  @change="handleVehicleChange"
              >
                <el-option
                    v-for="vehicle in vehicleList"
                    :key="vehicle.id"
                    :label="vehicle.licensePlate"
                    :value="vehicle.id"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="司机" prop="driverId">
              <el-select
                  v-model="formData.driverId"
                  placeholder="请选择司机"
                  style="width: 100%"
              >
                <el-option
                    v-for="driver in driverList"
                    :key="driver.id"
                    :label="driver.driverName"
                    :value="driver.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="公租费(元)" prop="publicRentalFee">
              <el-input
                  v-model="formData.publicRentalFee"
                  placeholder="请输入公租费"
                  @input="handleAmountInput"
              >
                <template #append>元</template>
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="加油费(元)" prop="refuelingFee">
              <el-input
                  v-model="formData.refuelingFee"
                  placeholder="请输入加油费"
                  @input="handleAmountInput"
              >
                <template #append>元</template>
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="加油量" prop="refuelingAmount">
              <el-input
                  v-model="formData.refuelingAmount"
                  placeholder="请输入加油量"
              >
                <template #append>
                  <el-select
                      v-model="formData.refuelingUnit"
                      style="width: 80px"
                  >
                    <el-option label="升" value="L" />
                    <el-option label="公斤" value="kg" />
                  </el-select>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                  v-model="formData.remarks"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入备注信息"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 签字区域 -->
        <el-row v-if="formData.id">
          <el-col :span="12">
            <el-form-item label="司机签字">
              <div class="signature-area">
                <div v-if="formData.driverSignature" class="signature-view">
                  <img :src="formData.driverSignature" alt="司机签字" />
                </div>
                <el-button
                    v-else
                    type="primary"
                    @click="handleSign('driver')"
                    :disabled="!canSign"
                >
                  司机签字
                </el-button>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="仓库签字">
              <div class="signature-area">
                <div v-if="formData.warehouseSignature" class="signature-view">
                  <img :src="formData.warehouseSignature" alt="仓库签字" />
                </div>
                <el-button
                    v-else
                    type="primary"
                    @click="handleSign('warehouse')"
                    :disabled="!canSign"
                >
                  仓库签字
                </el-button>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24" class="form-actions">
            <el-button type="primary" @click="handleSubmit" :loading="submitting">
              保存
            </el-button>
            <el-button @click="handleCancel">取消</el-button>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 签字对话框 -->
    <el-dialog
        v-model="signDialogVisible"
        :title="`${signType === 'driver' ? '司机' : '仓库'}签字`"
        width="600px"
    >
      <div class="signature-dialog">
        <canvas
            ref="signatureCanvas"
            class="signature-canvas"
            @mousedown="startDrawing"
            @mousemove="draw"
            @mouseup="stopDrawing"
            @mouseleave="stopDrawing"
        />

        <div class="signature-actions">
          <el-button @click="clearSignature">清空</el-button>
          <el-button type="primary" @click="saveSignature">确认签字</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getRefuelingDetail,
  addRefueling,
  updateRefueling,
  signRefueling
} from '@/api/refueling'
import { getVehicleList } from '@/api/vehicle'
import { getDriverList } from '@/api/driver'

const route = useRoute()
const router = useRouter()

const formRef = ref()
const submitting = ref(false)

// 表单数据
const formData = reactive({
  refuelDate: '',
  vehicleId: null,
  driverId: null,
  publicRentalFee: '',
  refuelingFee: '',
  refuelingAmount: '',
  refuelingUnit: 'L',
  remarks: ''
})

// 验证规则
const formRules = {
  refuelDate: [
    { required: true, message: '请选择加油日期', trigger: 'blur' }
  ],
  vehicleId: [
    { required: true, message: '请选择车辆', trigger: 'change' }
  ],
  driverId: [
    { required: true, message: '请选择司机', trigger: 'change' }
  ],
  publicRentalFee: [
    { required: true, message: '请输入公租费', trigger: 'blur' },
    { pattern: /^\d+(\.\d{1,2})?$/, message: '请输入正确的金额格式', trigger: 'blur' }
  ],
  refuelingFee: [
    { required: true, message: '请输入加油费', trigger: 'blur' },
    { pattern: /^\d+(\.\d{1,2})?$/, message: '请输入正确的金额格式', trigger: 'blur' }
  ],
  refuelingAmount: [
    { required: true, message: '请输入加油量', trigger: 'blur' },
    { pattern: /^\d+(\.\d{1,2})?$/, message: '请输入正确的数量格式', trigger: 'blur' }
  ]
}

// 数据列表
const vehicleList = ref([])
const driverList = ref([])

// 签字相关
const signDialogVisible = ref(false)
const signType = ref('')
const signatureCanvas = ref(null)
let ctx = null
let drawing = false
let lastX = 0
let lastY = 0

// 计算属性
const formTitle = computed(() => {
  return route.params.id ? '编辑加油记录' : '新增加油记录'
})

const isEdit = computed(() => !!route.params.id)

const canSign = computed(() => {
  // 只有编辑状态且已保存的记录才能签字
  return isEdit.value && formData.id
})

// 金额输入处理
const handleAmountInput = (value) => {
  // 限制只能输入数字和小数点
  const formatted = value.replace(/[^\d.]/g, '')
  return formatted
}

// 车辆选择变化
const handleVehicleChange = (vehicleId) => {
  const vehicle = vehicleList.value.find(v => v.id === vehicleId)
  if (vehicle) {
    // 可以在这里设置一些默认值
  }
}

// 获取详情
const fetchDetail = async (id) => {
  try {
    const response = await getRefuelingDetail(id)
    Object.assign(formData, response.data)
  } catch (error) {
    console.error('Failed to fetch detail:', error)
    ElMessage.error('获取详情失败')
    router.push('/refueling')
  }
}

// 获取车辆列表
const fetchVehicleList = async () => {
  try {
    const response = await getVehicleList({ pageSize: 100 })
    vehicleList.value = response.data.list
  } catch (error) {
    console.error('Failed to fetch vehicle list:', error)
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

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate()

    submitting.value = true

    if (isEdit.value) {
      await updateRefueling(formData)
      ElMessage.success('更新成功')
    } else {
      await addRefueling(formData)
      ElMessage.success('新增成功')
    }

    router.push('/refueling')
  } catch (error) {
    console.error('Submit failed:', error)
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message)
    }
  } finally {
    submitting.value = false
  }
}

// 取消
const handleCancel = () => {
  router.push('/refueling')
}

// 签字
const handleSign = (type) => {
  signType.value = type
  signDialogVisible.value = true

  nextTick(() => {
    initCanvas()
  })
}

// 初始化画布
const initCanvas = () => {
  const canvas = signatureCanvas.value
  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  ctx = canvas.getContext('2d')
  ctx.strokeStyle = '#000'
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  clearSignature()
}

// 开始绘画
const startDrawing = (e) => {
  drawing = true
  const rect = signatureCanvas.value.getBoundingClientRect()
  lastX = e.clientX - rect.left
  lastY = e.clientY - rect.top
}

// 绘画
const draw = (e) => {
  if (!drawing) return

  const rect = signatureCanvas.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top

  ctx.beginPath()
  ctx.moveTo(lastX, lastY)
  ctx.lineTo(x, y)
  ctx.stroke()

  lastX = x
  lastY = y
}

// 停止绘画
const stopDrawing = () => {
  drawing = false
}

// 清空签名
const clearSignature = () => {
  ctx.clearRect(0, 0, signatureCanvas.value.width, signatureCanvas.value.height)
  ctx.beginPath()
}

// 保存签名
const saveSignature = async () => {
  // 检查是否有签名
  const imageData = ctx.getImageData(0, 0, signatureCanvas.value.width, signatureCanvas.value.height)
  const isBlank = !imageData.data.some(channel => channel !== 0)

  if (isBlank) {
    ElMessage.warning('请先签名')
    return
  }

  try {
    // 转换为Base64
    const dataURL = signatureCanvas.value.toDataURL('image/png')

    await signRefueling(formData.id, signType.value, dataURL)

    // 更新本地数据
    if (signType.value === 'driver') {
      formData.driverSignature = dataURL
    } else {
      formData.warehouseSignature = dataURL
    }

    ElMessage.success('签字成功')
    signDialogVisible.value = false
  } catch (error) {
    console.error('Failed to save signature:', error)
    ElMessage.error('签字失败')
  }
}

// 初始化
onMounted(() => {
  fetchVehicleList()
  fetchDriverList()

  if (route.params.id) {
    fetchDetail(route.params.id)
  }
})
</script>

<style scoped>
.card-header {
  font-size: 18px;
  font-weight: bold;
}

.form-actions {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e6e6e6;
  margin-top: 20px;
}

.signature-area {
  min-height: 100px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.signature-view img {
  max-width: 100%;
  max-height: 80px;
}

.signature-dialog {
  text-align: center;
}

.signature-canvas {
  width: 100%;
  height: 300px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #fafafa;
  cursor: crosshair;
}

.signature-actions {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  gap: 10px;
}
</style>