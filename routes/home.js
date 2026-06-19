const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const { success, fail } = require('../utils/response')

router.get('/', async (req, res) => {
  try {
    const banners = db.findWhere('banners', b => b.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order)

    const services = db.findWhere('services', s => s.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order)
      .slice(0, 4)

    const stylists = db.findWhere('stylists', s => s.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order)
      .slice(0, 4)

    const galleries = db.findWhere('galleries', g => g.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order)
      .slice(0, 4)

    success(res, { banners, services, stylists, galleries })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router