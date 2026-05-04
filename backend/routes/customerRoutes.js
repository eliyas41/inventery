const express = require('express');
const router = express.Router();
const { getAllCustomers, getCustomerById, getCustomerByPhone, createCustomer, updateCustomer, deleteCustomer, getCustomerPurchases, addCustomerPurchase, getCustomerStats, getRecentCustomers, searchCustomers, getCustomerTypes, getCustomerStatuses } = require('../controllers/customerController');
const { authMiddleware, authorize } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/stats/summary', getCustomerStats);
router.get('/recent',        getRecentCustomers);
router.get('/types',         getCustomerTypes);
router.get('/statuses',      getCustomerStatuses);
router.get('/search',        searchCustomers);
router.get('/phone/:phone',  getCustomerByPhone);
router.get('/:id/purchases', getCustomerPurchases);
router.post('/:id/purchases',addCustomerPurchase);
router.get('/',              getAllCustomers);
router.get('/:id',           getCustomerById);
router.post('/',             createCustomer);
router.put('/:id',           updateCustomer);
router.delete('/:id',        authorize('admin', 'manager'), deleteCustomer);

module.exports = router;
