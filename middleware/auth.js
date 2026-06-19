const jwt = require('jsonwebtoken')
const { JWT_SECRET } = process.env

module.exports = function (req, res, next) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, msg: '请先登录' })
  }
  const token = auth.slice(7)
  try {
    const decoded = jwt.verify(token, JWT_SECRET || 'naisi_hairsalon_jwt_secret_2026')
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ code: 401, msg: '登录已过期，请重新登录' })
  }
}