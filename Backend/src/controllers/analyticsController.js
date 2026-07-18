const Tractor = require('../models/Tractor');
const Brand = require('../models/Brand');
const Dealer = require('../models/Dealer');
const Implement = require('../models/Implement');
const Harvester = require('../models/Harvester');
const User = require('../models/User');
const Enquiry = require('../models/Enquiry');
const { successResponse } = require('../utils/apiResponse');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalTractors = await Tractor.countDocuments({ isDeleted: false });
    const totalBrands = await Brand.countDocuments({ status: 'Published' });
    const totalDealers = await Dealer.countDocuments();
    const totalImplements = await Implement.countDocuments({ isDeleted: false });
    const totalHarvesters = await Harvester.countDocuments({ isDeleted: false });
    const totalUsers = await User.countDocuments();
    const totalEnquiries = await Enquiry.countDocuments();

    // Latest users (limit 5)
    const latestUsers = await User.find({})
      .select('name email role status createdAt')
      .sort('-createdAt')
      .limit(5);

    // Latest enquiries (limit 5)
    const latestEnquiries = await Enquiry.find({})
      .populate({
        path: 'referenceId',
        select: 'modelName name dealerName'
      })
      .sort('-createdAt')
      .limit(5);

    // Popular Tractors
    const popularTractors = await Tractor.find({ isDeleted: false, popular: true })
      .populate('brand')
      .limit(5);

    // Enquiries status distribution for charts
    const enquiryStatusStats = await Enquiry.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Trend analysis: registrations & enquiries by day for the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const enquiriesTrend = await Enquiry.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const usersTrend = await User.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return successResponse(res, 'Analytics stats retrieved successfully', {
      cards: {
        totalTractors,
        totalBrands,
        totalDealers,
        totalImplements,
        totalHarvesters,
        totalUsers,
        totalEnquiries,
      },
      charts: {
        enquiryStatusStats,
        enquiriesTrend,
        usersTrend,
      },
      latestUsers,
      latestEnquiries,
      popularTractors,
    });
  } catch (error) {
    next(error);
  }
};
