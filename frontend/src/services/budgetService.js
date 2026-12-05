import api from "../api/axiosInstance.js";

export async function getBudgets(month, signal) {
  const response = await api.get("/budgets", { params: { month }, signal });
  return response.data.data;
}

export function saveBudget(id, budget) {
  return id
    ? api.put(`/budgets/${encodeURIComponent(id)}`, budget)
    : api.post("/budgets", budget);
}

export function deleteBudget(id) {
  return api.delete(`/budgets/${encodeURIComponent(id)}`);
}
