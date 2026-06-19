const express = require('express')
const router = express.Router()
const fs = require('fs')
const path = require('path')
const auth = require('../middleware/auth')
const { success, fail } = require('../utils/response')
const { UPLOAD_DIR } = require('../utils/upload')

router.post('/', auth, async (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return fail(res, '请选择要上传的文件')
    }

    const file = req.files.file
    const ext = path.extname(file.name).toLowerCase()
    const allowedExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
    if (!allowedExts.includes(ext)) return fail(res, '只支持jpg/png/gif/webp格式')

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true })
    }

    const filename = Date.now() + '_' + Math.random().toString(36).slice(2, 8) + ext
    const filepath = path.join(UPLOAD_DIR, filename)

    await file.mv(filepath)

    success(res, { url: '/images/' + filename, filename })
  } catch (err) {
    fail(res, err.message, 500)
  }
})

module.exports = router