<template>
  <el-container class="admin-layout">
    <div class="aside-mask" v-if="!isCollapse && isMobile" @click="isCollapse = true"></div>
    <el-aside :width="isCollapse ? '64px' : '220px'" :class="['aside', { 'aside-mobile': isMobile, 'aside-hidden': isMobile && isCollapse }]">
      <div class="logo">
        <el-icon v-if="!isCollapse" :size="28" style="color:#409eff"><Scissor /></el-icon>
        <span v-if="!isCollapse" class="logo-text">奈丝Hair Salon</span>
      </div>
      <el-menu :default-active="activeMenu" :collapse="isCollapse" @select="handleMenuSelect" background-color="#1d1e1f" text-color="#bfcbd9" active-text-color="#409eff">
        <el-menu-item index="/dashboard"><el-icon><DataAnalysis /></el-icon><span>仪表盘</span></el-menu-item>
        <el-menu-item index="/stores"><el-icon><OfficeBuilding /></el-icon><span>门店管理</span></el-menu-item>
        <el-menu-item index="/services"><el-icon><Scissor /></el-icon><span>服务管理</span></el-menu-item>
        <el-menu-item index="/stylists"><el-icon><User /></el-icon><span>发型师管理</span></el-menu-item>
        <el-menu-item index="/products"><el-icon><Goods /></el-icon><span>商品管理</span></el-menu-item>
        <el-menu-item index="/banners"><el-icon><Picture /></el-icon><span>Banner管理</span></el-menu-item>
        <el-menu-item index="/galleries"><el-icon><Camera /></el-icon><span>作品集管理</span></el-menu-item>
        <el-menu-item index="/appointments"><el-icon><Calendar /></el-icon><span>预约管理</span></el-menu-item>
        <el-menu-item index="/orders"><el-icon><List /></el-icon><span>订单管理</span></el-menu-item>
        <el-menu-item index="/users"><el-icon><Avatar /></el-icon><span>用户管理</span></el-menu-item>
        <el-menu-item index="/coupons"><el-icon><Ticket /></el-icon><span>优惠券管理</span></el-menu-item>
        <el-menu-item index="/cards"><el-icon><CreditCard /></el-icon><span>卡券管理</span></el-menu-item>
        <el-menu-item index="/records"><el-icon><Document /></el-icon><span>消费记录</span></el-menu-item>
        <el-menu-item index="/settings"><el-icon><Setting /></el-icon><span>系统设置</span></el-menu-item>
      </el-menu>
    </el-aside>
    <el-container class="main-container">
      <el-header class="header" height="56px">
        <el-icon class="collapse-btn" @click="isCollapse = !isCollapse"><Fold v-if="!isCollapse" /><Expand v-else /></el-icon>
        <span class="page-title">{{ route.meta.title }}</span>
        <div class="header-right">
          <span class="admin-name" v-if="!isMobile">{{ adminInfo.name || '管理员' }}</span>
          <el-dropdown @command="handleCommand">
            <el-avatar :size="32" icon="UserFilled" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="password">修改密码</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="main">
        <router-view v-slot="{ Component }">
          <component :is="Component" :key="route.path" />
        </router-view>
      </el-main>
    </el-container>
    <el-dialog v-model="pwdDialog" title="修改密码" width="400px" :fullscreen="isMobile">
      <el-form :model="pwdForm" label-width="80px">
        <el-form-item label="旧密码"><el-input v-model="pwdForm.oldPassword" type="password" show-password /></el-form-item>
        <el-form-item label="新密码"><el-input v-model="pwdForm.newPassword" type="password" show-password /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pwdDialog = false">取消</el-button>
        <el-button type="primary" @click="changePassword">确定</el-button>
      </template>
    </el-dialog>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../utils/request'

const router = useRouter()
const route = useRoute()
const isCollapse = ref(false)
const isMobile = ref(false)
const activeMenu = computed(() => route.path)

function checkMobile() {
  isMobile.value = window.innerWidth < 768
  if (isMobile.value) isCollapse.value = true
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

function handleMenuSelect(index) {
  if (index !== route.path) {
    router.push(index)
  }
  if (isMobile.value) isCollapse.value = true
}

const adminInfo = computed(() => {
  try { return JSON.parse(localStorage.getItem('admin_info') || '{}') } catch { return {} }
})

const pwdDialog = ref(false)
const pwdForm = ref({ oldPassword: '', newPassword: '' })

function handleCommand(cmd) {
  if (cmd === 'logout') {
    ElMessageBox.confirm('确定退出登录？', '提示', { type: 'warning' }).then(() => {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_info')
      router.push('/login')
    }).catch(() => {})
  } else if (cmd === 'password') {
    pwdForm.value = { oldPassword: '', newPassword: '' }
    pwdDialog.value = true
  }
}

async function changePassword() {
  if (!pwdForm.value.oldPassword || !pwdForm.value.newPassword) return ElMessage.warning('请填写完整')
  if (pwdForm.value.newPassword.length < 6) return ElMessage.warning('新密码至少6位')
  await request.put('/admin/auth/password', pwdForm.value)
  ElMessage.success('密码修改成功，请重新登录')
  pwdDialog.value = false
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_info')
  router.push('/login')
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}
.aside {
  background: #1d1e1f;
  transition: width 0.3s, transform 0.3s;
  overflow-x: hidden;
  overflow-y: auto;
  flex-shrink: 0;
  height: 100vh;
}
.aside-mobile {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 2001;
  width: 220px !important;
}
.aside-hidden.aside-mobile {
  transform: translateX(-100%);
  width: 220px !important;
}
.aside-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  z-index: 2000;
}
.logo {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #fff;
  font-size: 15px;
  font-weight: bold;
  border-bottom: 1px solid #333;
  white-space: nowrap;
  overflow: hidden;
}
.main-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100vh;
}
.header {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #eee;
  background: #fff;
  flex-shrink: 0;
  padding: 0 16px;
  height: 56px;
  box-sizing: border-box;
}
.collapse-btn { font-size: 20px; cursor: pointer; margin-right: 12px; flex-shrink: 0; }
.page-title { font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.header-right { margin-left: auto; display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.admin-name { font-size: 13px; color: #666; white-space: nowrap; }
.main {
  background: #f5f7fa;
  padding: 16px;
  flex: 1;
  overflow: hidden;
  height: 0;
}
.el-menu { border-right: none; }

@media (max-width: 768px) {
  .main { padding: 12px 8px; }
  .header { padding: 0 10px; }
}
</style>

<style>
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  overflow: hidden;
}
#app {
  height: 100%;
  overflow: hidden;
}
::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}
* {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>