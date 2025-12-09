// DOM manipulation module
import { showNotification } from './storage.js';

export function createNoteElement(note) {
    const noteCard = document.createElement('div');
    noteCard.className = 'note-card';
    noteCard.dataset.id = note.id;
    
    const date = new Date(note.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    noteCard.innerHTML = `
        <div class="note-header">
            <h3 class="note-title">${escapeHtml(note.title)}</h3>
            <span class="note-date">${date}</span>
        </div>
        <div class="note-content">${escapeHtml(note.content)}</div>
        <div class="note-actions">
            <button class="delete-btn">
                <span class="btn-icon">🗑️</span> Delete
            </button>
        </div>
    `;
    
    return noteCard;
}

export function renderNotes(notes, container, emptyState) {
    container.innerHTML = '';
    
    if (notes.length === 0) {
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    notes.forEach(note => {
        const noteElement = createNoteElement(note);
        container.appendChild(noteElement);
    });
}

export function updateStats(notes) {
    const noteCount = document.getElementById('noteCount');
    if (noteCount) {
        noteCount.textContent = `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`;
    }
    
  
    const dataSize = new Blob([JSON.stringify(notes)]).size;
    const storageStatus = document.getElementById('storageStatus');
    if (storageStatus) {
        storageStatus.textContent = `${(dataSize / 1024).toFixed(2)} KB used`;
    }
}

export function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/\n/g, '<br>');
}

export function updateCharCount() {
    const content = document.getElementById('noteContent');
    const counter = document.getElementById('charCounter');
    if (content && counter) {
        counter.textContent = content.value.length;
    }
}

export function clearForm() {
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
    updateCharCount();
    document.getElementById('noteTitle').focus();
}