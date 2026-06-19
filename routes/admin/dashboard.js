const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')

function getDateRange(days) {
  const dates = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dates.push(d.toISOString().slice(0, 10))
  }
  return dates
}

router.get('/', adminAuth, async (req, res) => {
  try {
    const totalUsers = db.count('users')
    const totalOrders = db.count('orders')
    const totalAppointments = db.count('appointments')
    const totalProducts = db.count('products', p => p.status === 1)
    const totalServices = db.count('services', s => s.status === 1)
    const totalStylists = db.count('stylists', s => s.status === 1)
    const totalStores = db.count('stores', s => s.status === 1)

    const today = new Date().toISOString().slice(0, 10)
    const todayOrders = db.findWhere('orders', o => o.created_at && o.created_at.startsWith(today))
    const todayAppointments = db.findWhere('appointments', a => a.date === today)
    const todayRevenue = todayOrders.filter(o => o.status === 'paid' || o.status === 'completed').reduce((sum, o) => sum + (o.actual || 0), 0)

    const pendingOrders = db.count('orders', o => o.status === 'pending')
    const paidOrders = db.count('orders', o => o.status === 'paid')
    const shippedOrders = db.count('orders', o => o.status === 'shipped')
    const pendingAppointments = db.count('appointments', a => a.status === 'pending')
    const confirmedAppointments = db.count('appointments', a => a.status === 'confirmed')

    const completedOrders = db.findWhere('orders', o => o.status === 'paid' || o.status === 'completed')
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.actual || 0), 0)

    const dates7 = getDateRange(7)
    const dates30 = getDateRange(30)

    const revenueTrend7 = dates7.map(date => {
      const dayOrders = db.findWhere('orders', o => o.created_at && o.created_at.startsWith(date) && (o.status === 'paid' || o.status === 'completed'))
      return { date, revenue: dayOrders.reduce((sum, o) => sum + (o.actual || 0), 0), count: dayOrders.length }
    })

    const userGrowth7 = dates7.map(date => {
      const dayUsers = db.findWhere('users', u => u.created_at && u.created_at.startsWith(date))
      return { date, count: dayUsers.length }
    })

    const appointmentTrend7 = dates7.map(date => {
      const dayAppts = db.findWhere('appointments', a => a.date === date)
      return { date, count: dayAppts.length, completed: dayAppts.filter(a => a.status === 'completed').length }
    })

    const revenueTrend30 = dates30.map(date => {
      const dayOrders = db.findWhere('orders', o => o.created_at && o.created_at.startsWith(date) && (o.status === 'paid' || o.status === 'completed'))
      return { date, revenue: dayOrders.reduce((sum, o) => sum + (o.actual || 0), 0), count: dayOrders.length }
    })

    const userGrowth30 = dates30.map(date => {
      const dayUsers = db.findWhere('users', u => u.created_at && u.created_at.startsWith(date))
      return { date, count: dayUsers.length }
    })

    const recentOrders = db.getCollection('orders')
      .sort((a, b) => b.id - a.id)
      .slice(0, 5)
      .map(o => {
        const user = db.findById('users', o.user_id)
        return { ...o, user_name: user ? user.nick_name : '' }
      })

    const recentAppointments = db.getCollection('appointments')
      .sort((a, b) => b.id - a.id)
      .slice(0, 5)
      .map(a => {
        const user = db.findById('users', a.user_id)
        return { ...a, user_name: user ? user.nick_name : '' }
      })

    const serviceRanking = db.getCollection('services')
      .filter(s => s.status === 1)
      .sort((a, b) => (b.sales || 0) - (a.sales || 0))
      .slice(0, 5)
      .map(s => ({ id: s.id, name: s.name, category: s.category, sales: s.sales || 0 }))

    const stylistRanking = db.getCollection('stylists')
      .filter(s => s.status === 1)
      .sort((a, b) => (b.appointments || 0) - (a.appointments || 0))
      .slice(0, 5)
      .map(s => ({ id: s.id, name: s.name, title: s.title, appointments: s.appointments || 0 }))

    success(res, {
      overview: {
        totalUsers, totalOrders, totalAppointments,
        totalProducts, totalServices, totalStylists, totalStores,
        totalRevenue
      },
      today: {
        orders: todayOrders.length,
        appointments: todayAppointments.length,
        revenue: todayRevenue
      },
      pending: {
        orders: pendingOrders,
        paidOrders,
        shippedOrders,
        appointments: pendingAppointments,
        confirmedAppointments
      },
      trends: {
        revenue7: revenueTrend7,
        userGrowth7,
        appointment7: appointmentTrend7,
        revenue30: revenueTrend30,
        userGrowth30
      },
      recent: {
        orders: recentOrders,
        appointments: recentAppointments
      },
      ranking: {
        services: serviceRanking,
        stylists: stylistRanking
      }
    })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router