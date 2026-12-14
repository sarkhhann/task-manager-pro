// Select DOM elements.
const addNewBtn = document.querySelector('.add-new-btn')
const taskModal = document.querySelector('#task-modal')
const addTaskBtn = document.querySelectorAll('.add-task-inline-btn')
const modalCloseBtn = document.querySelector('.modal-close-btn')
const cancelModalBtn = document.querySelector('.cancel-modal-btn')
const taskStatusSelect = document.querySelector('#task-status-select')
const taskForm = document.querySelector('#task-form')

const taskTitleInput = document.querySelector('#task-title-input')
const taskDescInput = document.querySelector('#task-desc-input')
const taskPrioritySelect = document.querySelector('#task-priority-select')
const taskDeadlineInput = document.querySelector('#task-deadline-input')

const taskIdInput = document.querySelector('#task-id-input')

const modalTitle = document.querySelector('.modal-title')

const taskLists = document.querySelectorAll('[data-task-list]')

const dataStat = document.querySelectorAll('[data-stat]')
const dataCount = document.querySelectorAll('[data-count]')

const searchInput = document.querySelector('.search-input')

const filterBtn = document.querySelector('.filter-btn')
const filterPanel = document.querySelector('.filter-panel')
const filterCloseBtn = document.querySelector('.filter-close-btn')

const filterPriority = document.querySelector('#filter-priority')
const filterStatus = document.querySelector('#filter-status')
const filterApplyBtn = document.querySelector('.filter-apply-btn')
const filterResetBtn = document.querySelector('.filter-reset-btn')

const taskSort = document.querySelector('#task-sort')

const themeBtn = document.querySelector('.theme-btn')

const sidebarToggle = document.querySelector('.sidebar-toggle')
const appLayout = document.querySelector('.app-layout')

const notificationsBtn = document.querySelector('.notifications-btn')
const notificationsPanel = document.querySelector('.notifications-panel')
const notificationCloseBtn = document.querySelector('.notification-close-btn')

const notificationList = document.querySelector('.notification-list')

const profileMenuBtn = document.querySelector('.profile-menu-btn')
const profileMenu = document.querySelector('.profile-panel')

const profileNameInput = document.querySelector('.profile-name-input')
const profileSaveBtn = document.querySelector('.profile-save-btn')
const userName = document.querySelector('.user-name')
const profileName = document.querySelector('.profile-name')
const userAvatar = document.querySelector('.user-avatar')
const profileAvatar = document.querySelector('.profile-avatar')

const clearTasksBtn = document.querySelector('.clear-tasks-btn')

// Current sorting state.
let currentSort = 'default'

taskSort.addEventListener('change', () => {

    currentSort = taskSort.value

    applyFilters()
})

// Load tasks from localStorage; return an empty array if the data is invalid.
const loadTasks = () => {

    try {
        const saved = localStorage.getItem('tasks')
        const parsed = saved ? JSON.parse(saved) : []
        return Array.isArray(parsed) ? parsed : []
    }catch(err) {
        console.error('Failed to load tasks from localStorage:', err)
        return []
    }
}

// Main array containing all tasks.
let tasks = loadTasks()

// Active filter state.
let currentPriority = 'all'
let currentStatus = 'all'

// Reset the modal and open it with the selected status.
const openModal = (status = 'todo') => {

    taskForm.reset()
    taskIdInput.value = ''
    modalTitle.textContent = 'Add Task'

    taskStatusSelect.value = status
    taskModal.classList.remove('hidden')
}

// Close the modal.
const closeModal = () => {

    taskModal.classList.add('hidden')
}

// Open the modal to create a new task.
addNewBtn.addEventListener('click', () => {

    openModal()
})

addTaskBtn.forEach(btn => {

    btn.addEventListener('click', () => {
        openModal(btn.dataset.column)

    })
})

modalCloseBtn.addEventListener('click', closeModal)
cancelModalBtn.addEventListener('click', closeModal)

// Open the filter panel and display the current selections.
filterBtn.addEventListener('click', () => {

    filterPanel.classList.toggle('hidden')

    if(!filterPanel.classList.contains('hidden')) {
        filterPriority.value = currentPriority
        filterStatus.value = currentStatus
    }
})

// Open the notifications panel and display up-to-date information.
notificationsBtn.addEventListener('click', () => {

    profileMenu.classList.add('hidden')
    notificationsPanel.classList.toggle('hidden')

    if(!notificationsPanel.classList.contains('hidden')) {

        renderNotifications()
    }
})

notificationCloseBtn.addEventListener('click', () => {

    notificationsPanel.classList.add('hidden')
})

filterCloseBtn.addEventListener('click', () => {

    filterPanel.classList.add('hidden')
})

// Apply the selected filters.
filterApplyBtn.addEventListener('click', () => {

    currentPriority = filterPriority.value
    currentStatus = filterStatus.value

    applyFilters()

    filterPanel.classList.add('hidden')
})

// Reset filters to their default values.
filterResetBtn.addEventListener('click', () => {

    filterStatus.value = 'all'
    filterPriority.value = 'all'
    currentPriority = 'all'
    currentStatus = 'all'

    applyFilters()
})

// Toggle the profile panel.
profileMenuBtn.addEventListener('click', () => {

    notificationsPanel.classList.add('hidden')
    profileMenu.classList.toggle('hidden')
})

// Validate and save the new profile name.
profileSaveBtn.addEventListener('click', () => {

    const inputValue = profileNameInput.value.trim()

    if(inputValue !== '') {

        updateProfile(inputValue)

        localStorage.setItem('profileName', inputValue)

        profileNameInput.value = ''
    }
})

// Delete all tasks after confirmation.
clearTasksBtn.addEventListener('click', () => {

    const isConfirmed = confirm('Are you sure you want to delete all tasks?')

    if(!isConfirmed) {

        return
    }

    tasks = []
    saveTasks()
    applyFilters()
    profileMenu.classList.add('hidden')
})

// Create a new task or edit an existing task using the form.
taskForm.addEventListener('submit', e => {

    e.preventDefault()

    const title = taskTitleInput.value.trim()
    const taskId = taskIdInput.value

    if(title === '') {

        return
    }

    if(taskId === '') {

        const newTask = {
            id: crypto.randomUUID(),
            status: taskStatusSelect.value,
            title,
            deadline: taskDeadlineInput.value,
            description: taskDescInput.value.trim(),
            priority: taskPrioritySelect.value
        }

        tasks.push(newTask)
    }else {

        const upgradeTask = tasks.find(item => item.id === taskId)

        if(upgradeTask) {

            upgradeTask.title = title
            upgradeTask.status = taskStatusSelect.value
            upgradeTask.deadline = taskDeadlineInput.value
            upgradeTask.description = taskDescInput.value.trim()
            upgradeTask.priority = taskPrioritySelect.value
        }
    }

    saveTasks()
    applyFilters()

    taskIdInput.value = ''
    taskForm.reset()
    closeModal()

})

// Clear the Kanban columns and render the tasks again.
const renderTasks = (item = tasks) => {

    taskLists.forEach(list => {

        list.replaceChildren()
    })

    item.forEach(task => {

        const targetContainer = document.querySelector(`[data-task-list="${task.status}"]`)

        if(targetContainer) {

            targetContainer.append(createTaskCard(task))
        }

    })

    updateStats()
}

// Reapply filters when the search input changes.
searchInput.addEventListener('input', () => {

    applyFilters()
})

// Create a DOM card for an individual task.
const createTaskCard = (task) => {

    const taskCardDiv = document.createElement('div')
    taskCardDiv.draggable = true

    taskCardDiv.addEventListener('dragstart', e => {

        e.dataTransfer.setData('text/plain', task.id)
        e.dataTransfer.effectAllowed = 'move'
        taskCardDiv.classList.add('dragging')
    })

    taskCardDiv.addEventListener('dragend', () => {

        taskCardDiv.classList.remove('dragging')
    })

    const infoDiv = document.createElement('div')
    const buttonsDiv = document.createElement('div')

    const prioritPTag = document.createElement('p')
    const titleH3Tag = document.createElement('h3')
    const deadlineTimeTag = document.createElement('time')
    const descriptionPTag = document.createElement('p')

    const editBtn = document.createElement('button')
    const deleteBtn = document.createElement('button')

    taskCardDiv.className = 'task-card'
    infoDiv.className = 'task-info'
    buttonsDiv.className = 'task-actions'

    prioritPTag.className = 'task-priority'
    titleH3Tag.className = 'task-title'
    deadlineTimeTag.className = 'task-deadline'
    descriptionPTag.className = 'task-description'

    editBtn.className = 'edit-task-btn'
    deleteBtn.className = 'delete-task-btn'

    prioritPTag.dataset.priority = task.priority
    prioritPTag.textContent = `${task.priority.toUpperCase()} PRIORITY`
    titleH3Tag.textContent = task.title
    descriptionPTag.textContent = task.description

    if(task.deadline) {

        deadlineTimeTag.dateTime = task.deadline
        deadlineTimeTag.textContent = task.deadline

        const toDay = new Date()
        toDay.setHours(0, 0, 0, 0)

        const deadline = new Date(task.deadline + 'T00:00:00')

        if(deadline < toDay && task.status !== 'done') {
            deadlineTimeTag.classList.add('overdue')
        }
    }

    editBtn.type = 'button'
    editBtn.textContent = 'Edit'
    deleteBtn.type = 'button'
    deleteBtn.textContent = 'Delete'

    deleteBtn.addEventListener('click', () => {

        tasks = tasks.filter(item => item.id !== task.id)

        saveTasks()
        applyFilters()
    })

    editBtn.addEventListener('click', () => {

        openModal(task.status)

        modalTitle.textContent = 'Edit Task'
        taskIdInput.value = task.id
        taskTitleInput.value = task.title
        taskDescInput.value = task.description
        taskPrioritySelect.value = task.priority
        taskDeadlineInput.value = task.deadline
    })

    infoDiv.append(prioritPTag, titleH3Tag, descriptionPTag, deadlineTimeTag)
    buttonsDiv.append(editBtn, deleteBtn)

    taskCardDiv.append(infoDiv, buttonsDiv)

    return taskCardDiv

}

// Change task status using drag and drop.
taskLists.forEach(list => {

    list.addEventListener('dragover', e => {

        e.preventDefault()
        list.classList.add('drag-over')
    })

    list.addEventListener('dragleave', () => {

        list.classList.remove('drag-over')
    })

    list.addEventListener('drop', e => {

        e.preventDefault()

        const taskId = e.dataTransfer.getData('text/plain')
        const targetTask = tasks.find(item => item.id === taskId)
        const newStatus = list.dataset.taskList
        list.classList.remove('drag-over')

        if(targetTask && newStatus) {
            targetTask.status = newStatus

            saveTasks()
            applyFilters()
        }
    })

    
})

// Count all tasks by status.
const updateStats = () => {

    const counts = tasks.reduce((acc, item) => {
        acc[item.status]++

        return acc
    }, {

        todo: 0,
        'in-progress': 0,
        done: 0
    })

    const totalCount = tasks.length

    dataStat.forEach(stat => {

        const key = stat.dataset.stat

        if(key === 'total'){

            stat.textContent = totalCount
        }else {

            stat.textContent = counts[key]
        }
    })

    dataCount.forEach(count => {

        const key = count.dataset.count

        count.textContent = counts[key]
    })

}

// Combine search, filtering and sorting logic.
const applyFilters = () => {

    const searchValue = searchInput.value.trim().toLowerCase()

    const filtered = tasks.filter(filter => {

        const matchesSearch =  filter.title.toLowerCase().includes(searchValue)
        const matchesPriority = currentPriority === 'all' || filter.priority === currentPriority
        const matchesStatus = currentStatus === 'all' || filter.status === currentStatus

        return matchesSearch && matchesPriority && matchesStatus
    })

    const sorted = sortTasks(filtered)
    renderTasks(sorted)
    if(!notificationsPanel.classList.contains('hidden')) {
        renderNotifications()
    }
}

// Define sorting weights for priority values.
const priorityRank = {
    high: 3,
    normal: 2,
    low: 1
}

// Sort a copy of the array according to the selected rule.
const sortTasks = (items) => {

    const sorted = [...items]

    if(currentSort === 'default') {

        return sorted
    }

    if(currentSort === 'priority') {

        return sorted.sort((a, b) => (priorityRank[b.priority] ?? 0) - (priorityRank[a.priority] ?? 0))
    }

    if(currentSort === 'deadline') {

        return sorted.sort((a, b) => {
            if(!a.deadline && !b.deadline) return 0
            if(!a.deadline) return 1
            if(!b.deadline) return -1
            return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
        })
    }

    if(currentSort === 'title') {

        return sorted.sort((a, b) => a.title.localeCompare(b.title))
    }

    return sorted
}

// Save tasks to localStorage in JSON format.
const saveTasks = () => {

    localStorage.setItem('tasks', JSON.stringify(tasks))
}

// Restore the saved theme.
const savedTheme = localStorage.getItem('theme')

if(savedTheme === 'dark') {
    document.body.classList.add('dark-mode')
    themeBtn.textContent = '☀️'
}else {
    themeBtn.textContent = '🌙'
}

// Switch between light and dark mode.
themeBtn.addEventListener('click', () => {

    document.body.classList.toggle('dark-mode')

    if(document.body.classList.contains('dark-mode')){
        themeBtn.textContent = '☀️'
        localStorage.setItem('theme', 'dark')
    }else {
        themeBtn.textContent = '🌙'
        localStorage.setItem('theme', 'light')
    }
})

// Toggle the sidebar according to the screen size.
sidebarToggle.addEventListener('click', () => {

    const isMobile = window.matchMedia('(max-width: 480px)').matches

    if(isMobile){
        appLayout.classList.toggle('sidebar-open')
    }else {
        appLayout.classList.toggle('sidebar-collapsed')
    }

})

// Focus the search input with Ctrl + K.
document.addEventListener('keydown', e => {

    if(e.ctrlKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInput.focus()
    }
})

// Select unfinished tasks that are overdue, due today or due tomorrow.
const getNotifications = () => {

    const tomorrow = new Date()
    tomorrow.setHours(0, 0, 0, 0)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return tasks.filter(task => {
        if(!task.deadline || task.status === 'done') {

            return false
        }

        const deadline = new Date(task.deadline + 'T00:00:00')

        return deadline <= tomorrow
    })
}

// Render notifications using dynamic DOM elements.
const renderNotifications = () => {

    const notification = getNotifications()
    notificationList.replaceChildren()

    if(notification.length === 0) {

        const emptyMsg = document.createElement('p')
        emptyMsg.className = 'notification-empty'
        emptyMsg.textContent = 'No notifications'

        notificationList.append(emptyMsg)

        return
    }

    const toDay = new Date()
    toDay.setHours(0, 0, 0, 0)

    notification.forEach(item => {

        const deadline = new Date(item.deadline + 'T00:00:00')

        const divTag = document.createElement('div')
        const h4Tag = document.createElement('h4')
        const pTag = document.createElement('p')
        const timeTag = document.createElement('time')

        divTag.className = 'notification-item'
        h4Tag.className = 'notification-task-title'
        pTag.className = 'notification-message'
        timeTag.className = 'notification-date'

        h4Tag.textContent = item.title
        timeTag.textContent = item.deadline
        timeTag.dateTime = item.deadline

        if(deadline.getTime() < toDay.getTime()) {

            pTag.textContent = 'Overdue'
            pTag.classList.add('overdue')

        } else if(deadline.getTime() === toDay.getTime()) {

            pTag.textContent = 'Due today'
            pTag.classList.add('today')

        } else {

            pTag.textContent = 'Due tomorrow'
            pTag.classList.add('tomorrow')
        }

        divTag.append(h4Tag, pTag, timeTag)
        notificationList.append(divTag)
    })

}

// Update the profile name and avatar initials in one place.
const updateProfile = (name) => {
    const initials = name.split(/\s+/).filter(Boolean).map(part => part[0]).join('').toUpperCase()
    userName.textContent = name
    profileName.textContent = name
    userAvatar.textContent = initials
    profileAvatar.textContent = initials
}

// Restore the saved profile when the page loads.
const saveProfileName = localStorage.getItem('profileName')

if(saveProfileName) {

    updateProfile(saveProfileName)
}

// Render the board on initial page load.
applyFilters()
