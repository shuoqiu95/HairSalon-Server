<template>
  <div class="page-card">
    <el-card shadow="never" style="margin-bottom:16px">
      <template #header>
        <div class="card-header">
          <span>卡券模板</span>
          <el-button type="primary" size="small" @click="openTplDialog()">新增模板</el-button>
        </div>
      </template>
      <div class="table-wrap">
        <el-table :data="templates" stripe>
          <el-table-column prop="id" label="ID" width="60" />
          <el-table-column prop="name" label="名称" min-width="120" />
          <el-table-column prop="type" label="类型" width="80" />
          <el-table-column label="售价" width="80">
            <template #default="{row}">¥{{ row.price }}</template>
          </el-table-column>
          <el-table-column prop="total" label="次数" width="80" />
          <el-table-column prop="expire_days" label="有效天数" width="90" />
          <el-table-column prop="issued" label="已发放" width="80" />
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{row}">
              <div class="action-btns">
                <el-button size="small" link type="primary" @click="openIssueDialog(row)">发放</el-button>
                <el-button size="small" link type="primary" @click="openTplDialog(row)">编辑</el-button>
                <el-button size="small" link type="danger" @click="deleteTpl(row)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
    <el-card shadow="never">
      <template #header><span>已发放卡券</span></template>
      <div class="table-wrap">
        <el-table :data="cards" stripe>
          <el-table-column prop="id" label="ID" width="60" />
          <el-table-column prop="user_name" label="用户" min-width="80" />
          <el-table-column prop="name" label="名称" min-width="100" />
          <el-table-column prop="remain" label="剩余次数" min-width="80" />
          <el-table-column prop="expire" label="有效期" min-width="100" />
          <el-table-column label="状态" width="80">
            <template #default="{row}">
              <el-tag :type="row.remain > 0 ? 'success' : 'info'">{{ row.remain > 0 ? '有效' : '已用完' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{row}">
              <div class="action-btns">
                <el-button v-if="row.remain > 0" size="small" link type="warning" @click="verifyCard(row)">核销</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
    <el-dialog v-model="tplDialogVisible" :title="editTplId?'编辑模板':'新增模板'" width="500px" :fullscreen="isMobile">
      <el-form :model="tplForm" label-width="80px">
        <el-form-item label="名称"><el-input v-model="tplForm.name" /></el-form-item>
        <el-form-item label="售价"><el-input-number v-model="tplForm.price" :min="0" /></el-form-item>
        <el-form-item label="次数"><el-input-number v-model="tplForm.total" :min="1" /></el-form-item>
        <el-form-item label="有效天数"><el-input-number v-model="tplForm.expire_days" :min="1" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="tplForm.desc" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="tplDialogVisible=false">取消</el-button>
        <el-button type="primary" @click="submitTpl">确定</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="issueDialogVisible" title="发放卡券" width="400px" :fullscreen="isMobile">
      <el-form :model="issueForm" label-width="80px">
        <el-form-item label="模板"><el-input :model-value="currentTpl.name" disabled /></el-form-item>
        <el-form-item label="用户ID"><el-input v-model="issueForm.user_ids_str" placeholder="用户ID，逗号分隔" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="issueDialogVisible=false">取消</el-button>
        <el-button type="primary" @click="submitIssue">发放</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../utils/request'

const templates = ref([])
const cards = ref([])
const tplDialogVisible = ref(false)
const editTplId = ref(null)
const tplForm = ref({ name:'', price:0, total:1, expire_days:365, desc:'' })
const issueDialogVisible = ref(false)
const currentTpl = ref({})
const issueForm = ref({ user_ids_str: '' })
const isMobile = ref(window.innerWidth < 768)

function onResize() { isMobile.value = window.innerWidth < 768 }
onMounted(() => { window.addEventListener('resize', onResize); loadTemplates(); loadCards() })
onUnmounted(() => { window.removeEventListener('resize', onResize) })

async function loadTemplates() { try { const res = await request.get('/admin/cards/templates'); templates.value = res.data } catch { templates.value = [] } }
async function loadCards() { try { const res = await request.get('/admin/cards'); cards.value = res.data.rows || res.data } catch { cards.value = [] } }

function openTplDialog(row) {
  if (row) { editTplId.value = row.id; tplForm.value = { ...row } }
  else { editTplId.value = null; tplForm.value = { name:'', price:0, total:1, expire_days:365, desc:'' } }
  tplDialogVisible.value = true
}

async function submitTpl() {
  if (!tplForm.value.name) return ElMessage.warning('请输入名称')
  if (editTplId.value) await request.put(`/admin/cards/templates/${editTplId.value}`, tplForm.value)
  else await request.post('/admin/cards/templates', tplForm.value)
  ElMessage.success('操作成功'); tplDialogVisible.value = false; loadTemplates()
}

async function deleteTpl(row) {
  await ElMessageBox.confirm('确定删除？', '提示', { type:'warning' })
  await request.delete(`/admin/cards/templates/${row.id}`); ElMessage.success('删除成功'); loadTemplates()
}

function openIssueDialog(tpl) {
  currentTpl.value = tpl; issueForm.value = { user_ids_str: '' }; issueDialogVisible.value = true
}

async function submitIssue() {
  const user_ids = issueForm.value.user_ids_str ? issueForm.value.user_ids_str.split(',').map(Number).filter(n => n) : []
  await request.post('/admin/cards/issue', { template_id: currentTpl.value.id, user_ids })
  ElMessage.success('发放成功'); issueDialogVisible.value = false; loadTemplates(); loadCards()
}

async function verifyCard(row) {
  await ElMessageBox.confirm('确定核销该卡券？', '提示', { type:'warning' })
  await request.put(`/admin/cards/use/${row.id}`); ElMessage.success('核销成功'); loadCards()
}
</script>

<style scoped>
.page-card { height: 100%; overflow: hidden; display: flex; flex-direction: column; gap: 12px; }
.page-card :deep(.el-card) { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.page-card :deep(.el-card__body) { flex: 1; min-height: 0; overflow: hidden; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.table-wrap { width: 100%; overflow: hidden; }
.table-wrap :deep(.el-table) { height: 100% !important; }
.action-btns { display: flex; gap: 4px; flex-wrap: nowrap; white-space: nowrap; }
</style>