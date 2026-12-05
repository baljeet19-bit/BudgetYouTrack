import api from "../api/axiosInstance";

// Fetch all categories
export const getCategories = async () => {
  const response = await api.get("/categories");

  return response.data;
};

// Create category
export const createCategory = async (categoryData) => {
  const response = await api.post("/categories", categoryData);

  return response.data;
};

// Update category
export const updateCategory = async (id, categoryData) => {
  const response = await api.put(`/categories/${encodeURIComponent(id)}`, categoryData);

  return response.data;
};

// Delete category
export const deleteCategory = async (id) => {
  const response = await api.delete(`/categories/${encodeURIComponent(id)}`);

  return response.data;
};
