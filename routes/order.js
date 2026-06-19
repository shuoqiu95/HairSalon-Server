const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

function generateOrderNo() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const h = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  const s = String(now.getSeconds()).padStart(2, '0')
  const rand = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `NS${y}${m}${d}${h}${min}${s}${rand}`
}

router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query
    let orders = db.findWhere('orders', o => o.user_id === req.user.id)
      .sort((a, b) => b.id - a.id)
    if (status) orders = orders.filter(o => o.status === status)
    success(res, orders)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', auth, async (req, res) => {
  try {
    const { items, total, discount, actual, coupon_id, address, remark } = req.body
    if (!items || !items.length) return fail(res, '订单商品不能为空')

    const enrichedItems = items.map(item => {
      const product = db.findById('products', Number(item.product_id))
      return {
        product_id: item.product_id,
        name: item.name || (product ? product.name : ''),
        price: item.price || (product ? product.price : 0),
        count: item.count || 1,
        image: item.image || (product ? product.image : ''),
        spec: item.spec || ''
      }
    })

    const order = db.create('orders', {
      order_no: generateOrderNo(),
      user_id: req.user.id,
      items: enrichedItems,
      total: total || 0,
      discount: discount || 0,
      actual: actual || 0,
      coupon_id: coupon_id || 0,
      status: 'pending',
      address: address || '',
      remark: remark || ''
    })

    if (coupon_id) {
      const coupon = db.findById('coupons', coupon_id)
      if (coupon && coupon.user_id === req.user.id) {
        db.update('coupons', coupon_id, { used: 1 })
      }
    }

    db.create('records', {
      user_id: req.user.id,
      type: '消费',
      name: enrichedItems.map(i => i.name).join('、'),
      amount: -(actual || total || 0),
      date: new Date().toISOString().slice(0, 10),
      store: ''
    })

    success(res, order)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const order = db.findOne('orders', o => o.id === Number(req.params.id) && o.user_id === req.user.id)
    if (!order) return fail(res, '订单不存在')
    if (order.status !== 'pending') return fail(res, '只能取消待支付订单')
    db.update('orders', order.id, { status: 'cancelled' })
    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/pay', auth, async (req, res) => {
  try {
    const order = db.findOne('orders', o => o.id === Number(req.params.id) && o.user_id === req.user.id)
    if (!order) return fail(res, '订单不存在')
    if (order.status !== 'pending') return fail(res, '订单状态不正确')
    db.update('orders', order.id, { status: 'paid' })
    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/confirm', auth, async (req, res) => {
  try {
    const order = db.findOne('orders', o => o.id === Number(req.params.id) && o.user_id === req.user.id)
    if (!order) return fail(res, '订单不存在')
    if (order.status !== 'shipped') return fail(res, '只能确认已发货的订单')
    db.update('orders', order.id, { status: 'completed' })

    const user = db.findById('users', req.user.id)
    if (user) {
      const addPoints = Math.floor((order.actual || 0))
      db.update('users', user.id, { points: (user.points || 0) + addPoints })
      db.create('records', {
        user_id: req.user.id,
        type: '赠送',
        name: '消费积分',
        amount: addPoints,
        date: new Date().toISOString().slice(0, 10),
        store: ''
      })
    }

    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/:id/refund', auth, async (req, res) => {
  try {
    const { reason } = req.body
    const order = db.findOne('orders', o => o.id === Number(req.params.id) && o.user_id === req.user.id)
    if (!order) return fail(res, '订单不存在')
    if (!['paid', 'shipped'].includes(order.status)) return fail(res, '当前订单状态不可退款')
    db.update('orders', order.id, { status: 'refunded', refund_reason: reason || '' })

    const user = db.findById('users', req.user.id)
    if (user && order.actual > 0) {
      db.update('users', user.id, { balance: (user.balance || 0) + order.actual })
      db.create('records', {
        user_id: req.user.id,
        type: '退款',
        name: `订单${order.order_no}退款`,
        amount: order.actual,
        date: new Date().toISOString().slice(0, 10),
        store: ''
      })
    }

    success(res, db.findById('orders', order.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', auth, async (req, res) => {
  try {
    const order = db.findOne('orders', o => o.id === Number(req.params.id) && o.user_id === req.user.id)
    if (!order) return fail(res, '订单不存在')
    success(res, order)
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router