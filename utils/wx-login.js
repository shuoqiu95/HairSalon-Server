const axios = require('axios')
const wxConfig = require('../config/wx')

async function code2Session(code) {
  const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${wxConfig.appId}&secret=${wxConfig.appSecret}&js_code=${code}&grant_type=authorization_code`
  try {
    const res = await axios.get(url)
    return res.data
  } catch (err) {
    console.error('微信登录失败:', err.message)
    return null
  }
}

module.exports = { code2Session }