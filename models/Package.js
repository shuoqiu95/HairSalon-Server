module.exports = (sequelize, DataTypes) => {
  const Package = sequelize.define('Package', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '套餐名称'
    },
    desc: {
      type: DataTypes.STRING(500),
      defaultValue: '',
      comment: '简述'
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: '售价'
    },
    origin_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      comment: '原价'
    },
    images: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: '套餐图片'
    },
    specs: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: '规格列表'
    },
    detail: {
      type: DataTypes.TEXT,
      defaultValue: '',
      comment: '详情'
    },
    category: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '分类ID'
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '排序'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态 1上架 0下架'
    }
  }, {
    tableName: 'packages'
  })

  return Package
}