require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const connectDB = require('../config/db');

// Helper: date N days ago from today
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

// Helper: date N days from now
const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
};

const seedData = async () => {
  try {
    await connectDB();

    // ── Clean existing demo user data ──
    const existingUser = await User.findOne({ email: 'demo@jobtracker.com' });
    if (existingUser) {
      await Application.deleteMany({ user: existingUser._id });
      await Notification.deleteMany({ user: existingUser._id });
      await User.deleteOne({ _id: existingUser._id });
      console.log('Cleaned existing demo user data');
    }

    // ── Create demo user ──
    const user = await User.create({
      name: 'Demo User',
      email: 'demo@jobtracker.com',
      password: 'demo123456',
      phone: '+92 300 1234567',
      bio: 'Final year CS student passionate about full-stack development. Looking for software engineering roles.',
      careerPreferences: 'Full-Stack Developer, Frontend Engineer, MERN Stack Developer',
      theme: 'indigo',
      darkMode: false,
      sidebarStyle: 'gradient',
    });

    console.log(`Demo user created: ${user.email} / demo123456`);

    // ── Applications (spread across ~3 months) ──
    const applications = [
      // Offers (success stories)
      {
        company: 'Google',
        position: 'Software Engineer',
        jobLink: 'https://careers.google.com/jobs/results/',
        dateApplied: daysAgo(75),
        status: 'Offer',
        contact: { name: 'Sarah Chen', email: 'sarah.chen@google.com', phone: '' },
        notes: 'Applied through university career portal. Had 4 rounds of interviews - phone screen, 2 technical, 1 behavioral. Received offer for Islamabad office.',
        reminders: [
          { title: 'Respond to offer', date: daysFromNow(5), type: 'deadline', isCompleted: false },
        ],
      },
      {
        company: 'Microsoft',
        position: 'Full Stack Developer',
        jobLink: 'https://careers.microsoft.com/',
        dateApplied: daysAgo(60),
        status: 'Offer',
        contact: { name: 'Ahmed Malik', email: 'a.malik@microsoft.com', phone: '+92 321 9876543' },
        notes: 'Referral from university alumni. Great team culture. Offer includes relocation package.',
        reminders: [],
      },

      // Interviews (in progress)
      {
        company: 'Amazon',
        position: 'Backend Developer',
        jobLink: 'https://www.amazon.jobs/',
        dateApplied: daysAgo(30),
        status: 'Interview',
        contact: { name: 'Lisa Park', email: 'lpark@amazon.com', phone: '' },
        notes: 'Passed OA and phone screen. Final loop interview scheduled. Focus on system design and leadership principles.',
        reminders: [
          { title: 'Final loop interview', date: daysFromNow(3), type: 'interview', isCompleted: false },
          { title: 'Review system design notes', date: daysFromNow(2), type: 'other', isCompleted: false },
        ],
      },
      {
        company: 'Spotify',
        position: 'Frontend Engineer',
        jobLink: 'https://www.lifeatspotify.com/jobs',
        dateApplied: daysAgo(25),
        status: 'Interview',
        contact: { name: 'Emma Johnson', email: 'emma.j@spotify.com', phone: '' },
        notes: 'Technical interview went well. They loved my React portfolio project. Waiting for final round schedule.',
        reminders: [
          { title: 'Follow up with recruiter', date: daysFromNow(1), type: 'follow-up', isCompleted: false },
        ],
      },
      {
        company: 'Stripe',
        position: 'Software Engineer - Payments',
        jobLink: 'https://stripe.com/jobs',
        dateApplied: daysAgo(20),
        status: 'Interview',
        contact: { name: 'David Kim', email: 'dkim@stripe.com', phone: '' },
        notes: 'Had first technical interview. Very focused on API design and error handling. Second round next week.',
        reminders: [
          { title: 'Technical interview round 2', date: daysFromNow(5), type: 'interview', isCompleted: false },
        ],
      },

      // Screening
      {
        company: 'Netflix',
        position: 'UI Engineer',
        jobLink: 'https://jobs.netflix.com/',
        dateApplied: daysAgo(15),
        status: 'Screening',
        contact: { name: 'Mike Torres', email: '', phone: '' },
        notes: 'Applied for the streaming UI team. Resume under review.',
        reminders: [],
      },
      {
        company: 'Shopify',
        position: 'React Developer',
        jobLink: 'https://www.shopify.com/careers',
        dateApplied: daysAgo(12),
        status: 'Screening',
        contact: { name: '', email: 'recruiting@shopify.com', phone: '' },
        notes: 'Applied via LinkedIn. Position is remote-first which is great.',
        reminders: [
          { title: 'Check application status', date: daysFromNow(3), type: 'follow-up', isCompleted: false },
        ],
      },
      {
        company: 'Atlassian',
        position: 'Full Stack Engineer',
        jobLink: 'https://www.atlassian.com/company/careers',
        dateApplied: daysAgo(10),
        status: 'Screening',
        contact: { name: 'Priya Sharma', email: 'priya@atlassian.com', phone: '' },
        notes: 'Applied for the Jira team. Had initial HR call, waiting for technical screen.',
        reminders: [],
      },

      // Recently applied
      {
        company: 'Meta',
        position: 'Software Engineer - React',
        jobLink: 'https://www.metacareers.com/',
        dateApplied: daysAgo(7),
        status: 'Applied',
        contact: { name: '', email: '', phone: '' },
        notes: 'Dream role working on React core. Applied through referral.',
        reminders: [],
      },
      {
        company: 'Vercel',
        position: 'Frontend Developer',
        jobLink: 'https://vercel.com/careers',
        dateApplied: daysAgo(5),
        status: 'Applied',
        contact: { name: '', email: 'jobs@vercel.com', phone: '' },
        notes: 'Love Next.js - would be amazing to work on it. Remote position.',
        reminders: [],
      },
      {
        company: 'GitHub',
        position: 'Software Engineer',
        jobLink: 'https://github.com/about/careers',
        dateApplied: daysAgo(3),
        status: 'Applied',
        contact: { name: '', email: '', phone: '' },
        notes: 'Applied for the Copilot team. Showcased my open source contributions.',
        reminders: [],
      },
      {
        company: 'Figma',
        position: 'Full Stack Engineer',
        jobLink: 'https://www.figma.com/careers/',
        dateApplied: daysAgo(2),
        status: 'Applied',
        contact: { name: '', email: '', phone: '' },
        notes: 'Interesting role combining design tools with engineering. Applied via website.',
        reminders: [],
      },
      {
        company: 'Notion',
        position: 'Backend Engineer',
        jobLink: 'https://www.notion.so/careers',
        dateApplied: daysAgo(1),
        status: 'Applied',
        contact: { name: '', email: '', phone: '' },
        notes: 'Applied yesterday. Love the product - use it daily for notes.',
        reminders: [],
      },

      // Rejected (learning experiences)
      {
        company: 'Apple',
        position: 'iOS Developer',
        jobLink: 'https://jobs.apple.com/',
        dateApplied: daysAgo(90),
        status: 'Rejected',
        contact: { name: 'James Lee', email: '', phone: '' },
        notes: 'Rejected after second round. Feedback: need more Swift/iOS experience. Focus on web roles instead.',
        reminders: [],
      },
      {
        company: 'Tesla',
        position: 'Software Engineer',
        jobLink: 'https://www.tesla.com/careers',
        dateApplied: daysAgo(65),
        status: 'Rejected',
        contact: { name: '', email: '', phone: '' },
        notes: 'Didn\'t pass the online assessment. Questions were heavily focused on algorithms. Need more practice.',
        reminders: [],
      },
      {
        company: 'Uber',
        position: 'Backend Engineer',
        jobLink: 'https://www.uber.com/us/en/careers/',
        dateApplied: daysAgo(50),
        status: 'Rejected',
        contact: { name: 'Raj Patel', email: '', phone: '' },
        notes: 'Made it to onsite but was rejected. Good experience though - improved system design skills.',
        reminders: [],
      },
    ];

    // Insert all applications
    const createdApps = [];
    for (const appData of applications) {
      const app = await Application.create({
        user: user._id,
        ...appData,
      });
      createdApps.push(app);
    }
    console.log(`${createdApps.length} applications created`);

    // ── Notifications ──
    const notifications = [
      {
        title: 'Welcome!',
        message: 'Welcome to Job Application Tracker. Start adding your job applications to stay organized!',
        type: 'system',
        isRead: true,
        createdAt: daysAgo(75),
      },
      {
        title: 'Application Added',
        message: 'You added a new application for Software Engineer at Google.',
        type: 'info',
        isRead: true,
        link: `/applications/${createdApps[0]._id}`,
        createdAt: daysAgo(75),
      },
      {
        title: 'Status Updated',
        message: 'Application for Software Engineer at Google changed from Applied to Screening.',
        type: 'status-update',
        isRead: true,
        link: `/applications/${createdApps[0]._id}`,
        createdAt: daysAgo(60),
      },
      {
        title: 'Status Updated',
        message: 'Application for Software Engineer at Google changed from Screening to Interview.',
        type: 'status-update',
        isRead: true,
        link: `/applications/${createdApps[0]._id}`,
        createdAt: daysAgo(45),
      },
      {
        title: 'Status Updated',
        message: 'Application for Software Engineer at Google changed from Interview to Offer.',
        type: 'status-update',
        isRead: true,
        link: `/applications/${createdApps[0]._id}`,
        createdAt: daysAgo(20),
      },
      {
        title: 'Offer Received!',
        message: 'Congratulations! You received an offer from Microsoft for Full Stack Developer.',
        type: 'status-update',
        isRead: true,
        link: `/applications/${createdApps[1]._id}`,
        createdAt: daysAgo(15),
      },
      {
        title: 'Interview Scheduled',
        message: 'Your interview at Amazon for Backend Developer is coming up. Good luck!',
        type: 'reminder',
        isRead: false,
        link: `/applications/${createdApps[2]._id}`,
        createdAt: daysAgo(2),
      },
      {
        title: 'Application Added',
        message: 'You added a new application for Software Engineer at GitHub.',
        type: 'info',
        isRead: false,
        link: `/applications/${createdApps[10]._id}`,
        createdAt: daysAgo(3),
      },
      {
        title: 'Reminder',
        message: 'Follow up with Spotify recruiter about final interview round.',
        type: 'reminder',
        isRead: false,
        link: `/applications/${createdApps[3]._id}`,
        createdAt: daysAgo(1),
      },
      {
        title: 'Application Added',
        message: 'You added a new application for Backend Engineer at Notion.',
        type: 'info',
        isRead: false,
        link: `/applications/${createdApps[12]._id}`,
        createdAt: daysAgo(1),
      },
    ];

    for (const notifData of notifications) {
      const { createdAt, ...rest } = notifData;
      const notif = await Notification.create({
        user: user._id,
        ...rest,
      });
      // Manually set createdAt for realistic timestamps
      await Notification.updateOne({ _id: notif._id }, { $set: { createdAt } });
    }
    console.log(`${notifications.length} notifications created`);

    // ── Summary ──
    console.log('\n═══════════════════════════════════════');
    console.log('  Seed Data Created Successfully!');
    console.log('═══════════════════════════════════════');
    console.log(`  Login:    demo@jobtracker.com`);
    console.log(`  Password: demo123456`);
    console.log('───────────────────────────────────────');
    console.log(`  Applications: ${createdApps.length}`);
    console.log(`    ├─ Offers:     2 (Google, Microsoft)`);
    console.log(`    ├─ Interviews: 3 (Amazon, Spotify, Stripe)`);
    console.log(`    ├─ Screening:  3 (Netflix, Shopify, Atlassian)`);
    console.log(`    ├─ Applied:    5 (Meta, Vercel, GitHub, Figma, Notion)`);
    console.log(`    └─ Rejected:   3 (Apple, Tesla, Uber)`);
    console.log(`  Notifications:   ${notifications.length}`);
    console.log(`    ├─ Read:       6`);
    console.log(`    └─ Unread:     4`);
    console.log('═══════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
