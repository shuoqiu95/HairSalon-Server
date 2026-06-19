const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const { success, fail } = require('../utils/response')

router.get('/', async (req, res) => {
  try {
    const { category } = req.query
    let services = db.findWhere('services', s => s.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order)
    if (category) services = services.filter(s => s.category === category)

    const allServices = db.findWhere('services', s => s.status === 1)
    const categories = [...new Set(allServices.map(s => s.category))]

    success(res, { list: services, categories, total: services.length })
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', async (req, res) => {
  try {
    const service = db.findById('services', req.params.id)
    if (!service) return fail(res, '服务不存在')
    success(res, service)
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router