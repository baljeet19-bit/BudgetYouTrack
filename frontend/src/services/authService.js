import api from "../api/axiosInstance"

//register user

export const registerUser = async(userData) => {

  const response = await api.post("/auth/register", userData)  

  return response.data;
}


//Login user
export const loginUser = async(credentials) => {

  const response = await api.post("/auth/login", credentials)  

  return response.data;
}

export async function getSession(signal) {
  const response = await api.get("/users/me", { signal });
  return response.data.data;
}

export async function logoutUser() {
  await api.post("/auth/logout");
}
