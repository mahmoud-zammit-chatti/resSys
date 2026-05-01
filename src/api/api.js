const API_BASE_URL = 'https://reservationsystem-rky4.onrender.com/api/v1';

// Refresh lock: ensures only ONE token refresh runs at a time.
// All concurrent 401 requests wait for the same refresh promise instead of
// each triggering their own, which would exhaust the refresh token immediately.
let _refreshPromise = null;

async function doRefresh() {
  if (_refreshPromise) return _refreshPromise; // reuse in-flight refresh

  _refreshPromise = (async () => {
    const tokens = JSON.parse(localStorage.getItem('evcharge_tokens') || 'null');
    if (!tokens?.refreshToken) throw new Error('No refresh token');

    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokens.refreshToken })
    });

    if (!res.ok) {
      // Refresh rejected — clear session and redirect
      localStorage.removeItem('evcharge_tokens');
      localStorage.removeItem('evcharge_user');
      window.location.href = '/login';
      throw { status: 401, message: 'Session expired. Please log in again.' };
    }

    const newTokens = await res.json();
    localStorage.setItem('evcharge_tokens', JSON.stringify({
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken || tokens.refreshToken
    }));
    return newTokens;
  })().finally(() => {
    _refreshPromise = null; // release lock when done (success or failure)
  });

  return _refreshPromise;
}

async function fetchWithAuth(endpoint, options = {}, isRetry = false) {
  const tokens = JSON.parse(localStorage.getItem('evcharge_tokens') || 'null');

  const headers = new Headers(options.headers || {});

  // If we are passing FormData, do NOT set Content-Type to application/json
  // fetch will automatically set it to multipart/form-data with the correct boundary
  if (!(options.body instanceof FormData)) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
  }

  if (tokens?.accessToken) {
    headers.set('Authorization', `Bearer ${tokens.accessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorData;
    const isJson = response.headers.get('content-type')?.includes('application/json');
    try {
      errorData = isJson ? await response.json() : { message: await response.text() };
    } catch (e) {
      errorData = { message: 'An unexpected error occurred' };
    }

    // Handle 401 Unauthorized (token expired) — use the refresh lock
    if (response.status === 401 && !isRetry && tokens?.refreshToken) {
      try {
        await doRefresh(); // waits for a shared refresh; no duplicate calls
        return fetchWithAuth(endpoint, options, true); // retry with new token
      } catch (refreshError) {
        throw { status: 401, message: 'Session expired. Please log in again.' };
      }
    }

    throw {
      status: response.status,
      message: errorData.message || errorData.error || 'Request failed',
      details: errorData.details || null
    };
  }

  // Handle empty responses
  const text = await response.text();
  if (!text) return null;

  // Handle JSON vs Text
  try {
    return JSON.parse(text);
  } catch (e) {
    return text;
  }
}

export const api = {
  // Auth
  register: (data) => fetchWithAuth('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  login: (data) => fetchWithAuth('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  logout: () => fetchWithAuth('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({
      refreshToken: JSON.parse(localStorage.getItem('evcharge_tokens') || '{}').refreshToken
    })
  }),

  refresh: () => {
    // Handled internally by fetchWithAuth, but exposed if needed manually
    const tokens = JSON.parse(localStorage.getItem('evcharge_tokens') || '{}');
    return fetchWithAuth('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: tokens.refreshToken })
    });
  },

  verifyEmail: ({ email, code }) => fetchWithAuth('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email, code })
  }),

  resendEmailVerification: ({ email }) => fetchWithAuth('/auth/resend-verification-email', {
    method: 'POST',
    body: JSON.stringify({ email })
  }),

  verifyPhone: ({ code }) => fetchWithAuth('/auth/verify-phone', {
    method: 'POST',
    body: JSON.stringify({ code })
  }),

  resendPhoneVerification: () => fetchWithAuth('/auth/resend-verification-phone', {
    method: 'POST'
  }),

  // User
  getMe: () => fetchWithAuth('/users/me', {
    method: 'GET'
  }),

  // Cars
  getMyCars: () => fetchWithAuth('/car/my-cars', {
    method: 'GET'
  }),

  getCar: (carId) => fetchWithAuth(`/car/${carId}/my-car`, {
    method: 'GET'
  }),

  addCar: (data) => {
    const formData = new FormData();
    formData.append('plateNumber', data.plateNumber);
    formData.append('chassisNumber', data.chassisNumber);
    if (data.carteGriseImage) {
      formData.append('carteGriseImage', data.carteGriseImage);
    }
    return fetchWithAuth('/car/add', {
      method: 'POST',
      body: formData
    });
  },

  resendCarVerification: (carId, data) => {
    const formData = new FormData();
    if (data && data.carteGrise) {
      formData.append('carteGrise', data.carteGrise);
    }
    return fetchWithAuth(`/car/${carId}/resend-verification`, {
      method: 'PUT',
      body: formData
    });
  },

  deleteCar: (carId) => fetchWithAuth(`/car/${carId}/delete`, {
    method: 'DELETE'
  }),

  deleteAllCars: () => fetchWithAuth('/car/delete-all-cars', {
    method: 'DELETE'
  }),

  // Stations
  getStations: () => fetchWithAuth('/stations', {
    method: 'GET'
  }),

  getStationNearMe: (params) => {
    const query = new URLSearchParams();
    if (params.latitude !== undefined) query.append('latitude', params.latitude);
    if (params.longitude !== undefined) query.append('longitude', params.longitude);
    if (params.radius !== undefined) query.append('radius', params.radius);
    if (params.startTime) query.append('startTime', params.startTime);
    if (params.duration) query.append('duration', params.duration);
    if (params.availableOnly !== undefined) query.append('availableOnly', params.availableOnly);

    return fetchWithAuth(`/stations/near-me?${query.toString()}`, {
      method: 'GET'
    });
  },

  getStation: (id) => fetchWithAuth(`/stations/${id}`, {
    method: 'GET'
  }),

  getStationPorts: (id) => fetchWithAuth(`/stations/${id}/ports`, {
    method: 'GET'
  }),

  addStation: (data) => fetchWithAuth('/stations/add-station', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  deleteStation: (id) => fetchWithAuth(`/stations/${id}`, {
    method: 'DELETE'
  }),

  // Ports
  addPort: (stationId, data) => fetchWithAuth(`/stations/${stationId}/ports`, {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  getStationPortsList: (stationId) => fetchWithAuth(`/stations/${stationId}/ports`, {
    method: 'GET'
  }),

  updatePort: (stationId, portId, data) => fetchWithAuth(`/stations/${stationId}/ports/${portId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  deletePort: (stationId, portId) => fetchWithAuth(`/stations/${stationId}/ports/${portId}`, {
    method: 'DELETE',
    body: JSON.stringify({ newName: '_' })
  }),

  getPortTimeSlots: (stationId, portId, date, duration) =>
    fetchWithAuth(`/stations/${stationId}/ports/${portId}/slots/${date}/duration/${duration}`, {
      method: 'GET'
    }),

  getAvailablePorts: (stationId, date, startingTime, duration) =>
    fetchWithAuth(`/stations/${stationId}/ports/date/${date}/time/${startingTime}/duration/${duration}`, {
      method: 'GET'
    }),

  // Reservations
  addReservation: (data) => {
    const formData = new FormData();
    formData.append('portId', data.portId);
    formData.append('carId', data.carId);
    formData.append('duration', data.duration);
    formData.append('contactNumber', data.contactNumber);
    formData.append('startTimeHour', data.startTimeHour);
    formData.append('startDate', data.startDate);
    return fetchWithAuth('/reservations/', {
      method: 'POST',
      body: formData
    });
  },

  confirmReservation: (reservationId, data) => {
    const formData = new FormData();
    formData.append('code', data.code);
    return fetchWithAuth(`/reservations/confirmation/${reservationId}`, {
      method: 'PUT',
      body: formData
    });
  },

  resendConfirmation: (reservationId) => fetchWithAuth(`/reservations/resend-confirmation-request/${reservationId}`, {
    method: 'POST'
  }),

  getAllReservations: () => fetchWithAuth('/reservations/getAll', {
    method: 'GET'
  }),

  getReservationsByStatus: (status) => fetchWithAuth(`/reservations/getAll/status/${status}`, {
    method: 'GET'
  }),

  getReservationsByCar: (carId) => fetchWithAuth(`/reservations/getAll/car/${carId}`, {
    method: 'GET'
  }),

  getReservationById: (reservationId) => fetchWithAuth(`/reservations/${reservationId}`, {
    method: 'GET'
  }),

  cancelReservation: (reservationId, reason) => fetchWithAuth(`/reservations/cancel/reservation/${reservationId}/reason/${encodeURIComponent(reason)}`, {
    method: 'PUT'
  })
};
