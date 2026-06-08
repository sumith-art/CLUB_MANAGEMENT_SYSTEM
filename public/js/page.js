async function queryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

async function loadHome() {
  try {
    const clubs = await apiRequest('/api/clubs');
    const events = await apiRequest('/api/events');
    const announcements = await apiRequest('/api/announcements');
    document.getElementById('totalClubs').textContent = clubs.length;
    document.getElementById('totalEvents').textContent = events.length;
    document.getElementById('totalAnnouncements').textContent = announcements.length;
    const announcementsContainer = document.getElementById('homeAnnouncements');
    announcementsContainer.innerHTML = announcements.slice(0, 3).map((item) => `
      <article class="announcement-card card">
        <h3>${item.title}</h3>
        <p class="card-meta">${formatDate(item.createdAt)} • ${item.clubId.clubName}</p>
        <p>${item.content.slice(0, 120)}...</p>
      </article>
    `).join('');
    const featured = clubs.slice(0, 4);
    document.getElementById('featuredClubs').innerHTML = featured.map((club) => `
      <article class="club-card card">
        <h3>${club.clubName}</h3>
        <p class="card-meta">${club.category} • ${club.membersCount} members</p>
        <p>${club.description.slice(0, 120)}...</p>
        <a class="button button-secondary" href="/club_detail.html?id=${club._id}">View club</a>
      </article>
    `).join('');
  } catch (error) {
    console.error(error);
  }
}

async function loadLogin() {
  const form = document.getElementById('loginForm');
  const alert = document.getElementById('loginAlert');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = {
      email: form.email.value,
      password: form.password.value,
    };
    try {
      await apiRequest('/api/auth/login', 'POST', data);
      await loadProfile();
      const redirect = window.appState.user.role === 'coordinator' ? '/coordinator_dashboard.html' : '/student_dashboard.html';
      window.location.href = redirect;
    } catch (error) {
      showAlert(alert, error.message, 'error');
    }
  });
}

async function loadRegister() {
  const form = document.getElementById('registerForm');
  const alert = document.getElementById('registerAlert');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = {
      name: form.name.value,
      email: form.email.value,
      password: form.password.value,
      role: form.role.value,
    };
    try {
      await apiRequest('/api/auth/register', 'POST', data);
      await loadProfile();
      const redirect = window.appState.user.role === 'coordinator' ? '/coordinator_dashboard.html' : '/student_dashboard.html';
      window.location.href = redirect;
    } catch (error) {
      showAlert(alert, error.message, 'error');
    }
  });
}

async function loadClubs() {
  try {
    const clubs = await apiRequest('/api/clubs');
    const user = window.appState.user;
    const clubList = document.getElementById('clubList');
    clubList.innerHTML = clubs.map((club) => `
      <article class="club-card card">
        <h3>${club.clubName}</h3>
        <p class="card-meta">${club.category} • ${club.membersCount} members</p>
        <p>${club.description.slice(0, 120)}...</p>
        <div class="card-actions">
          <a class="button button-secondary" href="/club_detail.html?id=${club._id}">Details</a>
          ${user && user.role === 'student' ? `<button class="button button-primary" data-club="${club._id}" onclick="joinClub(event)">Request join</button>` : ''}
        </div>
      </article>
    `).join('');
  } catch (error) {
    console.error(error);
  }
}

async function joinClub(event) {
  const clubId = event.target.dataset.club;
  try {
    await apiRequest('/api/join-requests', 'POST', { clubId });
    event.target.textContent = 'Requested';
    event.target.disabled = true;
  } catch (error) {
    showAlert(event.target.parentElement, error.message, 'error');
  }
}

async function loadClubDetail() {
  try {
    const id = await queryParam('id');
    if (!id) return;
    const response = await apiRequest(`/api/clubs/${id}`);
    const club = response.club;
    const hero = document.getElementById('clubDetailHero');
    hero.innerHTML = `<h1>${club.clubName}</h1><p>${club.description}</p>`;
    document.getElementById('clubCoordinator').textContent = club.coordinator.name;
    document.getElementById('clubMembers').textContent = response.membersCount;
    document.getElementById('clubInfo').innerHTML = `
      <div class="card">
        <h3>Club category</h3>
        <p>${club.category}</p>
      </div>
    `;
    document.getElementById('clubAnnouncements').innerHTML = response.announcements.map((item) => `
      <article class="announcement-card card">
        <h3>${item.title}</h3>
        <p class="card-meta">${formatDate(item.createdAt)}</p>
        <p>${item.content.slice(0, 110)}...</p>
      </article>
    `).join('') || '<p>No announcements yet.</p>';
    document.getElementById('clubEvents').innerHTML = response.events.map((event) => `
      <article class="event-card card">
        <h3>${event.title}</h3>
        <p class="card-meta">${formatDate(event.date)} • ${event.time}</p>
        <p>${event.description.slice(0, 100)}...</p>
        <a class="button button-secondary" href="/event_detail.html?id=${event._id}">View event</a>
      </article>
    `).join('') || '<p>No events scheduled.</p>';
    document.getElementById('clubReports').innerHTML = response.reports.map((item) => `
      <article class="report-card card">
        <h3>${item.eventName}</h3>
        <p class="card-meta">${formatDate(item.createdAt)} • ${item.participantCount} attendees</p>
        <p>${item.outcomes.slice(0, 120)}...</p>
      </article>
    `).join('') || '<p>No reports available.</p>';
    const actionContainer = document.getElementById('clubAction');
    if (window.appState.user && window.appState.user.role === 'student') {
      actionContainer.innerHTML = `<button class="button button-primary" onclick="joinClub({ target: { dataset: { club: '${club._id}' }, parentElement: document.getElementById('clubAction') } })">Request to join</button>`;
    }
  } catch (error) {
    console.error(error);
  }
}

async function loadEvents() {
  try {
    const events = await apiRequest('/api/events');
    document.getElementById('eventList').innerHTML = events.map((event) => `
      <article class="event-card card">
        <h3>${event.title}</h3>
        <p class="card-meta">${formatDate(event.date)} • ${event.time}</p>
        <p>${event.description.slice(0, 110)}...</p>
        <div class="card-actions">
          <a class="button button-secondary" href="/event_detail.html?id=${event._id}">View event</a>
        </div>
      </article>
    `).join('');
  } catch (error) {
    console.error(error);
  }
}

async function loadEventDetail() {
  try {
    const id = await queryParam('id');
    if (!id) return;
    const response = await apiRequest(`/api/events/${id}`);
    const event = response;
    const hero = document.getElementById('eventDetailHero');
    hero.innerHTML = `<h1>${event.title}</h1><p>${event.description}</p>`;
    document.getElementById('eventInfo').innerHTML = `
      <div class="info-block card">
        <h3>Schedule</h3>
        <p>${formatDate(event.date)} • ${event.time}</p>
        <h3>Venue</h3>
        <p>${event.venue}</p>
        <h3>Club</h3>
        <p>${event.clubId.clubName}</p>
      </div>
    `;
    document.getElementById('eventSummary').textContent = `Register by ${formatDate(event.registrationDeadline)} • ${event.registeredCount} registered`;
    const actionHolder = document.getElementById('eventAction');
    if (window.appState.user && window.appState.user.role === 'student') {
      actionHolder.innerHTML = `<button class="button button-primary" id="registerEvent">Register for event</button>`;
      document.getElementById('registerEvent').addEventListener('click', async () => {
        try {
          await apiRequest('/api/registrations', 'POST', { eventId: id });
          showAlert(actionHolder, 'Registration successful', 'success');
        } catch (error) {
          showAlert(actionHolder, error.message, 'error');
        }
      });
    }
    document.getElementById('eventGallery').innerHTML = (event.gallery || []).map((item) => `<img src="${item}" alt="Event image" />`).join('') || '<p class="info-block card">No gallery images yet.</p>';
  } catch (error) {
    console.error(error);
  }
}

async function loadStudentDashboard() {
  try {
    const [requests, events, announcements, reports, projects] = await Promise.all([
      apiRequest('/api/join-requests/student'),
      apiRequest('/api/events'),
      apiRequest('/api/announcements'),
      apiRequest('/api/reports'),
      apiRequest('/api/projects'),
    ]);
    const upcoming = events.slice(0, 4);
    document.getElementById('studentSummary').innerHTML = `
      <div class="small-badge">Joined ${requests.length} clubs</div>
      <div class="small-badge">${upcoming.length} upcoming events</div>
      <div class="small-badge">${announcements.length} announcements</div>
      <div class="small-badge">${reports.length} reports</div>
    `;
    document.getElementById('joinedClubs').innerHTML = requests.map((item) => `
      <article class="club-card card">
        <h3>${item.clubId.clubName}</h3>
        <p class="card-meta">Status: ${item.status}</p>
        <p>${item.clubId.description.slice(0, 110)}...</p>
        <a class="button button-secondary" href="/club_detail.html?id=${item.clubId._id}">View club</a>
      </article>
    `).join('') || '<p class="info-block card">You have not joined any clubs yet.</p>';
    document.getElementById('studentEvents').innerHTML = upcoming.map((event) => `
      <article class="event-card card">
        <h3>${event.title}</h3>
        <p class="card-meta">${formatDate(event.date)} • ${event.time}</p>
        <p>${event.description.slice(0, 100)}...</p>
        <a class="button button-secondary" href="/event_detail.html?id=${event._id}">View event</a>
      </article>
    `).join('') || '<p class="info-block card">No upcoming events found.</p>';
    document.getElementById('studentAnnouncements').innerHTML = announcements.slice(0, 3).map((item) => `
      <article class="announcement-card card">
        <h3>${item.title}</h3>
        <p class="card-meta">${formatDate(item.createdAt)}</p>
        <p>${item.content.slice(0, 100)}...</p>
      </article>
    `).join('') || '<p class="info-block card">No announcements yet.</p>';
    document.getElementById('studentProjects').innerHTML = projects.slice(0, 4).map((item) => `
      <article class="project-card card">
        <h3>${item.title}</h3>
        <p class="card-meta">By ${item.studentId.name}</p>
        <p>${item.description.slice(0, 100)}...</p>
        <div class="card-actions">
          ${item.githubLink ? `<a class="button button-secondary" href="${item.githubLink}" target="_blank">GitHub</a>` : ''}
          ${item.demoLink ? `<a class="button button-secondary" href="${item.demoLink}" target="_blank">Demo</a>` : ''}
        </div>
      </article>
    `).join('') || '<p class="info-block card">No student projects shared yet.</p>';
    const suggestionForm = document.getElementById('suggestionForm');
    suggestionForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = { content: suggestionForm.content.value };
      try {
        await apiRequest('/api/suggestions', 'POST', data);
        showAlert(suggestionForm, 'Suggestion submitted', 'success');
        suggestionForm.reset();
      } catch (error) {
        showAlert(suggestionForm, error.message, 'error');
      }
    });
    const projectForm = document.getElementById('projectForm');
    projectForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(projectForm);
      try {
        await apiRequest('/api/projects', 'POST', formData, true);
        showAlert(projectForm, 'Project shared successfully', 'success');
        projectForm.reset();
      } catch (error) {
        showAlert(projectForm, error.message, 'error');
      }
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadCoordinatorDashboard() {
  try {
    const [clubs, requests, events] = await Promise.all([
      apiRequest('/api/clubs'),
      apiRequest('/api/join-requests/pending'),
      apiRequest('/api/events'),
    ]);
    const managedClubs = clubs.filter((club) => club.coordinator && club.coordinator.email === window.appState.user.email);
    const totalMembers = managedClubs.reduce((sum, club) => sum + club.membersCount, 0);
    document.getElementById('coordinatorSummary').innerHTML = `
      <div class="small-badge">Clubs managed: ${managedClubs.length}</div>
      <div class="small-badge">Members: ${totalMembers}</div>
      <div class="small-badge">Upcoming events: ${events.length}</div>
      <div class="small-badge">Pending requests: ${requests.length}</div>
    `;
    document.getElementById('managedClubs').innerHTML = managedClubs.map((club) => `
      <article class="club-card card">
        <h3>${club.clubName}</h3>
        <p class="card-meta">${club.category}</p>
        <p>${club.description.slice(0, 120)}...</p>
        <a class="button button-secondary" href="/club_detail.html?id=${club._id}">View club</a>
      </article>
    `).join('') || '<p class="info-block card">No clubs managed yet.</p>';
    document.getElementById('pendingRequests').innerHTML = requests.map((item) => `
      <article class="request-card card">
        <h3>${item.studentId.name}</h3>
        <p class="card-meta">Club: ${item.clubId.clubName}</p>
        <p>Status: ${item.status}</p>
        <div class="card-actions">
          <button class="button button-primary" onclick="reviewRequest('${item._id}','Approved', this)">Approve</button>
          <button class="button button-secondary" onclick="reviewRequest('${item._id}','Rejected', this)">Reject</button>
        </div>
      </article>
    `).join('') || '<p class="info-block card">No pending join requests.</p>';
    const managedClubIds = managedClubs.map((club) => club._id);
    const eventsForCoordinator = events.filter((event) => managedClubIds.includes(event.clubId._id || event.clubId)).slice(0, 4);
    document.getElementById('coordinatorEvents').innerHTML = eventsForCoordinator.map((event) => `
      <article class="event-card card">
        <h3>${event.title}</h3>
        <p class="card-meta">${formatDate(event.date)}</p>
        <p>${event.description.slice(0, 100)}...</p>
        <a class="button button-secondary" href="/event_detail.html?id=${event._id}">View event</a>
      </article>
    `).join('') || '<p class="info-block card">No upcoming events yet.</p>';
    document.getElementById('createClubForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.target;
      const body = {
        clubName: form.clubName.value,
        category: form.category.value,
        description: form.description.value,
      };
      try {
        await apiRequest('/api/clubs', 'POST', body);
        showAlert(form, 'Club created successfully', 'success');
        form.reset();
      } catch (error) {
        showAlert(form, error.message, 'error');
      }
    });
    document.getElementById('createEventForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.target;
      const body = {
        title: form.title.value,
        date: form.date.value,
        time: form.time.value,
        venue: form.venue.value,
        registrationDeadline: form.registrationDeadline.value,
        clubId: form.clubId.value,
        description: form.description.value,
      };
      try {
        await apiRequest('/api/events', 'POST', body);
        showAlert(form, 'Event created successfully', 'success');
        form.reset();
      } catch (error) {
        showAlert(form, error.message, 'error');
      }
    });
  } catch (error) {
    console.error(error);
  }
}

async function reviewRequest(requestId, status, button) {
  try {
    await apiRequest(`/api/join-requests/${requestId}`, 'PUT', { status });
    button.closest('.request-card').remove();
    showAlert(button.closest('.request-card'), 'Request updated', 'success');
  } catch (error) {
    showAlert(button.closest('.request-card'), error.message, 'error');
  }
}

async function initPage() {
  await window.appReady;
  const page = document.body.dataset.page;
  switch (page) {
    case 'home':
      loadHome();
      break;
    case 'login':
      loadLogin();
      break;
    case 'register':
      loadRegister();
      break;
    case 'clubs':
      loadClubs();
      break;
    case 'club-detail':
      loadClubDetail();
      break;
    case 'events':
      loadEvents();
      break;
    case 'event-detail':
      loadEventDetail();
      break;
    case 'student-dashboard':
      if (window.appState.user && window.appState.user.role === 'student') {
        loadStudentDashboard();
      } else {
        window.location.href = '/login.html';
      }
      break;
    case 'coordinator-dashboard':
      if (window.appState.user && window.appState.user.role === 'coordinator') {
        loadCoordinatorDashboard();
      } else {
        window.location.href = '/login.html';
      }
      break;
    default:
      break;
  }
}

window.addEventListener('DOMContentLoaded', initPage);
