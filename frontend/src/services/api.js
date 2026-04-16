import mockUsers from '../data/mockUsers.json';
import mockChatData from '../data/mockChatData.json';

const DB_KEY = 'smart-home-mock-db';
const CHAT_DELAY_MS = 600;

const clone = (value) => JSON.parse(JSON.stringify(value));

const readDb = () => {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const seed = {
      users: clone(mockUsers.users),
      telemetry: []
    };
    localStorage.setItem(DB_KEY, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(raw);
};

const saveDb = (db) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

const errorWithStatus = (message, status = 400) => {
  const error = new Error(message);
  error.response = { status, data: { detail: message } };
  return error;
};

const randomId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

const findUserById = (db, userId) => db.users.find((u) => u.user_id === userId);

const findDevice = (db, deviceId) => {
  for (const user of db.users) {
    const device = (user.devices || []).find((d) => d.device_id === deviceId);
    if (device) return { user, device };
  }
  return null;
};

const buildFiveHoursData = () => {
  return Array.from({ length: 5 }).map((_, i) => {
    const now = new Date(Date.now() - (4 - i) * 3600 * 1000);
    return {
      from: now.toISOString(),
      average: Number((0.3 + Math.random() * 2.3).toFixed(2))
    };
  });
};

const formatKwh = (value) => `${Number(value || 0).toFixed(2)} kWh`;

const getUserDevices = (db, userId) => {
  const user = userId ? findUserById(db, userId) : null;
  const fallbackUser = user || db.users.find((entry) => entry.role === 'user');
  return {
    user: fallbackUser,
    devices: clone(fallbackUser?.devices || [])
  };
};

const getMatchedDevice = (devices, question) => {
  if (!question) return null;
  return devices.find((device) => {
    const name = String(device.device_name || '').toLowerCase();
    const type = String(device.type || '').toLowerCase();
    return question.includes(name) || question.includes(type);
  });
};

const buildTopDevicesResponse = (devices) => {
  const sorted = [...devices]
    .sort((a, b) => Number(b.total_energy_consumed || 0) - Number(a.total_energy_consumed || 0))
    .slice(0, 3);
  const total = sorted.reduce((sum, device) => sum + Number(device.total_energy_consumed || 0), 0) || 1;
  return {
    message: `Your highest energy usage devices are ${sorted
      .map((device) => `${device.device_name} (${formatKwh(device.total_energy_consumed)})`)
      .join(', ')}.`,
    response: `Your highest energy usage devices are ${sorted
      .map((device) => `${device.device_name} (${formatKwh(device.total_energy_consumed)})`)
      .join(', ')}.`,
    data: {
      type: 'top_devices',
      devices: sorted.map((device) => ({
        name: device.device_name,
        usage: formatKwh(device.total_energy_consumed),
        percentage: Math.max(8, Math.round((Number(device.total_energy_consumed || 0) / total) * 100))
      }))
    }
  };
};

const buildDeviceResponse = (device) => {
  const lastHour = Number(device.last_5_hours_data?.[device.last_5_hours_data.length - 1]?.average || 0);
  return {
    message: `${device.device_name} has consumed ${formatKwh(
      device.total_energy_consumed
    )} in total. Its latest hourly average is ${formatKwh(lastHour)} and the device is currently ${
      device.status
    }.`,
    response: `${device.device_name} has consumed ${formatKwh(
      device.total_energy_consumed
    )} in total. Its latest hourly average is ${formatKwh(lastHour)} and the device is currently ${
      device.status
    }.`,
    data: {
      type: 'energy_usage',
      device: device.device_name,
      value: formatKwh(device.total_energy_consumed),
      comparison: device.status === 'online' ? 'Live telemetry active' : 'Currently offline',
      trend: 'up',
      chart: (device.last_5_hours_data || []).map((entry) => Number(entry.average || 0))
    }
  };
};

const buildTotalResponse = (devices) => {
  const total = devices.reduce((sum, device) => sum + Number(device.total_energy_consumed || 0), 0);
  const highest = [...devices].sort(
    (a, b) => Number(b.total_energy_consumed || 0) - Number(a.total_energy_consumed || 0)
  )[0];
  const estimatedCost = (total * 0.15).toFixed(2);
  return {
    message: `Your connected devices have consumed ${formatKwh(total)} in total. The highest consuming device is ${
      highest?.device_name || 'N/A'
    } at ${formatKwh(highest?.total_energy_consumed || 0)}.`,
    response: `Your connected devices have consumed ${formatKwh(total)} in total. The highest consuming device is ${
      highest?.device_name || 'N/A'
    } at ${formatKwh(highest?.total_energy_consumed || 0)}.`,
    data: {
      type: 'total_consumption',
      value: formatKwh(total),
      comparison: highest ? `${highest.device_name} is the top consumer` : 'No devices found',
      cost: `$${estimatedCost}`
    }
  };
};

const resolveChatResponse = (questionText, db, userId) => {
  const question = (questionText || '').toLowerCase();
  const { devices } = getUserDevices(db, userId);

  if (devices.length > 0) {
    const matchedDevice = getMatchedDevice(devices, question);
    if (matchedDevice) {
      return buildDeviceResponse(matchedDevice);
    }

    if (
      question.includes('which device') ||
      question.includes('highest') ||
      question.includes('most power') ||
      question.includes('most energy') ||
      question.includes('top device')
    ) {
      return buildTopDevicesResponse(devices);
    }

    if (
      question.includes('how much') ||
      question.includes('total') ||
      question.includes('amount') ||
      question.includes('energy') ||
      question.includes('consumption')
    ) {
      return buildTotalResponse(devices);
    }
  }

  const rule = mockChatData.rules.find((candidate) =>
    candidate.keywords.some((keyword) => question.includes(keyword))
  );
  if (rule) {
    return {
      message: rule.message,
      response: rule.message,
      data: clone(rule.data)
    };
  }
  return {
    message: mockChatData.defaultResponse.message,
    response: mockChatData.defaultResponse.message,
    data: clone(mockChatData.defaultResponse.data)
  };
};

const handlers = {
  async get(endpoint) {
    await delay();
    const db = readDb();

    if (endpoint === '/') {
      return { status: 'ok', mode: 'mock' };
    }

    if (endpoint === '/admin/dashboard') {
      return {
        users: db.users
          .filter((user) => user.role !== 'admin')
          .map((user) => ({
            user_id: user.user_id,
            username: user.username,
            device_count: (user.devices || []).length,
            devices: clone(user.devices || [])
          }))
      };
    }

    const userDevicesMatch = endpoint.match(/^\/user\/([^/]+)\/devices$/);
    if (userDevicesMatch) {
      const userId = userDevicesMatch[1];
      const user = findUserById(db, userId);
      if (!user) throw errorWithStatus('User not found', 404);
      return { devices: clone(user.devices || []) };
    }

    const deviceMatch = endpoint.match(/^\/device\/([^/]+)$/);
    if (deviceMatch) {
      const found = findDevice(db, deviceMatch[1]);
      if (!found) throw errorWithStatus('Device not found', 404);
      return clone(found.device);
    }

    throw errorWithStatus(`Endpoint not found: ${endpoint}`, 404);
  },

  async post(endpoint, payload = {}) {
    const wait = endpoint === '/query' ? CHAT_DELAY_MS : 220;
    await delay(wait);
    const db = readDb();

    if (endpoint === '/auth/login') {
      const username = String(payload.username || '').trim().toLowerCase();
      const password = String(payload.password || '');
      const user = db.users.find(
        (entry) =>
          (entry.username.toLowerCase() === username ||
            entry.email.toLowerCase() === username) &&
          entry.password === password
      );
      if (!user) throw errorWithStatus('Invalid username or password', 401);

      return {
        access_token: `mock-token-${user.user_id}`,
        user_id: user.user_id,
        username: user.username,
        full_name: user.full_name,
        role: user.role
      };
    }

    if (endpoint === '/auth/register') {
      const username = String(payload.username || '').trim();
      const email = String(payload.email || '').trim();
      const fullName = String(payload.full_name || '').trim();
      const password = String(payload.password || '');

      if (!username || !email || !fullName || password.length < 6) {
        throw errorWithStatus('Please provide valid registration details', 400);
      }

      const usernameExists = db.users.some(
        (u) => u.username.toLowerCase() === username.toLowerCase()
      );
      if (usernameExists) throw errorWithStatus('Username already exists', 400);

      const emailExists = db.users.some(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );
      if (emailExists) throw errorWithStatus('Email already exists', 400);

      const newUser = {
        user_id: randomId('user'),
        full_name: fullName,
        username,
        email,
        password,
        role: 'user',
        devices: [
          {
            device_id: randomId('dev'),
            device_name: 'Smart Plug',
            type: 'Plug',
            status: 'online',
            total_energy_consumed: 1.4,
            last_5_hours_data: buildFiveHoursData()
          }
        ]
      };

      db.users.push(newUser);
      saveDb(db);

      return {
        access_token: `mock-token-${newUser.user_id}`,
        user_id: newUser.user_id,
        username: newUser.username,
        full_name: newUser.full_name,
        role: newUser.role
      };
    }

    if (endpoint === '/query') {
      return resolveChatResponse(payload.question, db, payload.userId);
    }

    if (endpoint === '/generate_data') {
      const userId = payload.user_id;
      const user = findUserById(db, userId);
      if (!user) throw errorWithStatus('User not found', 404);

      const newDevice = {
        device_id: randomId('dev'),
        device_name: payload.device_name || 'New Device',
        type: payload.device_type || 'Unknown',
        status: 'online',
        total_energy_consumed: Number((Math.random() * 4 + 0.8).toFixed(2)),
        last_5_hours_data: buildFiveHoursData()
      };

      user.devices = [...(user.devices || []), newDevice];
      saveDb(db);

      return { success: true, device: clone(newDevice) };
    }

    if (endpoint === '/generate-data') {
      const user = findUserById(db, payload.user_id);
      if (!user) throw errorWithStatus('User not found', 404);

      const generated = (user.devices || []).map((device) => {
        const boost = Number((Math.random() * 2.5).toFixed(2));
        device.total_energy_consumed = Number(
          (Number(device.total_energy_consumed || 0) + boost).toFixed(2)
        );
        device.last_5_hours_data = buildFiveHoursData();
        return {
          device_id: device.device_id,
          device_name: device.device_name,
          generated_points: 1440
        };
      });

      saveDb(db);
      return { date: payload.date, devices: generated };
    }

    if (endpoint === '/api/telemetry') {
      const { deviceId, timestamp, energyWatts } = payload;
      const found = findDevice(db, deviceId);
      if (!found) throw errorWithStatus('Device not found', 404);

      const watts = Number(energyWatts);
      if (Number.isNaN(watts)) throw errorWithStatus('Invalid telemetry value', 400);

      const kwhIncrement = Number((watts / 1000).toFixed(3));
      found.device.total_energy_consumed = Number(
        (Number(found.device.total_energy_consumed || 0) + kwhIncrement).toFixed(2)
      );
      found.device.last_5_hours_data = buildFiveHoursData();

      db.telemetry.push({
        deviceId,
        timestamp: timestamp || new Date().toISOString(),
        energyWatts: watts
      });
      saveDb(db);

      return { success: true };
    }

    throw errorWithStatus(`Endpoint not found: ${endpoint}`, 404);
  },

  async put(endpoint, payload = {}) {
    await delay(180);
    const db = readDb();

    const updateStatusMatch = endpoint.match(/^\/devices\/([^/]+)\/status$/);
    if (updateStatusMatch) {
      const deviceId = updateStatusMatch[1];
      const found = findDevice(db, deviceId);
      if (!found) throw errorWithStatus('Device not found', 404);
      found.device.status = payload.status || 'offline';
      saveDb(db);
      return { success: true, device: clone(found.device) };
    }

    if (endpoint === '/user/change-password') {
      const user = findUserById(db, payload.userId);
      if (!user) throw errorWithStatus('User not found', 404);
      if (!payload.newPassword || String(payload.newPassword).length < 6) {
        throw errorWithStatus('Password must be at least 6 characters', 400);
      }
      user.password = String(payload.newPassword);
      saveDb(db);
      return { success: true };
    }

    throw errorWithStatus(`Endpoint not found: ${endpoint}`, 404);
  },

  async delete(endpoint) {
    await delay(120);
    throw errorWithStatus(`Endpoint not found: ${endpoint}`, 404);
  }
};

export const apiService = {
  get: (endpoint, config = {}) => handlers.get(endpoint, config),
  post: (endpoint, data = {}, config = {}) => handlers.post(endpoint, data, config),
  put: (endpoint, data = {}, config = {}) => handlers.put(endpoint, data, config),
  delete: (endpoint, config = {}) => handlers.delete(endpoint, config),
  clearCache: () => {
    localStorage.removeItem(DB_KEY);
  }
};

const api = {
  defaults: {
    baseURL: 'mock://local-frontend'
  }
};

export default api;