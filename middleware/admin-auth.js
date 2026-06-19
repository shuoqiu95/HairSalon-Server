const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET || 'naisi_hairsalon_jwt_secret_2026'

module.exports = function (req, res, next) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, msg: '请先登录管理后台' })
  }
  const token = auth.slice(7)
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    if (decoded.role !== 'admin' && decoded.role !== 'super_admin') {
      return res.status(403).json({ code: 403, msg: '无管理权限' })
    }
    req.admin = decoded
    next()
  } catch (err) {
    return res.status(401).json({ code: 401, msg: '登录已过期，请重新登录' })
  }
}