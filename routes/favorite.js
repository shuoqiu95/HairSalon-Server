const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

router.get('/', auth, async (req, res) => {
  try {
    const { type } = req.query
    let favorites = db.findWhere('favorites', f => f.user_id === req.user.id)
      .sort((a, b) => b.id - a.id)
    if (type) favorites = favorites.filter(f => f.type === type)
    success(res, favorites)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/add', auth, async (req, res) => {
  try {
    const { target_id, type, name, image, price } = req.body
    if (!target_id) return fail(res, '目标ID不能为空')

    const exist = db.findOne('favorites', f => f.user_id === req.user.id && f.target_id === Number(target_id) && f.type === (type || 'product'))
    if (exist) return fail(res, '已收藏')

    const favorite = db.create('favorites', {
      user_id: req.user.id,
      target_id: Number(target_id),
      type: type || 'product',
      name: name || '',
      image: image || '',
      price: price || 0
    })
    success(res, favorite)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', auth, async (req, res) => {
  try {
    const { target_id, type, name, image, price } = req.body
    if (!target_id) return fail(res, '目标ID不能为空')

    const exist = db.findOne('favorites', f => f.user_id === req.user.id && f.target_id === Number(target_id) && f.type === (type || 'product'))
    if (exist) return success(res, exist)

    const favorite = db.create('favorites', {
      user_id: req.user.id,
      target_id: Number(target_id),
      type: type || 'product',
      name: name || '',
      image: image || '',
      price: price || 0
    })
    success(res, favorite)
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params
    const favorite = db.findOne('favorites', f => {
      return (f.id === Number(id) || f.target_id === Number(id)) && f.user_id === req.user.id
    })
    if (!favorite) return fail(res, '收藏不存在')
    db.remove('favorites', favorite.id)
    success(res, null, '取消收藏成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/check', auth, async (req, res) => {
  try {
    const { target_id, type } = req.query
    if (!target_id) return fail(res, '目标ID不能为空')

    const exist = db.findOne('favorites', f => f.user_id === req.user.id && f.target_id === Number(target_id) && f.type === (type || 'product'))
    success(res, { isFavorite: !!exist })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router