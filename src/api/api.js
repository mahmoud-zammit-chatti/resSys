const API_BASE_URL = 'https://reservationsystem-rky4.onrender.com/api/v1';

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

    // Handle 401 Unauthorized (Token expired)
    if (response.status === 401 && !isRetry && tokens?.refreshToken) {
      try {
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: tokens.refreshToken })
        });
        
        if (refreshResponse.ok) {
          const newTokens = await refreshResponse.json();
          localStorage.setItem('evcharge_tokens', JSON.stringify({
            accessToken: newTokens.accessToken,
            refreshToken: newTokens.refreshToken || tokens.refreshToken 
          }));
          // Retry original request
          return fetchWithAuth(endpoint, options, true);
        } else {
          // Refresh failed, clean up
          localStorage.removeItem('evcharge_tokens');
          localStorage.removeItem('evcharge_user');
          window.location.href = '/login';
          throw { status: 401, message: 'Session expired. Please log in again.' };
        }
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

  addStation: (data) => {
    // The backend uses bindable query parameters/fields for this particular POST since there's no @RequestBody
    const params = new URLSearchParams();
    params.append('stationName', data.stationName);
    params.append('longitude', data.longitude);
    params.append('latitude', data.latitude);
    params.append('city', data.city);
    params.append('town', data.town);
    
    return fetchWithAuth('/stations/add-station', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });
  },

  deleteStation: (id) => fetchWithAuth(`/stations/${id}`, {
    method: 'DELETE'
  }),

  // Reservations
  addReservation: (data) => fetchWithAuth('/reservations/', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  confirmReservation: (reservationId, data) => fetchWithAuth(`/reservations/confirmation/${reservationId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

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
