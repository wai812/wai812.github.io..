// skills.js
const tags = document.querySelectorAll('.tags-container .tag');
tags.forEach(tag => {
    tag.addEventListener('click', () => {
        tag.style.backgroundColor = 'var(--primary)';
        tag.style.color = '#000';
    });
});