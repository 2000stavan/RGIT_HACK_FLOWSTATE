/**
 * ═══════════════════════════════════════════════════════════════
 *   api.js — All API Calls (12 endpoints)
 *   OWNER: AMIT (amit/frontend)
 *   DO NOT EDIT if you are not Amit.
 * ═══════════════════════════════════════════════════════════════
 *
 *   Backend runs at http://localhost:8000
 *   See frontend.md for full request/response JSON examples.
 */

import axios from "axios";

const API_BASE = "http://localhost:8000";

// ─── Core Endpoints ───

export async function analyzeVideo(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await axios.post(`${API_BASE}/api/analyze`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function getResults(videoId) {
  const response = await axios.get(`${API_BASE}/api/results/${videoId}`);
  return response.data;
}

export async function getRecommendations(videoId) {
  const response = await axios.get(`${API_BASE}/api/results/${videoId}/recommendations`);
  return response.data;
}

export async function compareVideos(fileA, fileB) {
  const formData = new FormData();
  formData.append("file_a", fileA);
  formData.append("file_b", fileB);
  const response = await axios.post(`${API_BASE}/api/compare`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

// ─── Phase 3 Endpoints (Nice-to-Have) ───

export async function getCoaching(videoId) {
  const response = await axios.post(`${API_BASE}/api/coach/${videoId}`, {});
  return response.data;
}

export async function getBenchmark(videoId) {
  const response = await axios.get(`${API_BASE}/api/benchmark/${videoId}`);
  return response.data;
}

export async function getMomentum(videoId) {
  const response = await axios.get(`${API_BASE}/api/momentum/${videoId}`);
  return response.data;
}

export async function getRetention(videoId) {
  const response = await axios.get(`${API_BASE}/api/retention/${videoId}`);
  return response.data;
}

export async function abTestClips(files) {
  const formData = new FormData();
  files.forEach((f) => formData.append("clips", f));
  const response = await axios.post(`${API_BASE}/api/ab-test`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function analyzeUrl(url) {
  const response = await axios.post(`${API_BASE}/api/analyze-url`, { url });
  return response.data;
}

export async function getAutoEdit(videoId) {
  const response = await axios.get(`${API_BASE}/api/auto-edit/${videoId}`);
  return response.data;
}
