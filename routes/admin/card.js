const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail, paginate } = require('../../utils/response')

router.get('/templates', adminAuth, async (req, res) => {
  try {
    const templates = db.getCollection('card_templates').sort((a, b) => b.id - a.id)
    success(res, templates)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/templates', adminAuth, async (req, res) => {
  try {
    const { name, total, price, expire_days, image, desc } = req.body
    if (!name || !total) return fail(res, '名称和次数不能为空')
    const template = db.create('card_templates', {
      name, total: Number(total), price: price || 0,
      expire_days: expire_days || 365, image: image || '',
      desc: desc || '', issued: 0, status: 1
    })
    success(res, template)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/templates/:id', adminAuth, async (req, res) => {
  try {
    const template = db.findById('card_templates', req.params.id)
    if (!template) return fail(res, '卡券模板不存在')
    const { name, total, price, expire_days, image, desc, status } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (total !== undefined) updates.total = Number(total)
    if (price !== undefined) updates.price = price
    if (expire_days !== undefined) updates.expire_days = expire_days
    if (image !== undefined) updates.image = image
    if (desc !== undefined) updates.desc = desc
    if (status !== undefined) updates.status = status
    db.update('card_templates', template.id, updates)
    success(res, db.findById('card_templates', template.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/templates/:id', adminAuth, async (req, res) => {
  try {
    const template = db.findById('card_templates', req.params.id)
    if (!template) return fail(res, '卡券模板不存在')
    db.remove('card_templates', template.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/issue', adminAuth, async (req, res) => {
  try {
    const { template_id, user_ids, expire } = req.body
    if (!template_id) return fail(res, '模板ID不能为空')
    const template = db.findById('card_templates', template_id)
    if (!template) return fail(res, '卡券模板不存在')

    const targetUsers = user_ids && user_ids.length
      ? user_ids.map(uid => db.findById('users', Number(uid))).filter(Boolean)
      : db.getCollection('users')

    if (!targetUsers.length) return fail(res, '没有可发放的用户')

    const cards = []
    for (const user of targetUsers) {
      const card = db.create('cards', {
        user_id: user.id,
        name: template.name,
        remain: template.total,
        total: template.total,
        expire: expire || '',
        image: template.image || '',
        template_id: template.id
      })
      cards.push(card)
    }

    db.update('card_templates', template.id, {
      issued: (template.issued || 0) + cards.length
    })

    success(res, { count: cards.length, cards }, `成功发放${cards.length}张卡券`)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/use/:id', adminAuth, async (req, res) => {
  try {
    const card = db.findById('cards', req.params.id)
    if (!card) return fail(res, '卡券不存在')
    if (card.remain <= 0) return fail(res, '卡券次数已用完')

    db.update('cards', card.id, { remain: card.remain - 1 })
    success(res, db.findById('cards', card.id), '核销成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/', adminAuth, async (req, res) => {
  try {
    const { user_id, page = 1, pageSize = 20 } = req.query
    let cards = db.getCollection('cards').sort((a, b) => b.id - a.id)
    if (user_id) cards = cards.filter(c => c.user_id === Number(user_id))
    const total = cards.length
    const start = (page - 1) * pageSize
    const list = cards.slice(start, start + Number(pageSize)).map(c => {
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
    const { user_id, name, remain, total, expire, image } = req.body
    if (!user_id || !name) return fail(res, '用户ID和名称不能为空')
    const card = db.create('cards', {
      user_id: Number(user_id), name,
      remain: remain || 0, total: total || 0,
      expire: expire || '', image: image || ''
    })
    success(res, card)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const card = db.findById('cards', req.params.id)
    if (!card) return fail(res, '卡券不存在')
    const { name, remain, total, expire, image } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (remain !== undefined) updates.remain = remain
    if (total !== undefined) updates.total = total
    if (expire !== undefined) updates.expire = expire
    if (image !== undefined) updates.image = image
    db.update('cards', card.id, updates)
    success(res, db.findById('cards', card.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const card = db.findById('cards', req.params.id)
    if (!card) return fail(res, '卡券不存在')
    db.remove('cards', card.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router