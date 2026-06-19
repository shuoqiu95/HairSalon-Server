const express = require('express')
const router = express.Router()
const db = require('../../utils/file-db')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')

const JWT_SECRET = process.env.JWT_SECRET || 'naisi_hairsalon_jwt_secret_2026'

function md5(str) {
  return crypto.createHash('md5').update(str).digest('hex')
}

router.get('/', adminAuth, async (req, res) => {
  try {
    let config = db.findOne('settings', s => s.key === 'shop_info')
    if (!config) {
      config = { shop_name: '', phone: '', address: '', business_hours: '', description: '', logo: '' }
    }
    success(res, config)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/', adminAuth, async (req, res) => {
  try {
    const { shop_name, phone, address, business_hours, description, logo } = req.body
    let config = db.findOne('settings', s => s.key === 'shop_info')
    const updates = { key: 'shop_info' }
    if (shop_name !== undefined) updates.shop_name = shop_name
    if (phone !== undefined) updates.phone = phone
    if (address !== undefined) updates.address = address
    if (business_hours !== undefined) updates.business_hours = business_hours
    if (description !== undefined) updates.description = description
    if (logo !== undefined) updates.logo = logo

    if (!config) {
      config = db.create('settings', updates)
    } else {
      db.update('settings', config.id, updates)
      config = db.findById('settings', config.id)
    }
    success(res, config)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/change-password', adminAuth, async (req, res) => {
  try {
    const { old_password, new_password } = req.body
    if (!old_password || !new_password) return fail(res, '旧密码和新密码不能为空')
    if (new_password.length < 6) return fail(res, '新密码至少6位')

    const admin = db.findById('admins', req.admin.id)
    if (!admin) return fail(res, '管理员不存在')
    if (admin.password !== md5(old_password)) return fail(res, '旧密码错误')

    db.update('admins', admin.id, { password: md5(new_password) })
    success(res, null, '密码修改成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/admins', adminAuth, async (req, res) => {
  try {
    const currentAdmin = db.findById('admins', req.admin.id)
    if (currentAdmin.role !== 'super_admin') return fail(res, '无权限', 403)

    const admins = db.getCollection('admins')
      .sort((a, b) => b.id - a.id)
      .map(a => {
        const { password, ...info } = a
        return info
      })
    success(res, admins)
  } catch (err) {
    fail(res, err.message)
  }
})

router.post('/admins', adminAuth, async (req, res) => {
  try {
    const currentAdmin = db.findById('admins', req.admin.id)
    if (currentAdmin.role !== 'super_admin') return fail(res, '无权限', 403)

    const { username, password, name, role, avatar } = req.body
    if (!username || !password || !name) return fail(res, '用户名、密码、姓名不能为空')
    if (password.length < 6) return fail(res, '密码至少6位')

    const exist = db.findOne('admins', a => a.username === username)
    if (exist) return fail(res, '用户名已存在')

    const admin = db.create('admins', {
      username,
      password: md5(password),
      name,
      role: role || 'admin',
      avatar: avatar || '',
      status: 1
    })

    const { password: _, ...info } = admin
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/admins/:id', adminAuth, async (req, res) => {
  try {
    const currentAdmin = db.findById('admins', req.admin.id)
    if (currentAdmin.role !== 'super_admin') return fail(res, '无权限', 403)

    const admin = db.findById('admins', req.params.id)
    if (!admin) return fail(res, '管理员不存在')

    const { name, role, avatar, status, password } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (role !== undefined) updates.role = role
    if (avatar !== undefined) updates.avatar = avatar
    if (status !== undefined) updates.status = status
    if (password && password.length >= 6) updates.password = md5(password)

    db.update('admins', admin.id, updates)
    const updated = db.findById('admins', admin.id)
    const { password: _, ...info } = updated
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.delete('/admins/:id', adminAuth, async (req, res) => {
  try {
    const currentAdmin = db.findById('admins', req.admin.id)
    if (currentAdmin.role !== 'super_admin') return fail(res, '无权限', 403)

    const admin = db.findById('admins', req.params.id)
    if (!admin) return fail(res, '管理员不存在')
    if (admin.id === req.admin.id) return fail(res, '不能删除自己')
    if (admin.role === 'super_admin') return fail(res, '不能删除超级管理员')

    db.remove('admins', admin.id)
    success(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/roles', adminAuth, async (req, res) => {
  try {
    const roles = [
      {
        key: 'super_admin',
        name: '超级管理员',
        desc: '拥有所有权限，可管理系统设置',
        permissions: ['dashboard', 'stores', 'services', 'stylists', 'products', 'banners', 'galleries', 'appointments', 'orders', 'users', 'coupons', 'cards', 'records', 'settings']
      },
      {
        key: 'admin',
        name: '管理员',
        desc: '拥有业务管理权限，不可管理系统设置',
        permissions: ['dashboard', 'stores', 'services', 'stylists', 'products', 'banners', 'galleries', 'appointments', 'orders', 'users', 'coupons', 'cards', 'records']
      },
      {
        key: 'operator',
        name: '运营人员',
        desc: '可管理预约、订单、用户',
        permissions: ['dashboard', 'appointments', 'orders', 'users', 'coupons', 'cards', 'records']
      },
      {
        key: 'viewer',
        name: '只读人员',
        desc: '仅可查看数据',
        permissions: ['dashboard']
      }
    ]
    success(res, roles)
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/wx-config', adminAuth, async (req, res) => {
  try {
    const currentAdmin = db.findById('admins', req.admin.id)
    if (currentAdmin.role !== 'super_admin') return fail(res, '无权限', 403)

    let config = db.findOne('settings', s => s.key === 'wx_config')
    if (!config) {
      config = { key: 'wx_config', appid: '', secret: '', mch_id: '', mch_key: '', enabled: false }
    }
    success(res, config)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/wx-config', adminAuth, async (req, res) => {
  try {
    const currentAdmin = db.findById('admins', req.admin.id)
    if (currentAdmin.role !== 'super_admin') return fail(res, '无权限', 403)

    const { appid, secret, mch_id, mch_key, enabled } = req.body
    let config = db.findOne('settings', s => s.key === 'wx_config')
    const updates = { key: 'wx_config' }
    if (appid !== undefined) updates.appid = appid
    if (secret !== undefined) updates.secret = secret
    if (mch_id !== undefined) updates.mch_id = mch_id
    if (mch_key !== undefined) updates.mch_key = mch_key
    if (enabled !== undefined) updates.enabled = enabled

    if (!config) {
      config = db.create('settings', updates)
    } else {
      db.update('settings', config.id, updates)
      config = db.findById('settings', config.id)
    }
    success(res, config)
  } catch (err) {
    fail(res, err.message)
  }
})

router.get('/system-info', adminAuth, async (req, res) => {
  try {
    const currentAdmin = db.findById('admins', req.admin.id)
    if (currentAdmin.role !== 'super_admin') return fail(res, '无权限', 403)

    success(res, {
      version: '2.0.0',
      nodeVersion: process.version,
      platform: process.platform,
      uptime: Math.floor(process.uptime()),
      memoryUsage: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
      collections: Object.keys(db.loadData()).filter(k => k !== 'nextIds').map(k => ({
        name: k,
        count: db.count(k)
      }))
    })
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router