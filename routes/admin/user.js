const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail, paginate } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const { keyword, level, page = 1, pageSize = 20 } = req.query
    let users = db.getCollection('users').sort((a, b) => b.id - a.id)
    if (keyword) {
      const kw = keyword.toLowerCase()
      users = users.filter(u => u.nick_name.toLowerCase().includes(kw) || (u.phone || '').includes(kw))
    }
    if (level) users = users.filter(u => u.level === level)
    const total = users.length
    const start = (page - 1) * pageSize
    const list = users.slice(start, start + Number(pageSize)).map(u => {
      const { openid, ...info } = u
      return info
    })
    paginate(res, { rows: list, count: total, page, pageSize })
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/levels', adminAuth, async (req, res) => {
  try {
    const users = db.getCollection('users')
    const levels = [...new Set(users.map(u => u.level))]
    const result = levels.map(level => ({
      name: level,
      count: users.filter(u => u.level === level).length
    }))
    success(res, result)
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', adminAuth, async (req, res) => {
  try {
    const user = db.findById('users', req.params.id)
    if (!user) return fail(res, '用户不存在')
    const { openid, ...info } = user
    const appointments = db.count('appointments', a => a.user_id === user.id)
    const orders = db.count('orders', o => o.user_id === user.id)
    const coupons = db.count('coupons', c => c.user_id === user.id && !c.used && !c.expired)
    const cards = db.count('cards', c => c.user_id === user.id)
    const totalSpent = db.findWhere('orders', o => o.user_id === user.id && (o.status === 'paid' || o.status === 'completed'))
      .reduce((sum, o) => sum + (o.actual || 0), 0)
    success(res, { ...info, stats: { appointments, orders, coupons, cards, totalSpent } })
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const user = db.findById('users', req.params.id)
    if (!user) return fail(res, '用户不存在')
    const { nick_name, avatar, phone, gender, level, balance, points, status } = req.body
    const updates = {}
    if (nick_name !== undefined) updates.nick_name = nick_name
    if (avatar !== undefined) updates.avatar = avatar
    if (phone !== undefined) updates.phone = phone
    if (gender !== undefined) updates.gender = gender
    if (level !== undefined) updates.level = level
    if (balance !== undefined) updates.balance = balance
    if (points !== undefined) updates.points = points
    if (status !== undefined) updates.status = status
    db.update('users', user.id, updates)
    const updated = db.findById('users', user.id)
    const { openid, ...info } = updated
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/adjust-balance', adminAuth, async (req, res) => {
  try {
    const user = db.findById('users', req.params.id)
    if (!user) return fail(res, '用户不存在')
    const { amount, type, remark } = req.body
    if (amount === undefined || !type) return fail(res, '金额和类型不能为空')

    const newBalance = (user.balance || 0) + Number(amount)
    if (newBalance < 0) return fail(res, '余额不足')
    db.update('users', user.id, { balance: newBalance })

    db.create('records', {
      user_id: user.id,
      type: type === 'add' ? '充值' : '扣减',
      name: remark || (type === 'add' ? '后台充值' : '后台扣减'),
      amount: type === 'add' ? Number(amount) : -Number(amount),
      date: new Date().toISOString().slice(0, 10),
      store: '后台操作'
    })

    const updated = db.findById('users', user.id)
    const { openid, ...info } = updated
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/adjust-points', adminAuth, async (req, res) => {
  try {
    const user = db.findById('users', req.params.id)
    if (!user) return fail(res, '用户不存在')
    const { amount, type, remark } = req.body
    if (amount === undefined || !type) return fail(res, '数量和类型不能为空')

    const newPoints = (user.points || 0) + Number(amount)
    if (newPoints < 0) return fail(res, '积分不足')
    db.update('users', user.id, { points: newPoints })

    const updated = db.findById('users', user.id)
    const { openid, ...info } = updated
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router