const express = require('express')
const router = express.Router()
const fs = require('fs')
const path = require('path')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')
const { UPLOAD_DIR } = require('../../utils/upload')

const authRoutes = require('./auth')
const dashboardRoutes = require('./dashboard')
const bannerRoutes = require('./banner')
const storeRoutes = require('./store')
const serviceRoutes = require('./service')
const stylistRoutes = require('./stylist')
const productRoutes = require('./product')
const galleryRoutes = require('./gallery')
const orderRoutes = require('./order')
const appointmentRoutes = require('./appointment')
const userRoutes = require('./user')
const couponRoutes = require('./coupon')
const cardRoutes = require('./card')
const recordRoutes = require('./record')
const settingRoutes = require('./setting')

router.use('/auth', authRoutes)
router.use('/dashboard', dashboardRoutes)
router.use('/banners', bannerRoutes)
router.use('/stores', storeRoutes)
router.use('/services', serviceRoutes)
router.use('/stylists', stylistRoutes)
router.use('/products', productRoutes)
router.use('/galleries', galleryRoutes)
router.use('/orders', orderRoutes)
router.use('/appointments', appointmentRoutes)
router.use('/users', userRoutes)
router.use('/coupons', couponRoutes)
router.use('/cards', cardRoutes)
router.use('/records', recordRoutes)
router.use('/settings', settingRoutes)

router.post('/upload', adminAuth, async (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return fail(res, '请选择要上传的文件')
    }
    const file = req.files.file
    const ext = path.extname(file.name).toLowerCase()
    const allowedExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
    if (!allowedExts.includes(ext)) return fail(res, '只支持jpg/png/gif/webp格式')
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true })
    }
    const filename = Date.now() + '_' + Math.random().toString(36).slice(2, 8) + ext
    const filepath = path.join(UPLOAD_DIR, filename)
    await file.mv(filepath)
    success(res, { url: '/images/' + filename, filename })
  } catch (err) {
    fail(res, err.message, 500)
  }
})

module.exports = router