// 1. Initialize data from LocalStorage
let tasks = JSON.parse(localStorage.getItem('todo_apps')) || [];
let currentFilter = 'all';
let editId = null;

// 2. DOM Elements
const inputField = document.getElementById('inputField');
const dateInput = document.getElementById('dateInput');
const searchBar = document.getElementById('searchBar');
const addBtn = document.getElementById('addBtn');
const prioritySelect = document.getElementById('prioritySelect');
const container = document.getElementById('taskContainer');
const statsBar = document.getElementById('statsBar');

// 3. Render Function
function render(data = tasks) {
    const priorityOrder = { urgent: 1, important: 2, normal: 3 };
    
    let sortedTasks = [...data].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'listDone' ? 1 : -1;
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    let filteredTasks = sortedTasks.filter(task => {
        if (currentFilter === 'done') return task.status === 'listDone';
        if (currentFilter === 'undone') return task.status === '';
        return true;
    });

    container.innerHTML = filteredTasks.map(task => {
        const isOverdue = task.date && 
                         new Date(task.date) < new Date().setHours(0,0,0,0) && 
                         task.status !== 'listDone';

        return `
            <div class="listTask ${task.status} priority-${task.priority || 'normal'}" data-id="${task.id}">
                <div class="content-wrapper">
                    <p class="content">${task.text}</p>
                    ${task.date ? `
                        <span class="task-date ${isOverdue ? 'overdue' : ''}">
                            <i class="fa-regular fa-calendar"></i> ${task.date} 
                            ${isOverdue ? '(Overdue)' : ''}
                        </span>
                    ` : ''}
                </div>
                <div class="adjustTask">
                    <i class="fa-solid fa-pen-to-square edit"></i>
                    <i class="fa-solid fa-trash remove"></i>
                </div>
            </div>
        `;
    }).join('');

    updateStats();
    localStorage.setItem('todo_apps', JSON.stringify(tasks));
}

// 4. Real-time Search Feature
searchBar.oninput = (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = tasks.filter(t => t.text.toLowerCase().includes(term));
    render(filtered);
};

// 5. Update Progress Stats
function updateStats() {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'listDone').length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    statsBar.innerText = `⚡ Completed: ${done}/${total} (${percent}%)`;
}

// 6. Handle ADD or SAVE button
addBtn.onclick = () => {
    const val = inputField.value.trim();
    const date = dateInput.value;
    const priority = prioritySelect.value;

    if (!val) return showToast('Please enter task content!', 'Error');

    if (editId !== null) {
        const task = tasks.find(t => t.id === editId);
        if (task) {
            task.text = val;
            task.date = date;
            task.priority = priority;
        }
        editId = null;
        addBtn.innerText = 'ADD';
        showToast('Task updated successfully!', 'Success');
    } else {
        tasks.push({ 
            id: Date.now(), 
            text: val, 
            status: '', 
            priority: priority,
            date: date 
        });
        showToast('New task added!', 'Success');
    }

    inputField.value = '';
    dateInput.value = '';
    searchBar.value = ''; 
    render();
};

// 7. Handle Enter key
inputField.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addBtn.click();
});

// 8. Event Delegation
container.onclick = (e) => {
    const taskEl = e.target.closest('.listTask');
    if (!taskEl) return;
    const id = Number(taskEl.dataset.id);

    if (e.target.classList.contains('remove')) {
        tasks = tasks.filter(t => t.id !== id);
        render();
    } 
    else if (e.target.classList.contains('edit')) {
        const task = tasks.find(t => t.id === id);
        inputField.value = task.text;
        dateInput.value = task.date || '';
        prioritySelect.value = task.priority || 'normal';
        editId = id;
        addBtn.innerText = 'SAVE';
        inputField.focus();
    } 
    else if (e.target.classList.contains('content')) {
        const task = tasks.find(t => t.id === id);
        task.status = task.status === 'listDone' ? '' : 'listDone';
        render();
    }
};

// 9. Handle Filters
document.querySelectorAll('.nav__list').forEach(btn => {
    btn.onclick = () => {
        document.querySelector('.nav__list.checked').classList.remove('checked');
        btn.classList.add('checked');
        currentFilter = btn.dataset.filter;
        render();
    };
});

// 10. Show Toast Notification
function showToast(msg, type) {
    const toastBox = document.getElementById('toast');
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerText = msg;
    toastBox.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

// Thêm vào cuối file script.js

let googleMap;
const mapBtn = document.getElementById('toggleMapBtn');
const mapDiv = document.getElementById('map');

// Hàm khởi tạo bản đồ (được gọi bởi callback trong URL script)
function initMap() {
    const defaultLocation = { lat: 10.762622, lng: 106.660172 }; // Tọa độ mặc định (VD: TP.HCM)
    
    googleMap = new google.maps.Map(mapDiv, {
        center: defaultLocation,
        zoom: 14,
        styles: [ /* Bạn có thể thêm Map Style "Dark Mode" ở đây nếu muốn đồng bộ với web */ ]
    });

    new google.maps.Marker({
        position: defaultLocation,
        map: googleMap,
        title: "Vị trí của tôi"
    });
}

// Xử lý nút bấm ẩn/hiện map
mapBtn.onclick = () => {
    if (mapDiv.style.display === 'none') {
        mapDiv.style.display = 'block';
        mapBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> CLOSE MAP';
        mapBtn.style.background = 'var(--red)';
        
        // Cần resize lại map khi hiển thị từ trạng thái ẩn
        if (googleMap) {
            google.maps.event.trigger(googleMap, "resize");
        }
    } else {
        mapDiv.style.display = 'none';
        mapBtn.innerHTML = '<i class="fa-solid fa-location-dot"></i> OPEN GOOGLE MAP';
        mapBtn.style.background = '#4285F4';
    }
};

render();