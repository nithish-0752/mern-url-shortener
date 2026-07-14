const validator = require('validator');
const { nanoid } = require('nanoid');
const Url = require('../models/Url');

// @desc    Create a short URL
// @route   POST /api/urls
// @access  Private
const createShortUrl = async (req, res, next) => {
  try {
    const { originalUrl, title, customCode } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ message: 'Original URL is required' });
    }
    if (!validator.isURL(originalUrl, { require_protocol: true })) {
      return res.status(400).json({
        message: 'Please provide a valid URL including http:// or https://',
      });
    }

    let shortCode;
    if (customCode) {
      if (!/^[a-zA-Z0-9_-]{3,20}$/.test(customCode)) {
        return res.status(400).json({
          message: 'Custom code must be 3-20 characters (letters, numbers, - or _)',
        });
      }
      const existing = await Url.findOne({ shortCode: customCode });
      if (existing) {
        return res.status(400).json({ message: 'This custom code is already taken' });
      }
      shortCode = customCode;
    } else {
      let unique = false;
      while (!unique) {
        shortCode = nanoid(7);
        const existing = await Url.findOne({ shortCode });
        if (!existing) unique = true;
      }
    }

    const url = await Url.create({
      user: req.user._id,
      originalUrl,
      shortCode,
      title: title || '',
    });

    res.status(201).json({
      url: {
        ...url.toObject(),
        shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all URLs for the logged-in user
// @route   GET /api/urls
// @access  Private
const getMyUrls = async (req, res, next) => {
  try {
    const urls = await Url.find({ user: req.user._id }).sort({ createdAt: -1 });

    const formatted = urls.map((url) => ({
      ...url.toObject(),
      shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
    }));

    res.status(200).json({ urls: formatted });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single URL details + analytics
// @route   GET /api/urls/:id
// @access  Private
const getUrlById = async (req, res, next) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, user: req.user._id });
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    res.status(200).json({
      url: {
        ...url.toObject(),
        shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a URL
// @route   DELETE /api/urls/:id
// @access  Private
const deleteUrl = async (req, res, next) => {
  try {
    const url = await Url.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }
    res.status(200).json({ message: 'URL deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle active/inactive status
// @route   PATCH /api/urls/:id/toggle
// @access  Private
const toggleUrlStatus = async (req, res, next) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, user: req.user._id });
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }
    url.isActive = !url.isActive;
    await url.save();
    res.status(200).json({ url });
  } catch (error) {
    next(error);
  }
};

// @desc    Redirect to original URL & log click
// @route   GET /:shortCode
// @access  Public
const redirectToOriginal = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url || !url.isActive) {
      return res.status(404).json({ message: 'Short URL not found or inactive' });
    }

    url.clicks += 1;
    url.clickHistory.push({
      timestamp: new Date(),
      ip: req.ip,
      userAgent: req.headers['user-agent'] || '',
      referrer: req.headers['referer'] || req.headers['referrer'] || '',
    });
    // Cap click history length to keep documents from growing unbounded
    if (url.clickHistory.length > 5000) {
      url.clickHistory = url.clickHistory.slice(-5000);
    }
    await url.save();

    return res.redirect(url.originalUrl);
  } catch (error) {
    next(error);
  }
};

// @desc    Get aggregated analytics (daily & monthly) across all user's URLs
// @route   GET /api/urls/analytics/summary
// @access  Private
const getAnalyticsSummary = async (req, res, next) => {
  try {
    const urls = await Url.find({ user: req.user._id });

    const totalUrls = urls.length;
    const totalClicks = urls.reduce((sum, u) => sum + u.clicks, 0);

    // Build daily (last 14 days) and monthly (last 12 months) buckets
    const dailyMap = {};
    const monthlyMap = {};

    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10); // YYYY-MM-DD
      dailyMap[key] = 0;
    }
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap[key] = 0;
    }

    urls.forEach((url) => {
      url.clickHistory.forEach((click) => {
        const ts = new Date(click.timestamp);
        const dayKey = ts.toISOString().slice(0, 10);
        const monthKey = `${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, '0')}`;
        if (dayKey in dailyMap) dailyMap[dayKey] += 1;
        if (monthKey in monthlyMap) monthlyMap[monthKey] += 1;
      });
    });

    const topUrls = [...urls]
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5)
      .map((u) => ({
        shortCode: u.shortCode,
        title: u.title,
        originalUrl: u.originalUrl,
        clicks: u.clicks,
        shortUrl: `${process.env.BASE_URL}/${u.shortCode}`,
      }));

    res.status(200).json({
      totalUrls,
      totalClicks,
      daily: Object.entries(dailyMap).map(([date, clicks]) => ({ date, clicks })),
      monthly: Object.entries(monthlyMap).map(([month, clicks]) => ({ month, clicks })),
      topUrls,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createShortUrl,
  getMyUrls,
  getUrlById,
  deleteUrl,
  toggleUrlStatus,
  redirectToOriginal,
  getAnalyticsSummary,
};
