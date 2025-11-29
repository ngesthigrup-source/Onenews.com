// JavaScript Khusus untuk Halaman Portfolio
// PERINGATAN: Jangan menambahkan fungsi untuk header atau footer di file ini!
// File ini khusus untuk konten di dalam <main> pada halaman portfolio

document.addEventListener('DOMContentLoaded', function() {
    // Data jurnalis
    const journalists = [
        {
            id: 1,
            name: "Sarah Johnson",
            role: "Senior Editor & Journalist",
            bio: "A veteran journalist with over 15 years of experience in politics and social issues.",
            photo: "https://picsum.photos/seed/sarah-johnson-professional-portrait/400/600.jpg"
        },
        {
            id: 2,
            name: "Budi Santoso",
            role: "Technology Journalist",
            bio: "An expert in covering the latest tech developments, startups, and cybersecurity.",
            photo: "https://picsum.photos/seed/budi-santoso-tech-journalist/400/600.jpg"
        },
        {
            id: 3,
            name: "Maya Putri",
            role: "Sports Journalist",
            bio: "Covering major sporting events with a focus on football and badminton.",
            photo: "https://picsum.photos/seed/maya-putri-sports-journalist/400/600.jpg"
        },
        {
            id: 4,
            name: "Ahmad Fadli",
            role: "Photojournalist",
            bio: "Capturing important moments through the lens with a focus on journalistic photography.",
            photo: "https://picsum.photos/seed/ahmad-fadli-photojournalist/400/600.jpg"
        },
        {
            id: 5,
            name: "Rina Wijaya",
            role: "Economics Journalist",
            bio: "Analyzing economic trends, stock markets, and fiscal policies affecting Indonesia.",
            photo: "https://picsum.photos/seed/rina-wijaya-economy-journalist/400/600.jpg"
        },
        {
            id: 6,
            name: "Reza Pratama",
            role: "Entertainment Journalist",
            bio: "Covering the world of entertainment, from film and music to the latest celebrity gossip.",
            photo: "https://picsum.photos/seed/reza-pratama-entertainment-journalist/400/600.jpg"
        },
        {
            id: 7,
            name: "Dewi Lestari",
            role: "Health Journalist",
            bio: "Providing reliable information on health, medical, and wellness topics.",
            photo: "https://picsum.photos/seed/dewi-lestari-health-journalist/400/600.jpg"
        },
        {
            id: 8,
            name: "Fajar Nugroho",
            role: "International Journalist",
            bio: "Covering global news and international issues that impact Indonesia.",
            photo: "https://picsum.photos/seed/fajar-nugroho-international-journalist/400/600.jpg"
        },
        {
            id: 9,
            name: "Siti Nurhaliza",
            role: "Culture Journalist",
            bio: "Exploring the rich cultural heritage of Indonesia, its arts, and local traditions.",
            photo: "https://picsum.photos/seed/siti-nurhaliza-culture-journalist/400/600.jpg"
        },
        {
            id: 10,
            name: "Andi Kusuma",
            role: "Video Producer",
            bio: "Leading the production of video content, from documentaries to short-form news videos.",
            photo: "https://picsum.photos/seed/andi-kusuma-video-producer/400/600.jpg"
        }
    ];

    // Generate journalist cards
    const journalistGrid = document.getElementById('journalist-grid');
    
    journalists.forEach(journalist => {
        const card = document.createElement('div');
        card.className = 'journalist-card';
        card.innerHTML = `
            <img src="${journalist.photo}" alt="${journalist.name}" class="journalist-photo">
            <div class="journalist-info">
                <h3 class="journalist-name">${journalist.name}</h3>
                <p class="journalist-role"><i data-feather="edit-2"></i> ${journalist.role}</p>
                <p class="journalist-bio">${journalist.bio}</p>
                <a href="portfolio-detail.html?id=${journalist.id}" class="view-profile-btn">
                    View Profile <i data-feather="arrow-right"></i>
                </a>
            </div>
        `;
        journalistGrid.appendChild(card);
    });

    // Animasi untuk journalist cards saat scroll
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Apply observer to journalist cards
    document.querySelectorAll('.journalist-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});