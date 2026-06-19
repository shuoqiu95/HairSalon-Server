require('dotenv').config()
const { Sequelize, DataTypes } = require('sequelize')
const config = require('../config/database')

const env = process.env.NODE_ENV || 'development'
const dbConfig = config[env]

const sequelizeOptions = {
  host: dbConfig.host,
  port: dbConfig.port,
  dialect: dbConfig.dialect,
  timezone: dbConfig.timezone,
  logging: dbConfig.logging,
  define: dbConfig.define
}

if (dbConfig.storage) {
  sequelizeOptions.storage = dbConfig.storage
}

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  sequelizeOptions
)

const db = {}

db.Sequelize = Sequelize
db.sequelize = sequelize

db.User = require('./User')(sequelize, DataTypes)
db.Store = require('./Store')(sequelize, DataTypes)
db.Service = require('./Service')(sequelize, DataTypes)
db.Stylist = require('./Stylist')(sequelize, DataTypes)
db.Product = require('./Product')(sequelize, DataTypes)
db.Gallery = require('./Gallery')(sequelize, DataTypes)
db.Banner = require('./Banner')(sequelize, DataTypes)
db.Appointment = require('./Appointment')(sequelize, DataTypes)
db.Order = require('./Order')(sequelize, DataTypes)
db.Cart = require('./Cart')(sequelize, DataTypes)
db.Coupon = require('./Coupon')(sequelize, DataTypes)
db.Card = require('./Card')(sequelize, DataTypes)
db.Record = require('./Record')(sequelize, DataTypes)
db.Favorite = require('./Favorite')(sequelize, DataTypes)

db.Store.hasMany(db.Stylist, { foreignKey: 'store_id', as: 'stylists' })
db.Stylist.belongsTo(db.Store, { foreignKey: 'store_id', as: 'store' })

db.User.hasMany(db.Appointment, { foreignKey: 'user_id', as: 'appointments' })
db.Appointment.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' })

db.User.hasMany(db.Order, { foreignKey: 'user_id', as: 'orders' })
db.Order.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' })

db.User.hasMany(db.Cart, { foreignKey: 'user_id', as: 'carts' })
db.Cart.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' })

db.User.hasMany(db.Coupon, { foreignKey: 'user_id', as: 'coupons' })
db.Coupon.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' })

db.User.hasMany(db.Card, { foreignKey: 'user_id', as: 'cards' })
db.Card.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' })

db.User.hasMany(db.Record, { foreignKey: 'user_id', as: 'records' })
db.Record.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' })

db.User.hasMany(db.Favorite, { foreignKey: 'user_id', as: 'favorites' })
db.Favorite.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' })

module.exports = db