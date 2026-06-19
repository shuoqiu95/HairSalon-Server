<template>
  <el-card shadow="never" class="page-card">
    <div class="page-toolbar">
      <div class="filter-bar">
        <el-date-picker v-model="filter.start" type="date" placeholder="开始日期" value-format="YYYY-MM-DD" />
        <el-date-picker v-model="filter.end" type="date" placeholder="结束日期" value-format="YYYY-MM-DD" />
        <el-select v-model="filter.type" placeholder="消费类型" clearable @change="loadData" style="width:120px">
          <el-option label="服务" value="服务" /><el-option label="商品" value="商品" /><el-option label="充值" value="充值" />
        </el-select>
        <el-button type="primary" @click="loadData">查询</el-button>
      </div>
      <el-button type="success" @click="openDialog()">手动录入</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="user_name" label="用户" min-width="80" />
        <el-table-column prop="type" label="类型" width="80" />
        <el-table-column prop="name" label="项目" min-width="120" />
        <el-table-column label="金额" width="80">
          <template #default="{row}">¥{{ row.amount }}</template>
        </el-table-column>
        <el-table-column prop="pay_method" label="支付方式" width="100" />
        <el-table-column prop="created_at" label="时间" min-width="160">
          <template #default="{row}">{{ (row.created_at||'').slice(0,16).replace('T',' ') }}</template>
        </el-table-column>
      </el-table>
    </div>
    <div style="margin-top:12px;text-align:right" v-if="total>0">
      <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" small @current-change="loadData" />
    </div>
    <el-dialog v-model="dialogVisible" title="手动录入消费记录" width="500px" :fullscreen="isMobile">
      <el-form :model="form" label-width="80px">
        <el-form-item label="用户ID"><el-input-number v-model="form.user_id" :min="1" /></el-form-item>
        <el-form-item label="类型"><el-select v-model="form.type" style="width:100%">
          <el-option label="服务" value="服务" /><el-option label="商品" value="商品" /><el-option label="充值" value="充值" />
        </el-select></el-form-item>
        <el-form-item label="项目"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="金额"><el-input-number v-model="form.amount" /></el-form-item>
        <el-form-item label="日期"><el-input v-model="form.date" placeholder="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="门店"><el-input v-model="form.store" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible=false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '../utils/request'

const list = ref([])
const filter = ref({ start: '', end: '', type: '' })
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const form = ref({ user_id: null, type: '服务', name: '', amount: 0, date: '', store: '' })
const isMobile = ref(window.innerWidth < 768)

function onResize() { isMobile.value = window.innerWidth < 768 }
onMounted(() => { window.addEventListener('resize', onResize); loadData() })
onUnmounted(() => { window.removeEventListener('resize', onResize) })

async function loadData() {
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (filter.value.start) params.start = filter.value.start
    if (filter.value.end) params.end = filter.value.end
    if (filter.value.type) params.type = filter.value.type
    const res = await request.get('/admin/records', { params })
    list.value = res.data.rows || res.data
    total.value = res.data.count || res.data.total || 0
  } catch { list.value = [] }
}

function openDialog() { form.value = { user_id: null, type: '服务', name: '', amount: 0, date: '', store: '' }; dialogVisible.value = true }

async function handleSubmit() {
  if (!form.value.user_id) return ElMessage.warning('请输入用户ID')
  if (!form.value.name) return ElMessage.warning('请输入项目')
  await request.post('/admin/records', form.value)
  ElMessage.success('录入成功'); dialogVisible.value = false; loadData()
}
</script>

<style scoped>
.page-card { height: 100%; display: flex; flex-direction: column; }
.page-card :deep(.el-card__body) { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px; flex-shrink: 0; }
.filter-bar { display: flex; gap: 8px; flex-wrap: wrap; }
.table-wrap { flex: 1; min-height: 0; overflow: hidden; }
.table-wrap :deep(.el-table) { height: 100% !important; }
</style>