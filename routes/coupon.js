const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

router.get('/', auth, async (req, res) => {
  try {
    const coupons = db.findWhere('coupons', c => c.user_id === req.user.id)
      .sort((a, b) => b.id - a.id)
      .map(c => ({ ...c, status: c.expired ? 0 : 1 }))
    success(res, coupons)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/claim', auth, async (req, res) => {
  try {
    const { type, value, discount, min_spend, expire } = req.body
    const coupon = db.create('coupons', {
      user_id: req.user.id,
      type: type || '',
      value: value || '',
      discount: discount || 0,
      min_spend: min_spend || 0,
      expire: expire || '',
      used: 0,
      expired: 0
    })
    success(res, { ...coupon, status: 1 })
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/use', auth, async (req, res) => {
  try {
    const coupon = db.findOne('coupons', c => c.id === Number(req.params.id) && c.user_id === req.user.id)
    if (!coupon) return fail(res, '优惠券不存在')
    if (coupon.used) return fail(res, '优惠券已使用')
    db.update('coupons', coupon.id, { used: 1 })
    success(res, { ...db.findById('coupons', coupon.id), status: coupon.expired ? 0 : 1 })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router