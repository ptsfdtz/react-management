import { createRecords } from './records.js';

export const lowStockThreshold = 5;
export const categories = ['手机', '平板', '电脑', '配件'];
const samples = [
  ['PH-001', '轻羽 Pro', '手机', 3999, 12],
  ['PH-002', '星云 12', '手机', 2899, 4],
  ['TB-001', '云端平板 11', '平板', 2199, 20],
  ['PC-001', '轻行笔记本 14', '电脑', 6199, 0],
  ['AC-001', '无线降噪耳机', '配件', 399, 5],
  ['AC-002', '双口旅行充电器', '配件', 129.9, 78],
  ['AC-003', '通勤双肩包', '配件', 179, 43],
  ['TB-002', '墨水屏阅读器', '平板', 999, 14],
  ['PC-002', '迷你主机', '电脑', 2599, 9],
  ['AC-004', '蓝牙键盘', '配件', 269, 28],
  ['AC-005', '编织数据线', '配件', 39.9, 165],
  ['PH-003', '云杉 Mini', '手机', 1999, 0],
];

function fields({ sku, name, category, price, stock, enabled }) {
  return {
    sku: typeof sku === 'string' ? sku.trim().toUpperCase() : '',
    name: typeof name === 'string' ? name.trim() : '',
    category, price, stock, enabled,
  };
}

function validate(data, records, id) {
  if (!/^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(data.sku)) return '商品编码须由字母或数字开头，最多 32 位';
  if (records.some((item) => item.id !== id && item.sku === data.sku)) return '商品编码已存在';
  if (!data.name || data.name.length > 80) return '商品名称须为 1 到 80 个字符';
  if (!categories.includes(data.category)) return '请选择商品分类';
  if (!Number.isFinite(data.price) || data.price <= 0 || data.price > 99999999.99 ||
      Number(data.price.toFixed(2)) !== data.price) return '单价应为正数，最多两位小数';
  if (!Number.isSafeInteger(data.stock) || data.stock < 0 || data.stock > 99999999) return '库存须为 0 到 99999999 的整数';
  if (typeof data.enabled !== 'boolean') return '请设置上架状态';
}

export function createProductStore(recordChange) {
  const seed = samples.map(([sku, name, category, price, stock]) => ({
    sku, name, category, price, stock, enabled: stock > 0,
  }));
  const records = createRecords(seed, fields, validate, recordChange);
  return {
    getProductList(query = {}) {
      const keyword = query.name?.trim().toLowerCase() || '';
      const summary = { total: 0, enabled: 0, low: 0, empty: 0 };
      const result = records.list(query, (item) => {
        const low = item.stock <= lowStockThreshold;
        summary.total++;
        if (item.enabled) summary.enabled++;
        if (low) summary.low++;
        if (item.stock === 0) summary.empty++;
        return (!query.lowOnly || low) &&
          (!query.category || item.category === query.category) &&
          (query.enabled == null || item.enabled === query.enabled) &&
          (item.name.toLowerCase().includes(keyword) || item.sku.toLowerCase().includes(keyword));
      });
      return { ...result, summary };
    },
    createProduct: records.create,
    updateProduct: records.update,
    deleteProduct: records.remove,
  };
}
