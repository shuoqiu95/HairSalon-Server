const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

router.get('/', auth, async (req, res) => {
  try {
    const records = db.findWhere('records', r => r.user_id === req.user.id)
      .sort((a, b) => b.id - a.id)
    success(res, records)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', auth, async (req, res) => {
  try {
    const { type, name, amount, date, store } = req.body
    const record = db.create('records', {
      user_id: req.user.id,
      type: type || '',
      name: name || '',
      amount: amount || 0,
      date: date || '',
      store: store || ''
    })
    success(res, record)
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router