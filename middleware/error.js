function notFound(req, res, next) {
  res.status(404).json({ code: 404, msg: '接口不存在' })
}

function errorHandler(err, req, res, next) {
  console.error(err.stack)
  res.status(500).json({ code: 500, msg: '服务器内部错误', error: process.env.NODE_ENV === 'development' ? err.message : undefined })
}

module.exports = { notFound, errorHandler }