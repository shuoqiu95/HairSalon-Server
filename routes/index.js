const express = require('express')
const router = express.Router()

router.get('/', (req, res) => {
  res.json({
    code: 0,
    msg: '奈丝Hair Salon API服务运行中',
    version: '2.0.0',
    endpoints: ['stores', 'services', 'stylists', 'products', 'galleries', 'appointments', 'orders', 'cart', 'coupons', 'cards', 'records', 'user', 'auth', 'admin']
  })
})

const authRoutes = require('./auth')
const homeRoutes = require('./home')
const storeRoutes = require('./store')
const serviceRoutes = require('./service')
const stylistRoutes = require('./stylist')
const productRoutes = require('./product')
const galleryRoutes = require('./gallery')
const userRoutes = require('./user')
const cartRoutes = require('./cart')
const appointmentRoutes = require('./appointment')
const orderRoutes = require('./order')
const couponRoutes = require('./coupon')
const cardRoutes = require('./card')
const recordRoutes = require('./record')
const favoriteRoutes = require('./favorite')
const uploadRoutes = require('./upload')
const adminRoutes = require('./admin')

router.use('/auth', authRoutes)
router.use('/home', homeRoutes)
router.use('/stores', storeRoutes)
router.use('/services', serviceRoutes)
router.use('/stylists', stylistRoutes)
router.use('/products', productRoutes)
router.use('/galleries', galleryRoutes)
router.use('/user', userRoutes)
router.use('/users', userRoutes)
router.use('/cart', cartRoutes)
router.use('/appointments', appointmentRoutes)
router.use('/orders', orderRoutes)
router.use('/coupons', couponRoutes)
router.use('/cards', cardRoutes)
router.use('/records', recordRoutes)
router.use('/favorites', favoriteRoutes)
router.use('/upload', uploadRoutes)
router.use('/admin', adminRoutes)

module.exports = router