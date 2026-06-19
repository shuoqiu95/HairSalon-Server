const express = require('express')
const router = express.Router()
const db = require('../utils/file-db')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')

router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query
    let appointments = db.findWhere('appointments', a => a.user_id === req.user.id)
      .sort((a, b) => b.id - a.id)
    if (status) appointments = appointments.filter(a => a.status === status)
    success(res, appointments)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/', auth, async (req, res) => {
  try {
    const { store_id, store_name, stylist_id, stylist_name, service_id, service_name, service_price, date, time, remark } = req.body
    if (!store_id || !service_id || !date || !time) {
      return fail(res, '缺少必要参数')
    }

    const store = db.findById('stores', Number(store_id))
    const service = db.findById('services', Number(service_id))
    const stylist = stylist_id ? db.findById('stylists', Number(stylist_id)) : null

    const appointment = db.create('appointments', {
      user_id: req.user.id,
      store_id: Number(store_id),
      store_name: store_name || (store ? store.name : ''),
      stylist_id: stylist_id ? Number(stylist_id) : 0,
      stylist_name: stylist_name || (stylist ? stylist.name : ''),
      service_id: Number(service_id),
      service_name: service_name || (service ? service.name : ''),
      service_price: service_price || (service ? service.price : 0),
      date,
      time,
      status: 'pending',
      remark: remark || ''
    })

    db.create('records', {
      user_id: req.user.id,
      type: '预约',
      name: `${service_name || (service ? service.name : '')} - ${date}`,
      amount: 0,
      date: date,
      store: store_name || (store ? store.name : '')
    })

    success(res, appointment)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const appointment = db.findOne('appointments', a => a.id === Number(req.params.id) && a.user_id === req.user.id)
    if (!appointment) return fail(res, '预约不存在')
    if (appointment.status !== 'pending' && appointment.status !== 'confirmed') return fail(res, '只能取消待确认的预约')
    db.update('appointments', appointment.id, { status: 'cancelled' })
    db.create('records', {
      user_id: req.user.id,
      type: '取消',
      name: `取消预约 - ${appointment.service_name}`,
      amount: 0,
      date: new Date().toISOString().slice(0, 10),
      store: appointment.store_name || ''
    })
    success(res, db.findById('appointments', appointment.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', auth, async (req, res) => {
  try {
    const appointment = db.findOne('appointments', a => a.id === Number(req.params.id) && a.user_id === req.user.id)
    if (!appointment) return fail(res, '预约不存在')
    success(res, appointment)
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router