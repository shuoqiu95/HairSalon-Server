const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const { success, fail } = require('../utils/response')

router.get('/', async (req, res) => {
  try {
    const { store_id } = req.query
    let stylists = db.findWhere('stylists', s => s.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order)
    if (store_id) stylists = stylists.filter(s => s.store_id === Number(store_id))

    stylists = stylists.map(st => {
      const store = db.findById('stores', st.store_id)
      return { ...st, store: store ? { id: store.id, name: store.name } : null }
    })
    success(res, { list: stylists, total: stylists.length })
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', async (req, res) => {
  try {
    const stylist = db.findById('stylists', req.params.id)
    if (!stylist) return fail(res, '发型师不存在')
    const store = db.findById('stores', stylist.store_id)
    success(res, { ...stylist, store: store ? { id: store.id, name: store.name } : null })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router