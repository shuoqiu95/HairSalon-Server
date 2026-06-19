const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail, paginate } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const { category, type, keyword, status, page = 1, pageSize = 20 } = req.query
    let products = db.getCollection('products').sort((a, b) => a.sort_order - b.sort_order || b.id - a.id)
    if (category && category !== '0') products = products.filter(p => p.category === Number(category))
    if (type) products = products.filter(p => p.type === type)
    if (keyword) {
      const kw = keyword.toLowerCase()
      products = products.filter(p => p.name.toLowerCase().includes(kw) || p.desc.toLowerCase().includes(kw))
    }
    if (status !== undefined && status !== '') products = products.filter(p => p.status === Number(status))

    const total = products.length
    const start = (page - 1) * pageSize
    const list = products.slice(start, start + Number(pageSize))
    paginate(res, { rows: list, count: total, page, pageSize })
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, desc, price, origin_price, images, specs, detail, badge, category, type, sales, sort_order, status } = req.body
    if (!name || price === undefined) return fail(res, '名称和价格不能为空')
    const product = db.create('products', {
      name, desc: desc || '', price, origin_price: origin_price || 0,
      images: images || [], specs: specs || [], detail: detail || '',
      badge: badge || '', category: category || 0, type: type || 'product',
      sales: sales || 0, sort_order: sort_order || 0, status: status !== undefined ? status : 1
    })
    success(res, product)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const product = db.findById('products', req.params.id)
    if (!product) return fail(res, '商品不存在')
    const { name, desc, price, origin_price, images, specs, detail, badge, category, type, sales, sort_order, status } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (desc !== undefined) updates.desc = desc
    if (price !== undefined) updates.price = price
    if (origin_price !== undefined) updates.origin_price = origin_price
    if (images !== undefined) updates.images = images
    if (specs !== undefined) updates.specs = specs
    if (detail !== undefined) updates.detail = detail
    if (badge !== undefined) updates.badge = badge
    if (category !== undefined) updates.category = category
    if (type !== undefined) updates.type = type
    if (sales !== undefined) updates.sales = sales
    if (sort_order !== undefined) updates.sort_order = sort_order
    if (status !== undefined) updates.status = status
    db.update('products', product.id, updates)
    success(res, db.findById('products', product.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/toggle', adminAuth, async (req, res) => {
  try {
    const product = db.findById('products', req.params.id)
    if (!product) return fail(res, '商品不存在')
    db.update('products', product.id, { status: product.status === 1 ? 0 : 1 })
    success(res, db.findById('products', product.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/batch/status', adminAuth, async (req, res) => {
  try {
    const { ids, status } = req.body
    if (!ids || !Array.isArray(ids) || status === undefined) return fail(res, '参数不完整')
    for (const id of ids) {
      const product = db.findById('products', id)
      if (product) db.update('products', product.id, { status })
    }
    success(res, null, '批量更新成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/batch/sort', adminAuth, async (req, res) => {
  try {
    const { items } = req.body
    if (!items || !Array.isArray(items)) return fail(res, '参数格式错误')
    for (const item of items) {
      const product = db.findById('products', item.id)
      if (product) db.update('products', product.id, { sort_order: item.sort_order })
    }
    success(res, null, '排序更新成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const product = db.findById('products', req.params.id)
    if (!product) return fail(res, '商品不存在')
    db.remove('products', product.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router