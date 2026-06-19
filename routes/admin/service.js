const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const { category, status } = req.query
    let services = db.getCollection('services').sort((a, b) => a.sort_order - b.sort_order)
    if (category) services = services.filter(s => s.category === category)
    if (status !== undefined && status !== '') services = services.filter(s => s.status === Number(status))
    const allServices = db.getCollection('services')
    const categories = [...new Set(allServices.map(s => s.category))]
    success(res, { services, categories })
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/categories', adminAuth, async (req, res) => {
  try {
    const allServices = db.getCollection('services')
    const categories = [...new Set(allServices.map(s => s.category))]
    const result = categories.map(cat => ({
      name: cat,
      count: allServices.filter(s => s.category === cat).length,
      activeCount: allServices.filter(s => s.category === cat && s.status === 1).length
    }))
    success(res, result)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, category, price, duration, image, desc, sort_order, status } = req.body
    if (!name || !category || price === undefined) return fail(res, '名称、分类、价格不能为空')
    const service = db.create('services', {
      name, category, price, duration: duration || 60,
      image: image || '', desc: desc || '',
      sort_order: sort_order || 0, status: status !== undefined ? status : 1
    })
    success(res, service)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const service = db.findById('services', req.params.id)
    if (!service) return fail(res, '服务不存在')
    const { name, category, price, duration, image, desc, sort_order, status } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (category !== undefined) updates.category = category
    if (price !== undefined) updates.price = price
    if (duration !== undefined) updates.duration = duration
    if (image !== undefined) updates.image = image
    if (desc !== undefined) updates.desc = desc
    if (sort_order !== undefined) updates.sort_order = sort_order
    if (status !== undefined) updates.status = status
    db.update('services', service.id, updates)
    success(res, db.findById('services', service.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/toggle', adminAuth, async (req, res) => {
  try {
    const service = db.findById('services', req.params.id)
    if (!service) return fail(res, '服务不存在')
    db.update('services', service.id, { status: service.status === 1 ? 0 : 1 })
    success(res, db.findById('services', service.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/batch/status', adminAuth, async (req, res) => {
  try {
    const { ids, status } = req.body
    if (!ids || !Array.isArray(ids) || status === undefined) return fail(res, '参数不完整')
    for (const id of ids) {
      const service = db.findById('services', id)
      if (service) db.update('services', service.id, { status })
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
      const service = db.findById('services', item.id)
      if (service) db.update('services', service.id, { sort_order: item.sort_order })
    }
    success(res, null, '排序更新成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const service = db.findById('services', req.params.id)
    if (!service) return fail(res, '服务不存在')
    db.remove('services', service.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router