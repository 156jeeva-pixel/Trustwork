require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const Job      = require('../models/Job');
const { Contract, Transaction } = require('../models/Contract');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected');

  await User.deleteMany({});
  await Job.deleteMany({});
  await Contract.deleteMany({});
  await Transaction.deleteMany({});
  console.log('🗑️  Cleared old data');

  const hash = await bcrypt.hash('password123', 10);

  const users = await User.insertMany([
    { name: 'Admin User',      email: 'admin@trustwork.io',  password: hash, role: 'admin',      isVerified: true },
    { name: 'Rahul Kumar',     email: 'rahul@example.com',   password: hash, role: 'freelancer',  isVerified: true,
      title: 'Full Stack Developer', bio: '5+ years in React, Node.js and Solidity smart contracts.',
      skills: ['React','Node.js','Solidity','MongoDB'], hourlyRate: 2800,
      rating: { average: 4.9, count: 87 }, totalJobsCompleted: 87, totalEarned: 48.2 },
    { name: 'Priya Sharma',    email: 'priya@example.com',   password: hash, role: 'freelancer',  isVerified: true,
      title: 'UI/UX Designer', bio: 'Product designer with 6 years experience in Figma and design systems.',
      skills: ['Figma','UI/UX','CSS','Prototyping'], hourlyRate: 2200,
      rating: { average: 4.8, count: 63 }, totalJobsCompleted: 63 },
    { name: 'Arjun Mehta',     email: 'arjun@example.com',   password: hash, role: 'freelancer',  isVerified: true,
      title: 'Smart Contract Developer', bio: 'Blockchain specialist with expertise in DeFi and NFT contracts.',
      skills: ['Solidity','Hardhat','Web3.js','Ethereum'], hourlyRate: 4500,
      rating: { average: 4.7, count: 41 }, totalJobsCompleted: 41 },
    { name: 'TechCorp Ltd.',   email: 'client@techcorp.com', password: hash, role: 'client',      isVerified: true, totalSpent: 82.5 },
    { name: 'StartupABC',      email: 'client@startup.com',  password: hash, role: 'client',      isVerified: true, totalSpent: 12.0 },
    { name: 'Vikram Nair',     email: 'vikram@example.com',  password: hash, role: 'freelancer',  isVerified: false,
      title: 'Backend Developer', skills: ['Node.js','PostgreSQL','Docker'], hourlyRate: 2600 },
  ]);

  const [admin, rahul, priya, arjun, techcorp, startup] = users;

  const jobs = await Job.insertMany([
    {
      title: 'Build a DeFi Dashboard',
      description: 'React + Web3 developer needed to build a DeFi portfolio tracker with real-time price feeds, wallet connection, and beautiful charts.',
      client: techcorp._id, budget: 5.0,
      deadline: new Date(Date.now() + 14 * 86400000),
      skills: ['React','Web3.js','Node.js'], experienceLevel: 'expert', status: 'open',
    },
    {
      title: 'React Native Mobile App for Food Delivery',
      description: 'Cross-platform mobile app with Google Maps integration, real-time order tracking, and push notifications.',
      client: startup._id, budget: 2.2,
      deadline: new Date(Date.now() + 21 * 86400000),
      skills: ['React Native','Firebase'], experienceLevel: 'intermediate', status: 'open',
    },
    {
      title: 'NFT Marketplace Smart Contract',
      description: 'Develop ERC-721 smart contracts for an NFT marketplace with royalty support, auctions, and buy-now features. Must be gas-optimized.',
      client: techcorp._id, budget: 8.0,
      deadline: new Date(Date.now() + 30 * 86400000),
      skills: ['Solidity','Hardhat','Ethereum'], experienceLevel: 'expert', status: 'open',
    },
    {
      title: 'E-Commerce Website with Payment Gateway',
      description: 'Full e-commerce platform with product listings, cart, checkout, and payment integration.',
      client: techcorp._id, budget: 2.5,
      deadline: new Date(Date.now() + 10 * 86400000),
      skills: ['React','Node.js','MongoDB'], experienceLevel: 'intermediate', status: 'in_progress',
      assignedFreelancer: rahul._id, escrowFunded: true, escrowTxHash: '0x4f2a8b91',
    },
    {
      title: 'UI Design for Web3 Wallet App',
      description: 'Design a clean, modern UI for a crypto wallet app. Deliver Figma files with all screens, components, and interactive prototype.',
      client: startup._id, budget: 1.5,
      deadline: new Date(Date.now() + 7 * 86400000),
      skills: ['Figma','UI/UX'], experienceLevel: 'intermediate', status: 'open',
    },
  ]);

  console.log(`✅ Created ${users.length} users and ${jobs.length} jobs`);
  console.log('\n🌱 Test accounts:');
  console.log('  Admin      → admin@trustwork.io      / password123');
  console.log('  Freelancer → rahul@example.com       / password123');
  console.log('  Freelancer → priya@example.com       / password123');
  console.log('  Client     → client@techcorp.com     / password123');
  console.log('  Pending    → vikram@example.com      / password123');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => { console.error('❌', err); process.exit(1); });
