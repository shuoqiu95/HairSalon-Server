const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const { store_id, status } = req.query
    let stylists = db.getCollection('stylists').sort((a, b) => a.sort_order - b.sort_order)
    if (store_id) stylists = stylists.filter(s => s.store_id === Number(store_id))
    if (status !== undefined && status !== '') stylists = stylists.filter(s => s.status === Number(status))
    stylists = stylists.map(st => {
      const store = db.findById('stores', st.store_id)
      return { ...st, store_name: store ? store.name : '' }
    })
    success(res, stylists)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', adminAuth, async (req, res) => {
  try {
    const { store_id, name, title, years, rating, avatar, specialty, bio, sort_order, status } = req.body
    if (!store_id || !name) return fail(res, '门店和姓名不能为空')
    const stylist = db.create('stylists', {
      store_id: Number(store_id), name, title: title || '',
      years: years || 0, rating: rating || 5.0, avatar: avatar || '',
      specialty: specialty || '', bio: bio || '',
      sort_order: sort_order || 0, status: status !== undefined ? status : 1
    })
    success(res, stylist)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const stylist = db.findById('stylists', req.params.id)
    if (!stylist) return fail(res, '发型师不存在')
    const { store_id, name, title, years, rating, avatar, specialty, bio, sort_order, status } = req.body
    const updates = {}
    if (store_id !== undefined) updates.store_id = Number(store_id)
    if (name !== undefined) updates.name = name
    if (title !== undefined) updates.title = title
    if (years !== undefined) updates.years = years
    if (rating !== undefined) updates.rating = rating
    if (avatar !== undefined) updates.avatar = avatar
    if (specialty !== undefined) updates.specialty = specialty
    if (bio !== undefined) updates.bio = bio
    if (sort_order !== undefined) updates.sort_order = sort_order
    if (status !== undefined) updates.status = status
    db.update('stylists', stylist.id, updates)
    success(res, db.findById('stylists', stylist.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/toggle', adminAuth, async (req, res) => {
  try {
    const stylist = db.findById('stylists', req.params.id)
    if (!stylist) return fail(res, '发型师不存在')
    db.update('stylists', stylist.id, { status: stylist.status === 1 ? 0 : 1 })
    success(res, db.findById('stylists', stylist.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/batch/sort', adminAuth, async (req, res) => {
  try {
    const { items } = req.body
    if (!items || !Array.isArray(items)) return fail(res, '参数格式错误')
    for (const item of items) {
      const stylist = db.findById('stylists', item.id)
      if (stylist) db.update('stylists', stylist.id, { sort_order: item.sort_order })
    }
    success(res, null, '排序更新成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const stylist = db.findById('stylists', req.params.id)
    if (!stylist) return fail(res, '发型师不存在')
    db.remove('stylists', stylist.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router