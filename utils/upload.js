const fs = require('fs')
const path = require('path')

const UPLOAD_DIR = path.join(__dirname, '..', 'public', 'images')

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true })
  }
}

function saveFile(file) {
  ensureUploadDir()
  const ext = path.extname(file.originalname || file.name || '.png')
  const filename = Date.now() + '_' + Math.random().toString(36).slice(2, 8) + ext
  const filepath = path.join(UPLOAD_DIR, filename)

  if (file.buffer) {
    fs.writeFileSync(filepath, file.buffer)
  } else if (file.path) {
    fs.copyFileSync(file.path, filepath)
  }

  return '/images/' + filename
}

function deleteFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/images/')) return
  const filepath = path.join(__dirname, '..', 'public', imageUrl)
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath)
  }
}

module.exports = { saveFile, deleteFile, UPLOAD_DIR }