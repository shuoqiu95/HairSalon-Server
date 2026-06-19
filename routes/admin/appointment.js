const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail, paginate } = require('../../utils/response')

router.get('/', adminAuth, async (req, res) => {
  try {
    const { status, date, stylist_id, page = 1, pageSize = 20 } = req.query
    let appointments = db.getCollection('appointments').sort((a, b) => b.id - a.id)
    if (status) appointments = appointments.filter(a => a.status === status)
    if (date) appointments = appointments.filter(a => a.date === date)
    if (stylist_id) appointments = appointments.filter(a => a.stylist_id === Number(stylist_id))
    appointments = appointments.map(a => {
      const user = db.findById('users', a.user_id)
      const stylist = db.findById('stylists', a.stylist_id)
      const store = db.findById('stores', a.store_id)
      return {
        ...a,
        user_name: user ? user.nick_name : '',
        user_phone: user ? user.phone : '',
        stylist_name: stylist ? stylist.name : '',
        store_name: store ? store.name : ''
      }
    })
    const total = appointments.length
    const start = (page - 1) * pageSize
    const list = appointments.slice(start, start + Number(pageSize))
    paginate(res, { rows: list, count: total, page, pageSize })
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/schedule', adminAuth, async (req, res) => {
  try {
    const { store_id, date } = req.query
    if (!date) return fail(res, '日期不能为空')

    let stylists = db.findWhere('stylists', s => s.status === 1)
    if (store_id) stylists = stylists.filter(s => s.store_id === Number(store_id))

    const schedules = db.findWhere('schedules', sc => sc.date === date)
    const timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00']

    const result = stylists.map(stylist => {
      const schedule = schedules.find(sc => sc.stylist_id === stylist.id)
      const dayAppointments = db.findWhere('appointments', a =>
        a.stylist_id === stylist.id && a.date === date && a.status !== 'cancelled'
      )
      const bookedSlots = dayAppointments.map(a => a.time)
      const store = db.findById('stores', stylist.store_id)

      return {
        stylist_id: stylist.id,
        stylist_name: stylist.name,
        store_name: store ? store.name : '',
        date,
        working: schedule ? schedule.working : true,
        time_slots: timeSlots.map(t => ({
          time: t,
          available: schedule ? (schedule.working && !bookedSlots.includes(t)) : !bookedSlots.includes(t),
          appointment: dayAppointments.find(a => a.time === t) || null
        }))
      }
    })

    success(res, result)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/schedule', adminAuth, async (req, res) => {
  try {
    const { stylist_id, date, working, off_slots } = req.body
    if (!stylist_id || !date) return fail(res, '发型师ID和日期不能为空')

    let schedule = db.findOne('schedules', sc => sc.stylist_id === Number(stylist_id) && sc.date === date)
    if (!schedule) {
      schedule = db.create('schedules', {
        stylist_id: Number(stylist_id),
        date,
        working: working !== undefined ? working : true,
        off_slots: off_slots || []
      })
    } else {
      const updates = {}
      if (working !== undefined) updates.working = working
      if (off_slots !== undefined) updates.off_slots = off_slots
      db.update('schedules', schedule.id, updates)
      schedule = db.findById('schedules', schedule.id)
    }
    success(res, schedule)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/confirm', adminAuth, async (req, res) => {
  try {
    const appointment = db.findById('appointments', req.params.id)
    if (!appointment) return fail(res, '预约不存在')
    if (appointment.status !== 'pending') return fail(res, '只能确认待处理的预约')
    db.update('appointments', appointment.id, { status: 'confirmed' })
    success(res, db.findById('appointments', appointment.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/complete', adminAuth, async (req, res) => {
  try {
    const appointment = db.findById('appointments', req.params.id)
    if (!appointment) return fail(res, '预约不存在')
    if (appointment.status !== 'confirmed' && appointment.status !== 'pending') return fail(res, '只能完成已确认的预约')
    db.update('appointments', appointment.id, { status: 'completed' })
    success(res, db.findById('appointments', appointment.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id/cancel', adminAuth, async (req, res) => {
  try {
    const appointment = db.findById('appointments', req.params.id)
    if (!appointment) return fail(res, '预约不存在')
    if (appointment.status === 'completed' || appointment.status === 'cancelled') return fail(res, '不能取消已完成/已取消的预约')
    const { reason } = req.body
    db.update('appointments', appointment.id, { status: 'cancelled', cancel_reason: reason || '' })
    success(res, db.findById('appointments', appointment.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const appointment = db.findById('appointments', req.params.id)
    if (!appointment) return fail(res, '预约不存在')
    const { status } = req.body
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled']
    if (!validStatuses.includes(status)) return fail(res, '无效的预约状态')
    db.update('appointments', appointment.id, { status })
    success(res, db.findById('appointments', appointment.id))
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/:id', adminAuth, async (req, res) => {
  try {
    const appointment = db.findById('appointments', req.params.id)
    if (!appointment) return fail(res, '预约不存在')
    const user = db.findById('users', appointment.user_id)
    const stylist = db.findById('stylists', appointment.stylist_id)
    const store = db.findById('stores', appointment.store_id)
    success(res, {
      ...appointment,
      user_name: user ? user.nick_name : '',
      user_phone: user ? user.phone : '',
      stylist_name: stylist ? stylist.name : '',
      store_name: store ? store.name : ''
    })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router