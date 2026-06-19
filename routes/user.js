const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

router.get('/info', auth, async (req, res) => {
  try {
    const user = db.findById('users', req.user.id)
    if (!user) return fail(res, '用户不存在')
    const { openid, ...info } = user
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/profile', auth, async (req, res) => {
  try {
    const user = db.findById('users', req.user.id)
    if (!user) return fail(res, '用户不存在')
    const { openid, ...info } = user
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/info', auth, async (req, res) => {
  try {
    const { nick_name, avatar, gender, phone } = req.body
    const user = db.findById('users', req.user.id)
    if (!user) return fail(res, '用户不存在')
    const updates = {}
    if (nick_name) updates.nick_name = nick_name
    if (avatar) updates.avatar = avatar
    if (gender) updates.gender = gender
    if (phone) updates.phone = phone
    db.update('users', user.id, updates)
    const updated = db.findById('users', user.id)
    const { openid, ...info } = updated
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/profile', auth, async (req, res) => {
  try {
    const { nick_name, avatar, gender, phone } = req.body
    const user = db.findById('users', req.user.id)
    if (!user) return fail(res, '用户不存在')
    const updates = {}
    if (nick_name) updates.nick_name = nick_name
    if (avatar) updates.avatar = avatar
    if (gender) updates.gender = gender
    if (phone) updates.phone = phone
    db.update('users', user.id, updates)
    const updated = db.findById('users', user.id)
    const { openid, ...info } = updated
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user.id
    const appointments = db.count('appointments', a => a.user_id === userId)
    const orders = db.count('orders', o => o.user_id === userId)
    const coupons = db.count('coupons', c => c.user_id === userId && !c.used && !c.expired)
    const cards = db.count('cards', c => c.user_id === userId)
    const favorites = db.count('favorites', f => f.user_id === userId)
    success(res, { appointments, orders, coupons, cards, favorites })
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/recharge', auth, async (req, res) => {
  try {
    const { amount } = req.body
    if (!amount || amount <= 0) return fail(res, '充值金额必须大于0')

    const user = db.findById('users', req.user.id)
    if (!user) return fail(res, '用户不存在')

    db.update('users', user.id, { balance: (user.balance || 0) + Number(amount) })
    db.create('records', {
      user_id: req.user.id,
      type: '充值',
      name: '会员充值',
      amount: Number(amount),
      date: new Date().toISOString().slice(0, 10),
      store: ''
    })

    const updated = db.findById('users', user.id)
    const { openid, ...info } = updated
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/balance', auth, async (req, res) => {
  try {
    const { page = 1, pageSize = 20, type } = req.query
    let records = db.findWhere('records', r => r.user_id === req.user.id)
      .sort((a, b) => b.id - a.id)
    if (type) records = records.filter(r => r.type === type)
    const total = records.length
    const start = (page - 1) * pageSize
    const list = records.slice(start, start + Number(pageSize))

    const user = db.findById('users', req.user.id)
    success(res, {
      balance: user ? user.balance : 0,
      points: user ? user.points : 0,
      records: { list, total, page: Number(page), pageSize: Number(pageSize) }
    })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router