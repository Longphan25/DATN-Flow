// admin.js - Modern Blue Admin frontend
const API_BASE = 'http://localhost:5000/api'; // API base URL

// Data storage
let data = {
  users: [],
  buses: [],
  routes: [],
  trips: [],
  bookings: [],
  tickets: [],
  payments: [],
  feedbacks: []
};

// API functions
async function fetchData(endpoint) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    return [];
  }
}

// CRUD Functions
async function createData(endpoint, data) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      // try to extract server error message
      let errBody = null;
      try { errBody = await response.json(); } catch (e) { errBody = await response.text(); }
      const msg = typeof errBody === 'string' ? errBody : (errBody?.message || JSON.stringify(errBody));
      const err = new Error(`HTTP error! status: ${response.status} - ${msg}`);
      err.status = response.status;
      err.body = errBody;
      throw err;
    }
    return await response.json();
  } catch (error) {
    console.error(`Error creating data:`, error);
    throw error;
  }
}

async function updateData(endpoint, id, data) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error updating data:`, error);
    throw error;
  }
}

async function deleteData(endpoint, id) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error deleting data:`, error);
    throw error;
  }
}

async function loadAllData() {
  try {
    console.log('Loading data from API...');
    
    // Load all data in parallel
    const [buses, trips, payments, feedbacks, tickets] = await Promise.all([
      fetchData('/buses'),
      fetchData('/trips'),
      fetchData('/payments'),
      fetchData('/feedbacks'),
      fetchData('/tickets')
    ]);

    data.buses = buses;
    data.trips = trips;
    data.payments = payments;
    data.feedbacks = feedbacks;
    data.tickets = tickets;
    
    // Mock users data for now (since we don't have users endpoint)
    data.users = [
      {id:'68f247bfe46ebfe5b93b464c', name:'Nguyen Hai Duong', email:'duong@example.com', role:'user', createdAt:'2025-10-17T13:42:23Z'},
      {id:'68f119a7bc633a457fb3ea67', name:'Nguyen Van A', email:'a@example.com', role:'customer', createdAt:'2025-10-16T10:00:00Z'}
    ];
    
    // Mock routes data for now
    data.routes = [
      {id:'68f119d5bc633a457fb3ea73', start:'Ha Noi', end:'Hai Phong', distance:120, price:120000}
    ];
    
    // Mock bookings data for now
    data.bookings = [
      {id:'68f5a0dec4b30fcc1522c84c', trip_id:'68f24c43abf670a44bf3eb46', seat_number:'A2', name:'longphph49627', phone:'0889509665', email:'0376042939', price:150000, status:'booked', booking_time:'2025-10-20T02:39:26Z'}
    ];

    console.log('Data loaded successfully:', data);
    return true;
  } catch (error) {
    console.error('Error loading data:', error);
    return false;
  }
}

function el(tag, attrs={}, text='') {
  const e = document.createElement(tag);
  for (let k in attrs) e.setAttribute(k, attrs[k]);
  if (text) e.textContent = text;
  return e;
}

function populateTable(id, rows, cols, tableType = '') {
  const tbody = document.querySelector('#'+id+' tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  rows.forEach(r => {
    const tr = document.createElement('tr');
    cols.forEach(c => {
      const td = document.createElement('td');
      td.textContent = r[c] ?? '';
      tr.appendChild(td);
    });
    const act = document.createElement('td');
    const ebtn = el('button', {class:'ghost', onclick:`editItem('${tableType}', '${r._id || r.id}')`}, 'Edit');
    const dbtn = el('button', {class:'danger', onclick:`deleteItem('${tableType}', '${r._id || r.id}')`}, 'Delete');
    act.appendChild(ebtn); 
    act.appendChild(dbtn);
    tr.appendChild(act);
    tbody.appendChild(tr);
  });
}

function renderSummary() {
  const s = document.getElementById('summary');
  s.innerHTML = '';
  const arr = [
    {title:'Users', value: data.users.length},
    {title:'Buses', value: data.buses.length},
    {title:'Trips', value: data.trips.length},
    {title:'Bookings', value: data.bookings.length},
    {title:'Payments', value: data.payments.length},
    {title:'Feedbacks', value: data.feedbacks.length}
  ];
  arr.forEach(a => {
    const card = el('div', {class:'card'});
    card.appendChild(el('h3', {}, a.title));
    card.appendChild(el('div', {class:'value'}, String(a.value)));
    s.appendChild(card);
  });
}

// Load data for specific page
async function loadPageData(pageType) {
  try {
    console.log(`Loading data for ${pageType} page...`);
    
    if (pageType === 'dashboard') {
      // Load all data for dashboard
      const success = await loadAllData();
      if (success) {
        renderSummary();
        populateTable('recent-trips', data.trips, ['_id','busNumber','route','departureTime','price'], 'trips');
      }
    } else if (pageType === 'buses') {
      data.buses = await fetchData('/buses');
      populateTable('buses-table', data.buses, ['_id','busNumber','seatCount','type','createdAt'], 'buses');
    } else if (pageType === 'trips') {
      data.trips = await fetchData('/trips');
      populateTable('trips-table', data.trips, ['_id','busNumber','route','departureTime','arrivalTime','price','availableSeats'], 'trips');
    } else if (pageType === 'payments') {
      data.payments = await fetchData('/payments');
      populateTable('payments-table', data.payments, ['_id','paymentId','userId','ticketId','amount','method','status'], 'payments');
    } else if (pageType === 'feedbacks') {
      data.feedbacks = await fetchData('/feedbacks');
      populateTable('feedbacks-table', data.feedbacks, ['_id','feedbackId','userId','tripId','rating','comment','createdAt'], 'feedbacks');
    } else if (pageType === 'tickets') {
      data.tickets = await fetchData('/tickets');
      populateTable('tickets-table', data.tickets, ['_id','tripId','userId','seatNumber','status'], 'tickets');
    } else if (pageType === 'users') {
      // Mock users data for now
      data.users = [
        {id:'68f247bfe46ebfe5b93b464c', name:'Nguyen Hai Duong', email:'duong@example.com', role:'user', createdAt:'2025-10-17T13:42:23Z'},
        {id:'68f119a7bc633a457fb3ea67', name:'Nguyen Van A', email:'a@example.com', role:'customer', createdAt:'2025-10-16T10:00:00Z'}
      ];
      populateTable('users-table', data.users, ['id','name','email','role','createdAt'], 'users');
    } else if (pageType === 'routes') {
      // Mock routes data for now
      data.routes = [
        {id:'68f119d5bc633a457fb3ea73', start:'Ha Noi', end:'Hai Phong', distance:120, price:120000}
      ];
      populateTable('routes-table', data.routes, ['id','start','end','distance','price'], 'routes');
    } else if (pageType === 'bookings') {
      // Mock bookings data for now
      data.bookings = [
        {id:'68f5a0dec4b30fcc1522c84c', trip_id:'68f24c43abf670a44bf3eb46', seat_number:'A2', name:'longphph49627', phone:'0889509665', email:'0376042939', price:150000, status:'booked', booking_time:'2025-10-20T02:39:26Z'}
      ];
      populateTable('bookings-table', data.bookings, ['id','trip_id','name','phone','seat_number','price','status'], 'bookings');
    }
    
    console.log(`${pageType} data loaded successfully`);
  } catch (error) {
    console.error(`Error loading ${pageType} data:`, error);
    // Show error in table
    const tbody = document.querySelector('tbody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="100%" style="text-align: center; color: #dc2626;">Không thể tải dữ liệu từ server</td></tr>';
    }
  }
}

async function init() {
  // Determine current page type
  const currentPage = getCurrentPageType();
  
  // Show loading indicator
  const summary = document.getElementById('summary');
  const tbody = document.querySelector('tbody');
  
  if (summary) {
    summary.innerHTML = '<div class="loading">Đang tải dữ liệu...</div>';
  }
  
  if (tbody) {
    tbody.innerHTML = '<tr><td colspan="100%" style="text-align: center;">Đang tải dữ liệu...</td></tr>';
  }

  // Load data for current page
  await loadPageData(currentPage);
}

function getCurrentPageType() {
  const path = window.location.pathname;
  const filename = path.split('/').pop();
  
  if (filename === 'index.html' || filename === '') return 'dashboard';
  if (filename === 'buses.html') return 'buses';
  if (filename === 'trips.html') return 'trips';
  if (filename === 'payments.html') return 'payments';
  if (filename === 'feedbacks.html') return 'feedbacks';
  if (filename === 'tickets.html') return 'tickets';
  if (filename === 'users.html') return 'users';
  if (filename === 'routes.html') return 'routes';
  if (filename === 'bookings.html') return 'bookings';
  
  return 'dashboard';
}

// CRUD Modal Functions
function showModal(title, formHtml) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2>${title}</h2>
        <span class="close" onclick="closeModal()">&times;</span>
      </div>
      <div class="modal-body">
        ${formHtml}
      </div>
      <div class="modal-footer">
        <button onclick="closeModal()" class="ghost">Cancel</button>
        <button onclick="saveData()" class="primary">Save</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.style.display = 'block';

  // If the form contains a description textarea, try to initialize CKEditor
  const descTextarea = modal.querySelector('textarea[name="description"]');
  if (descTextarea) {
    // load CKEditor script dynamically if not present
    if (typeof CKEDITOR === 'undefined') {
      const s = document.createElement('script');
      s.src = 'https://cdn.ckeditor.com/4.22.1/standard/ckeditor.js';
      s.onload = () => CKEDITOR.replace(descTextarea);
      document.head.appendChild(s);
    } else {
      CKEDITOR.replace(descTextarea);
    }
  }
}

function closeModal() {
  const modal = document.querySelector('.modal');
  if (modal) {
    modal.remove();
  }
}

// Global variables for current operation
let currentOperation = null;
let currentTableType = null;
let currentId = null;

// CRUD Operations
async function editItem(tableType, id) {
  currentOperation = 'edit';
  currentTableType = tableType;
  currentId = id;
  
  let formHtml = '';
  let item = null;
  
  // Find the item in data
  if (tableType === 'buses') {
    item = data.buses.find(b => b._id === id);
    formHtml = `
      <form id="dataForm">
        <div class="form-group">
          <label>Bus Number:</label>
          <input type="text" name="busNumber" value="${item?.busNumber || ''}" required>
        </div>
        <div class="form-group">
          <label>Seat Count:</label>
          <input type="number" name="seatCount" value="${item?.seatCount || ''}" required>
        </div>
        <div class="form-group">
          <label>Type:</label>
          <select name="type" required>
            <option value="Sleeper" ${item?.type === 'Sleeper' ? 'selected' : ''}>Sleeper</option>
            <option value="Seated" ${item?.type === 'Seated' ? 'selected' : ''}>Seated</option>
          </select>
        </div>
      </form>
    `;
  } else if (tableType === 'trips') {
    item = data.trips.find(t => t._id === id);
    formHtml = `
      <form id="dataForm">
        <div class="form-group">
          <label>Bus Number:</label>
          <input type="text" name="busNumber" value="${item?.busNumber || ''}" required>
        </div>
        <div class="form-group">
          <label>Route:</label>
          <input type="text" name="route" value="${item?.route || ''}" required>
        </div>
        <div class="form-group">
          <label>Departure Time:</label>
          <input type="datetime-local" name="departureTime" value="${item?.departureTime ? new Date(item.departureTime).toISOString().slice(0, 16) : ''}" required>
        </div>
        <div class="form-group">
          <label>Arrival Time:</label>
          <input type="datetime-local" name="arrivalTime" value="${item?.arrivalTime ? new Date(item.arrivalTime).toISOString().slice(0, 16) : ''}" required>
        </div>
        <div class="form-group">
          <label>Price:</label>
          <input type="number" name="price" value="${item?.price || ''}" required>
        </div>
        <div class="form-group">
          <label>Available Seats:</label>
          <input type="number" name="availableSeats" value="${item?.availableSeats || ''}" required>
        </div>
          <div class="form-group">
            <label>Description:</label>
            <textarea name="description" rows="4">${item?.description || ''}</textarea>
          </div>
      </form>
    `;
  } else if (tableType === 'payments') {
    item = data.payments.find(p => p._id === id);
    formHtml = `
      <form id="dataForm">
        <div class="form-group">
          <label>Payment ID:</label>
          <input type="text" name="paymentId" value="${item?.paymentId || ''}" required>
        </div>
        <div class="form-group">
          <label>User ID:</label>
          <input type="text" name="userId" value="${item?.userId || ''}" required>
        </div>
        <div class="form-group">
          <label>Ticket ID:</label>
          <input type="text" name="ticketId" value="${item?.ticketId || ''}" required>
        </div>
        <div class="form-group">
          <label>Amount:</label>
          <input type="number" name="amount" value="${item?.amount || ''}" required>
        </div>
        <div class="form-group">
          <label>Method:</label>
          <select name="method" required>
            <option value="momo" ${item?.method === 'momo' ? 'selected' : ''}>MoMo</option>
            <option value="credit_card" ${item?.method === 'credit_card' ? 'selected' : ''}>Credit Card</option>
            <option value="bank_transfer" ${item?.method === 'bank_transfer' ? 'selected' : ''}>Bank Transfer</option>
          </select>
        </div>
        <div class="form-group">
          <label>Status:</label>
          <select name="status" required>
            <option value="pending" ${item?.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="completed" ${item?.status === 'completed' ? 'selected' : ''}>Completed</option>
            <option value="failed" ${item?.status === 'failed' ? 'selected' : ''}>Failed</option>
          </select>
        </div>
      </form>
    `;
  } else if (tableType === 'feedbacks') {
    item = data.feedbacks.find(f => f._id === id);
    formHtml = `
      <form id="dataForm">
        <div class="form-group">
          <label>Feedback ID:</label>
          <input type="text" name="feedbackId" value="${item?.feedbackId || ''}" required>
        </div>
        <div class="form-group">
          <label>User ID:</label>
          <input type="text" name="userId" value="${item?.userId || ''}" required>
        </div>
        <div class="form-group">
          <label>Trip ID:</label>
          <input type="text" name="tripId" value="${item?.tripId || ''}" required>
        </div>
        <div class="form-group">
          <label>Rating:</label>
          <select name="rating" required>
            <option value="1" ${item?.rating === 1 ? 'selected' : ''}>1 Star</option>
            <option value="2" ${item?.rating === 2 ? 'selected' : ''}>2 Stars</option>
            <option value="3" ${item?.rating === 3 ? 'selected' : ''}>3 Stars</option>
            <option value="4" ${item?.rating === 4 ? 'selected' : ''}>4 Stars</option>
            <option value="5" ${item?.rating === 5 ? 'selected' : ''}>5 Stars</option>
          </select>
        </div>
        <div class="form-group">
          <label>Comment:</label>
          <textarea name="comment" rows="3" required>${item?.comment || ''}</textarea>
        </div>
      </form>
    `;
  }
  
  showModal(`Edit ${tableType.charAt(0).toUpperCase() + tableType.slice(1)}`, formHtml);
}

async function deleteItem(tableType, id) {
  if (confirm(`Are you sure you want to delete this ${tableType}?`)) {
    try {
      await deleteData(`/${tableType}`, id);
      
      // Reload data for current page instead of full page reload
      const currentPage = getCurrentPageType();
      await loadPageData(currentPage);
      
    } catch (error) {
      alert('Error deleting item: ' + error.message);
    }
  }
}

function addNewItem(tableType) {
  currentOperation = 'create';
  currentTableType = tableType;
  currentId = null;
  
  let formHtml = '';
  
  if (tableType === 'buses') {
    formHtml = `
      <form id="dataForm">
        <div class="form-group">
          <label>Bus Number:</label>
          <input type="text" name="busNumber" required>
        </div>
        <div class="form-group">
          <label>Seat Count:</label>
          <input type="number" name="seatCount" required>
        </div>
        <div class="form-group">
          <label>Type:</label>
          <select name="type" required>
            <option value="Sleeper">Sleeper</option>
            <option value="Seated">Seated</option>
          </select>
        </div>
      </form>
    `;
  } else if (tableType === 'trips') {
    formHtml = `
      <form id="dataForm">
        <div class="form-group">
          <label>Bus Number:</label>
          <input type="text" name="busNumber" required>
        </div>
        <div class="form-group">
          <label>Route:</label>
          <input type="text" name="route" required>
        </div>
        <div class="form-group">
          <label>Departure Time:</label>
          <input type="datetime-local" name="departureTime" required>
        </div>
        <div class="form-group">
          <label>Arrival Time:</label>
          <input type="datetime-local" name="arrivalTime" required>
        </div>
        <div class="form-group">
          <label>Price:</label>
          <input type="number" name="price" required>
        </div>
        <div class="form-group">
          <label>Available Seats:</label>
          <input type="number" name="availableSeats" required>
        </div>
          <div class="form-group">
            <label>Description:</label>
            <textarea name="description" rows="4"></textarea>
          </div>
      </form>
    `;
  } else if (tableType === 'payments') {
    formHtml = `
      <form id="dataForm">
        <div class="form-group">
          <label>Payment ID:</label>
          <input type="text" name="paymentId" required>
        </div>
        <div class="form-group">
          <label>User ID:</label>
          <input type="text" name="userId" required>
        </div>
        <div class="form-group">
          <label>Ticket ID:</label>
          <input type="text" name="ticketId" required>
        </div>
        <div class="form-group">
          <label>Amount:</label>
          <input type="number" name="amount" required>
        </div>
        <div class="form-group">
          <label>Method:</label>
          <select name="method" required>
            <option value="momo">MoMo</option>
            <option value="credit_card">Credit Card</option>
            <option value="bank_transfer">Bank Transfer</option>
          </select>
        </div>
        <div class="form-group">
          <label>Status:</label>
          <select name="status" required>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </form>
    `;
  } else if (tableType === 'feedbacks') {
    formHtml = `
      <form id="dataForm">
        <div class="form-group">
          <label>Feedback ID:</label>
          <input type="text" name="feedbackId" required>
        </div>
        <div class="form-group">
          <label>User ID:</label>
          <input type="text" name="userId" required>
        </div>
        <div class="form-group">
          <label>Trip ID:</label>
          <input type="text" name="tripId" required>
        </div>
        <div class="form-group">
          <label>Rating:</label>
          <select name="rating" required>
            <option value="1">1 Star</option>
            <option value="2">2 Stars</option>
            <option value="3">3 Stars</option>
            <option value="4">4 Stars</option>
            <option value="5">5 Stars</option>
          </select>
        </div>
        <div class="form-group">
          <label>Comment:</label>
          <textarea name="comment" rows="3" required></textarea>
        </div>
      </form>
    `;
  }
  
  showModal(`Add New ${tableType.charAt(0).toUpperCase() + tableType.slice(1)}`, formHtml);
}

async function saveData() {
  const form = document.getElementById('dataForm');
  // If CKEditor is active for description, copy its data to the textarea before serializing
  if (typeof CKEDITOR !== 'undefined') {
    const instances = Object.values(CKEDITOR.instances || {});
    instances.forEach(inst => {
      try { inst.updateElement(); } catch (e) { /* ignore if cannot update */ }
    });
  }

  const formData = new FormData(form);
  const formDataObj = Object.fromEntries(formData.entries());
  
  // Coerce common types for trips so backend receives numbers/dates
  if (currentTableType === 'trips') {
    if (formDataObj.price != null && formDataObj.price !== '') formDataObj.price = Number(formDataObj.price);
    if (formDataObj.availableSeats != null && formDataObj.availableSeats !== '') formDataObj.availableSeats = Number(formDataObj.availableSeats);
    if (formDataObj.departureTime) {
      // datetime-local gives 'YYYY-MM-DDTHH:mm' — convert to full ISO
      const d = new Date(formDataObj.departureTime);
      formDataObj.departureTime = isNaN(d.getTime()) ? formDataObj.departureTime : d.toISOString();
    }
    if (formDataObj.arrivalTime) {
      const a = new Date(formDataObj.arrivalTime);
      formDataObj.arrivalTime = isNaN(a.getTime()) ? formDataObj.arrivalTime : a.toISOString();
    }
    // ensure description present
    if (!('description' in formDataObj)) formDataObj.description = '';
  }
  
  try {
    if (currentOperation === 'create') {
      // backend defines POST /api/trips/add for creating trips
      if (currentTableType === 'trips') {
        // Client-side validation for required trip fields
        const required = ['busNumber','route','departureTime','arrivalTime','price','availableSeats'];
        const missing = required.filter(k => {
          const v = formDataObj[k];
          return v === undefined || v === null || String(v).trim() === '';
        });
        if (missing.length > 0) {
          alert('Thiếu trường bắt buộc: ' + missing.join(', '));
          console.warn('Trip create blocked, missing fields:', missing);
          return;
        }

        console.log('Creating trip, payload:', formDataObj);
        await createData(`/trips/add`, formDataObj);
      } else {
        await createData(`/${currentTableType}`, formDataObj);
      }
    } else if (currentOperation === 'edit') {
      await updateData(`/${currentTableType}`, currentId, formDataObj);
    }
    
    closeModal();
    
    // Reload data for current page instead of full page reload
    const currentPage = getCurrentPageType();
    await loadPageData(currentPage);
    
  } catch (error) {
    alert('Error saving data: ' + error.message);
  }
}

document.addEventListener('DOMContentLoaded', init);
