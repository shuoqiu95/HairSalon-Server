<template>
  <el-card shadow="never" class="page-card">
    <div class="filter-bar">
      <el-select v-model="filter.status" placeholder="按状态" clearable @change="loadData" style="width:120px">
        <el-option label="待付款" value="pending" /><el-option label="已付款" value="paid" />
        <el-option label="已发货" value="shipped" /><el-option label="已完成" value="completed" />
        <el-option label="已退款" value="refunded" /><el-option label="已取消" value="cancelled" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="order_no" label="订单号" min-width="180" show-overflow-tooltip />
        <el-table-column prop="user_name" label="用户" min-width="80" />
        <el-table-column label="金额" width="80">
          <template #default="{row}">¥{{ row.actual || row.total }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{row}">
            <el-tag :type="orderStatusMap[row.status]?.type||'info'">{{ orderStatusMap[row.status]?.label||row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" min-width="160">
          <template #default="{row}">{{ (row.created_at||'').slice(0,16).replace('T',' ') }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{row}">
            <div class="action-btns">
              <template v-if="row.status==='paid'">
                <el-button size="small" link type="primary" @click="changeStatus(row,'shipped')">发货</el-button>
                <el-button size="small" link type="danger" @click="handleRefund(row)">退款</el-button>
              </template>
              <template v-if="row.status==='shipped'">
                <el-button size="small" link type="success" @click="changeStatus(row,'completed')">完成</el-button>
                <el-button size="small" link type="danger" @click="handleRefund(row)">退款</el-button>
              </template>
              <template v-if="row.status==='pending'">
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
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../utils/request'

const orderStatusMap = {
  pending: { label: '待付款', type: 'warning' },
  paid: { label: '已付款', type: 'primary' },
  shipped: { label: '已发货', type: '' },
  completed: { label: '已完成', type: 'success' },
  refunded: { label: '已退款', type: 'danger' },
  cancelled: { label: '已取消', type: 'info' }
}

const list = ref([])
const filter = ref({ status: '' })
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

async function loadData() {
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (filter.value.status) params.status = filter.value.status
    const res = await request.get('/admin/orders', { params })
    list.value = res.data.rows || res.data
    total.value = res.data.count || res.data.total || 0
  } catch { list.value = [] }
}

onMounted(() => { loadData() })

async function changeStatus(row, status) {
  const url = status === 'shipped' ? `/admin/orders/${row.id}/ship`
    : status === 'completed' ? `/admin/orders/${row.id}/complete`
    : `/admin/orders/${row.id}/cancel`
  await request.put(url)
  ElMessage.success('操作成功'); loadData()
}

async function handleRefund(row) {
  const { value: reason } = await ElMessageBox.prompt('请输入退款原因', '退款确认', { confirmButtonText: '确定退款', type: 'warning' })
  await request.put(`/admin/orders/${row.id}/refund`, { refund_reason: reason })
  ElMessage.success('退款成功'); loadData()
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