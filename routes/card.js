const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

router.get('/', auth, async (req, res) => {
  try {
    const cards = db.findWhere('cards', c => c.user_id === req.user.id)
      .sort((a, b) => b.id - a.id)
    success(res, cards)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', auth, async (req, res) => {
  try {
    const { name, remain, total, expire, image } = req.body
    const card = db.create('cards', {
      user_id: req.user.id,
      name: name || '',
      remain: remain || 0,
      total: total || 0,
      expire: expire || '',
      image: image || ''
    })
    success(res, card)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/use', auth, async (req, res) => {
  try {
    const card = db.findOne('cards', c => c.id === Number(req.params.id) && c.user_id === req.user.id)
    if (!card) return fail(res, '卡券不存在')
    if (card.remain <= 0) return fail(res, '卡券次数已用完')
    db.update('cards', card.id, { remain: card.remain - 1 })
    success(res, db.findById('cards', card.id))
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router