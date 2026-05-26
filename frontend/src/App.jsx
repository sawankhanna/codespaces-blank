import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createProject,
  updateProject,
  deleteProject,
  createRequirement,
  createDesign,
  createDeployment,
  createMaintenanceItem,
  createTask,
  createTestcase,
  getDeployments,
  getDesigns,
  getMaintenanceItems,
  getProjects,
  getRequirements,
  getTasks,
  getTemplates,
  getTestcases
} from './api';
import ChatWidget from './ChatWidget';
import Modal from './Modal';
import Topbar from './Topbar';

const sections = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'planning', label: 'Planning' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'design', label: 'Design' },
  { id: 'development', label: 'Development' },
  { id: 'testing', label: 'Testing' },
  { id: 'deployment', label: 'Deployment' },
  { id: 'maintenance', label: 'Maintenance' }
];

const sectionPhaseMap = {
  design: ['Design'],
  development: ['Development', 'Iterative Development'],
  testing: ['Testing'],
  deployment: ['Deployment', 'Release'],
  maintenance: ['Maintenance']
};

function App() {
  const [section, setSection] = useState('dashboard');
  const [templates, setTemplates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [designItems, setDesignItems] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [testcases, setTestcases] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [maintenanceItems, setMaintenanceItems] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const statusTimeoutRef = useRef(null);

  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    methodology: 'waterfall',
    selectedPhases: []
  });
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [user, setUser] = useState({ name: 'Demo User', email: 'demo@example.com', avatar: 'https://i.pravatar.cc/48' });
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPrefsOpen, setIsPrefsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilters, setSearchFilters] = useState({ methodology: '', phase: '' });

  const [requirementForm, setRequirementForm] = useState({
    title: '',
    description: '',
    category: 'Functional'
  });

  const [designForm, setDesignForm] = useState({
    title: '',
    description: '',
    artifactLink: '',
    status: 'Draft'
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignee: '',
    taskType: 'Feature',
    status: 'Open'
  });

  const [testcaseForm, setTestcaseForm] = useState({
    title: '',
    description: '',
    type: 'Functional',
    status: 'Pending',
    result: 'Not executed'
  });

  const [deploymentForm, setDeploymentForm] = useState({
    title: '',
    environment: 'Staging',
    scheduledDate: '',
    status: 'Planned',
    notes: ''
  });

  const [maintenanceForm, setMaintenanceForm] = useState({
    title: '',
    issueType: 'Bug',
    priority: 'Medium',
    status: 'Open',
    description: ''
  });

  useEffect(() => {
    getTemplates().then((res) => setTemplates(res.data));
    refreshProjects();

    return () => {
      if (statusTimeoutRef.current) {
        clearTimeout(statusTimeoutRef.current);
      }
    };
  }, []);

  const refreshProjects = async () => {
    const res = await getProjects();
    setProjects(res.data);
  };

  const showStatusMessage = (message) => {
    if (statusTimeoutRef.current) {
      clearTimeout(statusTimeoutRef.current);
    }
    setStatusMessage(message);
    statusTimeoutRef.current = window.setTimeout(() => {
      setStatusMessage('');
      statusTimeoutRef.current = null;
    }, 3000);
  };

  const openProjectModal = (project = null) => {
    setEditingProject(project);
    setProjectForm({
      name: project?.name || '',
      description: project?.description || '',
      methodology: project?.methodology || 'waterfall',
      selectedPhases: project?.selectedPhases ? JSON.parse(project.selectedPhases) : []
    });
    setIsProjectModalOpen(true);
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (searchFilters.methodology && p.methodology !== searchFilters.methodology) return false;
      if (searchFilters.phase) {
        const phases = JSON.parse(p.selectedPhases || '[]');
        if (!phases.some((ph) => ph.toLowerCase().includes(searchFilters.phase.toLowerCase()))) return false;
      }
      if (!q) return true;
      return (p.name || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q);
    });
  }, [projects, searchQuery, searchFilters]);

  const refreshRequirements = async (projectId) => {
    if (!projectId) return;
    const res = await getRequirements(projectId);
    setRequirements(res.data);
  };

  const refreshDesigns = async (projectId) => {
    if (!projectId) return;
    const res = await getDesigns(projectId);
    setDesignItems(res.data);
  };

  const refreshTasks = async (projectId) => {
    if (!projectId) return;
    const res = await getTasks(projectId);
    setTasks(res.data);
  };

  const refreshTestcases = async (projectId) => {
    if (!projectId) return;
    const res = await getTestcases(projectId);
    setTestcases(res.data);
  };

  const refreshDeployments = async (projectId) => {
    if (!projectId) return;
    const res = await getDeployments(projectId);
    setDeployments(res.data);
  };

  const refreshMaintenance = async (projectId) => {
    if (!projectId) return;
    const res = await getMaintenanceItems(projectId);
    setMaintenanceItems(res.data);
  };

  useEffect(() => {
    if (selectedProject) {
      const projectId = selectedProject.id;
      refreshRequirements(projectId);
      refreshDesigns(projectId);
      refreshTasks(projectId);
      refreshTestcases(projectId);
      refreshDeployments(projectId);
      refreshMaintenance(projectId);
    }
  }, [selectedProject]);

  const methodology = useMemo(
    () => templates.find((template) => template.key === projectForm.methodology),
    [templates, projectForm.methodology]
  );

  const selectedPhases = useMemo(() => {
    if (!selectedProject) return [];
    return JSON.parse(selectedProject.selectedPhases || '[]');
  }, [selectedProject]);

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return `Good Morning ${user.name}`;
    if (hrs < 18) return `Good Afternoon ${user.name}`;
    return `Good Evening ${user.name}`;
  };

  const hasPhase = (sectionId) => {
    if (sectionId === 'planning' || sectionId === 'requirements') return true;
    const allowed = sectionPhaseMap[sectionId] || [];
    return selectedPhases.some((phase) => allowed.includes(phase));
  };

  const showPhaseMessage = (sectionId) => {
    if (!selectedProject) return 'Select a project to use this section.';
    if (!hasPhase(sectionId)) {
      return `This project does not include the selected phase for ${sectionId}. Add the phase from planning to enable it.`;
    }
    return null;
  };

  const totalProjects = projects.length;
  const methodologySummary = projects.reduce((acc, project) => {
    acc[project.methodology] = (acc[project.methodology] || 0) + 1;
    return acc;
  }, {});

  const projectSummary = selectedProject
    ? [
        { label: 'Requirements', value: requirements.length },
        { label: 'Design items', value: designItems.length },
        { label: 'Tasks', value: tasks.length },
        { label: 'Test cases', value: testcases.length },
        { label: 'Deployments', value: deployments.length },
        { label: 'Maintenance', value: maintenanceItems.length }
      ]
    : [];

  const handleProjectSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      name: projectForm.name,
      description: projectForm.description,
      methodology: projectForm.methodology,
      selectedPhases: projectForm.selectedPhases.length
        ? projectForm.selectedPhases
        : methodology?.phases || []
    };

    try {
      let res;
      if (editingProject) {
        res = await updateProject(editingProject.id, payload);
        showStatusMessage(`Updated project ${res.data.name}.`);
      } else {
        res = await createProject(payload);
        showStatusMessage(`Created project ${res.data.name}.`);
      }
      setProjectForm({ name: '', description: '', methodology: projectForm.methodology, selectedPhases: [] });
      setEditingProject(null);
      setIsProjectModalOpen(false);
      await refreshProjects();
      if (editingProject && selectedProject?.id === editingProject.id) {
        setSelectedProject(res.data);
      }
      return { success: true, project: res.data };
    } catch (err) {
      console.error('createProject error', err);
      const message = err?.response?.data?.error || err.message || String(err);
      setStatusMessage(`Error creating project: ${message}`);
      return { success: false, error: message };
    }
  };

  const handleLogout = () => {
    setSelectedProject(null);
    showStatusMessage('Logged out (demo)');
    // In a real app you'd clear auth tokens and redirect
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await deleteProject(projectId);
      if (selectedProject?.id === projectId) {
        setSelectedProject(null);
      }
      await refreshProjects();
      showStatusMessage('Project deleted successfully.');
    } catch (err) {
      const message = err?.response?.data?.error || err.message || String(err);
      showStatusMessage(`Error deleting project: ${message}`);
    }
  };

  const handleRequirementSubmit = async (event) => {
    event.preventDefault();
    if (!selectedProject) return;

    await createRequirement({
      projectId: selectedProject.id,
      title: requirementForm.title,
      description: requirementForm.description,
      category: requirementForm.category
    });

    setStatusMessage(`Added requirement to ${selectedProject.name}.`);
    setRequirementForm({ title: '', description: '', category: 'Functional' });
    await refreshRequirements(selectedProject.id);
  };

  const handleDesignSubmit = async (event) => {
    event.preventDefault();
    if (!selectedProject) return;

    await createDesign({
      projectId: selectedProject.id,
      title: designForm.title,
      description: designForm.description,
      artifactLink: designForm.artifactLink,
      status: designForm.status
    });

    setStatusMessage(`Saved design item for ${selectedProject.name}.`);
    setDesignForm({ title: '', description: '', artifactLink: '', status: 'Draft' });
    await refreshDesigns(selectedProject.id);
  };

  const handleTaskSubmit = async (event) => {
    event.preventDefault();
    if (!selectedProject) return;

    await createTask({
      projectId: selectedProject.id,
      title: taskForm.title,
      description: taskForm.description,
      assignee: taskForm.assignee,
      taskType: taskForm.taskType,
      status: taskForm.status
    });

    setStatusMessage(`Added task to ${selectedProject.name}.`);
    setTaskForm({ title: '', description: '', assignee: '', taskType: 'Feature', status: 'Open' });
    await refreshTasks(selectedProject.id);
  };

  const handleTestcaseSubmit = async (event) => {
    event.preventDefault();
    if (!selectedProject) return;

    await createTestcase({
      projectId: selectedProject.id,
      title: testcaseForm.title,
      description: testcaseForm.description,
      type: testcaseForm.type,
      status: testcaseForm.status,
      result: testcaseForm.result
    });

    setStatusMessage(`Added test case to ${selectedProject.name}.`);
    setTestcaseForm({ title: '', description: '', type: 'Functional', status: 'Pending', result: 'Not executed' });
    await refreshTestcases(selectedProject.id);
  };

  const handleDeploymentSubmit = async (event) => {
    event.preventDefault();
    if (!selectedProject) return;

    await createDeployment({
      projectId: selectedProject.id,
      title: deploymentForm.title,
      environment: deploymentForm.environment,
      scheduledDate: deploymentForm.scheduledDate,
      status: deploymentForm.status,
      notes: deploymentForm.notes
    });

    setStatusMessage(`Planned deployment for ${selectedProject.name}.`);
    setDeploymentForm({ title: '', environment: 'Staging', scheduledDate: '', status: 'Planned', notes: '' });
    await refreshDeployments(selectedProject.id);
  };

  const handleMaintenanceSubmit = async (event) => {
    event.preventDefault();
    if (!selectedProject) return;

    await createMaintenanceItem({
      projectId: selectedProject.id,
      title: maintenanceForm.title,
      issueType: maintenanceForm.issueType,
      priority: maintenanceForm.priority,
      status: maintenanceForm.status,
      description: maintenanceForm.description
    });

    setStatusMessage(`Created maintenance item for ${selectedProject.name}.`);
    setMaintenanceForm({ title: '', issueType: 'Bug', priority: 'Medium', status: 'Open', description: '' });
    await refreshMaintenance(selectedProject.id);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-8xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-end">
          <Topbar
            user={user}
            templates={templates}
            onLogout={handleLogout}
            onOpenProfile={() => setIsProfileOpen(true)}
            onOpenPreferences={() => setIsPrefsOpen(true)}
            onSearch={(q) => setSearchQuery(q)}
            onFilterChange={(f) => setSearchFilters(f)}
            currentFilters={searchFilters}
          />
        </div>
        <div className="grid gap-8 items-start md:grid-cols-[280px_minmax(0,1fr)] md:h-[calc(100vh-5rem)]">
          <aside className="sticky top-6 self-start w-full max-w-[280px] rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] md:top-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Project Hub</p>
              <h2 className="mt-4 text-2xl font-semibold text-slate-900">SDLC Manager</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Use the sidebar to navigate phases, review project summaries, and track delivery progress.
              </p>
            </div>

            <div className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Navigation</p>
              <div className="mt-4 space-y-2">
                {sections.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                      section === item.id
                        ? 'bg-sky-600 text-white shadow-lg shadow-sky-200/50'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>
          <main className="space-y-8">

            {statusMessage && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">{statusMessage}</div>
            )}

            {section === 'dashboard' && (
              <section className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
                <div className="space-y-6">
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="mb-3">
                          <p className="text-lg font-semibold text-slate-900">{getGreeting()}</p>
                        </div>
                        <h2 className="text-2xl font-semibold text-slate-900">Overview</h2>
                        <p className="mt-2 text-sm text-slate-600">High-level project and methodology insights for your delivery pipeline.</p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-700">{selectedProject ? selectedProject.methodology : 'No project selected'}</div>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <div className="rounded-3xl bg-slate-50 p-5">
                        <p className="text-sm text-slate-500">Total projects</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">{totalProjects}</p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-5">
                        <p className="text-sm text-slate-500">Active project</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">{selectedProject ? selectedProject.name : 'None'}</p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-5">
                        <p className="text-sm text-slate-500">Enabled phases</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">{selectedPhases.length}</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-semibold text-slate-900">Methodology distribution</h3>
                    <div className="mt-6 space-y-4">
                      {Object.entries(methodologySummary).length === 0 ? (
                        <p className="text-sm text-slate-500">No projects have been created yet.</p>
                      ) : (
                        Object.entries(methodologySummary).map(([methodologyKey, count]) => (
                          <div key={methodologyKey} className="flex items-center justify-between rounded-3xl bg-slate-50 px-5 py-4">
                            <p className="text-sm font-medium text-slate-700">{methodologyKey}</p>
                            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-900">{count}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-semibold text-slate-900">Project details</h3>
                    {selectedProject ? (
                      <div className="mt-6 space-y-4">
                        <div className="rounded-3xl bg-slate-50 p-5">
                          <p className="text-sm text-slate-600">Project</p>
                          <p className="mt-2 text-lg font-semibold text-slate-900">{selectedProject.name}</p>
                          <p className="mt-2 text-sm text-slate-500">{selectedProject.description}</p>
                        </div>
                        <div className="rounded-3xl bg-slate-50 p-5">
                          <p className="text-sm text-slate-600">Active phases</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {selectedPhases.map((phase) => (
                              <span key={phase} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">{phase}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-slate-500">Select a project in the sidebar to see project-specific details.</p>
                    )}
                  </div>

                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-semibold text-slate-900">Metrics</h3>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-3xl bg-slate-50 p-5">
                        <p className="text-sm text-slate-600">Requirements</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">{requirements.length}</p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-5">
                        <p className="text-sm text-slate-600">Tasks</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">{tasks.length}</p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-5">
                        <p className="text-sm text-slate-600">Test cases</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">{testcases.length}</p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-5">
                        <p className="text-sm text-slate-600">Maintenance</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">{maintenanceItems.length}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {section === 'planning' && (
              <div className="grid gap-6 items-start xl:grid-cols-[1.35fr_0.9fr]">
                <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold text-slate-900">Projects</h2>
                      <p className="mt-2 text-sm text-slate-600">View existing projects or create a new one.</p>
                    </div>
                    <div>
                      <button onClick={() => openProjectModal(null)} className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">Create Project</button>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-slate-500">Use the button to open the project creation modal.</p>
                </section>

                <aside className="space-y-5">
                  <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-2xl font-semibold text-slate-900">Project list</h2>
                    <p className="mt-2 text-sm text-slate-600">Select a project to begin tracking requirements and phases.</p>
                    <div className="mt-6 space-y-4">
                      {projects.length === 0 && <p className="mt-6 text-sm text-slate-500">No projects created yet.</p>}
                      {projects.length > 0 && filteredProjects.length === 0 && (
                        <p className="mt-4 text-sm text-slate-500">No projects match your search or filters.</p>
                      )}
                      {projects.length > 0 && filteredProjects.length > 0 && (
                        <div className="space-y-4">
                          {filteredProjects.map((project) => (
                            <div key={project.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="min-w-0">
                                      <p className="text-xl font-semibold text-slate-900 truncate">{project.name}</p>
                                      <p className="mt-2 text-sm leading-6 text-slate-600">{project.description}</p>
                                    </div>
                                    <span className="inline-flex shrink-0 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">{project.methodology}</span>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-end gap-2">
                                  <button type="button" onClick={() => { setSelectedProject(project); setSection('requirements'); }} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800">
                                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1.33-9.97l-2.5 2.5a.75.75 0 01-1.06 0l-1-1a.75.75 0 011.06-1.06l.47.47 1.97-1.97a.75.75 0 111.06 1.06z" /></svg>
                                    Select
                                  </button>
                                  <button type="button" onClick={() => openProjectModal(project)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100" aria-label="Edit project">
                                    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M4.5 15.5v2.5h2.5l7.3-7.3-2.5-2.5L4.5 15.5zm11.4-9.4a1.2 1.2 0 00-1.7 0l-1 1 2.5 2.5 1-1a1.2 1.2 0 000-1.7l-1.8-1.8z" /></svg>
                                  </button>
                                  <button type="button" onClick={() => handleDeleteProject(project.id)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 shadow-sm transition hover:bg-rose-100" aria-label="Delete project">
                                    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M6 7a1 1 0 011-1h6a1 1 0 011 1v9a2 2 0 01-2 2H8a2 2 0 01-2-2V7zm3-3a1 1 0 00-.707.293l-.293.293H5a1 1 0 100 2h10a1 1 0 100-2h-2.293l-.293-.293A1 1 0 0011 4H9z" clipRule="evenodd" /></svg>
                                  </button>
                                </div>
                              </div>
                              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
                                {(JSON.parse(project.selectedPhases || '[]') || []).map((phase) => (
                                  <span key={phase} className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{phase}</span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                </aside>
                <Modal open={isProjectModalOpen} onClose={() => setIsProjectModalOpen(false)} title={editingProject ? 'Edit project' : 'Create a new project'}>
                  <form className="mt-1 space-y-5" onSubmit={async (e) => { const result = await handleProjectSubmit(e); if (result.success) setIsProjectModalOpen(false); }}>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">Project Name</label>
                      <input
                        value={projectForm.name}
                        onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                        placeholder="Project Alpha"
                        required
                        className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">Description</label>
                      <textarea
                        value={projectForm.description}
                        onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                        placeholder="Define the project objective and outcomes"
                        className="mt-3 min-h-[120px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">Methodology</label>
                      <select
                        value={projectForm.methodology}
                        onChange={(e) => setProjectForm({ ...projectForm, methodology: e.target.value, selectedPhases: [] })}
                        className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                      >
                        {templates.map((template) => (
                          <option key={template.key} value={template.key}>{template.name}</option>
                        ))}
                      </select>
                    </div>
                    {methodology && (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-sm font-semibold text-slate-700">Choose phases</p>
                        <div className="mt-3 flex flex-wrap gap-3">
                          {methodology.phases.map((phase) => (
                            <label key={phase} className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700">
                              <input
                                type="checkbox"
                                checked={projectForm.selectedPhases.includes(phase)}
                                onChange={(e) => {
                                  const nextSelected = e.target.checked
                                    ? [...projectForm.selectedPhases, phase]
                                    : projectForm.selectedPhases.filter((item) => item !== phase);
                                  setProjectForm({ ...projectForm, selectedPhases: nextSelected });
                                }}
                                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                              />
                              {phase}
                            </label>
                          ))}
                        </div>
                        <p className="mt-3 text-xs text-slate-500">Leave unchecked to apply the default phase list for this methodology.</p>
                      </div>
                    )}
                    <div className="flex justify-end">
                      <button type="button" onClick={() => setIsProjectModalOpen(false)} className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 mr-2">Cancel</button>
                      <button type="submit" className="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400">Create Project</button>
                    </div>
                  </form>
                </Modal>
              </div>
            )}

            {section !== 'dashboard' && section !== 'planning' && (
              <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{selectedProject ? selectedProject.name : 'No project selected'}</p>
                    <p>{selectedProject ? selectedProject.description : 'Select a project to access project-specific workflows.'}</p>
                  </div>
                  <div className="max-w-xs">
                    <select value={selectedProject?.id || ''} onChange={(e) => {
                      const selected = projects.find((project) => String(project.id) === e.target.value);
                      setSelectedProject(selected || null);
                    }} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                      <option value="">Select project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>{project.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {section === 'requirements' && (
              <section className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
                <div className="space-y-5">
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-2xl font-semibold text-slate-900">Requirement gathering</h2>
                    <p className="mt-2 text-sm text-slate-600">Create and manage requirement items that capture scope, acceptance criteria, and client needs.</p>
                  </div>
                  {selectedProject ? (
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Add a requirement</h3>
                      <form className="mt-6 space-y-5" onSubmit={handleRequirementSubmit}>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Requirement title</label>
                          <input value={requirementForm.title} onChange={(e) => setRequirementForm({ ...requirementForm, title: e.target.value })} placeholder="User login flow" required className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Description</label>
                          <textarea value={requirementForm.description} onChange={(e) => setRequirementForm({ ...requirementForm, description: e.target.value })} placeholder="Describe expected system behavior." className="mt-3 min-h-[120px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Category</label>
                          <select value={requirementForm.category} onChange={(e) => setRequirementForm({ ...requirementForm, category: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                            <option value="Functional">Functional</option>
                            <option value="Non-functional">Non-functional</option>
                            <option value="Technical">Technical</option>
                            <option value="UX">UX</option>
                          </select>
                        </div>
                        <button type="submit" className="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400">Save Requirement</button>
                      </form>
                    </div>
                  ) : (
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">Please select a project before adding requirements.</div>
                  )}
                </div>
                <div className="space-y-5">
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-semibold text-slate-900">Requirement backlog</h3>
                    {requirements.length === 0 ? (
                      <p className="mt-4 text-sm text-slate-500">No requirements defined yet.</p>
                    ) : (
                      <div className="mt-5 space-y-4">
                        {requirements.map((item) => (
                          <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                              <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{item.category}</span>
                            </div>
                            <p className="mt-3 text-sm text-slate-600">{item.description || 'No description provided.'}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {section === 'design' && (
              <section className="space-y-6">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold text-slate-900">Design phase</h2>
                  <p className="mt-2 text-sm text-slate-600">Capture design artifacts, diagrams, and architecture notes.</p>
                </div>
                {!selectedProject ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('design')}</div>
                ) : !hasPhase('design') ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('design')}</div>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Add a design item</h3>
                      <form className="mt-6 space-y-5" onSubmit={handleDesignSubmit}>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Title</label>
                          <input value={designForm.title} onChange={(e) => setDesignForm({ ...designForm, title: e.target.value })} placeholder="UI component structure" required className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Description</label>
                          <textarea value={designForm.description} onChange={(e) => setDesignForm({ ...designForm, description: e.target.value })} placeholder="Outline the architecture or UX flow." className="mt-3 min-h-[120px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Artifact link</label>
                          <input value={designForm.artifactLink} onChange={(e) => setDesignForm({ ...designForm, artifactLink: e.target.value })} placeholder="https://drive.example.com/design" className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Status</label>
                          <select value={designForm.status} onChange={(e) => setDesignForm({ ...designForm, status: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                            <option value="Draft">Draft</option>
                            <option value="Review">Review</option>
                            <option value="Final">Final</option>
                          </select>
                        </div>
                        <button type="submit" className="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400">Save Design Item</button>
                      </form>
                    </div>
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Design log</h3>
                      {designItems.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">No design items yet.</p>
                      ) : (
                        <div className="mt-5 space-y-4">
                          {designItems.map((item) => (
                            <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                                <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{item.status}</span>
                              </div>
                              <p className="mt-3 text-sm text-slate-600">{item.description || 'No description provided.'}</p>
                              {item.artifactLink && (
                                <p className="mt-3 text-sm text-sky-600 hover:underline"><a href={item.artifactLink} target="_blank" rel="noreferrer">View artifact</a></p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {section === 'development' && (
              <section className="space-y-6">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold text-slate-900">Development phase</h2>
                  <p className="mt-2 text-sm text-slate-600">Manage development tasks and track execution across your team.</p>
                </div>
                {!selectedProject ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('development')}</div>
                ) : !hasPhase('development') ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('development')}</div>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Add a task</h3>
                      <form className="mt-6 space-y-5" onSubmit={handleTaskSubmit}>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Title</label>
                          <input value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="Implement login API" required className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Description</label>
                          <textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} placeholder="Describe the work needed for this task." className="mt-3 min-h-[120px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-sm font-semibold text-slate-700">Assignee</label>
                            <input value={taskForm.assignee} onChange={(e) => setTaskForm({ ...taskForm, assignee: e.target.value })} placeholder="Developer name" className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-700">Task type</label>
                            <select value={taskForm.taskType} onChange={(e) => setTaskForm({ ...taskForm, taskType: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                              <option value="Feature">Feature</option>
                              <option value="Bug">Bug</option>
                              <option value="Technical">Technical</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Status</label>
                          <select value={taskForm.status} onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                            <option value="Open">Open</option>
                            <option value="In progress">In progress</option>
                            <option value="Done">Done</option>
                          </select>
                        </div>
                        <button type="submit" className="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400">Save Task</button>
                      </form>
                    </div>
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Task board</h3>
                      {tasks.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">No tasks yet.</p>
                      ) : (
                        <div className="mt-5 space-y-4">
                          {tasks.map((item) => (
                            <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                                <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{item.status}</span>
                              </div>
                              <p className="mt-3 text-sm text-slate-600">{item.description || 'No description provided.'}</p>
                              <p className="mt-3 text-sm text-slate-500">{item.assignee ? `Assignee: ${item.assignee}` : 'Unassigned'}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {section === 'testing' && (
              <section className="space-y-6">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold text-slate-900">Testing phase</h2>
                  <p className="mt-2 text-sm text-slate-600">Track test cases and execution results for quality validation.</p>
                </div>
                {!selectedProject ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('testing')}</div>
                ) : !hasPhase('testing') ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('testing')}</div>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Add a test case</h3>
                      <form className="mt-6 space-y-5" onSubmit={handleTestcaseSubmit}>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Title</label>
                          <input value={testcaseForm.title} onChange={(e) => setTestcaseForm({ ...testcaseForm, title: e.target.value })} placeholder="Verify login behavior" required className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Description</label>
                          <textarea value={testcaseForm.description} onChange={(e) => setTestcaseForm({ ...testcaseForm, description: e.target.value })} placeholder="List steps and expected results." className="mt-3 min-h-[120px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-sm font-semibold text-slate-700">Type</label>
                            <select value={testcaseForm.type} onChange={(e) => setTestcaseForm({ ...testcaseForm, type: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                              <option value="Functional">Functional</option>
                              <option value="Regression">Regression</option>
                              <option value="Performance">Performance</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-700">Status</label>
                            <select value={testcaseForm.status} onChange={(e) => setTestcaseForm({ ...testcaseForm, status: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                              <option value="Pending">Pending</option>
                              <option value="In progress">In progress</option>
                              <option value="Passed">Passed</option>
                              <option value="Failed">Failed</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Result</label>
                          <select value={testcaseForm.result} onChange={(e) => setTestcaseForm({ ...testcaseForm, result: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                            <option value="Not executed">Not executed</option>
                            <option value="Pass">Pass</option>
                            <option value="Fail">Fail</option>
                          </select>
                        </div>
                        <button type="submit" className="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400">Save Test Case</button>
                      </form>
                    </div>
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Test catalog</h3>
                      {testcases.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">No test cases yet.</p>
                      ) : (
                        <div className="mt-5 space-y-4">
                          {testcases.map((item) => (
                            <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                                <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{item.status}</span>
                              </div>
                              <p className="mt-3 text-sm text-slate-600">{item.description || 'No description provided.'}</p>
                              <p className="mt-3 text-sm text-slate-500">Type: {item.type}, Result: {item.result}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {section === 'deployment' && (
              <section className="space-y-6">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold text-slate-900">Deployment phase</h2>
                  <p className="mt-2 text-sm text-slate-600">Plan releases and track environment deployments.</p>
                </div>
                {!selectedProject ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('deployment')}</div>
                ) : !hasPhase('deployment') ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('deployment')}</div>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Plan deployment</h3>
                      <form className="mt-6 space-y-5" onSubmit={handleDeploymentSubmit}>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Title</label>
                          <input value={deploymentForm.title} onChange={(e) => setDeploymentForm({ ...deploymentForm, title: e.target.value })} placeholder="Release v1.0 to staging" required className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Environment</label>
                          <select value={deploymentForm.environment} onChange={(e) => setDeploymentForm({ ...deploymentForm, environment: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                            <option value="Staging">Staging</option>
                            <option value="Production">Production</option>
                            <option value="QA">QA</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Scheduled date</label>
                          <input type="date" value={deploymentForm.scheduledDate} onChange={(e) => setDeploymentForm({ ...deploymentForm, scheduledDate: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Status</label>
                          <select value={deploymentForm.status} onChange={(e) => setDeploymentForm({ ...deploymentForm, status: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                            <option value="Planned">Planned</option>
                            <option value="In progress">In progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Notes</label>
                          <textarea value={deploymentForm.notes} onChange={(e) => setDeploymentForm({ ...deploymentForm, notes: e.target.value })} className="mt-3 min-h-[120px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <button type="submit" className="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400">Plan Deployment</button>
                      </form>
                    </div>
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Deployment history</h3>
                      {deployments.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">No deployments planned yet.</p>
                      ) : (
                        <div className="mt-5 space-y-4">
                          {deployments.map((item) => (
                            <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                                <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{item.status}</span>
                              </div>
                              <p className="mt-3 text-sm text-slate-600">Environment: {item.environment}</p>
                              <p className="mt-1 text-sm text-slate-600">Scheduled date: {item.scheduledDate || 'Not set'}</p>
                              <p className="mt-1 text-sm text-slate-500">{item.notes || 'No notes provided.'}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {section === 'maintenance' && (
              <section className="space-y-6">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold text-slate-900">Maintenance phase</h2>
                  <p className="mt-2 text-sm text-slate-600">Track bug fixes, support tickets, and operational improvements.</p>
                </div>
                {!selectedProject ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('maintenance')}</div>
                ) : !hasPhase('maintenance') ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">{showPhaseMessage('maintenance')}</div>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Create maintenance item</h3>
                      <form className="mt-6 space-y-5" onSubmit={handleMaintenanceSubmit}>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Title</label>
                          <input value={maintenanceForm.title} onChange={(e) => setMaintenanceForm({ ...maintenanceForm, title: e.target.value })} placeholder="Investigate production bug" required className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-sm font-semibold text-slate-700">Issue type</label>
                            <select value={maintenanceForm.issueType} onChange={(e) => setMaintenanceForm({ ...maintenanceForm, issueType: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                              <option value="Bug">Bug</option>
                              <option value="Change Request">Change Request</option>
                              <option value="Support">Support</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-700">Priority</label>
                            <select value={maintenanceForm.priority} onChange={(e) => setMaintenanceForm({ ...maintenanceForm, priority: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                              <option value="Low">Low</option>
                              <option value="Medium">Medium</option>
                              <option value="High">High</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Status</label>
                          <select value={maintenanceForm.status} onChange={(e) => setMaintenanceForm({ ...maintenanceForm, status: e.target.value })} className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200">
                            <option value="Open">Open</option>
                            <option value="In progress">In progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700">Description</label>
                          <textarea value={maintenanceForm.description} onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })} className="mt-3 min-h-[120px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200" />
                        </div>
                        <button type="submit" className="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400">Create Item</button>
                      </form>
                    </div>
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">Maintenance queue</h3>
                      {maintenanceItems.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">No maintenance items yet.</p>
                      ) : (
                        <div className="mt-5 space-y-4">
                          {maintenanceItems.map((item) => (
                            <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                                <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{item.status}</span>
                              </div>
                              <p className="mt-3 text-sm text-slate-600">{item.description || 'No description provided.'}</p>
                              <p className="mt-3 text-sm text-slate-500">Type: {item.issueType}, Priority: {item.priority}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}
          </main>
          <Modal open={isProfileOpen} onClose={() => setIsProfileOpen(false)} title="Profile">
            <div className="flex items-center gap-4">
              <img src={user.avatar} alt="avatar" className="h-16 w-16 rounded-full" />
              <div>
                <p className="text-lg font-semibold text-slate-900">{user.name}</p>
                <p className="text-sm text-slate-600">{user.email}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <p className="text-sm text-slate-500">This is a demo profile view.</p>
            </div>
            <div className="mt-4 flex justify-end">
              <button onClick={() => setIsProfileOpen(false)} className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white">Close</button>
            </div>
          </Modal>

          <Modal open={isPrefsOpen} onClose={() => setIsPrefsOpen(false)} title="Preferences">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Theme</label>
                <div className="mt-2 flex gap-2">
                  <button className="rounded-2xl border border-slate-300 px-3 py-1 text-sm">Light</button>
                  <button className="rounded-2xl border border-slate-300 px-3 py-1 text-sm">Dark</button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Language</label>
                <select className="mt-2 rounded-2xl border border-slate-300 px-3 py-2 text-sm w-full">
                  <option>English</option>
                  <option>Spanish</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button onClick={() => setIsPrefsOpen(false)} className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
            </div>
          </Modal>
          <ChatWidget />
        </div>
      </div>
    </div>
  );
}

export default App;
