require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const fileUpload = require('express-fileupload')
const routes = require('./routes')
const { notFound, errorHandler } = require('./middleware/error')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const ms = Date.now() - start
    const writeMethods = ['POST', 'PUT', 'PATCH', 'DELETE']
    if (writeMethods.includes(req.method)) {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`)
      if (req.body && Object.keys(req.body).length) {
        const bodyCopy = { ...req.body }
        if (bodyCopy.password) bodyCopy.password = '***'
        console.log('  Body:', JSON.stringify(bodyCopy).slice(0, 200))
      }
    }
  })
  next()
})

app.use(fileUpload({
  limits: { fileSize: 5 * 1024 * 1024 },
  abortOnLimit: true,
  responseOnLimit: '{"code":-1,"msg":"文件大小不能超过5MB"}'
}))

app.use('/images', express.static(path.join(__dirname, 'public', 'images')))

app.use('/api', routes)

const adminDistPath = path.join(__dirname, 'admin', 'dist')
app.use('/admin', express.static(adminDistPath))
app.get('/admin/**', (req, res) => {
  res.sendFile(path.join(adminDistPath, 'index.html'))
})

app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`奈丝Hair Salon服务已启动: http://localhost:${PORT}`)
  console.log(`管理后台: http://localhost:${PORT}/admin`)
  console.log(`API文档: http://localhost:${PORT}/api`)
})