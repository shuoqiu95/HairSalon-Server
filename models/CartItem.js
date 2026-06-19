module.exports = (sequelize, DataTypes) => {
  const CartItem = sequelize.define('CartItem', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '用户ID'
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '商品ID'
    },
    product_type: {
      type: DataTypes.ENUM('product', 'package'),
      defaultValue: 'product',
      comment: '商品类型'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '商品名称'
    },
    spec: {
      type: DataTypes.STRING(100),
      defaultValue: '',
      comment: '规格'
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: '单价'
    },
    image: {
      type: DataTypes.STRING(500),
      defaultValue: '',
      comment: '图片'
    },
    count: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '数量'
    },
    selected: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '是否选中'
    }
  }, {
    tableName: 'cart_items'
  })

  return CartItem
}