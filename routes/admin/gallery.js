const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const { stylist_id, status } = req.query
    let galleries = db.getCollection('galleries').sort((a, b) => a.sort_order - b.sort_order)
    if (stylist_id) galleries = galleries.filter(g => g.stylist_id === Number(stylist_id))
    if (status !== undefined && status !== '') galleries = galleries.filter(g => g.status === Number(status))
    success(res, galleries)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', adminAuth, async (req, res) => {
  try {
    const { title, image, stylist_id, stylist_name, desc, steps, sort_order, status } = req.body
    if (!title || !image) return fail(res, '标题和图片不能为空')
    let finalStylistName = stylist_name || ''
    if (stylist_id && !finalStylistName) {
      const stylist = db.findById('stylists', stylist_id)
      if (stylist) finalStylistName = stylist.name
    }
    const gallery = db.create('galleries', {
      title, image, stylist_id: stylist_id || 0, stylist_name: finalStylistName,
      desc: desc || '', steps: steps || [], likes: 0,
      sort_order: sort_order || 0, status: status !== undefined ? status : 1
    })
    success(res, gallery)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const gallery = db.findById('galleries', req.params.id)
    if (!gallery) return fail(res, '作品不存在')
    const { title, image, stylist_id, stylist_name, desc, steps, sort_order, status } = req.body
    const updates = {}
    if (title !== undefined) updates.title = title
    if (image !== undefined) updates.image = image
    if (stylist_id !== undefined) {
      updates.stylist_id = stylist_id
      if (stylist_id) {
        const stylist = db.findById('stylists', stylist_id)
        if (stylist) updates.stylist_name = stylist.name
      }
    }
    if (stylist_name !== undefined) updates.stylist_name = stylist_name
    if (desc !== undefined) updates.desc = desc
    if (steps !== undefined) updates.steps = steps
    if (sort_order !== undefined) updates.sort_order = sort_order
    if (status !== undefined) updates.status = status
    db.update('galleries', gallery.id, updates)
    success(res, db.findById('galleries', gallery.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/toggle', adminAuth, async (req, res) => {
  try {
    const gallery = db.findById('galleries', req.params.id)
    if (!gallery) return fail(res, '作品不存在')
    db.update('galleries', gallery.id, { status: gallery.status === 1 ? 0 : 1 })
    success(res, db.findById('galleries', gallery.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/batch/sort', adminAuth, async (req, res) => {
  try {
    const { items } = req.body
    if (!items || !Array.isArray(items)) return fail(res, '参数格式错误')
    for (const item of items) {
      const gallery = db.findById('galleries', item.id)
      if (gallery) db.update('galleries', gallery.id, { sort_order: item.sort_order })
    }
    success(res, null, '排序更新成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const gallery = db.findById('galleries', req.params.id)
    if (!gallery) return fail(res, '作品不存在')
    db.remove('galleries', gallery.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router