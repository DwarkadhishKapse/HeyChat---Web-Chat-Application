import api from "./axios";

export async function getUsers(signal) {
  const res = await api.get("/users", { signal });
  return res.data;
}
