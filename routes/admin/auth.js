const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const db = require('../../utils/file-db')
const adminAuth = require('../../middleware/admin-auth')
const { success, fail } = require('../../utils/response')

const JWT_SECRET = process.env.JWT_SECRET || 'naisi_hairsalon_jwt_secret_2026'

function md5(str) {
  return crypto.createHash('md5').update(str).digest('hex')
}

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) return fail(res, '用户名和密码不能为空')

    const admin = db.findOne('admins', a => a.username === username && a.password === md5(password) && a.status === 1)
    if (!admin) return fail(res, '用户名或密码错误')

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    success(res, {
      token,
      adminInfo: {
        id: admin.id,
        username: admin.username,
        name: admin.name,
        role: admin.role,
        avatar: admin.avatar
      }
    })
  } catch (err) {
    fail(res, err.message, 500)
  }
})

router.get('/info', adminAuth, async (req, res) => {
  try {
    const admin = db.findById('admins', req.admin.id)
    if (!admin) return fail(res, '管理员不存在')
    const { password, ...info } = admin
    success(res, info)
  } catch (err) {
    fail(res, err.message)
  }
})

router.put('/password', adminAuth, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body
    if (!oldPassword || !newPassword) return fail(res, '旧密码和新密码不能为空')
    if (newPassword.length < 6) return fail(res, '新密码至少6位')

    const admin = db.findById('admins', req.admin.id)
    if (!admin) return fail(res, '管理员不存在')
    if (admin.password !== md5(oldPassword)) return fail(res, '旧密码错误')

    db.update('admins', admin.id, { password: md5(newPassword) })
    success(res, null, '密码修改成功')
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router