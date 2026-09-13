import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API, timeout: 45000 });

export const createProject = (payload) => api.post("/projects", payload).then(r => r.data);
export const getProject = (id) => api.get(`/projects/${id}`).then(r => r.data);
export const listProjects = () => api.get("/projects").then(r => r.data);
export const updateProject = (id, payload) => api.put(`/projects/${id}`, payload).then(r => r.data);
export const submitFeedback = (payload) => api.post("/feedback", payload).then(r => r.data);
export const feedbackSummary = () => api.get("/feedback/summary").then(r => r.data);
export const requestExpert = (payload) => api.post("/expert-requests", payload).then(r => r.data);
export const askMentor = (payload) => api.post("/mentor/chat", payload).then(r => r.data);

// LocalStorage cache mirror so users never lose work between saves.
const LS_KEY = (id) => `eden.project.${id}`;
export const cacheProject = (p) => { try { localStorage.setItem(LS_KEY(p.id), JSON.stringify(p)); } catch {} };
export const readCache = (id) => { try { const r = localStorage.getItem(LS_KEY(id)); return r ? JSON.parse(r) : null; } catch { return null; } };
