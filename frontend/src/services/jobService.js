import api from "./api";

export const getJobs = async () => {
  const response = await api.get("/jobs");
  return response.data;
};

export const getDashboardStats = async (seekerId) => {
  const response = await api.get(`/dashboard/stats/${seekerId}`);
  return response.data;
};

export const applyForJob = async (jobId, seekerId) => {
  const response = await api.post("/applications", {
    job_id: jobId,
    seeker_id: seekerId
  });

  return response.data;
};