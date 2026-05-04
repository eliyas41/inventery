const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct, getLowStockProducts } = require('../controllers/productController');
const { authMiddleware, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authMiddleware);

router.get('/low-stock', getLowStockProducts);
router.get('/',     getProducts);
router.get('/:id',  getProductById);
router.post('/',    upload.single('image'), createProduct);
router.put('/:id',  upload.single('image'), updateProduct);
router.delete('/:id', authorize('admin', 'manager'), deleteProduct);

module.exports = router;
