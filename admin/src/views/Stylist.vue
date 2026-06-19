<template>
  <el-card shadow="never" class="page-card">
    <div class="filter-bar">
      <el-input v-model="filter.keyword" placeholder="搜索发型师" clearable @change="loadData" style="width:180px" />
      <el-select v-model="filter.store_id" placeholder="所属门店" clearable @change="loadData" style="width:140px">
        <el-option v-for="s in stores" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
      <el-button type="success" @click="openDialog()">新增发型师</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="姓名" min-width="80" />
        <el-table-column prop="title" label="职称" min-width="80" />
        <el-table-column prop="store_name" label="所属门店" min-width="100" />
        <el-table-column label="评分" width="80">
          <template #default="{row}">{{ row.rating || '-' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="{row}">
            <el-tag :type="row.status===1?'success':'danger'">{{ row.status===1?'在职':'离职' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{row}">
            <div class="action-btns">
              <el-button size="small" link type="primary" @click="openDialog(row)">编辑</el-button>
              <el-button size="small" link :type="row.status===1?'warning':'success'" @click="toggleStatus(row)">{{ row.status===1?'离职':'复职' }}</el-button>
              <el-button size="small" link type="danger" @click="handleDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog v-model="dialogVisible" :title="editId?'编辑发型师':'新增发型师'" width="500px" :fullscreen="isMobile">
      <el-form :model="form" label-width="80px">
        <el-form-item label="姓名"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="职称"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="所属门店"><el-select v-model="form.store_id" style="width:100%">
          <el-option v-for="s in stores" :key="s.id" :label="s.name" :value="s.id" />
        </el-select></el-form-item>
        <el-form-item label="简介"><el-input v-model="form.bio" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="头像">
          <el-upload action="/api/admin/upload" :show-file-list="false" :on-success="onAvatarUpload">
            <img v-if="form.avatar" :src="form.avatar" style="width:60px;height:60px;border-radius:50%;object-fit:cover" />
            <el-button size="small">上传</el-button>
          </el-upload>
        </el-form-item>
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
const stores = ref([])
const filter = ref({ keyword: '', store_id: '' })
const dialogVisible = ref(false)
const editId = ref(null)
const form = ref({ name: '', title: '', store_id: '', bio: '', avatar: '', sort_order: 0, status: 1 })
const isMobile = ref(window.innerWidth < 768)

function onResize() { isMobile.value = window.innerWidth < 768 }
onMounted(() => { window.addEventListener('resize', onResize); loadData(); loadStores() })
onUnmounted(() => { window.removeEventListener('resize', onResize) })

async function loadData() {
  try {
    const params = {}
    if (filter.value.keyword) params.keyword = filter.value.keyword
    if (filter.value.store_id) params.store_id = filter.value.store_id
    const res = await request.get('/admin/stylists', { params })
    list.value = Array.isArray(res.data) ? res.data : (res.data.list || res.data.rows || [])
  } catch { list.value = [] }
}

async function loadStores() {
  try { const res = await request.get('/admin/stores'); stores.value = Array.isArray(res.data) ? res.data : (res.data.list || res.data.rows || []) } catch {}
}

function openDialog(row) {
  if (row) { editId.value = row.id; form.value = { ...row } }
  else { editId.value = null; form.value = { name: '', title: '', store_id: '', bio: '', avatar: '', sort_order: 0, status: 1 } }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.value.name) return ElMessage.warning('请输入姓名')
  if (editId.value) await request.put(`/admin/stylists/${editId.value}`, form.value)
  else await request.post('/admin/stylists', form.value)
  ElMessage.success('操作成功'); dialogVisible.value = false; loadData()
}

async function toggleStatus(row) {
  await request.put(`/admin/stylists/${row.id}/toggle`)
  ElMessage.success('操作成功'); loadData()
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除该发型师？', '提示', { type: 'warning' })
  await request.delete(`/admin/stylists/${row.id}`); ElMessage.success('删除成功'); loadData()
}

function onAvatarUpload(res) { if (res.url) form.value.avatar = res.url }
</script>

<style scoped>
.page-card { height: 100%; display: flex; flex-direction: column; }
.page-card :deep(.el-card__body) { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.filter-bar { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; flex-shrink: 0; }
.table-wrap { flex: 1; min-height: 0; overflow: hidden; }
.table-wrap :deep(.el-table) { height: 100% !important; }
.action-btns { display: flex; gap: 4px; flex-wrap: nowrap; white-space: nowrap; }
</style>