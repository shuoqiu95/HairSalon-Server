<template>
  <el-card shadow="never" class="page-card">
    <div class="filter-bar">
      <el-input v-model="filter.keyword" placeholder="搜索标题" clearable @change="loadData" style="width:180px" />
      <el-select v-model="filter.position" placeholder="位置" clearable @change="loadData" style="width:120px">
        <el-option label="首页" value="home" /><el-option label="服务页" value="service" /><el-option label="活动页" value="promo" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
      <el-button type="success" @click="openDialog()">新增Banner</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="图片" width="120">
          <template #default="{row}">
            <el-image v-if="row.image" :src="row.image" style="width:100px;height:40px" fit="cover" />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="120" />
        <el-table-column prop="position" label="位置" width="80" />
        <el-table-column prop="sort_order" label="排序" width="60" />
        <el-table-column label="状态" width="80">
          <template #default="{row}">
            <el-tag :type="row.status===1?'success':'danger'">{{ row.status===1?'启用':'禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{row}">
            <div class="action-btns">
              <el-button size="small" link type="primary" @click="openDialog(row)">编辑</el-button>
              <el-button size="small" link :type="row.status===1?'warning':'success'" @click="toggleStatus(row)">{{ row.status===1?'禁用':'启用' }}</el-button>
              <el-button size="small" link type="danger" @click="handleDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div style="margin-top:12px;text-align:right" v-if="total>0">
      <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" small @current-change="loadData" />
    </div>
    <el-dialog v-model="dialogVisible" :title="editId?'编辑Banner':'新增Banner'" width="500px" :fullscreen="isMobile">
      <el-form :model="form" label-width="80px">
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="副标题"><el-input v-model="form.subtitle" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort_order" :min="0" /></el-form-item>
        <el-form-item label="链接"><el-input v-model="form.link" /></el-form-item>
        <el-form-item label="图片">
          <el-upload action="/api/admin/upload" :show-file-list="false" :on-success="onImgUpload" list-type="picture">
            <img v-if="form.image" :src="form.image" style="width:200px;height:80px;object-fit:cover" />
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
const filter = ref({ keyword: '', position: '' })
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const editId = ref(null)
const form = ref({ title: '', subtitle: '', sort_order: 0, link: '', image: '' })
const isMobile = ref(window.innerWidth < 768)

function onResize() { isMobile.value = window.innerWidth < 768 }
onMounted(() => { window.addEventListener('resize', onResize); loadData() })
onUnmounted(() => { window.removeEventListener('resize', onResize) })

async function loadData() {
  try {
    const res = await request.get('/admin/banners')
    list.value = Array.isArray(res.data) ? res.data : (res.data.list || res.data.rows || [])
    total.value = list.value.length
  } catch { list.value = [] }
}

function openDialog(row) {
  if (row) { editId.value = row.id; form.value = { ...row } }
  else { editId.value = null; form.value = { title: '', subtitle: '', sort_order: 0, link: '', image: '' } }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (editId.value) await request.put(`/admin/banners/${editId.value}`, form.value)
  else await request.post('/admin/banners', form.value)
  ElMessage.success('操作成功'); dialogVisible.value = false; loadData()
}

async function toggleStatus(row) {
  await request.put(`/admin/banners/${row.id}/toggle`)
  ElMessage.success('操作成功'); loadData()
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除该Banner？', '提示', { type: 'warning' })
  await request.delete(`/admin/banners/${row.id}`); ElMessage.success('删除成功'); loadData()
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