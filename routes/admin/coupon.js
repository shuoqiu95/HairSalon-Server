const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail, paginate } = require('../../utils/response')

router.get('/templates', adminAuth, async (req, res) => {
  try {
    const templates = db.getCollection('coupon_templates').sort((a, b) => b.id - a.id)
    success(res, templates)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/templates', adminAuth, async (req, res) => {
  try {
    const { name, type, value, discount, min_spend, expire_days, total, desc } = req.body
    if (!name || !type || !value) return fail(res, '名称、类型、描述不能为空')
    const template = db.create('coupon_templates', {
      name, type, value,
      discount: discount || 0, min_spend: min_spend || 0,
      expire_days: expire_days || 30, total: total || 0,
      desc: desc || '', issued: 0, used: 0, status: 1
    })
    success(res, template)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/templates/:id', adminAuth, async (req, res) => {
  try {
    const template = db.findById('coupon_templates', req.params.id)
    if (!template) return fail(res, '优惠券模板不存在')
    const { name, type, value, discount, min_spend, expire_days, total, desc, status } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (type !== undefined) updates.type = type
    if (value !== undefined) updates.value = value
    if (discount !== undefined) updates.discount = discount
    if (min_spend !== undefined) updates.min_spend = min_spend
    if (expire_days !== undefined) updates.expire_days = expire_days
    if (total !== undefined) updates.total = total
    if (desc !== undefined) updates.desc = desc
    if (status !== undefined) updates.status = status
    db.update('coupon_templates', template.id, updates)
    success(res, db.findById('coupon_templates', template.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/templates/:id', adminAuth, async (req, res) => {
  try {
    const template = db.findById('coupon_templates', req.params.id)
    if (!template) return fail(res, '优惠券模板不存在')
    db.remove('coupon_templates', template.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/issue', adminAuth, async (req, res) => {
  try {
    const { template_id, user_ids, expire } = req.body
    if (!template_id) return fail(res, '模板ID不能为空')
    const template = db.findById('coupon_templates', template_id)
    if (!template) return fail(res, '优惠券模板不存在')

    const targetUsers = user_ids && user_ids.length
      ? user_ids.map(uid => db.findById('users', Number(uid))).filter(Boolean)
      : db.getCollection('users')

    if (!targetUsers.length) return fail(res, '没有可发放的用户')

    const coupons = []
    for (const user of targetUsers) {
      const coupon = db.create('coupons', {
        user_id: user.id,
        type: template.type,
        value: template.value,
        discount: template.discount,
        min_spend: template.min_spend,
        expire: expire || '',
        used: 0,
        expired: 0,
        template_id: template.id
      })
      coupons.push(coupon)
    }

    db.update('coupon_templates', template.id, {
      issued: (template.issued || 0) + coupons.length
    })

    success(res, { count: coupons.length, coupons }, `成功发放${coupons.length}张优惠券`)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/verify/:id', adminAuth, async (req, res) => {
  try {
    const coupon = db.findById('coupons', req.params.id)
    if (!coupon) return fail(res, '优惠券不存在')
    if (coupon.used) return fail(res, '优惠券已核销')
    if (coupon.expired) return fail(res, '优惠券已过期')

    db.update('coupons', coupon.id, { used: 1, used_at: new Date().toISOString() })

    if (coupon.template_id) {
      const template = db.findById('coupon_templates', coupon.template_id)
      if (template) {
        db.update('coupon_templates', template.id, { used: (template.used || 0) + 1 })
      }
    }

    success(res, db.findById('coupons', coupon.id), '核销成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/', adminAuth, async (req, res) => {
  try {
    const { user_id, type, used, page = 1, pageSize = 20 } = req.query
    let coupons = db.getCollection('coupons').sort((a, b) => b.id - a.id)
    if (user_id) coupons = coupons.filter(c => c.user_id === Number(user_id))
    if (type) coupons = coupons.filter(c => c.type === type)
    if (used !== undefined && used !== '') coupons = coupons.filter(c => c.used === Number(used))
    const total = coupons.length
    const start = (page - 1) * pageSize
    const list = coupons.slice(start, start + Number(pageSize)).map(c => {
      const user = db.findById('users', c.user_id)
      return { ...c, user_name: user ? user.nick_name : '' }
    })
    paginate(res, { rows: list, count: total, page, pageSize })
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', adminAuth, async (req, res) => {
  try {
    const { user_id, type, value, discount, min_spend, expire } = req.body
    if (!user_id || !type || !value) return fail(res, '用户ID、类型、描述不能为空')
    const coupon = db.create('coupons', {
      user_id: Number(user_id), type, value,
      discount: discount || 0, min_spend: min_spend || 0,
      expire: expire || '', used: 0, expired: 0
    })
    success(res, coupon)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/batch', adminAuth, async (req, res) => {
  try {
    const { user_ids, type, value, discount, min_spend, expire } = req.body
    if (!user_ids || !user_ids.length || !type || !value) return fail(res, '参数不完整')
    const coupons = []
    for (const uid of user_ids) {
      const coupon = db.create('coupons', {
        user_id: Number(uid), type, value,
        discount: discount || 0, min_spend: min_spend || 0,
        expire: expire || '', used: 0, expired: 0
      })
      coupons.push(coupon)
    }
    success(res, coupons, `成功发放${coupons.length}张优惠券`)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const coupon = db.findById('coupons', req.params.id)
    if (!coupon) return fail(res, '优惠券不存在')
    const { type, value, discount, min_spend, expire, used, expired } = req.body
    const updates = {}
    if (type !== undefined) updates.type = type
    if (value !== undefined) updates.value = value
    if (discount !== undefined) updates.discount = discount
    if (min_spend !== undefined) updates.min_spend = min_spend
    if (expire !== undefined) updates.expire = expire
    if (used !== undefined) updates.used = used
    if (expired !== undefined) updates.expired = expired
    db.update('coupons', coupon.id, updates)
    success(res, db.findById('coupons', coupon.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const coupon = db.findById('coupons', req.params.id)
    if (!coupon) return fail(res, '优惠券不存在')
    db.remove('coupons', coupon.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router