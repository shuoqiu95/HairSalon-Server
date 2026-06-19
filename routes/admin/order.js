const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail, paginate } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const { status, keyword, page = 1, pageSize = 20 } = req.query
    let orders = db.getCollection('orders').sort((a, b) => b.id - a.id)
    if (status) orders = orders.filter(o => o.status === status)
    if (keyword) {
      const kw = keyword.toLowerCase()
      orders = orders.filter(o => o.order_no.toLowerCase().includes(kw))
    }
    orders = orders.map(o => {
      const user = db.findById('users', o.user_id)
      return { ...o, user_name: user ? user.nick_name : '', user_phone: user ? user.phone : '' }
    })
    const total = orders.length
    const start = (page - 1) * pageSize
    const list = orders.slice(start, start + Number(pageSize))
    paginate(res, { rows: list, count: total, page, pageSize })
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/stats', adminAuth, async (req, res) => {
  try {
    const allOrders = db.getCollection('orders')
    const stats = {
      total: allOrders.length,
      pending: allOrders.filter(o => o.status === 'pending').length,
      paid: allOrders.filter(o => o.status === 'paid').length,
      shipped: allOrders.filter(o => o.status === 'shipped').length,
      completed: allOrders.filter(o => o.status === 'completed').length,
      cancelled: allOrders.filter(o => o.status === 'cancelled').length,
      refunded: allOrders.filter(o => o.status === 'refunded').length,
      totalRevenue: allOrders.filter(o => o.status === 'paid' || o.status === 'completed').reduce((sum, o) => sum + (o.actual || 0), 0)
    }
    success(res, stats)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/ship', adminAuth, async (req, res) => {
  try {
    const order = db.findById('orders', req.params.id)
    if (!order) return fail(res, '订单不存在')
    if (order.status !== 'paid') return fail(res, '只能发货已付款的订单')
    const { tracking_no, tracking_company } = req.body
    db.update('orders', order.id, {
      status: 'shipped',
      tracking_no: tracking_no || '',
      tracking_company: tracking_company || '',
      shipped_at: new Date().toISOString()
    })
    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/complete', adminAuth, async (req, res) => {
  try {
    const order = db.findById('orders', req.params.id)
    if (!order) return fail(res, '订单不存在')
    if (order.status !== 'shipped' && order.status !== 'paid') return fail(res, '只能完成已发货/已付款的订单')
    db.update('orders', order.id, {
      status: 'completed',
      completed_at: new Date().toISOString()
    })
    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/refund', adminAuth, async (req, res) => {
  try {
    const order = db.findById('orders', req.params.id)
    if (!order) return fail(res, '订单不存在')
    if (order.status !== 'paid' && order.status !== 'shipped') return fail(res, '只能退款已付款/已发货的订单')
    const { refund_reason, refund_amount } = req.body
    const amount = refund_amount || order.actual || 0
    db.update('orders', order.id, {
      status: 'refunded',
      refund_reason: refund_reason || '',
      refund_amount: amount,
      refunded_at: new Date().toISOString()
    })
    const user = db.findById('users', order.user_id)
    if (user) {
      db.update('users', user.id, { balance: (user.balance || 0) + amount })
    }
    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/cancel', adminAuth, async (req, res) => {
  try {
    const order = db.findById('orders', req.params.id)
    if (!order) return fail(res, '订单不存在')
    if (order.status !== 'pending') return fail(res, '只能取消待付款的订单')
    const { reason } = req.body
    db.update('orders', order.id, {
      status: 'cancelled',
      cancel_reason: reason || ''
    })
    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const order = db.findById('orders', req.params.id)
    if (!order) return fail(res, '订单不存在')
    const { status } = req.body
    const validStatuses = ['pending', 'paid', 'shipped', 'completed', 'cancelled', 'refunded']
    if (!validStatuses.includes(status)) return fail(res, '无效的订单状态')
    db.update('orders', order.id, { status })
    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', adminAuth, async (req, res) => {
  try {
    const order = db.findById('orders', req.params.id)
    if (!order) return fail(res, '订单不存在')
    const user = db.findById('users', order.user_id)
    success(res, { ...order, user_name: user ? user.nick_name : '', user_phone: user ? user.phone : '' })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router