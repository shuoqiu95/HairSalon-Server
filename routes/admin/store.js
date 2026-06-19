const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const stores = db.getCollection('stores').sort((a, b) => a.sort_order - b.sort_order)
    success(res, stores)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, address, phone, hours, lat, lng, images, sort_order, status } = req.body
    if (!name || !address || !phone) return fail(res, '名称、地址、电话不能为空')
    const store = db.create('stores', {
      name, address, phone, hours: hours || '10:00-21:00',
      lat: lat || 0, lng: lng || 0, images: images || [],
      sort_order: sort_order || 0, status: status !== undefined ? status : 1
    })
    success(res, store)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const store = db.findById('stores', req.params.id)
    if (!store) return fail(res, '门店不存在')
    const { name, address, phone, hours, lat, lng, images, sort_order, status } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (address !== undefined) updates.address = address
    if (phone !== undefined) updates.phone = phone
    if (hours !== undefined) updates.hours = hours
    if (lat !== undefined) updates.lat = lat
    if (lng !== undefined) updates.lng = lng
    if (images !== undefined) updates.images = images
    if (sort_order !== undefined) updates.sort_order = sort_order
    if (status !== undefined) updates.status = status
    db.update('stores', store.id, updates)
    success(res, db.findById('stores', store.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/toggle', adminAuth, async (req, res) => {
  try {
    const store = db.findById('stores', req.params.id)
    if (!store) return fail(res, '门店不存在')
    db.update('stores', store.id, { status: store.status === 1 ? 0 : 1 })
    success(res, db.findById('stores', store.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/batch/sort', adminAuth, async (req, res) => {
  try {
    const { items } = req.body
    if (!items || !Array.isArray(items)) return fail(res, '参数格式错误')
    for (const item of items) {
      const store = db.findById('stores', item.id)
      if (store) db.update('stores', store.id, { sort_order: item.sort_order })
    }
    success(res, null, '排序更新成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const store = db.findById('stores', req.params.id)
    if (!store) return fail(res, '门店不存在')
    db.remove('stores', store.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router