// Mock data for demo mode
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const randomDelay = () => delay(300 + Math.random() * 500);

// ── Mock Users ──
const mockUsers = {
  'user@example.com': {
    email: 'user@example.com',
    password: 'password123',
    fullName: 'Ahmed Ben Salem',
    phoneNumber: '12345678',
    role: 'USER',
    status: 'ACTIVE',
    emailVerified: true,
    phoneVerified: true
  },
  'admin@evcharge.tn': {
    email: 'admin@evcharge.tn',
    password: 'admin12345',
    fullName: 'Admin Controller',
    phoneNumber: '87654321',
    role: 'ADMIN',
    status: 'ACTIVE',
    emailVerified: true,
    phoneVerified: true
  }
};

// ── Mock Cars ──
let mockCars = [
  {
    id: 'car-001',
    plateNumber: '123TUN4567',
    chassisNumber: 'WBAJB0C51JB084264',
    status: 'VERIFIED',
    registrationDate: '2025-11-15T10:30:00Z'
  },
  {
    id: 'car-002',
    plateNumber: '456TUN7890',
    chassisNumber: '5YJSA1DG9DFP14705',
    status: 'UNVERIFIED',
    registrationDate: '2025-12-20T14:15:00Z'
  },
  {
    id: 'car-003',
    plateNumber: '789TUN1234',
    chassisNumber: '1N4AZ0CP5DC312345',
    status: 'BLOCKED',
    registrationDate: '2026-01-10T09:00:00Z',
    blockedUntil: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString()
  }
];

// ── Mock Stations ──
const mockStations = [
  {
    stationId: 'st-001',
    stationName: 'Tunis City Center Hub',
    cityName: 'Tunis',
    townName: 'Bab Bhar',
    latitude: 36.7998,
    longitude: 10.1658,
    createdAt: '2025-06-01T08:00:00Z'
  },
  {
    stationId: 'st-002',
    stationName: 'La Marsa Supercharger',
    cityName: 'La Marsa',
    townName: 'La Marsa Centre',
    latitude: 36.8765,
    longitude: 10.3247,
    createdAt: '2025-07-15T10:00:00Z'
  },
  {
    stationId: 'st-003',
    stationName: 'Sousse Corniche Station',
    cityName: 'Sousse',
    townName: 'Corniche',
    latitude: 35.8254,
    longitude: 10.6084,
    createdAt: '2025-08-20T12:00:00Z'
  },
  {
    stationId: 'st-004',
    stationName: 'Sfax Industrial Park',
    cityName: 'Sfax',
    townName: 'Zone Industrielle',
    latitude: 34.7406,
    longitude: 10.7603,
    createdAt: '2025-09-10T09:30:00Z'
  },
  {
    stationId: 'st-005',
    stationName: 'Hammamet Beach Resort',
    cityName: 'Hammamet',
    townName: 'Zone Touristique',
    latitude: 36.4007,
    longitude: 10.6140,
    createdAt: '2025-10-05T11:00:00Z'
  },
  {
    stationId: 'st-006',
    stationName: 'Carthage Heritage Point',
    cityName: 'Tunis',
    townName: 'Carthage',
    latitude: 36.8528,
    longitude: 10.3233,
    createdAt: '2025-11-18T14:00:00Z'
  }
];

// ── Mock Ports ──
const mockPorts = {
  'st-001': [
    { id: 'p-001', name: 'Port A1', accessIdentifier: 'TCC-A1', status: 'AVAILABLE' },
    { id: 'p-002', name: 'Port A2', accessIdentifier: 'TCC-A2', status: 'RESERVED' },
    { id: 'p-003', name: 'Port B1', accessIdentifier: 'TCC-B1', status: 'AVAILABLE' },
    { id: 'p-004', name: 'Port B2', accessIdentifier: 'TCC-B2', status: 'OUT_OF_SERVICE' },
  ],
  'st-002': [
    { id: 'p-005', name: 'Port 1', accessIdentifier: 'LM-01', status: 'AVAILABLE' },
    { id: 'p-006', name: 'Port 2', accessIdentifier: 'LM-02', status: 'AVAILABLE' },
    { id: 'p-007', name: 'Port 3', accessIdentifier: 'LM-03', status: 'RESERVED' },
  ],
  'st-003': [
    { id: 'p-008', name: 'SC-01', accessIdentifier: 'SC-A', status: 'AVAILABLE' },
    { id: 'p-009', name: 'SC-02', accessIdentifier: 'SC-B', status: 'OUT_OF_SERVICE' },
  ],
  'st-004': [
    { id: 'p-010', name: 'Bay 1', accessIdentifier: 'SIP-1', status: 'AVAILABLE' },
    { id: 'p-011', name: 'Bay 2', accessIdentifier: 'SIP-2', status: 'AVAILABLE' },
    { id: 'p-012', name: 'Bay 3', accessIdentifier: 'SIP-3', status: 'AVAILABLE' },
    { id: 'p-013', name: 'Bay 4', accessIdentifier: 'SIP-4', status: 'RESERVED' },
  ],
  'st-005': [
    { id: 'p-014', name: 'Beach 1', accessIdentifier: 'HBR-1', status: 'AVAILABLE' },
    { id: 'p-015', name: 'Beach 2', accessIdentifier: 'HBR-2', status: 'RESERVED' },
  ],
  'st-006': [
    { id: 'p-016', name: 'Heritage A', accessIdentifier: 'CHP-A', status: 'AVAILABLE' },
    { id: 'p-017', name: 'Heritage B', accessIdentifier: 'CHP-B', status: 'AVAILABLE' },
    { id: 'p-018', name: 'Heritage C', accessIdentifier: 'CHP-C', status: 'OUT_OF_SERVICE' },
  ],
};

// ── API Simulation ──
export const mockApi = {
  // Auth
  register: async (data) => {
    await randomDelay();
    if (mockUsers[data.email]) {
      throw { status: 409, message: 'Email already registered', details: null };
    }
    return {
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      email: data.email,
      SmsMsg: 'OTP sent to your phone',
      SmsSent: true,
      emailMsg: 'Verification email sent',
      emailSent: true
    };
  },

  login: async (data) => {
    await randomDelay();
    const user = mockUsers[data.email];
    if (!user || user.password !== data.password) {
      throw { status: 401, message: 'Invalid email or password', details: null };
    }
    if (!user.emailVerified) {
      throw { status: 401, message: 'Please verify your email before logging in', details: null };
    }
    return {
      accessToken: 'mock-access-' + Date.now(),
      refreshToken: 'mock-refresh-' + Date.now(),
      user: { email: user.email, role: user.role, status: user.status, fullName: user.fullName }
    };
  },

  logout: async () => {
    await randomDelay();
    return 'Logged out successfully';
  },

  refresh: async () => {
    await randomDelay();
    return {
      accessToken: 'mock-access-refreshed-' + Date.now(),
      refreshToken: 'mock-refresh-refreshed-' + Date.now()
    };
  },

  verifyEmail: async ({ email, code }) => {
    await randomDelay();
    if (code === '123456') return 'Email verified successfully';
    throw { status: 400, message: 'Invalid verification code', details: [{ field: 'code', message: 'Code is incorrect' }] };
  },

  resendEmailVerification: async () => {
    await randomDelay();
    return 'Verification email resent successfully';
  },

  verifyPhone: async ({ code }) => {
    await randomDelay();
    if (code === '123456') return 'Phone verified successfully';
    throw { status: 400, message: 'Invalid verification code', details: [{ field: 'code', message: 'Code is incorrect' }] };
  },

  resendPhoneVerification: async () => {
    await randomDelay();
    return 'Verification phone resent successfully';
  },

  // User
  getMe: async () => {
    await randomDelay();
    return 'user@example.com';
  },

  // Cars
  getMyCars: async () => {
    await randomDelay();
    return [...mockCars];
  },

  getCar: async (carId) => {
    await randomDelay();
    const car = mockCars.find(c => c.id === carId);
    if (!car) throw { status: 404, message: 'Car not found', details: null };
    return { ...car };
  },

  addCar: async (data) => {
    await randomDelay();
    const newCar = {
      id: 'car-' + Date.now(),
      plateNumber: data.plateNumber,
      chassisNumber: data.chassisNumber,
      status: 'UNVERIFIED',
      registrationDate: new Date().toISOString()
    };
    mockCars.push(newCar);
    return {
      PlateNumber: newCar.plateNumber,
      ChassisNumber: newCar.chassisNumber,
      RegisteredAt: newCar.registrationDate
    };
  },

  resendCarVerification: async (carId) => {
    await randomDelay();
    const car = mockCars.find(c => c.id === carId);
    if (!car) throw { status: 404, message: 'Car not found', details: null };
    if (car.status === 'BLOCKED') {
      const blockedUntil = new Date(car.blockedUntil);
      if (blockedUntil > new Date()) {
        const diff = blockedUntil - new Date();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        throw {
          status: 423,
          message: 'Car is blocked. Please wait before retrying.',
          details: [{ field: 'hoursRemaining', message: String(hours) }, { field: 'minutesRemaining', message: String(minutes) }]
        };
      }
    }
    return { message: 'Verification resent', plateNumber: car.plateNumber };
  },

  deleteCar: async (carId) => {
    await randomDelay();
    const idx = mockCars.findIndex(c => c.id === carId);
    if (idx === -1) throw { status: 404, message: 'Car not found', details: null };
    const [deleted] = mockCars.splice(idx, 1);
    return deleted;
  },

  deleteAllCars: async () => {
    await randomDelay();
    const deleted = [...mockCars];
    mockCars = [];
    return deleted;
  },

  // Stations
  getStations: async () => {
    await randomDelay();
    return [...mockStations];
  },

  getStation: async (id) => {
    await randomDelay();
    const station = mockStations.find(s => s.stationId === id);
    if (!station) throw { status: 404, message: 'Station not found', details: null };
    return { ...station };
  },

  getStationPorts: async (id) => {
    await randomDelay();
    const station = mockStations.find(s => s.stationId === id);
    if (!station) throw { status: 404, message: 'Station not found', details: null };
    return {
      station: { ...station },
      ports: mockPorts[id] || []
    };
  },

  addStation: async (data) => {
    await randomDelay();
    const newStation = {
      stationId: 'st-' + Date.now(),
      stationName: data.stationName,
      cityName: data.city,
      townName: data.town,
      latitude: data.latitude,
      longitude: data.longitude,
      createdAt: new Date().toISOString()
    };
    mockStations.push(newStation);
    return newStation;
  },

  deleteStation: async (id) => {
    await randomDelay();
    const idx = mockStations.findIndex(s => s.stationId === id);
    if (idx === -1) throw { status: 404, message: 'Station not found', details: null };
    const [deleted] = mockStations.splice(idx, 1);
    return deleted;
  }
};
