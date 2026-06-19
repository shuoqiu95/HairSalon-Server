<template>
  <el-card shadow="never" class="page-card">
    <div class="filter-bar">
      <el-input v-model="filter.keyword" placeholder="搜索门店名称" clearable @change="loadData" style="width:180px" />
      <el-select v-model="filter.status" placeholder="状态" clearable @change="loadData" style="width:100px">
        <el-option label="营业中" :value="1" /><el-option label="已停用" :value="0" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
      <el-button type="success" @click="openDialog()">新增门店</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="门店名称" min-width="120" />
        <el-table-column prop="address" label="地址" min-width="160" show-overflow-tooltip />
        <el-table-column prop="phone" label="电话" min-width="120" />
        <el-table-column prop="hours" label="营业时间" min-width="120" />
        <el-table-column label="状态" width="80">
          <template #default="{row}">
            <el-tag :type="row.status===1?'success':'danger'">{{ row.status===1?'营业中':'已停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{row}">
            <div class="action-btns">
              <el-button size="small" link type="primary" @click="openDialog(row)">编辑</el-button>
              <el-button size="small" link :type="row.status===1?'warning':'success'" @click="toggleStatus(row)">{{ row.status===1?'停用':'启用' }}</el-button>
              <el-button size="small" link type="danger" @click="handleDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog v-model="dialogVisible" :title="editId?'编辑门店':'新增门店'" width="500px" :fullscreen="isMobile">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="地址"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="电话"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="营业时间"><el-input v-model="form.hours" /></el-form-item>
        <el-form-item label="经度"><el-input-number v-model="form.lng" :precision="6" /></el-form-item>
        <el-form-item label="纬度"><el-input-number v-model="form.lat" :precision="6" /></el-form-item>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../utils/request'

const list = ref([])
const filter = ref({ keyword: '', status: '' })
const dialogVisible = ref(false)
const editId = ref(null)
const form = ref({ name: '', address: '', phone: '', hours: '10:00-21:00', lng: 0, lat: 0, sort_order: 0, status: 1 })
const isMobile = ref(window.innerWidth < 768)

function onResize() { isMobile.value = window.innerWidth < 768 }
onMounted(() => { window.addEventListener('resize', onResize); loadData() })
onUnmounted(() => { window.removeEventListener('resize', onResize) })

async function loadData() {
  try {
    const params = {}
    if (filter.value.keyword) params.keyword = filter.value.keyword
    if (filter.value.status !== '' && filter.value.status !== null) params.status = filter.value.status
    const res = await request.get('/admin/stores', { params })
    list.value = Array.isArray(res.data) ? res.data : (res.data.list || res.data.rows || [])
  } catch { list.value = [] }
}

function openDialog(row) {
  if (row) { editId.value = row.id; form.value = { ...row } }
  else { editId.value = null; form.value = { name: '', address: '', phone: '', hours: '10:00-21:00', lng: 0, lat: 0, sort_order: 0, status: 1 } }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.value.name) return ElMessage.warning('请输入门店名称')
  if (editId.value) await request.put(`/admin/stores/${editId.value}`, form.value)
  else await request.post('/admin/stores', form.value)
  ElMessage.success('操作成功'); dialogVisible.value = false; loadData()
}

async function toggleStatus(row) {
  await request.put(`/admin/stores/${row.id}/toggle`)
  ElMessage.success('操作成功'); loadData()
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除该门店？', '提示', { type: 'warning' })
  await request.delete(`/admin/stores/${row.id}`); ElMessage.success('删除成功'); loadData()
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