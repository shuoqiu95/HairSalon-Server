const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

router.get('/', async (req, res) => {
  try {
    const galleries = db.findWhere('galleries', g => g.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order)
    success(res, galleries)
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', async (req, res) => {
  try {
    const gallery = db.findById('galleries', req.params.id)
    if (!gallery) return fail(res, '作品不存在')
    success(res, gallery)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/:id/like', auth, async (req, res) => {
  try {
    const gallery = db.findById('galleries', req.params.id)
    if (!gallery) return fail(res, '作品不存在')
    db.update('galleries', gallery.id, { likes: (gallery.likes || 0) + 1 })
    success(res, db.findById('galleries', gallery.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id/like', auth, async (req, res) => {
  try {
    const gallery = db.findById('galleries', req.params.id)
    if (!gallery) return fail(res, '作品不存在')
    db.update('galleries', gallery.id, { likes: Math.max(0, (gallery.likes || 0) - 1) })
    success(res, db.findById('galleries', gallery.id))
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router