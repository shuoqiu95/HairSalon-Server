const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const db = require('../utils/file-db')
const { success, fail } = require('../utils/response')
const auth = require('../middleware/auth')

const JWT_SECRET = process.env.JWT_SECRET || 'naisi_hairsalon_jwt_secret_2026'

router.post('/login', async (req, res) => {
  try {
    const { code, nickName, avatar, gender } = req.body

    let openid
    if (code && code !== 'test_code') {
      openid = 'wx_' + code
    } else {
      openid = 'test_openid_' + Date.now()
    }

    let user = db.findOne('users', u => u.openid === openid)
    if (!user) {
      user = db.create('users', {
        openid,
        nick_name: nickName || '奈丝会员',
        avatar: avatar || '/images/avatar-default.png',
        phone: '',
        gender: gender || '女',
        level: '普通会员',
        balance: 0,
        points: 0
      })
    } else {
      if (nickName) user.nick_name = nickName
      if (avatar) user.avatar = avatar
      if (gender) user.gender = gender
      db.update('users', user.id, user)
    }

    const token = jwt.sign(
      { id: user.id, openid: user.openid },
      JWT_SECRET,
      { expiresIn: '30d' }
    )

    success(res, { token, userInfo: user })
  } catch (err) {
    fail(res, err.message, 500)
  }
})

router.put('/phone', auth, async (req, res) => {
  try {
    const { phone } = req.body
    if (!phone) return fail(res, '手机号不能为空')
    const user = db.findById('users', req.user.id)
    if (!user) return fail(res, '用户不存在')
    db.update('users', user.id, { phone })
    success(res, db.findById('users', user.id))
  } catch (err) {
    fail(res, err.message)
  }
})

module.exports = router