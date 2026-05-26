import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const getTemplates = () => apiClient.get('/templates');
export const getProjects = () => apiClient.get('/projects');
export const createProject = (payload) => apiClient.post('/projects', payload);
export const updateProject = (projectId, payload) => apiClient.put(`/projects/${projectId}`, payload);
export const deleteProject = (projectId) => apiClient.delete(`/projects/${projectId}`);
export const getRequirements = (projectId) => apiClient.get('/requirements', { params: { projectId } });
export const createRequirement = (payload) => apiClient.post('/requirements', payload);
export const getDesigns = (projectId) => apiClient.get('/designs', { params: { projectId } });
export const createDesign = (payload) => apiClient.post('/designs', payload);
export const getTasks = (projectId) => apiClient.get('/tasks', { params: { projectId } });
export const createTask = (payload) => apiClient.post('/tasks', payload);
export const getTestcases = (projectId) => apiClient.get('/testcases', { params: { projectId } });
export const createTestcase = (payload) => apiClient.post('/testcases', payload);
export const getDeployments = (projectId) => apiClient.get('/deployments', { params: { projectId } });
export const createDeployment = (payload) => apiClient.post('/deployments', payload);
export const getMaintenanceItems = (projectId) => apiClient.get('/maintenance', { params: { projectId } });
export const createMaintenanceItem = (payload) => apiClient.post('/maintenance', payload);
