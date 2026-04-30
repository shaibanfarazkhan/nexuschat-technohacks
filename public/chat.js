const token = localStorage.getItem('token');
const userStr = localStorage.getItem('user');

if (!token || !userStr) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

const user = JSON.parse(userStr);
let currentRoom = 'General';
let typingTimeout;

// DOM Elements
const userNameDisplay = document.getElementById('userNameDisplay');
const userAvatar = document.getElementById('userAvatar');
const roomList = document.getElementById('roomList');
const currentRoomName = document.getElementById('currentRoomName');
const chatHeaderTitle = document.getElementById('chatHeaderTitle');
const messagesContainer = document.getElementById('messagesContainer');
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const typingIndicator = document.getElementById('typingIndicator');
const onlineUsersList = document.getElementById('onlineUsersList');
const logoutBtn = document.getElementById('logoutBtn');

// Initialize UI
userNameDisplay.innerText = user.name;
userAvatar.innerText = user.name.charAt(0).toUpperCase();

// Socket Connection
const socket = io();

// Join Initial Room
socket.emit('join-room', { room: currentRoom, userName: user.name });
fetchMessages(currentRoom);

// Room Switching
roomList.addEventListener('click', (e) => {
    if (e.target.tagName === 'LI') {
        // Update UI
        document.querySelector('#roomList li.active').classList.remove('active');
        e.target.classList.add('active');
        
        currentRoom = e.target.getAttribute('data-room');
        currentRoomName.innerText = currentRoom;
        chatHeaderTitle.innerText = `# ${currentRoom}`;
        
        // Clear messages
        messagesContainer.innerHTML = '';
        
        // Join new room
        socket.emit('join-room', { room: currentRoom, userName: user.name });
        fetchMessages(currentRoom);
    }
});

// Fetch Messages from DB
async function fetchMessages(room) {
    try {
        const res = await fetch(`/api/chat/${room}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) {
            handleLogout();
            return;
        }
        const messages = await res.json();
        const fragment = document.createDocumentFragment();
        messages.forEach(msg => {
            const div = createMessageElement(msg.senderName, msg.text, msg.timestamp, msg.senderEmail === user.email);
            fragment.appendChild(div);
        });
        messagesContainer.appendChild(fragment);
        scrollToBottom();
    } catch (error) {
        console.error('Error fetching messages:', error);
    }
}

// Send Message
messageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    
    if (text) {
        socket.emit('send-message', {
            room: currentRoom,
            text: text,
            senderName: user.name,
            senderEmail: user.email
        });
        messageInput.value = '';
        socket.emit('stop-typing', { room: currentRoom });
    }
});

let isTyping = false;

// Typing Indicator
messageInput.addEventListener('input', () => {
    if (!isTyping) {
        socket.emit('typing', { room: currentRoom, userName: user.name });
        isTyping = true;
    }
    
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        socket.emit('stop-typing', { room: currentRoom });
        isTyping = false;
    }, 1500);
});

// Socket Listeners
socket.on('receive-message', (data) => {
    appendMessage(data.senderName, data.text, data.timestamp, data.senderName === user.name);
    scrollToBottom();
});

socket.on('message', (data) => {
    // System message
    appendSystemMessage(data.text);
    scrollToBottom();
});

socket.on('online-users', (users) => {
    onlineUsersList.innerHTML = '';
    users.forEach(u => {
        const li = document.createElement('li');
        li.innerText = u === user.name ? `${u} (You)` : u;
        onlineUsersList.appendChild(li);
    });
});

socket.on('user-typing', (name) => {
    typingIndicator.innerText = `${name} is typing...`;
});

socket.on('user-stop-typing', () => {
    typingIndicator.innerText = '';
});

// Helpers
function createMessageElement(senderName, text, timestamp, isMine) {
    const div = document.createElement('div');
    div.className = `message ${isMine ? 'mine' : ''}`;
    
    const timeStr = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const isBot = senderName === 'NexusBot' || senderName === '🤖 NexusBot';
    
    div.innerHTML = `
        <div class="message-header">
            <span class="message-sender">${isMine ? 'You' : (isBot ? '🤖 NexusBot' : senderName)}</span>
            ${isBot ? '<span class="bot-badge">BOT</span>' : ''}
            <span class="message-time">${timeStr}</span>
        </div>
        <div class="message-bubble">${text}</div>
    `;
    return div;
}

function appendMessage(senderName, text, timestamp, isMine) {
    const div = createMessageElement(senderName, text, timestamp, isMine);
    messagesContainer.appendChild(div);
}

function appendSystemMessage(text) {
    const div = document.createElement('div');
    div.className = 'message system';
    div.innerHTML = `<div class="message-bubble">${text}</div>`;
    messagesContainer.appendChild(div);
}

function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Logout
function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

logoutBtn.addEventListener('click', handleLogout);
