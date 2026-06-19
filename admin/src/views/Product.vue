<template>
  <el-card shadow="never" class="page-card">
    <div class="filter-bar">
      <el-input v-model="filter.keyword" placeholder="搜索商品名称" clearable @change="loadData" style="width:180px" />
      <el-select v-model="filter.category" placeholder="分类" clearable @change="loadData" style="width:120px">
        <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
      <el-button type="success" @click="openDialog()">新增商品</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="商品名称" min-width="120" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column label="价格" width="80">
          <template #default="{row}">¥{{ row.price }}</template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" />
        <el-table-column prop="sales" label="销量" width="80" />
        <el-table-column label="状态" width="80">
          <template #default="{row}">
            <el-tag :type="row.status===1?'success':'danger'">{{ row.status===1?'上架':'下架' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{row}">
            <div class="action-btns">
              <el-button size="small" link type="primary" @click="openDialog(row)">编辑</el-button>
              <el-button size="small" link :type="row.status===1?'warning':'success'" @click="toggleStatus(row)">{{ row.status===1?'下架':'上架' }}</el-button>
              <el-button size="small" link type="danger" @click="handleDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div style="margin-top:12px;text-align:right" v-if="total>0">
      <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" small @current-change="loadData" />
    </div>
    <el-dialog v-model="dialogVisible" :title="editId?'编辑商品':'新增商品'" width="500px" :fullscreen="isMobile">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.desc" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="价格"><el-input-number v-model="form.price" :min="0" /></el-form-item>
        <el-form-item label="原价"><el-input-number v-model="form.origin_price" :min="0" /></el-form-item>
        <el-form-item label="分类"><el-input-number v-model="form.category" :min="0" /></el-form-item>
        <el-form-item label="类型"><el-select v-model="form.type" style="width:100%">
          <el-option label="商品" value="product" /><el-option label="服务" value="service" />
        </el-select></el-form-item>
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
const categories = ref(['洗护', '造型', '工具', '其他'])
const filter = ref({ keyword: '', category: '' })
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const editId = ref(null)
const form = ref({ name: '', desc: '', price: 0, origin_price: 0, category: 0, type: 'product', image: '' })
const isMobile = ref(window.innerWidth < 768)

function onResize() { isMobile.value = window.innerWidth < 768 }
onMounted(() => { window.addEventListener('resize', onResize); loadData() })
onUnmounted(() => { window.removeEventListener('resize', onResize) })

async function loadData() {
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (filter.value.keyword) params.keyword = filter.value.keyword
    if (filter.value.category) params.category = filter.value.category
    const res = await request.get('/admin/products', { params })
    list.value = res.data.rows || res.data
    total.value = res.data.count || res.data.total || 0
  } catch { list.value = [] }
}

function openDialog(row) {
  if (row) { editId.value = row.id; form.value = { ...row } }
  else { editId.value = null; form.value = { name: '', desc: '', price: 0, origin_price: 0, category: 0, type: 'product', image: '' } }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.value.name) return ElMessage.warning('请输入商品名称')
  if (editId.value) await request.put(`/admin/products/${editId.value}`, form.value)
  else await request.post('/admin/products', form.value)
  ElMessage.success('操作成功'); dialogVisible.value = false; loadData()
}

async function toggleStatus(row) {
  await request.put(`/admin/products/${row.id}/toggle`)
  ElMessage.success('操作成功'); loadData()
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除该商品？', '提示', { type: 'warning' })
  await request.delete(`/admin/products/${row.id}`); ElMessage.success('删除成功'); loadData()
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