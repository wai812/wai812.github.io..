// activities.js
const listItems = document.querySelectorAll('.activity-list li');
listItems.forEach(li => {
    li.addEventListener('mouseover', () => li.style.color = 'var(--primary)');
    li.addEventListener('mouseout', () => li.style.color = 'var(--text-muted)');
});