const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

router.get('/', auth, async (req, res) => {
  try {
    const cart = db.findWhere('carts', c => c.user_id === req.user.id)
      .sort((a, b) => b.id - a.id)
    success(res, cart)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/add', auth, async (req, res) => {
  try {
    const { product_id, product_name, spec, price, image, count, type } = req.body
    if (!product_id) return fail(res, '商品ID不能为空')

    const product = db.findById('products', Number(product_id))

    let cartItem = db.findOne('carts', c => c.user_id === req.user.id && c.product_id === Number(product_id) && c.spec === (spec || ''))

    if (cartItem) {
      db.update('carts', cartItem.id, { count: cartItem.count + (count || 1) })
      cartItem = db.findById('carts', cartItem.id)
    } else {
      cartItem = db.create('carts', {
        user_id: req.user.id,
        product_id: Number(product_id),
        product_name: product_name || (product ? product.name : ''),
        spec: spec || '',
        price: price || (product ? product.price : 0),
        image: image || (product ? product.image : ''),
        count: count || 1,
        selected: 1,
        type: type || 'product'
      })
    }
    success(res, cartItem)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/update', auth, async (req, res) => {
  try {
    const { id, count, selected } = req.body
    const cartItem = db.findOne('carts', c => c.id === Number(id) && c.user_id === req.user.id)
    if (!cartItem) return fail(res, '购物车项不存在')
    const updates = {}
    if (count !== undefined) updates.count = count
    if (selected !== undefined) updates.selected = selected ? 1 : 0
    db.update('carts', cartItem.id, updates)
    success(res, db.findById('carts', cartItem.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/:id', auth, async (req, res) => {
  try {
    const cartItem = db.findOne('carts', c => c.id === Number(req.params.id) && c.user_id === req.user.id)
    if (!cartItem) return fail(res, '购物车项不存在')
    db.remove('carts', cartItem.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/clear/all', auth, async (req, res) => {
  try {
    const items = db.findWhere('carts', c => c.user_id === req.user.id)
    items.forEach(item => db.remove('carts', item.id))
    success(res, null, '清空成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router