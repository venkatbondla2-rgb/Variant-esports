import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, query, where, orderBy, limit, onSnapshot, doc, getDocs, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const bell = document.getElementById('notificationBell');
const panel = document.getElementById('notificationPanel');
const dot = document.getElementById('notificationDot');
const list = document.getElementById('notificationList');
const markAllReadBtn = document.getElementById('markAllNotifReadBtn');

let allNotifications = []; // To store all notifications

// Function to show/hide the notification panel
if (bell) {
    bell.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
    });
}

// Function to render notifications in the panel
function renderNotifications(notifications) {
    if (!list) return;
    list.innerHTML = ''; // Clear previous list

    if (notifications.length === 0) {
        list.innerHTML = `<div style="padding:20px; text-align:center; color:#888;">You have no notifications.</div>`;
        if (dot) dot.style.display = 'none';
        return;
    }

    const unreadCount = notifications.filter(n => !n.isRead).length;
    if (dot) dot.style.display = unreadCount > 0 ? 'block' : 'none';

    notifications.forEach(notif => {
        const item = document.createElement('div');
        item.style.cssText = `
            padding: 12px 15px;
            border-bottom: 1px solid #333;
            cursor: pointer;
            background: ${notif.isRead ? 'transparent' : '#2a2a2a'};
            transition: background 0.2s;
        `;
        item.innerHTML = `<div style="font-weight: ${notif.isRead ? 'normal' : 'bold'};">${notif.message}</div>`;

        item.addEventListener('mouseover', () => { if(notif.isRead) item.style.background = '#333'; });
        item.addEventListener('mouseout', () => { if(notif.isRead) item.style.background = 'transparent'; });

        // Make the notification clickable to redirect
        item.onclick = () => {
            if (notif.link) {
                window.location.href = notif.link;
            }
        };
        list.appendChild(item);
    });
}

// Function to mark all personal notifications as read
if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', async () => {
        const user = auth.currentUser;
        if (!user) return;

        const personalNotifs = allNotifications.filter(n => n.isPersonal && !n.isRead);
        const batch = personalNotifs.map(n => 
            updateDoc(doc(db, `users/${user.uid}/user_notifications`, n.id), { isRead: true })
        );

        try {
            await Promise.all(batch);
        } catch (error) {
            console.error("Error marking all as read:", error);
        }
    });
}

// Main function to fetch all notifications
function listenForNotifications(userId) {
    // 1. Listen for global notifications
    const globalQuery = query(collection(db, "global_notifications"), orderBy("timestamp", "desc"), limit(20));
    onSnapshot(globalQuery, (snapshot) => {
        const globalNotifs = snapshot.docs.map(doc => ({ id: doc.id, isPersonal: false, ...doc.data() }));

        // Combine with personal notifications and re-render
        const personalNotifs = allNotifications.filter(n => n.isPersonal);
        allNotifications = [...personalNotifs, ...globalNotifs].sort((a, b) => b.timestamp - a.timestamp);
        renderNotifications(allNotifications);
    });

    // 2. Listen for user-specific notifications
    const userQuery = query(collection(db, `users/${userId}/user_notifications`), orderBy("timestamp", "desc"), limit(20));
    onSnapshot(userQuery, (snapshot) => {
        const personalNotifs = snapshot.docs.map(doc => ({ id: doc.id, isPersonal: true, ...doc.data() }));

        // Combine with global notifications and re-render
        const globalNotifs = allNotifications.filter(n => !n.isPersonal);
        allNotifications = [...personalNotifs, ...globalNotifs].sort((a, b) => b.timestamp - a.timestamp);
        renderNotifications(allNotifications);
    });
}

// Check auth state and start listening
onAuthStateChanged(auth, (user) => {
    if (user) {
        listenForNotifications(user.uid);
    } else {
        allNotifications = []; // Clear notifications on logout
        if (dot) dot.style.display = 'none';
    }
});

// Close panel if clicking outside
document.addEventListener('click', (e) => {
  if (panel && bell && !panel.contains(e.target) && !bell.contains(e.target)) {
    panel.style.display = 'none';
  }
});