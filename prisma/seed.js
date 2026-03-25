const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // ─── Super Admin ───────────────────────────────────────────────
  const superAdmin = await prisma.superAdmin.upsert({
    where: { email: 'admin@medicare.com' },
    update: {},
    create: {
      email: 'admin@medicare.com',
      password: await bcrypt.hash('admin123', 12),
      name: 'Super Admin',
      phone: '9876543210',
    },
  });
  console.log('✅ Super Admin:', superAdmin.email);

  // ─── Specializations ───────────────────────────────────────────
  const specializationList = [
    { name: 'Cardiology', description: 'Heart and cardiovascular system' },
    { name: 'Dermatology', description: 'Skin, hair, and nails' },
    { name: 'Orthopedics', description: 'Bones, joints, and muscles' },
    { name: 'Pediatrics', description: 'Children and infants' },
    { name: 'Neurology', description: 'Brain and nervous system' },
    { name: 'Gynecology', description: "Women's health" },
    { name: 'ENT', description: 'Ear, nose, and throat' },
    { name: 'Ophthalmology', description: 'Eyes and vision' },
    { name: 'General Medicine', description: 'General health issues' },
    { name: 'Psychiatry', description: 'Mental health' },
  ];
  for (const spec of specializationList) {
    await prisma.specialization.upsert({
      where: { name: spec.name },
      update: {},
      create: spec,
    });
  }
  console.log('✅ Specializations created');

  // ─── Hospitals ─────────────────────────────────────────────────
  const hospitals = [];

  const h1 = await prisma.hospital.upsert({
    where: { email: 'hospital@medicare.com' },
    update: {},
    create: {
      hospitalId: 'HSP_001',
      name: 'City General Hospital',
      email: 'hospital@medicare.com',
      password: await bcrypt.hash('hospital123', 12),
      phone: '9876543211',
      address: '123 Main Street, Andheri',
      state: 'Maharashtra',
      district: 'Mumbai',
      city: 'Mumbai',
      pincode: '400001',
      type: 'MULTI_SPECIALITY',
      emergencyService: true,
      onlineConsultation: true,
      status: 'ACTIVE',
      facilities: ['ICU', 'Pharmacy', 'Lab', 'X-Ray', 'MRI', 'Blood Bank'],
      timings: { open: '00:00', close: '23:59', is24x7: true },
    },
  });
  hospitals.push(h1);
  console.log('✅ Hospital 1:', h1.name);

  const h2 = await prisma.hospital.upsert({
  where: { email: 'apollo@medicare.com' },
  update: {},
  create: {
    hospitalId: 'HSP_002',
    name: 'Apollo Specialty Hospital',
    email: 'apollo@medicare.com',
    password: await bcrypt.hash('hospital123', 12),
    phone: '9876543220',
    address: '45 OMR Road, Sholinganallur',
    state: 'Tamil Nadu',
    district: 'Chennai',
    city: 'Chennai',
    pincode: '600119',
    type: 'MULTI_SPECIALITY',  // ✅ fixed
    emergencyService: true,
    onlineConsultation: true,
    status: 'ACTIVE',
    facilities: ['ICU', 'NICU', 'Pharmacy', 'Lab', 'CT Scan', 'MRI', 'Dialysis'],
    timings: { open: '00:00', close: '23:59', is24x7: true },
  },
});
  hospitals.push(h2);
  console.log('✅ Hospital 2:', h2.name);

 const h3 = await prisma.hospital.upsert({
  where: { email: 'care@medicare.com' },
  update: {},
  create: {
    hospitalId: 'HSP_003',
    name: 'Care Clinic',
    email: 'care@medicare.com',
    password: await bcrypt.hash('hospital123', 12),
    phone: '9876543230',
    address: '12 MG Road, Indiranagar',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Bengaluru',
    pincode: '560038',
    type: 'CLINIC',            // ✅ fixed
    emergencyService: false,
    onlineConsultation: true,
    status: 'ACTIVE',
    facilities: ['Pharmacy', 'Lab', 'X-Ray'],
    timings: { open: '08:00', close: '20:00', is24x7: false },
  },
});
  hospitals.push(h3);
  console.log('✅ Hospital 3:', h3.name);

  // ─── Doctors ───────────────────────────────────────────────────
  const doctorSeeds = [
    {
      doctorId: 'DOC_001',
      hospitalId: h1.id,
      name: 'John Smith',
      email: 'doctor@medicare.com',
      phone: '9876543212',
      specializations: ['Cardiology', 'General Medicine'],
      qualification: 'MBBS, MD',
      experience: 10,
      consultationFee: 500,
      bloodGroup: 'O+',
      dutyTiming: { type: 'FULL_DAY', start: '09:00', end: '21:00' },
    },
    {
      doctorId: 'DOC_002',
      hospitalId: h1.id,
      name: 'Priya Sharma',
      email: 'priya@medicare.com',
      phone: '9876543240',
      specializations: ['Dermatology'],
      qualification: 'MBBS, MD (Dermatology)',
      experience: 7,
      consultationFee: 600,
      bloodGroup: 'B+',
      dutyTiming: { type: 'MORNING', start: '09:00', end: '14:00' },
    },
    {
      doctorId: 'DOC_003',
      hospitalId: h2.id,
      name: 'Ravi Kumar',
      email: 'ravi@medicare.com',
      phone: '9876543250',
      specializations: ['Orthopedics'],
      qualification: 'MBBS, MS (Ortho)',
      experience: 12,
      consultationFee: 800,
      bloodGroup: 'A+',
      dutyTiming: { type: 'FULL_DAY', start: '09:00', end: '21:00' },
    },
    {
      doctorId: 'DOC_004',
      hospitalId: h2.id,
      name: 'Anjali Mehta',
      email: 'anjali@medicare.com',
      phone: '9876543260',
      specializations: ['Gynecology', 'Pediatrics'],
      qualification: 'MBBS, DGO',
      experience: 9,
      consultationFee: 700,
      bloodGroup: 'AB+',
      dutyTiming: { type: 'EVENING', start: '14:00', end: '21:00' },
    },
    {
      doctorId: 'DOC_005',
      hospitalId: h3.id,
      name: 'Suresh Babu',
      email: 'suresh@medicare.com',
      phone: '9876543270',
      specializations: ['Neurology'],
      qualification: 'MBBS, DM (Neurology)',
      experience: 15,
      consultationFee: 1000,
      bloodGroup: 'O-',
      dutyTiming: { type: 'FULL_DAY', start: '09:00', end: '21:00' },
    },
    {
      doctorId: 'DOC_006',
      hospitalId: h3.id,
      name: 'Meena Reddy',
      email: 'meena@medicare.com',
      phone: '9876543280',
      specializations: ['ENT', 'General Medicine'],
      qualification: 'MBBS, MS (ENT)',
      experience: 6,
      consultationFee: 450,
      bloodGroup: 'B-',
      dutyTiming: { type: 'MORNING', start: '09:00', end: '14:00' },
    },
  ];

  const doctors = [];
  const doctorPassword = await bcrypt.hash('doctor123', 12);
  for (const d of doctorSeeds) {
    const doc = await prisma.doctor.upsert({
      where: { email: d.email },
      update: {},
      create: { ...d, password: doctorPassword, status: 'ACTIVE' },
    });
    doctors.push(doc);
    console.log(`✅ Doctor: Dr. ${doc.name}`);
  }

  // ─── Users ─────────────────────────────────────────────────────
  const userSeeds = [
    {
      email: 'user@medicare.com',
      phone: '9876543213',
      name: 'Test User',
      gender: 'male',
      bloodGroup: 'A+',
    },
    {
      email: 'rahul@medicare.com',
      phone: '9876543290',
      name: 'Rahul Verma',
      gender: 'male',
      bloodGroup: 'B+',
    },
    {
      email: 'sneha@medicare.com',
      phone: '9876543291',
      name: 'Sneha Patel',
      gender: 'female',
      bloodGroup: 'O+',
    },
    {
      email: 'amit@medicare.com',
      phone: '9876543292',
      name: 'Amit Singh',
      gender: 'male',
      bloodGroup: 'AB-',
    },
  ];

  const users = [];
  const userPassword = await bcrypt.hash('user123', 12);
  for (const u of userSeeds) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password: userPassword, role: 'USER' },
    });
    users.push(user);
    console.log(`✅ User: ${user.name}`);
  }

  // ─── Consultations & Payments ──────────────────────────────────
  const now = new Date();

  const consultationSeeds = [
    // Past completed - with payment
    {
      consultationId: 'CON_001',
      userId: users[0].id,
      hospitalId: h1.id,
      doctorId: doctors[0].id,
      type: 'ONLINE',
      status: 'COMPLETED',
      dateTime: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      description: 'Routine heart checkup',
      meetLink: 'https://meet.google.com/abc-defg-hij',
    },
    {
      consultationId: 'CON_002',
      userId: users[1].id,
      hospitalId: h1.id,
      doctorId: doctors[1].id,
      type: 'OFFLINE',
      status: 'COMPLETED',
      dateTime: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      description: 'Skin rash treatment',
    },
    {
      consultationId: 'CON_003',
      userId: users[2].id,
      hospitalId: h2.id,
      doctorId: doctors[2].id,
      type: 'OFFLINE',
      status: 'COMPLETED',
      dateTime: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      description: 'Knee pain consultation',
    },
    // Upcoming confirmed
    {
      consultationId: 'CON_004',
      userId: users[0].id,
      hospitalId: h1.id,
      doctorId: doctors[0].id,
      type: 'ONLINE',
      status: 'CONFIRMED',
      dateTime: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), // tomorrow
      description: 'Follow-up checkup',
      meetLink: 'https://meet.google.com/xyz-abcd-efg',
    },
    {
      consultationId: 'CON_005',
      userId: users[1].id,
      hospitalId: h2.id,
      doctorId: doctors[3].id,
      type: 'OFFLINE',
      status: 'CONFIRMED',
      dateTime: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // day after tomorrow
      description: 'Gynecology consultation',
    },
    // Pending
    {
      consultationId: 'CON_006',
      userId: users[2].id,
      hospitalId: h3.id,
      doctorId: doctors[4].id,
      type: 'ONLINE',
      status: 'PENDING',
      dateTime: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      description: 'Headache and dizziness',
      meetLink: 'https://meet.google.com/pqr-stuv-wxy',
    },
    {
      consultationId: 'CON_007',
      userId: users[3].id,
      hospitalId: h1.id,
      doctorId: doctors[1].id,
      type: 'OFFLINE',
      status: 'PENDING',
      dateTime: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000),
      description: 'Acne treatment',
    },
    // Cancelled
    {
      consultationId: 'CON_008',
      userId: users[0].id,
      hospitalId: h2.id,
      doctorId: doctors[2].id,
      type: 'OFFLINE',
      status: 'CANCELLED',
      dateTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      description: 'Back pain',
    },
    // Rescheduled
    {
      consultationId: 'CON_009',
      userId: users[1].id,
      hospitalId: h3.id,
      doctorId: doctors[5].id,
      type: 'ONLINE',
      status: 'RESCHEDULED',
      dateTime: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      rescheduledFrom: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      description: 'ENT consultation',
      meetLink: 'https://meet.google.com/lmn-opqr-stu',
    },
    // Today
    {
      consultationId: 'CON_010',
      userId: users[3].id,
      hospitalId: h1.id,
      doctorId: doctors[0].id,
      type: 'ONLINE',
      status: 'CONFIRMED',
      dateTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0), // today 11 AM
      description: 'Blood pressure check',
      meetLink: 'https://meet.google.com/today-meet-001',
    },
  ];

  const createdConsultations = [];
  for (const c of consultationSeeds) {
    const existing = await prisma.consultation.findUnique({
      where: { consultationId: c.consultationId },
    });
    if (!existing) {
      const created = await prisma.consultation.create({ data: c });
      createdConsultations.push(created);
    } else {
      createdConsultations.push(existing);
    }
  }
  console.log(`✅ ${createdConsultations.length} Consultations created`);

  // ─── Payments (for completed consultations) ────────────────────
  const paymentSeeds = [
    {
      paymentId: 'PAY_001',
      consultationId: createdConsultations[0].id,
      userId: users[0].id,
      amount: 500,
      status: 'COMPLETED',
      razorpayOrderId: 'order_test_001',
      razorpayPaymentId: 'pay_test_001',
    },
    {
      paymentId: 'PAY_002',
      consultationId: createdConsultations[1].id,
      userId: users[1].id,
      amount: 600,
      status: 'COMPLETED',
      razorpayOrderId: 'order_test_002',
      razorpayPaymentId: 'pay_test_002',
    },
    {
      paymentId: 'PAY_003',
      consultationId: createdConsultations[2].id,
      userId: users[2].id,
      amount: 800,
      status: 'COMPLETED',
      razorpayOrderId: 'order_test_003',
      razorpayPaymentId: 'pay_test_003',
    },
    {
      paymentId: 'PAY_004',
      consultationId: createdConsultations[3].id,
      userId: users[0].id,
      amount: 500,
      status: 'PENDING',
    },
    {
      paymentId: 'PAY_005',
      consultationId: createdConsultations[9].id, // today's consultation
      userId: users[3].id,
      amount: 500,
      status: 'COMPLETED',
      razorpayOrderId: 'order_test_005',
      razorpayPaymentId: 'pay_test_005',
    },
  ];

  for (const p of paymentSeeds) {
    await prisma.payment.upsert({
      where: { paymentId: p.paymentId },
      update: {},
      create: p,
    });
  }
  console.log('✅ Payments created');

  // ─── Weekly Revenue ────────────────────────────────────────────
  const revenueSeeds = [
    { hospitalId: h1.id, amount: 4500, weekStart: new Date('2026-01-06'), weekEnd: new Date('2026-01-12') },
    { hospitalId: h1.id, amount: 6200, weekStart: new Date('2026-01-13'), weekEnd: new Date('2026-01-19') },
    { hospitalId: h1.id, amount: 3800, weekStart: new Date('2026-01-20'), weekEnd: new Date('2026-01-26') },
    { hospitalId: h1.id, amount: 7100, weekStart: new Date('2026-02-03'), weekEnd: new Date('2026-02-09') },
    { hospitalId: h1.id, amount: 5500, weekStart: new Date('2026-02-10'), weekEnd: new Date('2026-02-16') },
    { hospitalId: h1.id, amount: 8200, weekStart: new Date('2026-02-17'), weekEnd: new Date('2026-02-23') },
    { hospitalId: h1.id, amount: 6900, weekStart: new Date('2026-03-03'), weekEnd: new Date('2026-03-09') },
    { hospitalId: h1.id, amount: 5100, weekStart: new Date('2026-03-10'), weekEnd: new Date('2026-03-16') },
    { hospitalId: h2.id, amount: 9500, weekStart: new Date('2026-01-06'), weekEnd: new Date('2026-01-12') },
    { hospitalId: h2.id, amount: 11200, weekStart: new Date('2026-02-03'), weekEnd: new Date('2026-02-09') },
    { hospitalId: h2.id, amount: 8800, weekStart: new Date('2026-03-03'), weekEnd: new Date('2026-03-09') },
    { hospitalId: h3.id, amount: 3200, weekStart: new Date('2026-01-06'), weekEnd: new Date('2026-01-12') },
    { hospitalId: h3.id, amount: 4100, weekStart: new Date('2026-02-03'), weekEnd: new Date('2026-02-09') },
    { hospitalId: h3.id, amount: 3700, weekStart: new Date('2026-03-03'), weekEnd: new Date('2026-03-09') },
  ];

  for (const r of revenueSeeds) {
    await prisma.revenue.create({ data: r }).catch(() => {}); // skip if duplicate
  }
  console.log('✅ Revenue records created');

  // ─── Settlements ───────────────────────────────────────────────
  const settlementSeeds = [
    {
      hospitalId: h1.id,
      amount: 14500,
      weekStart: new Date('2026-01-06'),
      weekEnd: new Date('2026-01-12'),
      status: 'SETTLED',
      settledAt: new Date('2026-01-14'),
      transactionId: 'TXN_001',
    },
    {
      hospitalId: h1.id,
      amount: 17200,
      weekStart: new Date('2026-02-03'),
      weekEnd: new Date('2026-02-09'),
      status: 'SETTLED',
      settledAt: new Date('2026-02-11'),
      transactionId: 'TXN_002',
    },
    {
      hospitalId: h1.id,
      amount: 12000,
      weekStart: new Date('2026-03-03'),
      weekEnd: new Date('2026-03-09'),
      status: 'PENDING',
    },
    {
      hospitalId: h2.id,
      amount: 20700,
      weekStart: new Date('2026-01-06'),
      weekEnd: new Date('2026-01-12'),
      status: 'SETTLED',
      settledAt: new Date('2026-01-14'),
      transactionId: 'TXN_003',
    },
    {
      hospitalId: h2.id,
      amount: 20000,
      weekStart: new Date('2026-03-03'),
      weekEnd: new Date('2026-03-09'),
      status: 'PENDING',
    },
  ];

  for (const s of settlementSeeds) {
    await prisma.settlement.create({ data: s }).catch(() => {});
  }
  console.log('✅ Settlements created');

  // ─── Summary ───────────────────────────────────────────────────
  console.log('\n🎉 Seed completed successfully!\n');
  console.log('==========================================');
  console.log('Login Credentials');
  console.log('==========================================');
  console.log('Super Admin : admin@medicare.com     / admin123');
  console.log('Hospital 1  : hospital@medicare.com  / hospital123');
  console.log('Hospital 2  : apollo@medicare.com    / hospital123');
  console.log('Hospital 3  : care@medicare.com      / hospital123');
  console.log('Doctor 1    : doctor@medicare.com    / doctor123');
  console.log('Doctor 2    : priya@medicare.com     / doctor123');
  console.log('Doctor 3    : ravi@medicare.com      / doctor123');
  console.log('User 1      : user@medicare.com      / user123');
  console.log('User 2      : rahul@medicare.com     / user123');
  console.log('==========================================');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
