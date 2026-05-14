import { db } from './firebase.js';
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const videoGrid = document.getElementById('video-grid');

async function loadVideos() {
    videoGrid.innerHTML = "";
    const videosQuery = query(collection(db, "videos"), orderBy("uploadedAt", "desc"));
    const querySnapshot = await getDocs(videosQuery);

    if (querySnapshot.empty) {
        videoGrid.innerHTML = "<p>No videos found.</p>";
        return;
    }

    querySnapshot.forEach(doc => {
        const video = doc.data();
        
        // Don't show videos that are still processing
        if (!video.muxPlaybackId) {
            return;
        }

        // --- UPDATED: The whole card is now a link ---
        const videoLink = document.createElement('a');
        videoLink.href = `watch.html?v=${doc.id}`;
        videoLink.className = 'video-card';
        videoLink.style.textDecoration = 'none';
        videoLink.style.color = 'inherit';

        const thumbnailUrl = video.thumbnailUrl || `https://image.mux.com/${video.muxPlaybackId}/thumbnail.jpg?width=300&height=170`;
        const uploadDate = video.uploadedAt?.toDate()?.toLocaleDateString() || 'Recently';

        videoLink.innerHTML = `
            <div class="video-card-thumbnail">
                <img src="${thumbnailUrl}" alt="Video Thumbnail">
            </div>
            <div class="video-card-details">
                <i class="fas fa-user-circle"></i>
                <div class="video-card-meta">
                    <h3>${video.title}</h3>
                    <p>${video.channelName}</p>
                    <p>${video.views} views &bull; ${uploadDate}</p>
                </div>
            </div>
        `;
        videoGrid.appendChild(videoLink);
    });
}

loadVideos();