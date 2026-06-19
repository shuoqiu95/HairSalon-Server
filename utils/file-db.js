const fs = require('fs')
const path = require('path')

const DATA_DIR = path.join(__dirname, '..', 'data')
const DATA_FILE = path.join(DATA_DIR, 'hairsalon.json')

let data = null

function loadData() {
  if (data) return data
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8')
      data = JSON.parse(raw)
    } else {
      data = getDefaultData()
      saveData()
    }
  } catch (err) {
    console.error('加载数据失败:', err.message)
    data = getDefaultData()
    saveData()
  }
  return data
}

function saveData() {
  if (!data) return
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true })
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8')
  } catch (err) {
    console.error('保存数据失败:', err.message)
  }
}

function getDefaultData() {
  return {
    users: [
      { id: 1, openid: 'test_user_001', nick_name: '奈丝会员', avatar: '/images/avatar-default.png', phone: '13800138000', gender: '女', level: 'VIP会员', balance: 1280.00, points: 3680, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    banners: [
      { id: 1, image: '/images/banner1.png', title: 'AUTUMN COLLECTION', subtitle: '秋冬造型特辑', link: '', sort_order: 1, status: 1 },
      { id: 2, image: '/images/banner2.png', title: 'NEW ARRIVAL', subtitle: '新品染发系列', link: '', sort_order: 2, status: 1 },
      { id: 3, image: '/images/banner3.png', title: 'VIP EXCLUSIVE', subtitle: '会员专属护理', link: '', sort_order: 3, status: 1 }
    ],
    stores: [
      { id: 1, name: '秀沿路店', address: '浦东新区秀沿路88号', phone: '021-50881234', hours: '10:00-21:00', lat: 31.18, lng: 121.59, images: ['/images/store1.png', '/images/store2.png', '/images/store3.png'], sort_order: 1, status: 1 },
      { id: 2, name: '南京西路店', address: '静安区南京西路1266号', phone: '021-62885678', hours: '10:00-21:00', lat: 31.23, lng: 121.45, images: ['/images/store2.png', '/images/store1.png', '/images/store3.png'], sort_order: 2, status: 1 },
      { id: 3, name: '淮海中路店', address: '黄浦区淮海中路300号', phone: '021-53889012', hours: '10:00-22:00', lat: 31.22, lng: 121.47, images: ['/images/store3.png', '/images/store1.png', '/images/store2.png'], sort_order: 3, status: 1 }
    ],
    services: [
      { id: 1, name: '女士精剪', category: '剪发造型', price: 128, duration: 60, image: '/images/service1.png', desc: '专业发型师根据脸型、发质量身定制剪发方案，打造专属造型。', sort_order: 1, status: 1 },
      { id: 2, name: '短发设计', category: '剪发造型', price: 158, duration: 60, image: '/images/service1.png', desc: '时尚短发设计，打造个性造型。', sort_order: 2, status: 1 },
      { id: 3, name: '男士精剪', category: '剪发造型', price: 88, duration: 45, image: '/images/service1.png', desc: '专业男士剪发，清爽利落。', sort_order: 3, status: 1 },
      { id: 4, name: '儿童理发', category: '剪发造型', price: 68, duration: 30, image: '/images/service1.png', desc: '儿童专属理发服务，温柔呵护。', sort_order: 4, status: 1 },
      { id: 5, name: '冷棕染发', category: '烫染系列', price: 368, duration: 120, image: '/images/service2.png', desc: '采用进口染膏，冷棕色调显白提气色，持久不褪色。', sort_order: 5, status: 1 },
      { id: 6, name: '蜜棕染发', category: '烫染系列', price: 368, duration: 120, image: '/images/service2.png', desc: '温暖蜜棕色调，百搭发色。', sort_order: 6, status: 1 },
      { id: 7, name: '法式烫发', category: '烫染系列', price: 468, duration: 150, image: '/images/service2.png', desc: '法式慵懒卷，自然优雅。', sort_order: 7, status: 1 },
      { id: 8, name: '蛋白矫正', category: '烫染系列', price: 498, duration: 150, image: '/images/service3.png', desc: '进口角蛋白配方，深层修护受损发质，令秀发丝滑如缎。', sort_order: 8, status: 1 },
      { id: 9, name: '深层清洁', category: '头皮护理', price: 198, duration: 60, image: '/images/service4.png', desc: '专业头皮深层清洁，去除多余油脂。', sort_order: 9, status: 1 },
      { id: 10, name: '头皮舒缓', category: '头皮护理', price: 258, duration: 90, image: '/images/service4.png', desc: '专业头皮检测+深层清洁+舒缓护理，还你健康头皮环境。', sort_order: 10, status: 1 },
      { id: 11, name: '防脱护理', category: '头皮护理', price: 328, duration: 90, image: '/images/service4.png', desc: '专业防脱护理，强健发根。', sort_order: 11, status: 1 },
      { id: 12, name: '日式美甲', category: '美甲美睫', price: 168, duration: 60, image: '/images/service4.png', desc: '精致日式美甲，细节之美。', sort_order: 12, status: 1 },
      { id: 13, name: '睫毛嫁接', category: '美甲美睫', price: 198, duration: 45, image: '/images/service4.png', desc: '自然嫁接睫毛，放大双眼。', sort_order: 13, status: 1 }
    ],
    stylists: [
      { id: 1, store_id: 1, name: 'Alex', title: '创意总监', years: 12, rating: 4.9, avatar: '/images/stylist1.png', specialty: '剪发造型', bio: '从业12年，擅长根据脸型设计个性造型，多次获得国内美发大赛金奖。', sort_order: 1, status: 1 },
      { id: 2, store_id: 1, name: 'Luna', title: '资深设计师', years: 8, rating: 4.8, avatar: '/images/stylist2.png', specialty: '短发设计', bio: '专注短发造型8年，打造干练时尚的都市女性形象。', sort_order: 2, status: 1 },
      { id: 3, store_id: 2, name: 'Kevin', title: '技术总监', years: 10, rating: 4.9, avatar: '/images/stylist3.png', specialty: '烫染技术', bio: '烫染技术专家，精通各类染发配方与烫发工艺。', sort_order: 3, status: 1 },
      { id: 4, store_id: 3, name: 'Mia', title: '色彩专家', years: 6, rating: 4.7, avatar: '/images/stylist4.png', specialty: '色彩设计', bio: '色彩搭配达人，擅长为亚洲肤色定制专属发色。', sort_order: 4, status: 1 }
    ],
    products: [
      { id: 1, name: '丝蕴修护洗发套装', desc: '深层修护受损发质，含氨基酸配方，温和不刺激', price: 168, origin_price: 258, images: ['/images/product1.png'], specs: ['500ml', '300ml'], detail: '丝蕴修护洗发套装，专为受损发质研发。含氨基酸修护配方，深入发丝内部修护受损结构，令秀发恢复柔顺光泽。适合烫染后及日常受损发质使用。', badge: '热销', category: 1, type: 'product', sales: 0, sort_order: 1, status: 1 },
      { id: 2, name: '欧莱雅染发膏冷棕系列', desc: '居家轻松染发，持久不褪色', price: 89, origin_price: 139, images: ['/images/product2.png'], specs: ['自然棕', '冷棕', '蜜棕'], detail: '欧莱雅专业染发膏，采用创新护色科技，居家即可获得沙龙级染发效果。温和配方，不伤头皮，持久显色。', badge: '新品', category: 2, type: 'product', sales: 0, sort_order: 2, status: 1 },
      { id: 3, name: '卡诗神仙发膜精油', desc: '沙龙级深层滋养，修护受损', price: 328, origin_price: 468, images: ['/images/product3.png'], specs: ['100ml', '50ml'], detail: '卡诗神仙发膜精油，法国沙龙级护发品牌，深层滋养修护，一瓶解决干枯毛躁。', badge: '', category: 3, type: 'product', sales: 0, sort_order: 3, status: 1 },
      { id: 4, name: '负离子直发梳', desc: '家用造型神器，轻松打造柔顺直发', price: 199, origin_price: 299, images: ['/images/product4.png'], specs: ['白色', '黑色'], detail: '负离子直发梳，释放百万负离子，抚平毛躁，打造丝滑直发。三档温控，适合不同发质。', badge: '热销', category: 4, type: 'product', sales: 0, sort_order: 4, status: 1 },
      { id: 5, name: '头皮舒缓护理套装', desc: '专业头皮养护，舒缓敏感', price: 258, origin_price: 388, images: ['/images/product5.png'], specs: ['套装'], detail: '专业头皮舒缓护理套装，含洗发水、精华液、舒缓喷雾三件套。温和配方，舒缓头皮不适。', badge: '', category: 5, type: 'product', sales: 0, sort_order: 5, status: 1 },
      { id: 6, name: '奈丝会员限定礼盒', desc: '精选洗护四件套，会员专属', price: 599, origin_price: 888, images: ['/images/product6.png'], specs: ['礼盒装'], detail: '奈丝会员限定礼盒，内含洗发水、发膜、精油、造型喷雾四件套。高端礼盒包装，送礼自用皆宜。', badge: '限定', category: 6, type: 'product', sales: 0, sort_order: 6, status: 1 },
      { id: 7, name: '烫染套餐', desc: '染发+深层护理，一站式焕新', price: 568, origin_price: 768, images: ['/images/package1.png'], specs: ['标准套餐', '升级套餐'], detail: '烫染套餐包含专业染发服务+深层护理服务，由资深发型师操作，全程约2.5小时。', badge: '', category: 5, type: 'package', sales: 0, sort_order: 7, status: 1 },
      { id: 8, name: '蛋白矫正套餐', desc: '角蛋白矫正+养护，丝滑如缎', price: 798, origin_price: 998, images: ['/images/package2.png'], specs: ['标准套餐'], detail: '蛋白矫正套餐，采用进口角蛋白配方，深层修护受损发质，令秀发丝滑如缎。', badge: '', category: 5, type: 'package', sales: 0, sort_order: 8, status: 1 },
      { id: 9, name: '头皮养护套餐', desc: '深层清洁+舒缓护理，头皮健康', price: 398, origin_price: 568, images: ['/images/package3.png'], specs: ['标准套餐'], detail: '头皮养护套餐，专业头皮检测+深层清洁+舒缓护理，还你健康头皮环境。', badge: '', category: 5, type: 'package', sales: 0, sort_order: 9, status: 1 }
    ],
    galleries: [
      { id: 1, title: '法式慵懒卷', image: '/images/gallery1.png', stylist_id: 1, stylist_name: 'Alex', desc: '自然慵懒的法式卷发，适合圆脸和方脸型，修饰脸型的同时增添温柔气质。', steps: ['1. 洗发后用毛巾吸干水分', '2. 使用卷发棒从发尾开始卷起', '3. 保持5-8秒后松开', '4. 用手指轻轻拨散卷度', '5. 喷上定型喷雾'], likes: 0, sort_order: 1, status: 1 },
      { id: 2, title: '质感短发', image: '/images/gallery2.png', stylist_id: 2, stylist_name: 'Luna', desc: '干练利落的质感短发，层次分明，适合追求时尚感的都市女性。', steps: ['1. 洗发后吹至8成干', '2. 用圆梳吹出发根蓬松感', '3. 发尾用直板夹内扣', '4. 涂抹造型膏定型'], likes: 0, sort_order: 2, status: 1 },
      { id: 3, title: '蜜棕染发', image: '/images/gallery3.png', stylist_id: 4, stylist_name: 'Mia', desc: '温暖蜜棕色调，显白提气色，适合亚洲人肤色的百搭发色。', steps: ['1. 头皮隔离保护', '2. 调配染发膏', '3. 均匀涂抹于发丝', '4. 等待30-40分钟', '5. 冲洗并做发膜护理'], likes: 0, sort_order: 3, status: 1 },
      { id: 4, title: '空气刘海', image: '/images/gallery4.png', stylist_id: 3, stylist_name: 'Kevin', desc: '轻薄透气的空气刘海，修饰额头和脸型，减龄又甜美。', steps: ['1. 分出刘海区域', '2. 喷湿后用圆梳向内卷', '3. 吹风机热风定型', '4. 冷风冷却固定', '5. 轻轻拨散'], likes: 0, sort_order: 4, status: 1 }
    ],
    appointments: [],
    orders: [],
    carts: [],
    coupons: [
      { id: 1, user_id: 1, type: '满减', value: '满300减50', discount: 50, min_spend: 300, expire: '2026.07.31', used: 0, expired: 0 },
      { id: 2, user_id: 1, type: '烫染', value: '烫染8折券', discount: 0.8, min_spend: 0, expire: '2026.08.31', used: 0, expired: 0 },
      { id: 3, user_id: 1, type: '护理', value: '免费头皮护理', discount: 258, min_spend: 0, expire: '2026.06.30', used: 0, expired: 0 },
      { id: 4, user_id: 1, type: '满减', value: '满500减100', discount: 100, min_spend: 500, expire: '2026.05.31', used: 1, expired: 0 },
      { id: 5, user_id: 1, type: '剪发', value: '精剪5折券', discount: 0.5, min_spend: 0, expire: '2026.04.30', used: 0, expired: 1 }
    ],
    cards: [
      { id: 1, user_id: 1, name: '烫染护理卡', remain: 3, total: 5, expire: '2026.12.31', image: '/images/package1.png' },
      { id: 2, user_id: 1, name: '头皮养护卡', remain: 1, total: 3, expire: '2026.09.30', image: '/images/package3.png' }
    ],
    records: [
      { id: 1, user_id: 1, type: '消费', name: '女士精剪', amount: -128, date: '2026-06-10', store: '秀沿路店' },
      { id: 2, user_id: 1, type: '充值', name: '会员充值', amount: 1000, date: '2026-06-01', store: '' },
      { id: 3, user_id: 1, type: '消费', name: '冷棕染发', amount: -368, date: '2026-05-28', store: '南京西路店' },
      { id: 4, user_id: 1, type: '消费', name: '洗发套装', amount: -168, date: '2026-05-15', store: '' },
      { id: 5, user_id: 1, type: '赠送', name: '新会员积分', amount: 500, date: '2026-05-01', store: '' }
    ],
    admins: [
      { id: 1, username: 'admin', password: 'e10adc3949ba59abbe56e057f20f883e', name: '超级管理员', role: 'super_admin', avatar: '', status: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    favorites: [],
    nextIds: {
      users: 2, banners: 4, stores: 4, services: 14, stylists: 5,
      products: 10, galleries: 5, appointments: 1, orders: 1,
      carts: 1, coupons: 6, cards: 3, records: 6, favorites: 1, admins: 2,
      schedules: 1, coupon_templates: 1, card_templates: 1, settings: 1
    }
  }
}

function getCollection(name) {
  const d = loadData()
  if (!d[name]) d[name] = []
  return d[name]
}

function getNextId(name) {
  const d = loadData()
  if (!d.nextIds) d.nextIds = {}
  if (!d.nextIds[name]) d.nextIds[name] = 1
  const id = d.nextIds[name]
  d.nextIds[name] = id + 1
  saveData()
  return id
}

function findById(name, id) {
  const collection = getCollection(name)
  return collection.find(item => item.id === Number(id)) || null
}

function findWhere(name, predicate) {
  const collection = getCollection(name)
  return collection.filter(predicate)
}

function findOne(name, predicate) {
  const collection = getCollection(name)
  return collection.find(predicate) || null
}

function create(name, item) {
  const collection = getCollection(name)
  if (!item.id) item.id = getNextId(name)
  const now = new Date().toISOString()
  item.created_at = now
  item.updated_at = now
  collection.push(item)
  saveData()
  return item
}

function update(name, id, updates) {
  const collection = getCollection(name)
  const item = collection.find(i => i.id === Number(id))
  if (!item) return null
  Object.assign(item, updates, { updated_at: new Date().toISOString() })
  saveData()
  return item
}

function remove(name, id) {
  let collection = getCollection(name)
  const index = collection.findIndex(i => i.id === Number(id))
  if (index === -1) return false
  collection.splice(index, 1)
  saveData()
  return true
}

function count(name, predicate) {
  const collection = getCollection(name)
  if (predicate) return collection.filter(predicate).length
  return collection.length
}

function resetData() {
  data = null
  if (fs.existsSync(DATA_FILE)) {
    fs.unlinkSync(DATA_FILE)
  }
  loadData()
}

module.exports = {
  loadData, saveData, getCollection, getNextId,
  findById, findWhere, findOne, create, update, remove, count, resetData
}