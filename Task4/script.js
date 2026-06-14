// ===== MUSIC PLAYER — SCRIPT =====
(function () {
    'use strict';

    // --- Song Library (using free sample audio) ---
    const songs = [
        {
            title: 'Bodyguard',
            artist: 'Unknown Artist',
            src: 'songs/Bodyguard.mp3',
            color: 'linear-gradient(135deg, #7c5bf5, #3b82f6)',
            icon: '🎵'
        },
        {
            title: 'Boozed Up',
            artist: 'Unknown Artist',
            src: 'songs/Boozed Up.mp3',
            color: 'linear-gradient(135deg, #ec4899, #a855f7)',
            icon: '🎶'
        },
        {
            title: 'City Dreams',
            artist: 'Unknown Artist',
            src: 'songs/City Dreams.mp3',
            color: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            icon: '🎸'
        },
        {
            title: 'Headliner',
            artist: 'Unknown Artist',
            src: 'songs/Headliner.mp3',
            color: 'linear-gradient(135deg, #00d4ff, #06b6d4)',
            icon: '🌊'
        },
        {
            title: 'Hood Ambience',
            artist: 'Unknown Artist',
            src: 'songs/Hood Ambience.mp3',
            color: 'linear-gradient(135deg, #22c55e, #10b981)',
            icon: '🚀'
        },
        {
            title: 'Kaare',
            artist: 'Unknown Artist',
            src: 'songs/Kaare.mp3',
            color: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            icon: '🌧️'
        },
        {
            title: 'Kath Lagda',
            artist: 'Unknown Artist',
            src: 'songs/Kath Lagda.mp3',
            color: 'linear-gradient(135deg, #f43f5e, #fb7185)',
            icon: '💡'
        },
        {
            title: 'Moodshift',
            artist: 'Unknown Artist',
            src: 'songs/Moodshift.mp3',
            color: 'linear-gradient(135deg, #f97316, #facc15)',
            icon: '🏙️'
        },
        {
            title: 'Naveezy Era',
            artist: 'Unknown Artist',
            src: 'songs/Naveezy Era.mp3',
            color: 'linear-gradient(135deg, #7c5bf5, #3b82f6)',
            icon: '🎧'
        },
        {
            title: 'She Aint Easy',
            artist: 'Unknown Artist',
            src: 'songs/She Aint Easy.mp3',
            color: 'linear-gradient(135deg, #ec4899, #a855f7)',
            icon: '🎤'
        },
        {
            title: 'Star Girl',
            artist: 'Unknown Artist',
            src: 'songs/Star Girl.mp3',
            color: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            icon: '🌟'
        },
        {
            title: 'Yaad',
            artist: 'Unknown Artist',
            src: 'songs/Yaad.mp3',
            color: 'linear-gradient(135deg, #00d4ff, #06b6d4)',
            icon: '💭'
        },
        {
            title: 'Yaara Ve Yaara',
            artist: 'Unknown Artist',
            src: 'songs/Yaara Ve Yaara.mp3',
            color: 'linear-gradient(135deg, #22c55e, #10b981)',
            icon: '🤝'
        }
    ];

    // --- DOM ---
    const audio = document.getElementById('audioPlayer');
    const playBtn = document.getElementById('playBtn');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const shuffleBtn = document.getElementById('shuffleBtn');
    const repeatBtn = document.getElementById('repeatBtn');
    const songTitle = document.getElementById('songTitle');
    const songArtist = document.getElementById('songArtist');
    const albumArtInner = document.getElementById('albumArtInner');
    const progressBar = document.getElementById('progressBar');
    const progressFill = document.getElementById('progressFill');
    const progressThumb = document.getElementById('progressThumb');
    const currentTimeEl = document.getElementById('currentTime');
    const durationEl = document.getElementById('duration');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeFill = document.getElementById('volumeFill');
    const muteBtn = document.getElementById('muteBtn');
    const playlistEl = document.getElementById('playlist');
    const playlistCount = document.getElementById('playlistCount');
    const miniVisualizer = document.getElementById('miniVisualizer');
    const bgVisualizer = document.getElementById('bgVisualizer');
    const iconPlay = playBtn.querySelector('.icon-play');
    const iconPause = playBtn.querySelector('.icon-pause');
    const iconVolume = muteBtn.querySelector('.icon-volume');
    const iconMuted = muteBtn.querySelector('.icon-muted');

    // --- State ---
    let currentSongIndex = 0;
    let isPlaying = false;
    let isShuffle = false;
    let repeatMode = 0; // 0: off, 1: all, 2: one
    let previousVolume = 75;
    let isDragging = false;

    // --- Init ---
    function init() {
        buildPlaylist();
        loadSong(0);
        audio.volume = 0.75;
        playlistCount.textContent = `${songs.length} tracks`;
    }

    // --- Build Playlist ---
    function buildPlaylist() {
        playlistEl.innerHTML = '';
        songs.forEach((song, index) => {
            const li = document.createElement('li');
            li.className = 'playlist-item';
            li.dataset.index = index;
            li.innerHTML = `
                <span class="playlist-item-index">${String(index + 1).padStart(2, '0')}</span>
                <div class="playlist-item-art" style="background: ${song.color}">
                    ${song.icon}
                </div>
                <div class="playlist-item-info">
                    <div class="playlist-item-title">${song.title}</div>
                    <div class="playlist-item-artist">${song.artist}</div>
                </div>
                <span class="playlist-item-duration">--:--</span>
                <div class="playing-indicator">
                    <span></span><span></span><span></span>
                </div>
            `;
            li.addEventListener('click', () => {
                loadSong(index);
                playSong();
            });
            playlistEl.appendChild(li);
        });
    }

    // --- Load Song ---
    function loadSong(index) {
        currentSongIndex = index;
        const song = songs[index];

        audio.src = song.src;
        songTitle.textContent = song.title;
        songArtist.textContent = song.artist;

        // Update album art
        albumArtInner.style.background = song.color;
        albumArtInner.innerHTML = `<span class="album-icon">${song.icon}</span>`;

        // Update playlist highlighting
        document.querySelectorAll('.playlist-item').forEach((item, i) => {
            item.classList.toggle('active', i === index);
        });

        // Reset progress
        progressFill.style.width = '0%';
        progressThumb.style.left = '0%';
        currentTimeEl.textContent = '0:00';
        durationEl.textContent = '--:--';

        // Scroll active item into view
        const activeItem = playlistEl.querySelector('.playlist-item.active');
        if (activeItem) {
            activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // --- Play / Pause ---
    function playSong() {
        audio.play().then(() => {
            isPlaying = true;
            updatePlayButton();
            albumArtInner.classList.add('spinning');
            miniVisualizer.classList.add('playing');
            bgVisualizer.classList.add('playing');
        }).catch(() => {
            // Autoplay blocked
        });
    }

    function pauseSong() {
        audio.pause();
        isPlaying = false;
        updatePlayButton();
        albumArtInner.classList.remove('spinning');
        miniVisualizer.classList.remove('playing');
        bgVisualizer.classList.remove('playing');
    }

    function togglePlay() {
        if (isPlaying) {
            pauseSong();
        } else {
            playSong();
        }
    }

    function updatePlayButton() {
        if (isPlaying) {
            iconPlay.style.display = 'none';
            iconPause.style.display = 'block';
            playBtn.title = 'Pause';
        } else {
            iconPlay.style.display = 'block';
            iconPause.style.display = 'none';
            playBtn.title = 'Play';
        }
    }

    // --- Next / Previous ---
    function nextSong() {
        let next;
        if (isShuffle) {
            next = Math.floor(Math.random() * songs.length);
            while (next === currentSongIndex && songs.length > 1) {
                next = Math.floor(Math.random() * songs.length);
            }
        } else {
            next = (currentSongIndex + 1) % songs.length;
        }
        loadSong(next);
        if (isPlaying) playSong();
    }

    function prevSong() {
        // If more than 3 seconds in, restart current song
        if (audio.currentTime > 3) {
            audio.currentTime = 0;
            return;
        }
        let prev;
        if (isShuffle) {
            prev = Math.floor(Math.random() * songs.length);
        } else {
            prev = (currentSongIndex - 1 + songs.length) % songs.length;
        }
        loadSong(prev);
        if (isPlaying) playSong();
    }

    // --- Progress ---
    function updateProgress() {
        if (isDragging) return;
        const { currentTime, duration } = audio;
        if (duration) {
            const percent = (currentTime / duration) * 100;
            progressFill.style.width = `${percent}%`;
            progressThumb.style.left = `${percent}%`;
            currentTimeEl.textContent = formatTime(currentTime);
        }
    }

    function seekTo(e) {
        const rect = progressBar.getBoundingClientRect();
        const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (audio.duration) {
            audio.currentTime = percent * audio.duration;
            progressFill.style.width = `${percent * 100}%`;
            progressThumb.style.left = `${percent * 100}%`;
        }
    }

    // Progress drag
    progressBar.addEventListener('mousedown', (e) => {
        isDragging = true;
        seekTo(e);
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) seekTo(e);
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // Touch support for progress
    progressBar.addEventListener('touchstart', (e) => {
        isDragging = true;
        seekTo(e.touches[0]);
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
        if (isDragging) seekTo(e.touches[0]);
    }, { passive: true });

    document.addEventListener('touchend', () => {
        isDragging = false;
    });

    // --- Duration loaded ---
    audio.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audio.duration);

        // Update playlist duration
        const items = playlistEl.querySelectorAll('.playlist-item');
        if (items[currentSongIndex]) {
            const durEl = items[currentSongIndex].querySelector('.playlist-item-duration');
            durEl.textContent = formatTime(audio.duration);
        }
    });

    // --- Song End ---
    audio.addEventListener('ended', () => {
        if (repeatMode === 2) {
            // Repeat one
            audio.currentTime = 0;
            playSong();
        } else if (repeatMode === 1) {
            // Repeat all
            nextSong();
        } else {
            // No repeat — play next, stop at end of playlist
            if (currentSongIndex < songs.length - 1) {
                nextSong();
            } else {
                pauseSong();
                progressFill.style.width = '0%';
                progressThumb.style.left = '0%';
            }
        }
    });

    // --- Volume ---
    function updateVolume(value) {
        audio.volume = value / 100;
        volumeFill.style.width = `${value}%`;

        if (value == 0) {
            iconVolume.style.display = 'none';
            iconMuted.style.display = 'block';
        } else {
            iconVolume.style.display = 'block';
            iconMuted.style.display = 'none';
        }
    }

    function toggleMute() {
        if (audio.volume > 0) {
            previousVolume = volumeSlider.value;
            volumeSlider.value = 0;
            updateVolume(0);
        } else {
            volumeSlider.value = previousVolume;
            updateVolume(previousVolume);
        }
    }

    // --- Shuffle / Repeat ---
    function toggleShuffle() {
        isShuffle = !isShuffle;
        shuffleBtn.classList.toggle('active', isShuffle);
    }

    function toggleRepeat() {
        repeatMode = (repeatMode + 1) % 3;
        repeatBtn.classList.toggle('active', repeatMode > 0);

        if (repeatMode === 2) {
            repeatBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg><span style="font-size:0.6rem;position:absolute;bottom:2px;right:2px;font-weight:800;">1</span>`;
            repeatBtn.style.position = 'relative';
        } else {
            repeatBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
        }
    }

    // --- Utility ---
    function formatTime(seconds) {
        if (isNaN(seconds)) return '--:--';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // --- Event Listeners ---
    playBtn.addEventListener('click', togglePlay);
    nextBtn.addEventListener('click', nextSong);
    prevBtn.addEventListener('click', prevSong);
    shuffleBtn.addEventListener('click', toggleShuffle);
    repeatBtn.addEventListener('click', toggleRepeat);
    muteBtn.addEventListener('click', toggleMute);

    volumeSlider.addEventListener('input', (e) => {
        updateVolume(e.target.value);
    });

    audio.addEventListener('timeupdate', updateProgress);

    // --- Keyboard Shortcuts ---
    document.addEventListener('keydown', (e) => {
        switch (e.code) {
            case 'Space':
                e.preventDefault();
                togglePlay();
                break;
            case 'ArrowRight':
                if (e.shiftKey) {
                    nextSong();
                } else if (audio.duration) {
                    audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
                }
                break;
            case 'ArrowLeft':
                if (e.shiftKey) {
                    prevSong();
                } else {
                    audio.currentTime = Math.max(0, audio.currentTime - 10);
                }
                break;
            case 'ArrowUp':
                e.preventDefault();
                volumeSlider.value = Math.min(100, parseInt(volumeSlider.value) + 5);
                updateVolume(volumeSlider.value);
                break;
            case 'ArrowDown':
                e.preventDefault();
                volumeSlider.value = Math.max(0, parseInt(volumeSlider.value) - 5);
                updateVolume(volumeSlider.value);
                break;
            case 'KeyM':
                toggleMute();
                break;
            case 'KeyS':
                toggleShuffle();
                break;
            case 'KeyR':
                toggleRepeat();
                break;
        }
    });

    // --- Init ---
    init();
})();
