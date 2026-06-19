<template>
  <el-card shadow="never" class="page-card">
    <div class="filter-bar">
      <el-input v-model="filter.keyword" placeholder="搜索服务名称" clearable @change="loadData" style="width:180px" />
      <el-select v-model="filter.category" placeholder="分类" clearable @change="loadData" style="width:120px">
        <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
      <el-button type="success" @click="openDialog()">新增服务</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="服务名称" min-width="120" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column label="价格" width="80">
          <template #default="{row}">¥{{ row.price }}</template>
        </el-table-column>
        <el-table-column prop="duration" label="时长(分)" width="90" />
        <el-table-column prop="desc" label="描述" min-width="160" show-overflow-tooltip />
        <el-table-column label="状态" width="80">
          <template #default="{row}">
            <el-tag :type="row.status===1?'success':'danger'">{{ row.status===1?'启用':'停用' }}</el-tag>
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
    <el-dialog v-model="dialogVisible" :title="editId?'编辑服务':'新增服务'" width="500px" :fullscreen="isMobile">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="分类"><el-input v-model="form.category" /></el-form-item>
        <el-form-item label="价格"><el-input-number v-model="form.price" :min="0" /></el-form-item>
        <el-form-item label="时长(分)"><el-input-number v-model="form.duration" :min="5" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.desc" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="图片">
          <el-upload action="/api/admin/upload" :show-file-list="false" :on-success="onImgUpload" list-type="picture">
            <img v-if="form.image" :src="form.image" style="width:80px;height:80px;object-fit:cover" />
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
const categories = ref([])
const filter = ref({ keyword: '', category: '' })
const dialogVisible = ref(false)
const editId = ref(null)
const form = ref({ name: '', category: '', price: 0, duration: 60, desc: '', image: '', sort_order: 0, status: 1 })
const isMobile = ref(window.innerWidth < 768)

function onResize() { isMobile.value = window.innerWidth < 768 }
onMounted(() => { window.addEventListener('resize', onResize); loadData() })
onUnmounted(() => { window.removeEventListener('resize', onResize) })

async function loadData() {
  try {
    const params = {}
    if (filter.value.keyword) params.keyword = filter.value.keyword
    if (filter.value.category) params.category = filter.value.category
    const res = await request.get('/admin/services', { params })
    const d = res.data
    if (d && d.services) {
      list.value = d.services
      categories.value = d.categories || []
    } else if (Array.isArray(d)) {
      list.value = d
    } else {
      list.value = d.list || d.rows || []
    }
  } catch { list.value = [] }
}

function openDialog(row) {
  if (row) { editId.value = row.id; form.value = { ...row } }
  else { editId.value = null; form.value = { name: '', category: '', price: 0, duration: 60, desc: '', image: '', sort_order: 0, status: 1 } }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.value.name) return ElMessage.warning('请输入服务名称')
  if (editId.value) await request.put(`/admin/services/${editId.value}`, form.value)
  else await request.post('/admin/services', form.value)
  ElMessage.success('操作成功'); dialogVisible.value = false; loadData()
}

async function toggleStatus(row) {
  await request.put(`/admin/services/${row.id}/toggle`)
  ElMessage.success('操作成功'); loadData()
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除该服务？', '提示', { type: 'warning' })
  await request.delete(`/admin/services/${row.id}`); ElMessage.success('删除成功'); loadData()
}

function onImgUpload(res) { if (res.url) form.value.image = res.url }
</script>

<style scoped>
.page-card { height: 100%; display: flex; flex-direction: column; }
.page-card :deep(.el-card__body) { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.filter-bar { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; flex-shrink: 0; }
.table-wrap { flex: 1; min-height: 0; overflow: hidden; }
.table-wrap :deep(.el-table) { height: 100% !important; }
.action-btns { display: flex; gap: 4px; flex-wrap: nowrap; white-space: nowrap; }
</style>