<template>
  <el-card shadow="never" class="page-card">
    <div class="filter-bar">
      <el-input v-model="filter.keyword" placeholder="搜索昵称/手机号" clearable @change="loadData" style="width:180px" />
      <el-select v-model="filter.level" placeholder="会员等级" clearable @change="loadData" style="width:120px">
        <el-option v-for="l in levels" :key="l.name" :label="l.name" :value="l.name" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
    </div>
    <div class="table-wrap">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="nick_name" label="昵称" min-width="100" />
        <el-table-column prop="phone" label="手机号" min-width="120" />
        <el-table-column prop="level" label="会员等级" min-width="100">
          <template #default="{row}"><el-tag>{{ row.level || '普通会员' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="余额" min-width="90">
          <template #default="{row}">¥{{ (row.balance||0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="points" label="积分" width="80" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{row}">
            <div class="action-btns">
              <el-button size="small" link type="primary" @click="openAdjust(row,'balance')">调整余额</el-button>
              <el-button size="small" link type="primary" @click="openAdjust(row,'points')">调整积分</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div style="margin-top:12px;text-align:right" v-if="total>0">
      <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" small @current-change="loadData" />
    </div>
    <el-dialog v-model="adjustVisible" :title="adjustType==='balance'?'调整余额':'调整积分'" width="400px" :fullscreen="isMobile">
      <el-form :model="adjustForm" label-width="80px">
        <el-form-item :label="adjustType==='balance'?'调整金额':'调整积分'">
          <el-input-number v-model="adjustForm.amount" :min="0" />
        </el-form-item>
        <el-form-item label="操作类型">
          <el-radio-group v-model="adjustForm.type">
            <el-radio value="add">增加</el-radio>
            <el-radio value="subtract">扣减</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注"><el-input v-model="adjustForm.remark" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustVisible=false">取消</el-button>
        <el-button type="primary" @click="submitAdjust">确定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '../utils/request'

const list = ref([])
const levels = ref([])
const filter = ref({ keyword: '', level: '' })
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const adjustVisible = ref(false)
const adjustType = ref('balance')
const adjustForm = ref({ amount: 0, type: 'add', remark: '' })
const currentUser = ref(null)
const isMobile = ref(window.innerWidth < 768)

function onResize() { isMobile.value = window.innerWidth < 768 }
onMounted(() => { window.addEventListener('resize', onResize); loadData(); loadLevels() })
onUnmounted(() => { window.removeEventListener('resize', onResize) })

async function loadData() {
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (filter.value.keyword) params.keyword = filter.value.keyword
    if (filter.value.level) params.level = filter.value.level
    const res = await request.get('/admin/users', { params })
    list.value = res.data.rows || res.data
    total.value = res.data.count || res.data.total || 0
  } catch { list.value = [] }
}

async function loadLevels() { try { const res = await request.get('/admin/users/levels'); levels.value = res.data } catch { levels.value = [] } }

function openAdjust(row, type) {
  currentUser.value = row; adjustType.value = type
  adjustForm.value = { amount: 0, type: 'add', remark: '' }
  adjustVisible.value = true
}

async function submitAdjust() {
  if (adjustForm.value.amount <= 0) return ElMessage.warning('请输入有效数值')
  const url = adjustType.value === 'balance'
    ? `/admin/users/${currentUser.value.id}/adjust-balance`
    : `/admin/users/${currentUser.value.id}/adjust-points`
  await request.put(url, adjustForm.value)
  ElMessage.success('操作成功'); adjustVisible.value = false; loadData()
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