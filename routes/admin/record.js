const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail, paginate } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const { user_id, type, start_date, end_date, page = 1, pageSize = 20 } = req.query
    let records = db.getCollection('records').sort((a, b) => b.id - a.id)
    if (user_id) records = records.filter(r => r.user_id === Number(user_id))
    if (type) records = records.filter(r => r.type === type)
    if (start_date) records = records.filter(r => r.date >= start_date)
    if (end_date) records = records.filter(r => r.date <= end_date)
    records = records.map(r => {
      const user = db.findById('users', r.user_id)
      return { ...r, user_name: user ? user.nick_name : '', user_phone: user ? user.phone : '' }
    })
    const total = records.length
    const start = (page - 1) * pageSize
    const list = records.slice(start, start + Number(pageSize))
    paginate(res, { rows: list, count: total, page, pageSize })
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/stats', adminAuth, async (req, res) => {
  try {
    const { user_id, start_date, end_date } = req.query
    let records = db.getCollection('records')
    if (user_id) records = records.filter(r => r.user_id === Number(user_id))
    if (start_date) records = records.filter(r => r.date >= start_date)
    if (end_date) records = records.filter(r => r.date <= end_date)

    const totalIncome = records.filter(r => r.amount > 0).reduce((sum, r) => sum + r.amount, 0)
    const totalExpense = records.filter(r => r.amount < 0).reduce((sum, r) => sum + Math.abs(r.amount), 0)
    const types = [...new Set(records.map(r => r.type))]
    const byType = types.map(type => ({
      type,
      count: records.filter(r => r.type === type).length,
      total: records.filter(r => r.type === type).reduce((sum, r) => sum + r.amount, 0)
    }))

    success(res, { totalIncome, totalExpense, netIncome: totalIncome - totalExpense, count: records.length, byType })
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', adminAuth, async (req, res) => {
  try {
    const { user_id, type, name, amount, date, store, remark } = req.body
    if (!user_id || !type || !name || amount === undefined) return fail(res, '用户ID、类型、名称、金额不能为空')

    const record = db.create('records', {
      user_id: Number(user_id),
      type,
      name,
      amount: Number(amount),
      date: date || new Date().toISOString().slice(0, 10),
      store: store || '',
      remark: remark || ''
    })

    if (type === '充值' && Number(amount) > 0) {
      const user = db.findById('users', Number(user_id))
      if (user) db.update('users', user.id, { balance: (user.balance || 0) + Number(amount) })
    } else if (type === '扣减' && Number(amount) > 0) {
      const user = db.findById('users', Number(user_id))
      if (user) db.update('users', user.id, { balance: Math.max(0, (user.balance || 0) - Number(amount)) })
    }

    success(res, record)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const record = db.findById('records', req.params.id)
    if (!record) return fail(res, '记录不存在')
    const { type, name, amount, date, store, remark } = req.body
    const updates = {}
    if (type !== undefined) updates.type = type
    if (name !== undefined) updates.name = name
    if (amount !== undefined) updates.amount = Number(amount)
    if (date !== undefined) updates.date = date
    if (store !== undefined) updates.store = store
    if (remark !== undefined) updates.remark = remark
    db.update('records', record.id, updates)
    success(res, db.findById('records', record.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const record = db.findById('records', req.params.id)
    if (!record) return fail(res, '记录不存在')
    db.remove('records', record.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router