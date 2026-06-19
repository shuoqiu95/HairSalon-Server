const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const { success, fail, paginate } = require('../utils/response')

router.get('/', async (req, res) => {
  try {
    const { category, type, keyword, page = 1, pageSize = 50 } = req.query
    let products = db.findWhere('products', p => p.status === 1)
      .sort((a, b) => a.sort_order - b.sort_order || b.id - a.id)

    if (category && category !== '0') products = products.filter(p => p.category === Number(category))
    if (type) products = products.filter(p => p.type === type)
    if (keyword) {
      const kw = keyword.toLowerCase()
      products = products.filter(p => p.name.toLowerCase().includes(kw) || p.desc.toLowerCase().includes(kw))
    }

    const total = products.length
    const start = (page - 1) * pageSize
    const list = products.slice(start, start + Number(pageSize))

    paginate(res, { rows: list, count: total, page, pageSize })
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', async (req, res) => {
  try {
    const product = db.findById('products', req.params.id)
    if (!product) return fail(res, '商品不存在')
    success(res, product)
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router