const express = require('express');
const router = express.Router();
const {
  getVideos, getVideo, createVideo, updateVideo, deleteVideo,
} = require('../controllers/videoController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getVideos)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor', 'Content Manager'), createVideo);

router.route('/:id')
  .get(getVideo)
  .put(protect, authorize('Super Admin', 'Admin', 'Editor', 'Content Manager'), updateVideo)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteVideo);

module.exports = router;
