const express = require('express');
const router = express.Router();
const { getAllSales, getSaleById, getSaleByTransactionId, createSale, updateSale, deleteSale, getTotalSales, getSalesStats, getRecentSales, getSalesByDateRange, processPayment, getPaymentByTransactionId, updatePaymentStatus, generateInvoice } = require('../controllers/saleController');
const { authMiddleware, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authMiddleware);

router.get('/total',   getTotalSales);
router.get('/stats',   getSalesStats);
router.get('/recent',  getRecentSales);
router.get('/range',   getSalesByDateRange);

router.post('/payment',                   upload.single('paymentProof'), processPayment);
router.get('/payment/:transactionId',     getPaymentByTransactionId);
router.put('/payment/:transactionId',     updatePaymentStatus);

router.get('/:id/invoice', generateInvoice);
router.get('/',             getAllSales);
router.get('/transaction/:transactionId', getSaleByTransactionId);
router.get('/:id',          getSaleById);
router.post('/',            createSale);
router.put('/:id',          updateSale);
router.delete('/:id',       authorize('admin'), deleteSale);

module.exports = router;
