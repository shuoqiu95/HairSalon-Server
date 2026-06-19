<template>
  <div class="page-card">
    <el-row :gutter="16">
      <el-col :span="12" :xs="24">
        <el-card shadow="never">
          <template #header><span>基础设置</span></template>
          <el-form :model="settings" label-width="100px">
            <el-form-item label="门店名称"><el-input v-model="settings.shop_name" /></el-form-item>
            <el-form-item label="联系电话"><el-input v-model="settings.phone" /></el-form-item>
            <el-form-item label="门店地址"><el-input v-model="settings.address" /></el-form-item>
            <el-form-item label="营业时间"><el-input v-model="settings.business_hours" placeholder="如 09:00-21:00" /></el-form-item>
            <el-form-item label="门店简介"><el-input v-model="settings.description" type="textarea" :rows="3" /></el-form-item>
            <el-form-item label="门店Logo">
              <el-upload class="logo-uploader" action="/api/admin/upload" :show-file-list="false" :on-success="onLogoUpload">
                <img v-if="settings.logo" :src="settings.logo" class="logo-img" />
                <el-icon v-else class="logo-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
            <el-form-item><el-button type="primary" @click="saveSettings">保存设置</el-button></el-form-item>
          </el-form>
        </el-card>
      </el-col>
      <el-col :span="12" :xs="24">
        <el-card shadow="never">
          <template #header><span>管理员账号</span></template>
          <el-form :model="adminForm" label-width="100px">
            <el-form-item label="当前密码"><el-input v-model="adminForm.old_password" type="password" show-password /></el-form-item>
            <el-form-item label="新密码"><el-input v-model="adminForm.new_password" type="password" show-password /></el-form-item>
            <el-form-item label="确认密码"><el-input v-model="adminForm.confirm_password" type="password" show-password /></el-form-item>
            <el-form-item><el-button type="primary" @click="changePassword">修改密码</el-button></el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import request from '../utils/request'

const settings = ref({ shop_name: '', phone: '', address: '', business_hours: '', description: '', logo: '' })
const adminForm = ref({ old_password: '', new_password: '', confirm_password: '' })

async function loadSettings() {
  try { const res = await request.get('/admin/settings'); settings.value = res.data } catch {}
}

onMounted(() => { loadSettings() })

async function saveSettings() {
  await request.put('/admin/settings', settings.value)
  ElMessage.success('保存成功')
}

function onLogoUpload(res) {
  if (res.url) settings.value.logo = res.url
}

async function changePassword() {
  if (!adminForm.value.old_password || !adminForm.value.new_password) return ElMessage.warning('请填写密码')
  if (adminForm.value.new_password !== adminForm.value.confirm_password) return ElMessage.warning('两次密码不一致')
  await request.put('/admin/settings/change-password', adminForm.value)
  ElMessage.success('密码修改成功'); adminForm.value = { old_password: '', new_password: '', confirm_password: '' }
}
</script>

<style scoped>
.page-card { height: 100%; overflow: hidden; }
.logo-uploader .logo-img { width: 80px; height: 80px; object-fit: cover; display: block; }
.logo-uploader-icon { font-size: 28px; color: #8c939d; width: 80px; height: 80px; line-height: 80px; text-align: center; border: 1px dashed #d9d9d9; border-radius: 6px; }
</style>