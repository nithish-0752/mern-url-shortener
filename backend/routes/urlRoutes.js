const express = require('express');
const {
  createShortUrl,
  getMyUrls,
  getUrlById,
  deleteUrl,
  toggleUrlStatus,
  getAnalyticsSummary,
} = require('../controllers/urlController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All routes below require authentication

router.post('/', createShortUrl);
router.get('/', getMyUrls);
router.get('/analytics/summary', getAnalyticsSummary);
router.get('/:id', getUrlById);
router.delete('/:id', deleteUrl);
router.patch('/:id/toggle', toggleUrlStatus);

module.exports = router;
