// Main Notes Manager module
import { saveNotes, loadNotes, exportNotesToFile, importNotesFromFile, showNotification } from './storage.js';
import { renderNotes, updateStats, updateCharCount, clearForm, escapeHtml } from './dom.js';

class NotesManager {
    constructor() {
        this.notes = loadNotes();
        this.initElements();
        this.bindEvents();
        this.initialize();
    }

    initElements() {
        this.notesContainer = document.getElementById('notesContainer');
        this.emptyState = document.getElementById('emptyState');
        this.noteTitle = document.getElementById('noteTitle');
        this.noteContent = document.getElementById('noteContent');
        this.searchInput = document.getElementById('searchInput');
    }

    bindEvents() {
      
        document.getElementById('addBtn').addEventListener('click', () => this.addNote());
        
       
        document.getElementById('clearBtn').addEventListener('click', () => this.clear());
        
       
        document.getElementById('demoBtn').addEventListener('click', () => this.addDemoNotes());
        
      
        document.getElementById('exportBtn').addEventListener('click', () => this.exportNotes());
        document.getElementById('importBtn').addEventListener('click', () => this.importNotes());
        
      
        document.getElementById('noteContent').addEventListener('input', updateCharCount);
        
   
        document.getElementById('searchInput').addEventListener('input', () => this.searchNotes());
        
      
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        
  
        this.notesContainer.addEventListener('click', (e) => this.handleNoteClick(e));
    }

    initialize() {
        this.render();
        updateCharCount();
        showNotification(`Loaded ${this.notes.length} notes from storage`, 'success');
    }

    addNote() {
        const title = this.noteTitle.value.trim();
        const content = this.noteContent.value.trim();

        if (!title || !content) {
            showNotification('Please enter both title and content', 'error');
            return;
        }

        const note = {
            id: Date.now(),
            title,
            content,
            createdAt: new Date().toISOString()
        };

        this.notes.unshift(note);
        this.saveAndRender();
        clearForm();
        showNotification('Note added successfully!', 'success');
    }

    addDemoNotes() {
        const demoNotes = [
            {
                id: Date.now() - 1000,
                title: 'Welcome to Notes Manager',
                content: 'This is your first note.\nYou can edit, delete, or create new notes.\n\nAll notes are automatically saved to your browser\'s localStorage.',
                createdAt: new Date(Date.now() - 86400000).toISOString()
            },
            {
                id: Date.now() - 2000,
                title: 'Meeting Notes',
                content: 'Project discussion points:\n• Timeline review\n• Resource allocation\n• Client feedback\n• Next sprint planning',
                createdAt: new Date(Date.now() - 172800000).toISOString()
            },
            {
                id: Date.now() - 3000,
                title: 'Shopping List',
                content: 'Groceries needed:\n- Milk\n- Eggs\n- Bread\n- Fruits\n- Vegetables',
                createdAt: new Date(Date.now() - 259200000).toISOString()
            }
        ];

        this.notes.unshift(...demoNotes);
        this.saveAndRender();
        showNotification('Demo notes added!', 'success');
    }

    deleteNote(noteId) {
        if (!confirm('Are you sure you want to delete this note?')) {
            return;
        }

        this.notes = this.notes.filter(note => note.id !== noteId);
        this.saveAndRender();
        showNotification('Note deleted', 'success');
    }

    handleNoteClick(event) {
        if (event.target.closest('.delete-btn')) {
            const noteCard = event.target.closest('.note-card');
            const noteId = parseInt(noteCard.dataset.id);
            this.deleteNote(noteId);
        }
    }

    searchNotes() {
        const searchTerm = this.searchInput.value.toLowerCase().trim();
        
        if (!searchTerm) {
            this.render();
            return;
        }

        const filteredNotes = this.notes.filter(note =>
            note.title.toLowerCase().includes(searchTerm) ||
            note.content.toLowerCase().includes(searchTerm)
        );

        renderNotes(filteredNotes, this.notesContainer, this.emptyState);
    }

    clear() {
        clearForm();
        showNotification('Form cleared', 'info');
    }

    exportNotes() {
        if (this.notes.length === 0) {
            showNotification('No notes to export', 'error');
            return;
        }

        exportNotesToFile(this.notes);
    }

    importNotes() {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.json';
        
        fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const importedNotes = await importNotesFromFile(file);
                
                if (confirm(`Import ${importedNotes.length} notes? This will replace your current notes.`)) {
                    this.notes = importedNotes;
                    this.saveAndRender();
                    showNotification(`Imported ${importedNotes.length} notes successfully!`, 'success');
                }
            } catch (error) {
                showNotification('Error: Invalid file format', 'error');
            }
        };
        
        fileInput.click();
    }

    handleKeyboardShortcuts(e) {
      
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            this.addNote();
        }
        
       
        if (e.key === 'Escape') {
            this.clear();
        }
    }

    saveAndRender() {
        saveNotes(this.notes);
        this.render();
    }

    render() {
        renderNotes(this.notes, this.notesContainer, this.emptyState);
        updateStats(this.notes);
    }
}


new NotesManager();