const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const banners = db.getCollection('banners').sort((a, b) => a.sort_order - b.sort_order)
    success(res, banners)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', adminAuth, async (req, res) => {
  try {
    const { image, title, subtitle, link, sort_order, status } = req.body
    if (!image) return fail(res, '图片不能为空')
    const banner = db.create('banners', {
      image, title: title || '', subtitle: subtitle || '',
      link: link || '', sort_order: sort_order || 0, status: status !== undefined ? status : 1
    })
    success(res, banner)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const banner = db.findById('banners', req.params.id)
    if (!banner) return fail(res, '轮播图不存在')
    const { image, title, subtitle, link, sort_order, status } = req.body
    const updates = {}
    if (image !== undefined) updates.image = image
    if (title !== undefined) updates.title = title
    if (subtitle !== undefined) updates.subtitle = subtitle
    if (link !== undefined) updates.link = link
    if (sort_order !== undefined) updates.sort_order = sort_order
    if (status !== undefined) updates.status = status
    db.update('banners', banner.id, updates)
    success(res, db.findById('banners', banner.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/toggle', adminAuth, async (req, res) => {
  try {
    const banner = db.findById('banners', req.params.id)
    if (!banner) return fail(res, '轮播图不存在')
    db.update('banners', banner.id, { status: banner.status === 1 ? 0 : 1 })
    success(res, db.findById('banners', banner.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/batch/sort', adminAuth, async (req, res) => {
  try {
    const { items } = req.body
    if (!items || !Array.isArray(items)) return fail(res, '参数格式错误')
    for (const item of items) {
      const banner = db.findById('banners', item.id)
      if (banner) db.update('banners', banner.id, { sort_order: item.sort_order })
    }
    success(res, null, '排序更新成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const banner = db.findById('banners', req.params.id)
    if (!banner) return fail(res, '轮播图不存在')
    db.remove('banners', banner.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router