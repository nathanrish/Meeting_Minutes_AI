// Application state
let appState = {
  currentView: 'dashboard',
  uploadedFile: null,
  processingStatus: null,
  meetingData: null,
  settings: {
    llmModel: 'phi-4-mini',
    templateType: 'standard',
    exportFormat: 'pdf',
    qualityLevel: 'medium'
  }
};

// Sample data from the provided JSON
const sampleMeetingData = {
  title: "Q4 Product Strategy Meeting",
  date: "2025-09-19",
  duration: "45 minutes",
  participants: ["Sarah Chen (Product Manager)", "Michael Rodriguez (CTO)", "Jennifer Wu (UX Lead)", "David Kumar (Engineering Lead)"],
  transcription: `[00:02:15] Sarah: Good morning everyone. Let's start with our Q4 product strategy review. Our main focus today is finalizing the roadmap for the new AI features we've been developing.

[00:02:45] Michael: Thanks Sarah. From a technical perspective, we've made significant progress on the machine learning pipeline. The accuracy rates are now at 94% which exceeds our initial target of 90%.

[00:03:30] Jennifer: The UX research shows users are responding very positively to the new interface. We conducted 15 user interviews last week and the feedback has been overwhelmingly positive.

[00:04:10] David: The engineering team has completed 80% of the core features. We're on track for the October release, but we need to address the performance optimization for the video processing component.

[00:05:20] Sarah: That's excellent progress. For action items, Michael, can you work with David on the performance optimization? I'd like a update by next Friday.

[00:06:00] Michael: Absolutely. David and I will dive deep into the video processing bottlenecks and present our findings and solutions.

[00:06:30] Jennifer: I'll continue the user testing with the beta group. We have 50 users signed up for the next round of testing.

[00:07:15] Sarah: Perfect. Let's also discuss the pricing strategy for these new features. I propose we bundle them with our existing premium tier.

[00:08:45] David: From a cost perspective, the AI processing does require additional computational resources, so the premium tier makes sense.

[00:09:30] Sarah: Great, let's finalize this approach. Any other concerns or questions before we wrap up?`,
  meeting_minutes: {
    overview: {
      meeting_title: "Q4 Product Strategy Meeting",
      date: "September 19, 2025",
      duration: "45 minutes",
      attendees: ["Sarah Chen (Product Manager)", "Michael Rodriguez (CTO)", "Jennifer Wu (UX Lead)", "David Kumar (Engineering Lead)"],
      meeting_type: "Product Strategy Review"
    },
    key_discussion_points: [
      "Q4 product roadmap for new AI features with 94% accuracy rate exceeding 90% target",
      "UX research results showing positive user response from 15 interviews",
      "Engineering progress at 80% completion for core features",
      "Performance optimization needs for video processing component",
      "Pricing strategy discussion for bundling new features with premium tier"
    ],
    decisions_made: [
      "Proceed with October release timeline for AI features",
      "Bundle new AI features with existing premium tier pricing",
      "Continue beta testing program with 50 users for next round",
      "Address video processing performance optimization as priority"
    ],
    action_items: [
      {
        task: "Work on video processing performance optimization",
        assignee: "Michael Rodriguez & David Kumar",
        deadline: "Next Friday",
        priority: "High"
      },
      {
        task: "Present performance optimization findings and solutions",
        assignee: "Michael Rodriguez & David Kumar", 
        deadline: "Next Friday",
        priority: "High"
      },
      {
        task: "Continue user testing with beta group",
        assignee: "Jennifer Wu",
        deadline: "Ongoing",
        priority: "Medium"
      },
      {
        task: "Finalize pricing strategy for AI features",
        assignee: "Sarah Chen",
        deadline: "Next meeting",
        priority: "Medium"
      }
    ],
    next_steps: [
      "Schedule follow-up meeting for performance optimization review",
      "Prepare beta testing results for next strategy session",
      "Develop detailed pricing proposal for AI feature bundle",
      "Continue monitoring engineering progress toward October release"
    ]
  }
};

const processingPhases = [
  {
    id: 1,
    name: "Video Processing & Chunking",
    description: "Converting video format and creating intelligent chunks using FFmpeg",
    technology: "FFmpeg + Node.js",
    estimated_time: "2-5 minutes",
    steps: ["Format validation", "Audio extraction", "Scene detection", "Chunk creation"]
  },
  {
    id: 2, 
    name: "Speech Transcription",
    description: "Converting speech to text with speaker identification using Whisper AI",
    technology: "OpenAI Whisper + Python",
    estimated_time: "5-15 minutes",
    steps: ["Audio preprocessing", "Speech recognition", "Speaker diarization", "Timestamp alignment"]
  },
  {
    id: 3,
    name: "Meeting Minutes Generation", 
    description: "Generating structured meeting minutes using local LLM models",
    technology: "Ollama + Local LLMs",
    estimated_time: "2-5 minutes",
    steps: ["Content analysis", "Structure generation", "Action item extraction", "Summary creation"]
  },
  {
    id: 4,
    name: "Document Export",
    description: "Creating professional documents in multiple formats",
    technology: "Python Libraries",
    estimated_time: "1-2 minutes", 
    steps: ["Template application", "PDF generation", "DOCX creation", "CSV export"]
  }
];

const technologyStack = [
  {"category": "Frontend", "technologies": ["React 18", "Material-UI", "Module Federation", "Webpack 5"]},
  {"category": "Video Processing", "technologies": ["FFmpeg", "Node.js", "Express.js", "Docker"]},
  {"category": "AI/ML", "technologies": ["OpenAI Whisper", "Ollama", "Phi-4 Mini", "Mistral-7B", "Llama-3.2"]},
  {"category": "Backend", "technologies": ["Python FastAPI", "PostgreSQL", "Redis", "Celery"]},
  {"category": "Infrastructure", "technologies": ["Kubernetes", "Docker", "Kong Gateway", "NGINX"]},
  {"category": "Monitoring", "technologies": ["Prometheus", "Grafana", "ELK Stack", "Jaeger"]}
];

const performanceMetrics = {
  "Processing Capacity": "100+ concurrent users",
  "Max File Size": "500MB per video",
  "Average Processing Time": "5-15 minutes for 1-hour video",
  "Throughput": "50+ videos per hour",
  "Transcription Accuracy": "94% accuracy rate",
  "Supported Formats": "MP4, AVI, MOV, WMV, MKV",
  "Languages Supported": "100+ languages",
  "Uptime": "99.9% availability"
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
  setupEventListeners();
  renderTechStack();
  renderPerformanceMetrics();
});

function initializeApp() {
  // Set initial theme
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-color-scheme', savedTheme);
  updateThemeToggle(savedTheme);
  
  // Show dashboard view
  showView('dashboard', false); // Pass false to not show toast on init
  
  // Load saved settings
  loadSettings();
}

function setupEventListeners() {
  // Navigation using event delegation
  document.addEventListener('click', function(e) {
    // Handle navigation items
    if (e.target.matches('.nav__item') || e.target.closest('.nav__item')) {
      const navItem = e.target.matches('.nav__item') ? e.target : e.target.closest('.nav__item');
      const view = navItem.getAttribute('data-view');
      if (view) {
        e.preventDefault();
        showView(view, true);
      }
      return;
    }
    
    // Handle data-view attributes on any element (except nav items to avoid duplication)
    if ((e.target.matches('[data-view]') || e.target.closest('[data-view]')) && !e.target.closest('.nav__item')) {
      const viewElement = e.target.matches('[data-view]') ? e.target : e.target.closest('[data-view]');
      const view = viewElement.getAttribute('data-view');
      if (view) {
        e.preventDefault();
        showView(view, true);
      }
      return;
    }
    
    // Handle theme toggle
    if (e.target.matches('#themeToggle') || e.target.closest('#themeToggle')) {
      e.preventDefault();
      toggleTheme();
      return;
    }
    
    // Handle upload video button
    if (e.target.matches('#uploadVideoBtn') || e.target.closest('#uploadVideoBtn')) {
      e.preventDefault();
      showView('upload', true);
      return;
    }
    
    // Handle upload zone click (but not the file input itself)
    if ((e.target.matches('#uploadZone') || e.target.closest('#uploadZone')) && !e.target.matches('#fileInput')) {
      e.preventDefault();
      const fileInput = document.getElementById('fileInput');
      if (fileInput) {
        fileInput.click();
      }
      return;
    }
    
    // Handle start processing button
    if (e.target.matches('#startProcessingBtn') || e.target.closest('#startProcessingBtn')) {
      e.preventDefault();
      startProcessing();
      return;
    }
    
    // Handle cancel processing button
    if (e.target.matches('#cancelProcessingBtn') || e.target.closest('#cancelProcessingBtn')) {
      e.preventDefault();
      cancelProcessing();
      return;
    }
    
    // Handle view transcript button
    if (e.target.matches('#viewTranscriptBtn') || e.target.closest('#viewTranscriptBtn')) {
      e.preventDefault();
      showTranscript();
      return;
    }
    
    // Handle export button
    if (e.target.matches('#exportBtn') || e.target.closest('#exportBtn')) {
      e.preventDefault();
      toggleExportMenu();
      return;
    }
    
    // Handle export menu items
    if (e.target.matches('.export-dropdown__item') || e.target.closest('.export-dropdown__item')) {
      const exportItem = e.target.matches('.export-dropdown__item') ? e.target : e.target.closest('.export-dropdown__item');
      const format = exportItem.getAttribute('data-format');
      if (format) {
        e.preventDefault();
        exportDocument(format);
      }
      return;
    }
    
    // Handle modal close
    if (e.target.matches('#closeTranscriptModal') || e.target.closest('#closeTranscriptModal')) {
      e.preventDefault();
      closeTranscriptModal();
      return;
    }
    
    // Handle settings buttons
    if (e.target.matches('#saveSettingsBtn') || e.target.closest('#saveSettingsBtn')) {
      e.preventDefault();
      saveSettings();
      return;
    }
    
    if (e.target.matches('#resetSettingsBtn') || e.target.closest('#resetSettingsBtn')) {
      e.preventDefault();
      resetSettings();
      return;
    }
    
    // Handle toast close
    if (e.target.matches('.toast__close') || e.target.closest('.toast__close')) {
      const toast = e.target.closest('.toast');
      if (toast) {
        toast.remove();
      }
      return;
    }
    
    // Close export menu when clicking outside
    const exportBtn = document.getElementById('exportBtn');
    const exportMenu = document.getElementById('exportMenu');
    if (exportBtn && exportMenu && !exportBtn.contains(e.target) && !exportMenu.contains(e.target)) {
      exportMenu.classList.add('hidden');
    }
    
    // Modal backdrop close
    if (e.target.matches('.modal__backdrop')) {
      closeTranscriptModal();
    }
  });
  
  // File input change
  const fileInput = document.getElementById('fileInput');
  if (fileInput) {
    fileInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      if (file) {
        handleFile(file);
      }
    });
  }
  
  // Upload zone drag and drop
  const uploadZone = document.getElementById('uploadZone');
  if (uploadZone) {
    uploadZone.addEventListener('dragover', handleDragOver);
    uploadZone.addEventListener('dragleave', handleDragLeave);
    uploadZone.addEventListener('drop', handleDrop);
  }
}

function showView(viewName, showNotification = true) {
  console.log('Showing view:', viewName);
  
  // Update navigation
  const navItems = document.querySelectorAll('.nav__item');
  navItems.forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('data-view') === viewName) {
      item.classList.add('active');
    }
  });
  
  // Show selected view
  const views = document.querySelectorAll('.view');
  views.forEach(view => {
    view.classList.remove('view--active');
    if (view.id === viewName) {
      view.classList.add('view--active');
    }
  });
  
  appState.currentView = viewName;
  
  if (showNotification) {
    const viewNames = {
      dashboard: 'Dashboard',
      upload: 'Upload',
      settings: 'Settings',
      about: 'About',
      processing: 'Processing',
      results: 'Results'
    };
    showToast(`Viewing ${viewNames[viewName] || viewName}`, 'info');
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-color-scheme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-color-scheme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeToggle(newTheme);
  showToast(`Switched to ${newTheme} theme`, 'info');
}

function updateThemeToggle(theme) {
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const icon = themeToggle.querySelector('.material-icons');
    if (icon) {
      icon.textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
    }
  }
}

function handleDragOver(e) {
  e.preventDefault();
  const uploadZone = document.getElementById('uploadZone');
  if (uploadZone) {
    uploadZone.classList.add('upload-zone--dragover');
  }
}

function handleDragLeave(e) {
  e.preventDefault();
  const uploadZone = document.getElementById('uploadZone');
  if (uploadZone) {
    uploadZone.classList.remove('upload-zone--dragover');
  }
}

function handleDrop(e) {
  e.preventDefault();
  const uploadZone = document.getElementById('uploadZone');
  if (uploadZone) {
    uploadZone.classList.remove('upload-zone--dragover');
  }
  
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    handleFile(files[0]);
  }
}

function handleFile(file) {
  console.log('Handling file:', file.name);
  
  // Create a demo file if none provided (for testing purposes)
  if (!file) {
    file = new File(['dummy content'], 'demo-meeting.mp4', { type: 'video/mp4' });
  }
  
  // Validate file type
  const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/x-msvideo', 'video/quicktime'];
  if (!allowedTypes.some(type => type === file.type || file.name.toLowerCase().endsWith(type.split('/')[1]))) {
    // For demo purposes, accept common video extensions even if MIME type is not set
    const videoExtensions = ['.mp4', '.avi', '.mov', '.wmv', '.mkv'];
    const hasVideoExtension = videoExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
    
    if (!hasVideoExtension) {
      showToast('Invalid file type. Please upload a video file.', 'error');
      return;
    }
  }
  
  // Validate file size (500MB)
  const maxSize = 500 * 1024 * 1024;
  if (file.size > maxSize) {
    showToast('File size too large. Maximum size is 500MB.', 'error');
    return;
  }
  
  appState.uploadedFile = file;
  simulateUpload(file);
}

function simulateUpload(file) {
  const uploadProgress = document.getElementById('uploadProgress');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  
  showToast('Starting file upload...', 'info');
  
  if (uploadProgress) {
    uploadProgress.classList.remove('hidden');
  }
  
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 15;
    if (progress > 100) progress = 100;
    
    if (progressFill) {
      progressFill.style.width = progress + '%';
    }
    if (progressText) {
      progressText.textContent = Math.round(progress) + '%';
    }
    
    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        if (uploadProgress) {
          uploadProgress.classList.add('hidden');
        }
        showFilePreview(file);
        showToast('File uploaded successfully!', 'success');
      }, 500);
    }
  }, 200);
}

function showFilePreview(file) {
  const fileSize = file.size ? (file.size / (1024 * 1024)).toFixed(2) : '25.4'; // Demo size
  const fileType = file.type || 'video/mp4';
  const fileName = file.name || 'demo-meeting.mp4';
  
  const fileDetails = document.getElementById('fileDetails');
  const filePreview = document.getElementById('filePreview');
  
  if (fileDetails) {
    fileDetails.innerHTML = `
      <div class="file-detail">
        <span class="file-detail__label">File Name:</span>
        <span class="file-detail__value">${fileName}</span>
      </div>
      <div class="file-detail">
        <span class="file-detail__label">File Size:</span>
        <span class="file-detail__value">${fileSize} MB</span>
      </div>
      <div class="file-detail">
        <span class="file-detail__label">File Type:</span>
        <span class="file-detail__value">${fileType}</span>
      </div>
      <div class="file-detail">
        <span class="file-detail__label">Estimated Duration:</span>
        <span class="file-detail__value">~45 minutes</span>
      </div>
    `;
  }
  
  if (filePreview) {
    filePreview.classList.remove('hidden');
  }
}

function startProcessing() {
  showView('processing', true);
  renderProcessingPipeline();
  simulateProcessing();
}

function renderProcessingPipeline() {
  const processingPipeline = document.getElementById('processingPipeline');
  if (!processingPipeline) return;
  
  processingPipeline.innerHTML = processingPhases.map((phase, index) => `
    <div class="pipeline-step" id="step-${phase.id}">
      <div class="pipeline-step__header">
        <div class="pipeline-step__number">${phase.id}</div>
        <h3 class="pipeline-step__title">${phase.name}</h3>
        <span class="pipeline-step__technology">${phase.technology}</span>
      </div>
      <p class="pipeline-step__description">${phase.description}</p>
      <div class="pipeline-step__progress">
        <div class="pipeline-step__progress-fill" id="progress-${phase.id}"></div>
      </div>
      <div class="pipeline-step__status" id="status-${phase.id}">Waiting...</div>
    </div>
  `).join('');
}

function simulateProcessing() {
  appState.processingStatus = 'processing';
  let currentPhase = 0;
  
  function processPhase(phaseIndex) {
    if (phaseIndex >= processingPhases.length) {
      // Processing complete
      showToast('Processing completed successfully!', 'success');
      appState.meetingData = sampleMeetingData;
      renderMeetingMinutes();
      showView('results', true);
      return;
    }
    
    const phase = processingPhases[phaseIndex];
    const stepElement = document.getElementById(`step-${phase.id}`);
    const progressElement = document.getElementById(`progress-${phase.id}`);
    const statusElement = document.getElementById(`status-${phase.id}`);
    
    if (stepElement && statusElement) {
      // Mark as active
      stepElement.classList.add('pipeline-step--active');
      statusElement.textContent = 'Processing...';
      showToast(`Starting ${phase.name}`, 'info');
    }
    
    // Simulate progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 10;
      if (progress > 100) progress = 100;
      
      if (progressElement) {
        progressElement.style.width = progress + '%';
      }
      
      if (progress >= 100) {
        clearInterval(interval);
        if (stepElement && statusElement) {
          stepElement.classList.remove('pipeline-step--active');
          stepElement.classList.add('pipeline-step--completed');
          statusElement.textContent = 'Completed';
        }
        
        // Move to next phase after delay
        setTimeout(() => {
          processPhase(phaseIndex + 1);
        }, 1000);
      }
    }, 300);
  }
  
  // Start processing
  processPhase(0);
}

function cancelProcessing() {
  appState.processingStatus = 'cancelled';
  showToast('Processing cancelled', 'info');
  showView('upload', true);
}

function renderMeetingMinutes() {
  const meetingMinutes = document.getElementById('meetingMinutes');
  if (!meetingMinutes) return;
  
  const minutes = appState.meetingData.meeting_minutes;
  
  meetingMinutes.innerHTML = `
    <div class="minutes-section">
      <h3 class="minutes-section__title">Meeting Overview</h3>
      <div class="meeting-overview">
        <div class="overview-item">
          <span class="overview-item__label">Title:</span>
          <span class="overview-item__value">${minutes.overview.meeting_title}</span>
        </div>
        <div class="overview-item">
          <span class="overview-item__label">Date:</span>
          <span class="overview-item__value">${minutes.overview.date}</span>
        </div>
        <div class="overview-item">
          <span class="overview-item__label">Duration:</span>
          <span class="overview-item__value">${minutes.overview.duration}</span>
        </div>
        <div class="overview-item">
          <span class="overview-item__label">Type:</span>
          <span class="overview-item__value">${minutes.overview.meeting_type}</span>
        </div>
        <div class="overview-item">
          <span class="overview-item__label">Attendees:</span>
          <span class="overview-item__value">${minutes.overview.attendees.length} participants</span>
        </div>
      </div>
    </div>
    
    <div class="minutes-section">
      <h3 class="minutes-section__title">Key Discussion Points</h3>
      <ul class="discussion-points">
        ${minutes.key_discussion_points.map(point => `<li>${point}</li>`).join('')}
      </ul>
    </div>
    
    <div class="minutes-section">
      <h3 class="minutes-section__title">Decisions Made</h3>
      <ul class="decisions-list">
        ${minutes.decisions_made.map(decision => `<li>${decision}</li>`).join('')}
      </ul>
    </div>
    
    <div class="minutes-section">
      <h3 class="minutes-section__title">Action Items</h3>
      <div class="action-items">
        ${minutes.action_items.map(item => `
          <div class="action-item">
            <div class="action-item__header">
              <h4 class="action-item__task">${item.task}</h4>
              <span class="action-item__priority action-item__priority--${item.priority.toLowerCase()}">${item.priority}</span>
            </div>
            <div class="action-item__details">
              <div class="action-item__assignee">
                <span class="material-icons">person</span>
                <span>${item.assignee}</span>
              </div>
              <div class="action-item__deadline">
                <span class="material-icons">schedule</span>
                <span>${item.deadline}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
    
    <div class="minutes-section">
      <h3 class="minutes-section__title">Next Steps</h3>
      <ul class="next-steps-list">
        ${minutes.next_steps.map(step => `<li>${step}</li>`).join('')}
      </ul>
    </div>
  `;
}

function showTranscript() {
  const transcript = appState.meetingData.transcription;
  const transcriptContent = document.getElementById('transcriptContent');
  const transcriptModal = document.getElementById('transcriptModal');
  
  if (transcriptContent) {
    transcriptContent.innerHTML = transcript;
  }
  if (transcriptModal) {
    transcriptModal.classList.remove('hidden');
  }
}

function closeTranscriptModal() {
  const transcriptModal = document.getElementById('transcriptModal');
  if (transcriptModal) {
    transcriptModal.classList.add('hidden');
  }
}

function toggleExportMenu() {
  const exportMenu = document.getElementById('exportMenu');
  if (exportMenu) {
    exportMenu.classList.toggle('hidden');
  }
}

function exportDocument(format) {
  const exportMenu = document.getElementById('exportMenu');
  if (exportMenu) {
    exportMenu.classList.add('hidden');
  }
  
  // Simulate export
  showToast(`Exporting as ${format.toUpperCase()}...`, 'info');
  
  setTimeout(() => {
    showToast(`Document exported as ${format.toUpperCase()} successfully!`, 'success');
    
    // Create a mock download
    const blob = new Blob([`Meeting Minutes - ${format.toUpperCase()}\n\nQ4 Product Strategy Meeting\nSeptember 19, 2025\n\nThis is a demo export of the meeting minutes.`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meeting-minutes.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }, 2000);
}

function renderTechStack() {
  const techCategories = document.getElementById('techCategories');
  if (!techCategories) return;
  
  techCategories.innerHTML = technologyStack.map(category => `
    <div class="tech-category">
      <h4 class="tech-category__title">${category.category}</h4>
      <div class="tech-category__items">
        ${category.technologies.map(tech => `
          <span class="tech-category__item">${tech}</span>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function renderPerformanceMetrics() {
  const metricsGrid = document.getElementById('metricsGrid');
  if (!metricsGrid) return;
  
  metricsGrid.innerHTML = Object.entries(performanceMetrics).map(([label, value]) => `
    <div class="metric-item">
      <div class="metric-item__label">${label}</div>
      <div class="metric-item__value">${value}</div>
    </div>
  `).join('');
}

function loadSettings() {
  const savedSettings = localStorage.getItem('meetingMinutesSettings');
  if (savedSettings) {
    appState.settings = { ...appState.settings, ...JSON.parse(savedSettings) };
  }
  
  // Update form values
  const llmModel = document.getElementById('llmModel');
  const templateType = document.getElementById('templateType');
  const exportFormat = document.getElementById('exportFormat');
  const qualityLevel = document.getElementById('qualityLevel');
  
  if (llmModel) llmModel.value = appState.settings.llmModel;
  if (templateType) templateType.value = appState.settings.templateType;
  if (exportFormat) exportFormat.value = appState.settings.exportFormat;
  if (qualityLevel) qualityLevel.value = appState.settings.qualityLevel;
}

function saveSettings() {
  const llmModel = document.getElementById('llmModel');
  const templateType = document.getElementById('templateType');
  const exportFormat = document.getElementById('exportFormat');
  const qualityLevel = document.getElementById('qualityLevel');
  
  if (llmModel && templateType && exportFormat && qualityLevel) {
    appState.settings = {
      llmModel: llmModel.value,
      templateType: templateType.value,
      exportFormat: exportFormat.value,
      qualityLevel: qualityLevel.value
    };
    
    localStorage.setItem('meetingMinutesSettings', JSON.stringify(appState.settings));
    showToast('Settings saved successfully!', 'success');
  }
}

function resetSettings() {
  appState.settings = {
    llmModel: 'phi-4-mini',
    templateType: 'standard',
    exportFormat: 'pdf',
    qualityLevel: 'medium'
  };
  
  localStorage.removeItem('meetingMinutesSettings');
  loadSettings();
  showToast('Settings reset to defaults', 'info');
}

function showToast(message, type = 'info') {
  const toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) return;
  
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  
  const iconMap = {
    success: 'check_circle',
    error: 'error',
    info: 'info',
    warning: 'warning'
  };
  
  toast.innerHTML = `
    <span class="material-icons toast__icon">${iconMap[type]}</span>
    <p class="toast__message">${message}</p>
    <button class="toast__close">
      <span class="material-icons">close</span>
    </button>
  `;
  
  toastContainer.appendChild(toast);
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.remove();
    }
  }, 5000);
}

// Demo functionality: Add a demo file upload for testing
function triggerDemoUpload() {
  showToast('Starting demo file upload...', 'info');
  const demoFile = new File(['demo content'], 'sample-meeting.mp4', { type: 'video/mp4' });
  handleFile(demoFile);
}

// Add demo upload trigger when clicking upload zone if no file is selected
document.addEventListener('DOMContentLoaded', function() {
  const uploadZone = document.getElementById('uploadZone');
  if (uploadZone) {
    uploadZone.addEventListener('click', function(e) {
      // If clicked directly on upload zone (not on file input), trigger demo
      if (e.target === uploadZone || e.target.closest('.upload-zone__content')) {
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
          fileInput.click();
          // If no file selected after a brief delay, trigger demo
          setTimeout(() => {
            if (!appState.uploadedFile) {
              triggerDemoUpload();
            }
          }, 100);
        }
      }
    });
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // ESC key closes modals
  if (e.key === 'Escape') {
    const transcriptModal = document.getElementById('transcriptModal');
    const exportMenu = document.getElementById('exportMenu');
    
    if (transcriptModal && !transcriptModal.classList.contains('hidden')) {
      closeTranscriptModal();
    }
    if (exportMenu && !exportMenu.classList.contains('hidden')) {
      exportMenu.classList.add('hidden');
    }
  }
  
  // Ctrl/Cmd + U for upload
  if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
    e.preventDefault();
    showView('upload', true);
  }
});