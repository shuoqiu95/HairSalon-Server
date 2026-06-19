const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const { success, fail } = require('../utils/response')

router.get('/', async (req, res) => {
  try {
    const stores = db.findWhere('stores', s => s.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(store => {
        const stylists = db.findWhere('stylists', s => s.store_id === store.id && s.status === 1)
          .map(s => s.name)
        const storeServices = db.findWhere('services', sv => sv.status === 1)
          .slice(0, 4)
          .map(sv => sv.name)
        return { ...store, stylists, services: storeServices, distance: '' }
      })
    success(res, stores)
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', async (req, res) => {
  try {
    const store = db.findById('stores', req.params.id)
    if (!store) return fail(res, '门店不存在')
    const stylists = db.findWhere('stylists', s => s.store_id === store.id && s.status === 1)
    const storeServices = db.findWhere('services', sv => sv.status === 1)
      .slice(0, 4)
      .map(sv => sv.name)
    success(res, { ...store, stylists, services: storeServices, distance: '' })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router