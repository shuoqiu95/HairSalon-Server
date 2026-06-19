<template>
  <el-card shadow="never" class="page-card">
    <div class="filter-bar">
      <el-select v-model="filter.status" placeholder="预约状态" clearable @change="loadData" style="width:120px">
        <el-option label="待确认" value="pending" /><el-option label="已确认" value="confirmed" />
        <el-option label="已完成" value="completed" /><el-option label="已取消" value="cancelled" />
      </el-select>
      <el-date-picker v-model="filter.date" type="date" placeholder="预约日期" value-format="YYYY-MM-DD" @change="loadData" />
      <el-select v-model="filter.store_id" placeholder="门店" clearable @change="loadData" style="width:140px">
        <el-option v-for="s in stores" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="user_name" label="用户" min-width="80" />
        <el-table-column prop="store_name" label="门店" min-width="100" />
        <el-table-column prop="stylist_name" label="发型师" min-width="80" />
        <el-table-column prop="service_name" label="服务" min-width="100" />
        <el-table-column prop="date" label="日期" width="100" />
        <el-table-column prop="time" label="时间" width="80" />
        <el-table-column label="状态" width="80">
          <template #default="{row}">
            <el-tag :type="apptStatusMap[row.status]?.type||'info'">{{ apptStatusMap[row.status]?.label||row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{row}">
            <div class="action-btns">
              <template v-if="row.status==='pending'">
                <el-button size="small" link type="success" @click="changeStatus(row,'confirmed')">确认</el-button>
                <el-button size="small" link type="danger" @click="changeStatus(row,'cancelled')">取消</el-button>
              </template>
              <template v-if="row.status==='confirmed'">
                <el-button size="small" link type="success" @click="changeStatus(row,'completed')">完成</el-button>
                <el-button size="small" link type="danger" @click="changeStatus(row,'cancelled')">取消</el-button>
              </template>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div style="margin-top:12px;text-align:right" v-if="total>0">
      <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" small @current-change="loadData" />
    </div>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '../utils/request'

const apptStatusMap = {
  pending: { label: '待确认', type: 'warning' },
  confirmed: { label: '已确认', type: 'primary' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'info' }
}

const list = ref([])
const stores = ref([])
const filter = ref({ status: '', date: '', store_id: '' })
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

async function loadData() {
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (filter.value.status) params.status = filter.value.status
    if (filter.value.date) params.date = filter.value.date
    if (filter.value.store_id) params.store_id = filter.value.store_id
    const res = await request.get('/admin/appointments', { params })
    list.value = res.data.rows || res.data
    total.value = res.data.count || res.data.total || 0
  } catch { list.value = [] }
}

async function loadStores() { try { const res = await request.get('/admin/stores', { params: { pageSize: 999 } }); stores.value = res.data.rows || res.data } catch {} }

onMounted(() => { loadData(); loadStores() })

async function changeStatus(row, status) {
  const actionMap = { confirmed: 'confirm', completed: 'complete', cancelled: 'cancel' }
  const action = actionMap[status]
  if (action) {
    await request.put(`/admin/appointments/${row.id}/${action}`)
  } else {
    await request.put(`/admin/appointments/${row.id}`, { status })
  }
  ElMessage.success('操作成功'); loadData()
}
</script>

<style scoped>
.page-card { height: 100%; display: flex; flex-direction: column; }
.page-card :deep(.el-card__body) { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.filter-bar { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; flex-shrink: 0; }
.table-wrap { flex: 1; min-height: 0; overflow: hidden; }
.table-wrap :deep(.el-table) { height: 100% !important; }
.action-btns { display: flex; gap: 4px; flex-wrap: nowrap; white-space: nowrap; }
</style>