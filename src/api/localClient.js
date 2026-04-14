const STORAGE_PREFIX = 'ocm_local_';

const nowIso = () => new Date().toISOString();
const makeId = () => Math.random().toString(36).slice(2, 10);

const defaultUser = {
  id: 'local-user',
  email: 'demo@example.com',
  full_name: 'Demo User',
  pseudo: 'Demo Manager',
  club_id: null,
  club_name: '',
  role: 'admin',
  created_date: nowIso(),
  updated_date: nowIso(),
};

const defaultData = {
  User: [defaultUser],
  Club: [],
  Player: [],
  Transfer: [],
  Match: [],
  Notification: [],
  MercatoWindow: [],
  Season: [],
  PlayerEvolution: [],
  PlayerMessage: [],
  Announcement: [],
  Auction: [],
  Ticket: [],
  Post: [],
  Comment: [],
  DevelopmentPlan: [],
  AcademyPlayer: [],
  MoneyTransfer: [],
  Award: [],
  Tactic: [],
  Tournament: [],
  ClubMessage: [],
  CommunityMessage: [],
  StaffMessage: [],
};

function getStore(name) {
  const raw = localStorage.getItem(`${STORAGE_PREFIX}${name}`);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {}
  }
  const value = structuredClone(defaultData[name] || []);
  localStorage.setItem(`${STORAGE_PREFIX}${name}`, JSON.stringify(value));
  return value;
}

function setStore(name, value) {
  localStorage.setItem(`${STORAGE_PREFIX}${name}`, JSON.stringify(value));
  return value;
}

function sortItems(items, sortBy) {
  if (!sortBy) return items;
  const desc = sortBy.startsWith('-');
  const key = desc ? sortBy.slice(1) : sortBy;
  return [...items].sort((a, b) => {
    const av = a?.[key];
    const bv = b?.[key];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

function matches(item, filters = {}) {
  return Object.entries(filters).every(([key, value]) => item?.[key] === value);
}

function createEntity(name) {
  return {
    async list(sortBy, limit) {
      let items = sortItems(getStore(name), sortBy);
      if (typeof limit === 'number') items = items.slice(0, limit);
      return items;
    },
    async filter(filters = {}, sortBy, limit) {
      let items = getStore(name).filter((item) => matches(item, filters));
      items = sortItems(items, sortBy);
      if (typeof limit === 'number') items = items.slice(0, limit);
      return items;
    },
    async create(data) {
      const items = getStore(name);
      const record = { id: makeId(), created_date: nowIso(), updated_date: nowIso(), ...data };
      items.push(record);
      setStore(name, items);
      return record;
    },
    async bulkCreate(rows = []) {
      const items = getStore(name);
      const created = rows.map((data) => ({ id: makeId(), created_date: nowIso(), updated_date: nowIso(), ...data }));
      items.push(...created);
      setStore(name, items);
      return created;
    },
    async update(id, data) {
      const items = getStore(name);
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) throw new Error(`${name} not found: ${id}`);
      items[index] = { ...items[index], ...data, updated_date: nowIso() };
      setStore(name, items);
      return items[index];
    },
    async delete(id) {
      const items = getStore(name);
      const next = items.filter((item) => item.id !== id);
      setStore(name, next);
      return { success: true };
    },
  };
}

const entityNames = Object.keys(defaultData);
const entities = Object.fromEntries(entityNames.map((name) => [name, createEntity(name)]));

async function getCurrentUser() {
  const stored = localStorage.getItem(`${STORAGE_PREFIX}current_user`);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {}
  }
  localStorage.setItem(`${STORAGE_PREFIX}current_user`, JSON.stringify(defaultUser));
  return defaultUser;
}

async function saveCurrentUser(data) {
  const current = await getCurrentUser();
  const merged = { ...current, ...data, updated_date: nowIso() };
  localStorage.setItem(`${STORAGE_PREFIX}current_user`, JSON.stringify(merged));

  const users = getStore('User');
  const idx = users.findIndex((u) => u.id === merged.id);
  if (idx >= 0) users[idx] = merged;
  else users.push(merged);
  setStore('User', users);
  return merged;
}

export const localApi = {
  auth: {
    async me() {
      return getCurrentUser();
    },
    async isAuthenticated() {
      return true;
    },
    async updateMe(data) {
      return saveCurrentUser(data);
    },
    logout() {
      localStorage.removeItem(`${STORAGE_PREFIX}current_user`);
      window.location.reload();
    },
    redirectToLogin() {
      console.info('Local mode: login redirect disabled.');
    },
  },
  entities,
  functions: {
    async invoke(name, payload = {}) {
      console.info(`Local mock function invoked: ${name}`, payload);
      return { success: true, mock: true, name, payload };
    },
  },
  integrations: {
    Core: {
      async UploadFile({ file }) {
        const url = URL.createObjectURL(file);
        return { file_url: url, url };
      },
      async InvokeLLM() {
        return {
          result: 'Mode local: fonctionnalité IA ancien backend désactivée. Remplace cette logique par une API IA de ton choix.',
          text: 'Mode local: fonctionnalité IA ancien backend désactivée.',
        };
      },
    },
  },
  appLogs: {
    async logUserInApp() {
      return { success: true };
    },
  },
};
