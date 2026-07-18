require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Model Imports
const User = require('../models/User');
const Brand = require('../models/Brand');
const Tractor = require('../models/Tractor');
const Implement = require('../models/Implement');
const Harvester = require('../models/Harvester');
const Dealer = require('../models/Dealer');
const Blog = require('../models/Blog');
const Banner = require('../models/Banner');
const Enquiry = require('../models/Enquiry');
const Category = require('../models/Category');
const FAQ = require('../models/FAQ');
const Testimonial = require('../models/Testimonial');
const Video = require('../models/Video');

const seedDB = async () => {
  try {
    // Connect to database
    const connString = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ultratractor';
    await mongoose.connect(connString);
    console.log('MongoDB Connected for seeding Atlas database...');

    // Clear existing data
    await Category.deleteMany();
    await User.deleteMany();
    await Brand.deleteMany();
    await Tractor.deleteMany();
    await Implement.deleteMany();
    await Harvester.deleteMany();
    await Dealer.deleteMany();
    await Blog.deleteMany();
    await Banner.deleteMany();
    await Enquiry.deleteMany();
    await FAQ.deleteMany();
    await Testimonial.deleteMany();
    await Video.deleteMany();
    console.log('All existing database collections cleared.');

    // 1. Create Banners
    const banners = await Banner.insertMany([
      {
        title: "India's Trusted Tractor Marketplace",
        image: 'banner_main_1.jpg',
        linkUrl: '/tractors',
        position: 'Home Main',
        active: true,
      },
      {
        title: 'Powering Modern Agriculture - Get Best EMI Offers',
        image: 'banner_main_2.jpg',
        linkUrl: '/finance',
        position: 'Home Main',
        active: true,
      },
      {
        title: 'Buy Top Implements & Harvesters',
        image: 'banner_main_3.jpg',
        linkUrl: '/implements',
        position: 'Home Main',
        active: true,
      }
    ]);
    console.log('Banners created.');

    // 2. Create Categories
    const categoriesList = [];
    const categoryData = [
      { name: 'Mini Tractor', type: 'Tractor', sortOrder: 1, status: 'Active' },
      { name: 'Utility Tractor', type: 'Tractor', sortOrder: 2, status: 'Active' },
      { name: '4WD Tractor', type: 'Tractor', sortOrder: 3, status: 'Active' },
      { name: 'AC Cabin Tractor', type: 'Tractor', sortOrder: 4, status: 'Active' },
      { name: 'Rotavator', type: 'Implement', sortOrder: 1, status: 'Active' },
      { name: 'Cultivator', type: 'Implement', sortOrder: 2, status: 'Active' },
      { name: 'Plough', type: 'Implement', sortOrder: 3, status: 'Active' },
      { name: 'Disc Harrow', type: 'Implement', sortOrder: 4, status: 'Active' },
      { name: 'Seed Drill', type: 'Implement', sortOrder: 5, status: 'Active' },
      { name: 'Baler', type: 'Implement', sortOrder: 6, status: 'Active' },
      { name: 'Loader', type: 'Implement', sortOrder: 7, status: 'Active' },
      { name: 'Combine Harvester', type: 'Harvester', sortOrder: 1, status: 'Active' },
      { name: 'Rice Harvester', type: 'Harvester', sortOrder: 2, status: 'Active' },
      { name: 'Mini Harvester', type: 'Harvester', sortOrder: 3, status: 'Active' },
    ];
    for (const cat of categoryData) {
      const doc = await Category.create(cat);
      categoriesList.push(doc);
    }
    console.log('Categories seeded.');

    // 3. Create Users
    const superAdmin = await User.create({
      name: 'Rajesh Kumar (Super Admin)',
      email: 'superadmin@ultratractor.com',
      password: 'password123',
      role: 'Super Admin',
      phone: '9876543210',
      state: 'Punjab',
      district: 'Amritsar',
    });

    const editor = await User.create({
      name: 'Harpreet Singh (Editor)',
      email: 'editor@ultratractor.com',
      password: 'password123',
      role: 'Editor',
      phone: '9876543211',
      state: 'Haryana',
      district: 'Karnal',
    });

    const salesExec = await User.create({
      name: 'Amit Sharma (Sales)',
      email: 'sales@ultratractor.com',
      password: 'password123',
      role: 'Sales Executive',
      phone: '9876543212',
      state: 'Maharashtra',
      district: 'Pune',
    });

    const contentMgr = await User.create({
      name: 'Suresh Patel (Content Manager)',
      email: 'content@ultratractor.com',
      password: 'password123',
      role: 'Content Manager',
      phone: '9876543213',
      state: 'Gujarat',
      district: 'Anand',
    });

    const regularUser = await User.create({
      name: 'Ramesh Singh',
      email: 'user@example.com',
      password: 'password123',
      role: 'User',
      phone: '9876543214',
      state: 'Uttar Pradesh',
      district: 'Meerut',
      village: 'Kaili',
    });
    console.log('Users seeded.');

    // 4. Create Brands
    const brandData = [
      { name: 'Mahindra', isPopular: true, order: 1, status: 'Published', description: 'India\'s leading tractor manufacturer offering power and durability.' },
      { name: 'John Deere', isPopular: true, order: 2, status: 'Published', description: 'Premium agricultural machinery with advanced green technology.' },
      { name: 'Sonalika', isPopular: true, order: 3, status: 'Published', description: 'Heavy duty tractors custom-designed for diverse soils.' },
      { name: 'Swaraj', isPopular: true, order: 4, status: 'Published', description: 'Rugged and reliable tractors loved by Indian farmers.' },
      { name: 'New Holland', isPopular: true, order: 5, status: 'Published', description: 'Innovative global farm mechanization solutions.' },
      { name: 'Farmtrac', isPopular: true, order: 6, status: 'Published', description: 'Premium engineering and stylish designs for dynamic farming.' },
      { name: 'Kubota', isPopular: true, order: 7, status: 'Published', description: 'Japanese precision technology for multi-crop cultivation.' },
      { name: 'Massey Ferguson', isPopular: true, order: 8, status: 'Published', description: 'TAFE partnership offering premium utility machines.' },
      { name: 'Eicher', isPopular: true, order: 9, status: 'Published', description: 'Economical and high mileage air-cooled tractors.' },
      { name: 'Captain', isPopular: true, order: 10, status: 'Published', description: 'Mini tractors specialized for orchards and small farms.' },
    ];
    
    const createdBrands = {};
    for (let b of brandData) {
      const brand = await Brand.create(b);
      createdBrands[b.name] = brand;
    }
    console.log('Brands seeded.');

    // 5. Create Tractors
    const tractorData = [
      {
        modelName: 'Mahindra 575 DI XP Plus',
        brand: createdBrands['Mahindra']._id,
        category: 'Utility Tractor',
        series: 'XP Plus',
        variant: 'Standard',
        horsepower: 47,
        engineCC: 2979,
        ptoHP: 42,
        cylinders: 4,
        transmission: 'Partial Constant Mesh',
        gearbox: '8 Forward + 2 Reverse',
        clutch: 'Single / Dual',
        steering: 'Dual Acting Power Steering / Manual',
        brakes: 'Oil Immersed Brakes',
        liftCapacity: 1480,
        fuelTank: 65,
        hydraulics: 'ADDC (Advanced Draft and Depth Control)',
        groundClearance: 350,
        wheelbase: 1965,
        weight: 1860,
        turningRadius: 3100,
        frontTyres: '6.00 x 16',
        rearTyres: '14.9 x 28',
        warranty: '6 Years Warranty',
        price: 6.85,
        onRoadPrice: 7.25,
        overview: 'Mahindra 575 DI XP Plus is one of the most popular 47 HP tractors in India. It is equipped with a powerful engine, extra backup torque, and has a sleek appearance.',
        features: ['Extra Backup Torque', 'Bow-Type Front Axle', 'Dual-clutch Option', 'High Lift Capacity'],
        specifications: {
          'No. of Cylinders': '4',
          'Horsepower': '47 HP',
          'Gear Box': '8 Forward + 2 Reverse',
          'Brakes': 'Oil Immersed Brakes',
          'Warranty': '6 Years'
        },
        applications: ['Cultivator', 'Rotavator', 'Gyrator', 'Seed Drill', 'Thresher'],
        suitableCrops: ['Wheat', 'Paddy', 'Sugarcane', 'Cotton'],
        pros: ['Very fuel efficient engine', 'High resale value', 'Affordable maintenance'],
        cons: ['Manual steering on base model is stiff', 'Cabin feels basic'],
        colors: ['Red'],
        thumbnail: 'mahindra_575.jpg',
        gallery: ['mahindra_575_gallery1.jpg', 'mahindra_575_gallery2.jpg'],
        brochurePdf: 'mahindra_575_brochure.pdf',
        videoUrl: 'https://www.youtube.com/watch?v=J9Kj-c-wPsw',
        popular: true,
        latest: true,
        featured: true,
        status: 'Published',
      },
      {
        modelName: 'John Deere 5310 GearPro',
        brand: createdBrands['John Deere']._id,
        category: '4WD Tractor',
        series: '5000 Series',
        variant: 'Trem IV',
        horsepower: 55,
        engineCC: 2900,
        ptoHP: 46.7,
        cylinders: 3,
        transmission: 'Synchromesh',
        gearbox: '12 Forward + 4 Reverse',
        clutch: 'Dual Clutch',
        steering: 'Power Steering',
        brakes: 'Self Adjusting Oil Immersed Disc Brakes',
        liftCapacity: 2000,
        fuelTank: 68,
        hydraulics: 'ADDC with high lift capability',
        groundClearance: 390,
        wheelbase: 2050,
        weight: 2110,
        turningRadius: 3150,
        frontTyres: '9.5 x 24',
        rearTyres: '16.9 x 28',
        warranty: '5 Years or 5000 Hours',
        price: 9.50,
        onRoadPrice: 10.10,
        overview: 'The John Deere 5310 is a premium heavy-duty tractor designed for long operational hours and matching complex farming operations.',
        features: ['PermaClutch technology', 'Side shift gear controls', 'Independent PTO', 'Turbocharged engine'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '55 HP',
          'Gear Box': '12 Forward + 4 Reverse',
          'Brakes': 'Oil Immersed Disc Brakes',
          'Warranty': '5 Years'
        },
        applications: ['Baler', 'Combine Harvester', 'Loader', 'Heavy Haulage'],
        suitableCrops: ['Sugarcane', 'Potato', 'Cotton', 'Rice'],
        pros: ['Superb engine performance', 'Extremely durable clutch', 'Excellent ground clearance'],
        cons: ['High initial cost', 'Parts are expensive'],
        colors: ['Green'],
        thumbnail: 'john_deere_5310.jpg',
        gallery: ['john_deere_5310_gallery1.jpg'],
        brochurePdf: 'john_deere_5310_brochure.pdf',
        videoUrl: 'https://www.youtube.com/watch?v=J9Kj-c-wPsw',
        popular: true,
        featured: true,
        status: 'Published',
      },
      {
        modelName: 'Sonalika Tiger DI 50',
        brand: createdBrands['Sonalika']._id,
        category: 'Utility Tractor',
        series: 'Tiger Series',
        variant: 'Standard',
        horsepower: 52,
        engineCC: 3065,
        ptoHP: 44,
        cylinders: 3,
        transmission: 'Constant Mesh',
        gearbox: '8 Forward + 2 Reverse',
        clutch: 'Dual Clutch',
        steering: 'Power Steering',
        brakes: 'Oil Immersed Brakes',
        liftCapacity: 1800,
        fuelTank: 65,
        hydraulics: 'Smart Sensing Hyds',
        groundClearance: 410,
        wheelbase: 2200,
        weight: 2000,
        turningRadius: 3200,
        frontTyres: '7.5 x 16',
        rearTyres: '14.9 x 28',
        warranty: '5 Years',
        price: 7.60,
        onRoadPrice: 8.10,
        overview: 'Sonalika Tiger DI 50 is designed in Europe to cater to modern Indian farming styles, featuring premium styling and ergonomics.',
        features: ['Next Gen Styling', 'Twin Barrel Headlamps', 'Daytime Running Lights', 'Comfort Seat'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '52 HP',
          'Gear Box': '8 Forward + 2 Reverse',
          'Brakes': 'Oil Immersed Brakes',
          'Warranty': '5 Years'
        },
        applications: ['Rotavator', 'Seed Drill', 'Plow', 'Cultivator'],
        suitableCrops: ['Wheat', 'Maize', 'Vegetables'],
        pros: ['Modern styling and headlights', 'Very comfortable driving experience', 'High ground clearance'],
        cons: ['Fiber body requires careful handling'],
        colors: ['Red', 'Blue'],
        thumbnail: 'sonalika_tiger_50.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: true,
        latest: true,
        status: 'Published',
      },
      {
        modelName: 'Kubota Neostar A211N-OP',
        brand: createdBrands['Kubota']._id,
        category: 'Mini Tractor',
        series: 'A Series',
        variant: 'Narrow Layout',
        horsepower: 21,
        engineCC: 1001,
        ptoHP: 15.4,
        cylinders: 3,
        transmission: 'Constant Mesh',
        gearbox: '9 Forward + 3 Reverse',
        clutch: 'Single Plate',
        steering: 'Manual Steering',
        brakes: 'Oil Immersed Disc Brakes',
        liftCapacity: 750,
        fuelTank: 23,
        hydraulics: 'Position Control',
        groundClearance: 285,
        wheelbase: 1560,
        weight: 630,
        turningRadius: 2100,
        frontTyres: '5 x 12',
        rearTyres: '8 x 16',
        warranty: '5 Years Warranty',
        price: 4.40,
        onRoadPrice: 4.75,
        overview: 'Kubota Neostar A211N-OP is a sub-compact/mini tractor ideal for orchard farming, vineyard spacing, and light weeding operations.',
        features: ['Narrow width (3 feet)', 'Liquid cooled engine', '4WD Drive type', 'Lightweight chassis'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '21 HP',
          'Gear Box': '9 Forward + 3 Reverse',
          'Brakes': 'Oil Immersed Brakes',
          'Warranty': '5 Years'
        },
        applications: ['Spray', 'Cultivator', 'Trailer', 'Rotator-mini'],
        suitableCrops: ['Grapes', 'Pomegranate', 'Sugarcane inter-row', 'Orchard fruits'],
        pros: ['Extremely narrow, fits easily in vineyard tracks', '4WD provides excellent traction', 'Low vibrations'],
        cons: ['Not suitable for heavy implements', 'Low lift capacity'],
        colors: ['Orange'],
        thumbnail: 'kubota_neostar.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: true,
        latest: false,
        upcoming: false,
        status: 'Published',
      },
      {
        modelName: 'Swaraj 855 FE',
        brand: createdBrands['Swaraj']._id,
        category: 'Utility Tractor',
        series: 'FE Series',
        variant: 'Standard',
        horsepower: 52,
        engineCC: 3308,
        ptoHP: 46,
        cylinders: 3,
        transmission: 'Constant & Sliding Mesh',
        gearbox: '8 Forward + 2 Reverse',
        clutch: 'Single / Dual',
        steering: 'Power Steering / Manual',
        brakes: 'OIB / Dry Brakes',
        liftCapacity: 1700,
        fuelTank: 60,
        hydraulics: 'ADDC Hydraulics',
        groundClearance: 400,
        wheelbase: 2050,
        weight: 2020,
        turningRadius: 3100,
        frontTyres: '7.50 x 16',
        rearTyres: '14.9 x 28',
        warranty: '2 Years or 2000 Hours',
        price: 7.90,
        onRoadPrice: 8.40,
        overview: 'The Swaraj 855 FE is a legendary 52 HP tractor model. It is known for its high torque performance, robust solid axle, and classic vintage styling.',
        features: ['Classic design', 'High backup torque', 'Adjustable front axle', 'Dual acting power steering'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '52 HP',
          'Gear Box': '8 Forward + 2 Reverse',
          'Brakes': 'Oil Immersed Brakes',
          'Warranty': '2 Years'
        },
        applications: ['Cultivator', 'Rotavator', 'Seed Drill', 'Puddling', 'MB Plough'],
        suitableCrops: ['Wheat', 'Rice', 'Sugarcane'],
        pros: ['High engine torque handles heavy loads', 'Rugged metal body', 'Easily available spare parts'],
        cons: ['Old school instrument panel', 'Relatively higher fuel consumption in light tasks'],
        colors: ['Blue-White'],
        thumbnail: 'swaraj_855.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: true,
        latest: true,
        upcoming: false,
        status: 'Published',
      },
      {
        modelName: 'New Holland 3630-TX Super',
        brand: createdBrands['New Holland']._id,
        category: '4WD Tractor',
        series: 'TX Series',
        variant: 'Super Plus',
        horsepower: 50,
        engineCC: 2931,
        ptoHP: 45.7,
        cylinders: 3,
        transmission: 'Fully Constant Mesh / Partially Synchro',
        gearbox: '8 Forward + 2 Reverse / 12 Forward + 3 Reverse',
        clutch: 'Double Clutch',
        steering: 'Power Steering',
        brakes: 'Real Oil Immersed Multi Disc Brakes',
        liftCapacity: 1700,
        fuelTank: 60,
        hydraulics: 'Sensy 1 Lift',
        groundClearance: 440,
        wheelbase: 2045,
        weight: 2060,
        turningRadius: 3180,
        frontTyres: '7.50 x 16',
        rearTyres: '14.9 x 28',
        warranty: '6 Years or 6000 Hours',
        price: 7.75,
        onRoadPrice: 8.25,
        overview: 'New Holland 3630-TX Super is a high-reliability tractor designed for multi-speed applications, standardizing crop harvests and haulage.',
        features: ['Rotary Fuel Pump', 'Liftomatic switch', 'Independent PTO lever', 'High mileage output'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '50 HP',
          'Gear Box': '8 Forward + 2 Reverse',
          'Brakes': 'Multi Disc Oil Immersed Brakes',
          'Warranty': '6 Years'
        },
        applications: ['Rotavator', 'Disc Plough', 'Harvester', 'Trailer'],
        suitableCrops: ['Sugarcane', 'Cotton', 'Maize', 'Wheat'],
        pros: ['Liftomatic feature simplifies implement control', 'Excellent ground clearance', 'Smooth shifting gear panel'],
        cons: ['Lacks digital screen options'],
        colors: ['Blue'],
        thumbnail: 'new_holland_3630.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: true,
        latest: true,
        upcoming: false,
        featured: true,
        status: 'Published',
      },
      {
        modelName: 'Mahindra Oja 2121 4WD',
        brand: createdBrands['Mahindra']._id,
        category: 'Mini Tractor',
        series: 'Oja Series',
        variant: '4WD',
        horsepower: 21,
        engineCC: 1600,
        ptoHP: 18,
        cylinders: 3,
        transmission: 'Constant Mesh',
        gearbox: '12 Forward + 12 Reverse (FNR Shuttle)',
        clutch: 'Single Clutch',
        steering: 'Power Steering',
        brakes: 'Oil Immersed Brakes',
        liftCapacity: 950,
        fuelTank: 30,
        hydraulics: 'Hydraulic Lift control',
        groundClearance: 325,
        wheelbase: 1520,
        weight: 800,
        turningRadius: 2150,
        frontTyres: '5 x 12',
        rearTyres: '8 x 18',
        warranty: '6 Years Warranty',
        price: 4.85,
        onRoadPrice: 5.20,
        overview: 'Mahindra Oja 2121 is the newest generation intelligent mini 4WD tractor platform with GPS tracking, geofencing, and creep speeds.',
        features: ['4WD standard', 'Synchro Shuttle Gearbox', 'GPS and Engine Telematics', 'Auto PTO Switch'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '21 HP',
          'Gear Box': '12 Forward + 12 Reverse',
          'Brakes': 'Oil Immersed Brakes',
          'Warranty': '6 Years'
        },
        applications: ['Puddling', 'Vineyard Spraying', 'Mower', 'Haulage'],
        suitableCrops: ['Grapes', 'Pomegranate', 'Horticulture', 'Sugarcane spacing'],
        pros: ['Highly advanced telematics app support', 'Shuttle shift allows fast direction changes', 'Excellent in wet paddy puddling'],
        cons: ['Complex electronics might require official dealership servicing'],
        colors: ['Red'],
        thumbnail: 'mahindra_oja.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: false,
        latest: true,
        upcoming: true,
        status: 'Published',
      },
      {
        modelName: 'Massey Ferguson 241 DI Maha Shakti',
        brand: createdBrands['Massey Ferguson']._id,
        category: 'Utility Tractor',
        series: 'Maha Shakti Series',
        variant: 'Standard',
        horsepower: 42,
        engineCC: 2500,
        ptoHP: 36,
        cylinders: 3,
        transmission: 'Sliding Mesh / Partial Constant Mesh',
        gearbox: '8 Forward + 2 Reverse',
        clutch: 'Single / Dual Clutch',
        steering: 'Manual / Power Steering',
        brakes: 'Dry Disc Brakes / OIB',
        liftCapacity: 1700,
        fuelTank: 47,
        hydraulics: 'ADDC Draft Control',
        groundClearance: 345,
        wheelbase: 1785,
        weight: 1875,
        turningRadius: 2850,
        frontTyres: '6.00 x 16',
        rearTyres: '13.6 x 28',
        warranty: '2 Years Warranty',
        price: 6.40,
        onRoadPrice: 6.85,
        overview: 'Massey Ferguson 241 DI Maha Shakti is a legendary 42 HP tractor from TAFE. It offers immense tractive power and is a default choice for general haulage and rotary plowing.',
        features: ['High backup torque', 'Adjustable front axle', 'Sleek metal body style', 'Low maintenance parts'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '42 HP',
          'Gear Box': '8 Forward + 2 Reverse',
          'Brakes': 'Oil Immersed Brakes',
          'Warranty': '2 Years'
        },
        applications: ['Plough', 'Cultivator', 'Rotavator', 'Haulage'],
        suitableCrops: ['Cotton', 'Sugarcane', 'Wheat', 'Mustard'],
        pros: ['Extremely long lifecycle', 'Superb haulage capacity', 'Minimal repair costs'],
        cons: ['Lacks modern synchro options on gears', 'Cabin design is very classic'],
        colors: ['Red'],
        thumbnail: 'massey_ferguson_241.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: false,
        latest: false,
        upcoming: false,
        featured: true,
        status: 'Published',
      },
      {
        modelName: 'Farmtrac 60 Powermaxx',
        brand: createdBrands['Farmtrac']._id,
        category: '4WD Tractor',
        series: 'Powermaxx Series',
        variant: '4WD Valuemaxx',
        horsepower: 55,
        engineCC: 3510,
        ptoHP: 49,
        cylinders: 3,
        transmission: 'Full Constant Mesh',
        gearbox: '8 Forward + 2 Reverse / 16 Forward + 4 Reverse T20',
        clutch: 'Independent Double Clutch',
        steering: 'Balanced Power Steering',
        brakes: 'Multi Plate Oil Immersed Brakes',
        liftCapacity: 2500,
        fuelTank: 60,
        hydraulics: 'EPIC Draft control',
        groundClearance: 370,
        wheelbase: 2210,
        weight: 2280,
        turningRadius: 3250,
        frontTyres: '9.5 x 24',
        rearTyres: '16.9 x 28',
        warranty: '5 Years Warranty',
        price: 8.45,
        onRoadPrice: 8.95,
        overview: 'Farmtrac 60 Powermaxx is a heavy-duty, highly engineered 55 HP tractor offering extreme comfort, styled elements, and massive hydraulic power for heavy implements.',
        features: ['T20 Speed configuration', 'Super attractive front grille', 'LED DRLs', 'Superb lift capability'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '55 HP',
          'Gear Box': '8 Forward + 2 Reverse',
          'Brakes': 'Oil Immersed Brakes',
          'Warranty': '5 Years'
        },
        applications: ['Heavy Rotavator', 'Laser Land Leveler', 'Potato Planter', 'Disc Plough'],
        suitableCrops: ['Sugarcane', 'Potato', 'Rice', 'Wheat'],
        pros: ['Massive lift capacity (2500 kg)', 'Superb driver cabin layout and space', 'Balanced weight distribution'],
        cons: ['Parts replacement can take time in south states'],
        colors: ['Blue'],
        thumbnail: 'farmtrac_60.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: true,
        latest: false,
        upcoming: false,
        status: 'Published',
      },
      {
        modelName: 'Eicher 242',
        brand: createdBrands['Eicher']._id,
        category: 'Mini Tractor',
        series: 'Super Series',
        variant: 'Standard',
        horsepower: 25,
        engineCC: 1557,
        ptoHP: 21,
        cylinders: 1,
        transmission: 'Sliding Mesh',
        gearbox: '8 Forward + 2 Reverse',
        clutch: 'Single Clutch',
        steering: 'Manual Control',
        brakes: 'Dry Disc Brakes',
        liftCapacity: 1220,
        fuelTank: 35,
        hydraulics: 'Draft control',
        groundClearance: 410,
        wheelbase: 1875,
        weight: 1710,
        turningRadius: 2750,
        frontTyres: '6.00 x 16',
        rearTyres: '12.4 x 28',
        warranty: '1 Year Warranty',
        price: 4.05,
        onRoadPrice: 4.35,
        overview: 'Eicher 242 is an air-cooled, single cylinder 25 HP workhorse. It is legendary in Indian farming for having the lowest fuel consumption in light tasks and threshing.',
        features: ['Air-cooled engine', 'Unmatched fuel economy', 'Vintage layout', 'Steel body'],
        specifications: {
          'No. of Cylinders': '1',
          'Horsepower': '25 HP',
          'Gear Box': '8 Forward + 2 Reverse',
          'Brakes': 'Dry Disc Brakes',
          'Warranty': '1 Year'
        },
        applications: ['Thresher', 'Water Pump', 'Cultivator-mini', 'Haulage-light'],
        suitableCrops: ['Mustard', 'Maize', 'Soybean', 'Vegetables'],
        pros: ['Runs hours on a single drop of diesel', 'Air-cooled means zero radiator/coolant upkeep', 'Classic durability'],
        cons: ['High vibration due to single cylinder', 'No power steering options'],
        colors: ['Red', 'Green'],
        thumbnail: 'eicher_242.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: false,
        latest: true,
        upcoming: false,
        status: 'Published',
      },
      {
        modelName: 'Captain 280 4WD',
        brand: createdBrands['Captain']._id,
        category: 'Mini Tractor',
        series: 'Generation 8',
        variant: '4WD Compact',
        horsepower: 28,
        engineCC: 1290,
        ptoHP: 24,
        cylinders: 3,
        transmission: 'Synchromesh Side Shift',
        gearbox: '9 Forward + 3 Reverse',
        clutch: 'Single Friction Plate',
        steering: 'Hydrostatic Power Steering',
        brakes: 'Internal Multi Disc OIB',
        liftCapacity: 1000,
        fuelTank: 25,
        hydraulics: 'ADDC system',
        groundClearance: 290,
        wheelbase: 1500,
        weight: 980,
        turningRadius: 2200,
        frontTyres: '6.00 x 12',
        rearTyres: '8.3 x 20',
        warranty: '2 Years Warranty',
        price: 5.15,
        onRoadPrice: 5.50,
        overview: 'Captain 280 4WD is a modern mini tractor powered by a reliable Mitsubishi engine. It is highly optimized for orchards, greenhouse spraying, and inter-crop weeding.',
        features: ['Mitsubishi Japanese Engine', 'Narrow track options', 'Extremely comfortable side gears', 'ADDC lift'],
        specifications: {
          'No. of Cylinders': '3',
          'Horsepower': '28 HP',
          'Gear Box': '9 Forward + 3 Reverse',
          'Brakes': 'Oil Immersed Brakes',
          'Warranty': '2 Years'
        },
        applications: ['Vineyard Spraying', 'Mini Rotavator', 'Inter-culture tools', 'Light trailers'],
        suitableCrops: ['Grapes', 'Pomegranate', 'Orchard fruits', 'Sugarcane gaps'],
        pros: ['High quality Mitsubishi engine', 'Synchromesh side gear is extremely smooth', '4WD offers high pulling power'],
        cons: ['Service availability is restricted to specific state agencies'],
        colors: ['Red'],
        thumbnail: 'captain_280.jpg',
        gallery: [],
        brochurePdf: '',
        videoUrl: '',
        popular: false,
        latest: false,
        upcoming: false,
        featured: true,
        status: 'Published',
      }
    ];

    const seededTractors = [];
    for (let t of tractorData) {
      const doc = await Tractor.create(t);
      seededTractors.push(doc);
    }
    console.log('Tractors seeded.');

    // 6. Create Implements
    const implementsData = [
      {
        name: 'Mahindra Gyrovator ZXX 2.0m',
        type: 'Rotavator',
        brand: 'Mahindra',
        price: 1.15,
        horsepowerRequired: '40 - 55 HP',
        description: 'Heavy duty rotary tiller that prepares the seedbed in a single pass, saving fuel and time.',
        thumbnail: 'implement_rotavator.jpg',
        specifications: {
          'Working Width': '2.0 Meters',
          'No. of Blades': '48',
          'Weight': '380 Kg',
          'Drive Type': 'Gear Drive'
        },
        status: 'Published'
      },
      {
        name: 'Sonalika 9-Tyne Cultivator',
        type: 'Cultivator',
        brand: 'Sonalika',
        price: 0.28,
        horsepowerRequired: '35 - 45 HP',
        description: 'Rigid tyne cultivator designed to loosen and aerate the soil while mixing top layers.',
        thumbnail: 'implement_cultivator.jpg',
        specifications: {
          'No. of Tynes': '9',
          'Frame': 'Heavy Duty Box Frame',
          'Weight': '180 Kg',
          'Shovels': 'Reversible Carbon Steel'
        },
        status: 'Published'
      },
      {
        name: 'John Deere Disc Harrow (16 Disc)',
        type: 'Disc Harrow',
        brand: 'John Deere',
        price: 0.55,
        horsepowerRequired: '45 - 55 HP',
        description: 'Excellent for breaking hard soil layers, cutting crop residue, and preparing clean fields.',
        thumbnail: 'implement_harrow.jpg',
        specifications: {
          'No. of Discs': '16 Discs',
          'Disc Size': '22 Inches',
          'Weight': '420 Kg',
          'Gangs': 'Adjustable Gang Angle'
        },
        status: 'Published'
      },
      {
        name: 'Swaraj Reversible Plough',
        type: 'Plough',
        brand: 'Swaraj',
        price: 0.65,
        horsepowerRequired: '45 - 60 HP',
        description: 'Heavy duty two-bottom mouldboard plough that flips soil 180 degrees for trash burying and aerating.',
        thumbnail: 'implement_plough.jpg',
        specifications: {
          'No. of Bottoms': '2 Bottoms',
          'Weight': '290 Kg',
          'Type': 'Hydraulic Reversible'
        },
        status: 'Published'
      },
      {
        name: 'Farmtrac Automatic Seed Drill',
        type: 'Seed Drill',
        brand: 'Farmtrac',
        price: 0.85,
        horsepowerRequired: '40 - 50 HP',
        description: 'Multi-row seed and fertilizer placing drill that seeds uniformly in dry and wet soils.',
        thumbnail: 'implement_seed_drill.jpg',
        specifications: {
          'No. of Rows': '9 Rows',
          'Seed Box': '120 Kg capacity',
          'Weight': '240 Kg'
        },
        status: 'Published'
      },
      {
        name: 'Massey Ferguson Square Baler',
        type: 'Baler',
        brand: 'Massey Ferguson',
        price: 2.20,
        horsepowerRequired: '50 - 65 HP',
        description: 'Heavy duty square straw baler designed to collect paddy/wheat straw residue and package tight blocks.',
        thumbnail: 'implement_baler.jpg',
        specifications: {
          'Bale Size': '14 x 18 Inches',
          'Weight': '1350 Kg',
          'Knotter type': 'Heavy Duty Dual Knotters'
        },
        status: 'Published'
      }
    ];

    const seededImplements = [];
    for (let imp of implementsData) {
      const doc = await Implement.create(imp);
      seededImplements.push(doc);
    }
    console.log('Implements seeded.');

    // 7. Create Harvesters
    const harvestersData = [
      {
        name: 'Preet 982 Combine Harvester',
        type: 'Combine Harvester',
        brand: 'Preet',
        price: 21.5,
        horsepower: 110,
        description: 'High-performance multi-crop self-propelled combine harvester designed for wheat, paddy, and mustard.',
        thumbnail: 'harvester_preet.jpg',
        specifications: {
          'Cutting Width': '14 Feet',
          'Engine Power': '110 HP',
          'Grain Tank': '2000 Liters',
          'Threshing Mechanism': 'Rotor & Concave'
        },
        status: 'Published'
      },
      {
        name: 'Kartar 4000 Rice Harvester',
        type: 'Rice Harvester',
        brand: 'Kartar',
        price: 18.5,
        horsepower: 76,
        description: 'Track-driven specialized paddy/rice harvester that works smoothly in wet and muddy fields.',
        thumbnail: 'harvester_kartar.jpg',
        specifications: {
          'Drive Type': 'Rubber Crawlers / Tracks',
          'Engine Power': '76 HP',
          'Header Width': '10 Feet',
          'Grain Loss': 'Less than 1.5%'
        },
        status: 'Published'
      },
      {
        name: 'Kubota Harvester H120',
        type: 'Mini Harvester',
        brand: 'Kubota',
        price: 12.0,
        horsepower: 45,
        description: 'Compact crawl track harvester suitable for small plots of rice and wheat, designed with narrow lanes in mind.',
        thumbnail: 'harvester_mini.jpg',
        specifications: {
          'Engine Power': '45 HP',
          'Header Width': '6.5 Feet',
          'Drive Type': 'Rubber Crawlers'
        },
        status: 'Published'
      }
    ];

    const seededHarvesters = [];
    for (let harv of harvestersData) {
      const doc = await Harvester.create(harv);
      seededHarvesters.push(doc);
    }
    console.log('Harvesters seeded.');

    // 8. Create Dealers
    const dealers = await Dealer.insertMany([
      {
        dealerName: 'Amritsar Tractor Agencies',
        address: 'GT Road, Near bypass',
        district: 'Amritsar',
        state: 'Punjab',
        village: 'Verka',
        phone: '0183-2556677',
        email: 'amritsartractors@gmail.com',
        workingHours: '9:00 AM - 6:30 PM (Mon-Sat)',
        services: ['Sales', 'Service', 'Spare Parts', 'Exchange'],
        ratings: 4.8,
        brandsAuthorized: [createdBrands['Mahindra']._id, createdBrands['Swaraj']._id],
        reviews: [
          {
            user: regularUser._id,
            name: 'Ramesh Singh',
            rating: 5,
            comment: 'Excellent service and friendly sales staff. Got my Mahindra 575 at the best price!',
          }
        ]
      },
      {
        dealerName: 'Karnal Agri Machinery Zone',
        address: 'Sector 3, NH-1',
        district: 'Karnal',
        state: 'Haryana',
        village: 'Taraori',
        phone: '0184-2223344',
        email: 'karnalagri@yahoo.com',
        workingHours: '9:00 AM - 6:00 PM (Mon-Sat)',
        services: ['Sales', 'Service', 'Finance Booking'],
        ratings: 4.5,
        brandsAuthorized: [createdBrands['John Deere']._id, createdBrands['New Holland']._id],
        reviews: []
      },
      {
        dealerName: 'Pune Agricultural Equipments',
        address: 'Hadapsar Road',
        district: 'Pune',
        state: 'Maharashtra',
        village: 'Manjri',
        phone: '020-26655443',
        email: 'punetractors@outlook.com',
        workingHours: '9:30 AM - 6:00 PM (Mon-Sat)',
        services: ['Sales', 'Spare Parts', 'App Attachment Fitting'],
        ratings: 4.0,
        brandsAuthorized: [createdBrands['Kubota']._id, createdBrands['Sonalika']._id],
        reviews: []
      },
      {
        dealerName: 'Jaipur Farm Solutions',
        address: 'JDA Colony, Sikar Road',
        district: 'Jaipur',
        state: 'Rajasthan',
        village: 'Harmada',
        phone: '0141-2678901',
        email: 'jaipurfarms@gmail.com',
        workingHours: '9:00 AM - 6:00 PM (Mon-Sat)',
        services: ['Sales', 'Exchange', 'Finance Booking'],
        ratings: 4.7,
        brandsAuthorized: [createdBrands['Massey Ferguson']._id, createdBrands['Eicher']._id],
        reviews: []
      },
      {
        dealerName: 'Meerut Agro Dealers',
        address: 'Delhi Road, Opp sports complex',
        district: 'Meerut',
        state: 'Uttar Pradesh',
        village: 'Partapur',
        phone: '0121-2445566',
        email: 'meerutagro@gmail.com',
        workingHours: '9:00 AM - 6:30 PM (Mon-Sat)',
        services: ['Sales', 'Service', 'Spare Parts'],
        ratings: 4.2,
        brandsAuthorized: [createdBrands['Farmtrac']._id, createdBrands['Captain']._id],
        reviews: []
      }
    ]);
    console.log('Dealers seeded.');

    // 9. Create Blogs/News
    const blogsData = [
      {
        title: 'Essential Maintenance Tips for Tractor Engines',
        type: 'Tip',
        content: '<p>Regular maintenance ensures that your tractor runs efficiently and lasts for years. 1. Check engine oil levels daily. 2. Clean air filters frequently, especially in dusty fields. 3. Monitor radiator coolant levels to avoid overheating. 4. Maintain correct tyre pressure to ensure max traction and avoid fuel wastage. Proper care saves lakhs on repair bills!</p>',
        summary: 'Keep your tractor running smoothly with these 4 simple engine checkups.',
        author: contentMgr._id,
        tags: ['Maintenance', 'Farming Hacks', 'Engine'],
        thumbnail: 'blog_maintenance.jpg',
        views: 45,
        status: 'Published'
      },
      {
        title: 'Mahindra Launches Oja Smart Tractor Range in India',
        type: 'News',
        content: '<p>Mahindra & Mahindra recently introduced its highly anticipated Oja lightweight smart tractor models in India. Starting from 20 HP, these models offer 4WD, telematics, engine mapping, and smartphone controls. They are aimed at orchard farmers and paddy growers who demand high technology and compact designs.</p>',
        summary: 'Mahindra introduces modern Oja series targeting vineyards and wet mud farming.',
        author: contentMgr._id,
        tags: ['New Launch', 'Mahindra', 'Smart Farm'],
        thumbnail: 'blog_oja_launch.jpg',
        views: 120,
        status: 'Published'
      },
      {
        title: 'Paddy Harvesting Best Practices for High Yields',
        type: 'Blog',
        content: '<p>Paddy harvesting requires careful timing. Harvesting too early results in immature grains that break during milling, while harvesting too late leads to grain shedding and bird attacks. The ideal moisture content is between 20-22%. Utilizing track harvesters like the Kartar 4000 reduces crop damage and harvests 2-3 acres per hour.</p>',
        summary: 'Learn the correct timing and equipment for paddy harvesting to maximize grain profits.',
        author: contentMgr._id,
        tags: ['Paddy', 'Harvesting', 'Agronomy'],
        thumbnail: 'blog_paddy.jpg',
        views: 68,
        status: 'Published'
      },
      {
        title: 'Winter Tractor Storage Checklist',
        type: 'Tip',
        content: '<p>Winter weather can cause batteries to die and oil to gel. Ensure your tractor survives the winter cleanly: 1. Remove the battery and store it in a warm garage. 2. Drain old fuel and add stabilizers. 3. Cover exhaust pipes to prevent rodent entry. 4. Grease all hydraulic pistons to prevent rust.</p>',
        summary: 'Ensure your machine is fully protected during the cold storage season.',
        author: contentMgr._id,
        tags: ['Winter Care', 'Storage', 'Tips'],
        thumbnail: 'blog_maintenance.jpg',
        views: 29,
        status: 'Published'
      },
      {
        title: 'Swaraj Introduces New FE Series Models',
        type: 'News',
        content: '<p>Swaraj Tractors has officially unveiled three new models in its highly successful FE series. The new tractors feature upgraded heavy metal grilles, digital instrument clusters, and dual-clutch transmission configs as standard. They will hit dealerships in late September.</p>',
        summary: 'FE series gets modern tech updates with digital panels and dual gears.',
        author: contentMgr._id,
        tags: ['Swaraj', 'New Models', 'Agri Tech'],
        thumbnail: 'blog_oja_launch.jpg',
        views: 84,
        status: 'Published'
      },
      {
        title: 'Precision Agriculture Tools for Indian Farmers',
        type: 'Blog',
        content: '<p>Indian farming is rapidly digitizing. Precision tools such as GPS tractor guidance, laser land levellers, and crop sensors are helping farmers reduce seed wastage by 15% and increase fertilizer efficacy. Integrating these with standard utility tractors is becoming extremely affordable.</p>',
        summary: 'Discover how modern gadgets and levelers are boosting yields and cutting waste.',
        author: contentMgr._id,
        tags: ['AgriTech', 'Precision Farming', 'Future'],
        thumbnail: 'blog_paddy.jpg',
        views: 95,
        status: 'Published'
      }
    ];

    const seededBlogs = [];
    for (let blog of blogsData) {
      const doc = await Blog.create(blog);
      seededBlogs.push(doc);
    }
    console.log('Blogs and news seeded.');

    // 10. Seed Enquiries
    await Enquiry.insertMany([
      {
        type: 'Get Best Price',
        name: 'Gaurav Dhillon',
        phone: '9988776655',
        email: 'gauravdhillon@gmail.com',
        state: 'Punjab',
        district: 'Patiala',
        message: 'Looking for Mahindra 575 DI XP Plus price list and active dealer details.',
        referenceId: seededTractors[0]._id,
        referenceType: 'Tractor',
        status: 'Pending'
      },
      {
        type: 'Finance Enquiry',
        name: 'Vitthal Patil',
        phone: '9123456789',
        email: 'vitthalpatil@gmail.com',
        state: 'Maharashtra',
        district: 'Pune',
        message: 'Need dynamic loan details. Planning to purchase tractor on EMI.',
        referenceType: 'General',
        status: 'Contacted',
        notes: 'Called user. Wants to proceed with 3 year tenure.'
      },
      {
        type: 'Book Demo',
        name: 'Jaswant Singh',
        phone: '9888123456',
        email: 'jaswantsingh@gmail.com',
        state: 'Haryana',
        district: 'Karnal',
        message: 'Requesting test drive of John Deere 5310 next Tuesday morning.',
        referenceId: seededTractors[1]._id,
        referenceType: 'Tractor',
        status: 'Pending'
      },
      {
        type: 'Dealer Enquiry',
        name: 'Harendra Tomar',
        phone: '9765432100',
        email: 'harendra@gmail.com',
        state: 'Uttar Pradesh',
        district: 'Meerut',
        message: 'Interested in buying Rotavator. Requesting quote and callback.',
        referenceId: seededImplements[0]._id,
        referenceType: 'Implement',
        status: 'Pending'
      },
      {
        type: 'Download Brochure',
        name: 'Satnam Brar',
        phone: '9456789012',
        email: 'satnam@gmail.com',
        state: 'Punjab',
        district: 'Amritsar',
        message: 'Requesting brochure download link for Preet Combine Harvester.',
        referenceId: seededHarvesters[0]._id,
        referenceType: 'Harvester',
        status: 'Closed'
      }
    ]);
    console.log('Enquiries seeded.');

    // 11. Seed FAQs
    await FAQ.insertMany([
      {
        question: 'What is the standard warranty on Mahindra XP Plus series tractors?',
        answer: 'Mahindra XP Plus series tractors come with a comprehensive 6-year manufacturer warranty covering the engine and transmission.',
        category: 'Tractors',
        sortOrder: 1,
        status: 'Active'
      },
      {
        question: 'How do I choose the correct implement size for my tractor?',
        answer: 'You should match the implements horsepower requirement with your tractors PTO horsepower category. Using an oversized implement will damage the clutch.',
        category: 'Implements',
        sortOrder: 2,
        status: 'Active'
      },
      {
        question: 'Are mini tractors suitable for wet puddling operations in rice fields?',
        answer: 'Yes, 4WD mini tractors like the Mahindra Oja 2121 or Kubota Neostar are highly optimized with crawl gears and sealed axles, making them perfect for wet puddling.',
        category: 'Tractors',
        sortOrder: 3,
        status: 'Active'
      },
      {
        question: 'How does the ADDC hydraulic lift control help in plowing?',
        answer: 'ADDC (Advanced Draft and Depth Control) automatically raises the plow when hard soil resistance is encountered, preventing engine overload and keeping a uniform plowing depth.',
        category: 'General',
        sortOrder: 4,
        status: 'Active'
      },
      {
        question: 'Can I apply for a tractor loan directly through the website?',
        answer: 'Yes, you can click on the Request Price / Finance Enquiry buttons on any product page, and a partnered finance executive will contact you to collect documents.',
        category: 'Finance',
        sortOrder: 5,
        status: 'Active'
      }
    ]);
    console.log('FAQs seeded.');

    // 12. Seed Testimonials
    await Testimonial.insertMany([
      {
        name: 'Gurpreet Singh',
        designation: 'Paddy Farmer',
        location: 'Patiala, Punjab',
        rating: 5,
        message: 'Using Swaraj 855 FE for 4 years. It pulls the heavy 9-tyne cultivator effortlessly and uses very little diesel. Excellent machine!',
        avatar: 'avatar1.jpg',
        status: 'Active',
        featured: true
      },
      {
        name: 'Rajendra Prasad',
        designation: 'Sugarcane Grower',
        location: 'Jaipur, Rajasthan',
        rating: 4,
        message: 'The Massey Ferguson 241 Maha Shakti is the absolute king of haulage. It moves high sugarcane trolleys on steep mud ramps without slipping.',
        avatar: 'avatar2.jpg',
        status: 'Active',
        featured: true
      },
      {
        name: 'Satish Kumar',
        designation: 'Orchard Owner',
        location: 'Karnal, Haryana',
        rating: 5,
        message: 'Purchased Kubota Neostar for my vineyards. Since it is only 3 feet wide, it sprays vines smoothly without rubbing against side grapes.',
        avatar: 'avatar3.jpg',
        status: 'Active',
        featured: true
      },
      {
        name: 'Vikram Patil',
        designation: 'Horticulture Specialist',
        location: 'Nashik, Maharashtra',
        rating: 5,
        message: 'Direct dealer enquiry worked flawlessly. Got a callback from Pune Agro agency within 2 hours with the best quote and rotavator combo pricing.',
        avatar: 'avatar4.jpg',
        status: 'Active',
        featured: false
      }
    ]);
    console.log('Testimonials seeded.');

    // 13. Seed Videos
    await Video.insertMany([
      {
        title: 'Mahindra Oja 2121 4WD Walkaround Review',
        youtubeUrl: 'https://www.youtube.com/watch?v=J9Kj-c-wPsw',
        category: 'Walkaround',
        description: 'Complete walkaround, gears shift review, and field testing of the newest smart mini tractor.',
        featured: true,
        status: 'Published'
      },
      {
        title: 'John Deere 5310 GearPro Plowing Demo',
        youtubeUrl: 'https://www.youtube.com/watch?v=J9Kj-c-wPsw',
        category: 'Demo',
        description: 'Watch the John Deere 5310 in action pulling a heavy 3-bottom reversible MB plow in dry clay soil.',
        featured: true,
        status: 'Published'
      },
      {
        title: 'Mahindra 575 DI XP Plus Engine Maintenance Guide',
        youtubeUrl: 'https://www.youtube.com/watch?v=J9Kj-c-wPsw',
        category: 'Maintenance',
        description: 'Learn how to clean air filter, drain engine water trap, and check hydraulic oils on your XP plus.',
        featured: false,
        status: 'Published'
      }
    ]);
    console.log('Videos seeded.');

    // Copy dummy images to uploads directory to prevent broken image links
    const sourceImg = path.join(__dirname, '..', '..', '..', 'Frontend', 'public', 'Ultra.jpeg');
    const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    if (fs.existsSync(sourceImg)) {
      const allImageNames = [
        'banner_main_1.jpg', 'banner_main_2.jpg', 'banner_main_3.jpg',
        'mahindra_575.jpg', 'mahindra_575_gallery1.jpg', 'mahindra_575_gallery2.jpg',
        'john_deere_5310.jpg', 'john_deere_5310_gallery1.jpg',
        'sonalika_tiger_50.jpg', 'kubota_neostar.jpg', 'swaraj_855.jpg',
        'new_holland_3630.jpg', 'mahindra_oja.jpg',
        'implement_rotavator.jpg', 'implement_cultivator.jpg', 'implement_harrow.jpg',
        'harvester_preet.jpg', 'harvester_kartar.jpg',
        'blog_maintenance.jpg', 'blog_oja_launch.jpg', 'blog_paddy.jpg',
        'implement_plough.jpg', 'implement_seed_drill.jpg', 'implement_baler.jpg', 'implement_loader.jpg',
        'harvester_mini.jpg', 'harvester_rice.jpg',
        'massey_ferguson_241.jpg', 'farmtrac_60.jpg', 'eicher_242.jpg', 'captain_280.jpg',
        'avatar1.jpg', 'avatar2.jpg', 'avatar3.jpg', 'avatar4.jpg'
      ];
      for (const imgName of allImageNames) {
        const destPath = path.join(uploadsDir, imgName);
        fs.copyFileSync(sourceImg, destPath);
      }
      console.log('Replicated dummy image files in uploads folder successfully.');
    } else {
      console.log('Warning: Source image Ultra.jpeg not found in Frontend/public/.');
    }

    console.log('MongoDB Production Database Seeded Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDB();

