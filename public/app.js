// Project Samarth Frontend JavaScript

// DOM Elements
const questionInput = document.getElementById('questionInput');
const askButton = document.getElementById('askButton');
const clearButton = document.getElementById('clearButton');
const resultsSection = document.getElementById('resultsSection');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');
const sampleQuestions = document.querySelectorAll('.sample-question');

// Result Elements
const answerText = document.getElementById('answerText');
const confidenceBadge = document.getElementById('confidenceBadge');
const sourcesList = document.getElementById('sourcesList');
const analysisSummary = document.getElementById('analysisSummary');
const insightsList = document.getElementById('insightsList');
const statisticsContent = document.getElementById('statisticsContent');
const agricultureData = document.getElementById('agricultureData');
const climateData = document.getElementById('climateData');
const errorText = document.getElementById('errorText');

// Event Listeners
askButton.addEventListener('click', handleAskQuestion);
clearButton.addEventListener('click', clearAll);
questionInput.addEventListener('keydown', handleKeyDown);

// Add event listeners to sample questions
sampleQuestions.forEach(button => {
    button.addEventListener('click', () => {
        questionInput.value = button.textContent;
        handleAskQuestion();
    });
});

// Handle Enter key in textarea (with Shift for new line)
function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleAskQuestion();
    }
}

// Handle asking a question
async function handleAskQuestion() {
    const question = questionInput.value.trim();
    
    if (!question) {
        showError('Please enter a question');
        return;
    }
    
    // Show loading indicator
    showLoading();
    
    try {
        // Send request to backend
        const response = await fetch('/api/qa/ask', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to process question');
        }
        
        if (!data.success) {
            throw new Error(data.error || 'Failed to process question');
        }
        
        // Display results
        displayResults(data);
    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'An error occurred while processing your question');
    } finally {
        hideLoading();
    }
}

// Display results
function displayResults(data) {
    // Hide error message if visible
    errorMessage.classList.add('d-none');
    
    // Show results section
    resultsSection.classList.remove('d-none');
    
    // Display answer
    answerText.innerHTML = formatTextAsHTML(data.answer.text);
    
    // Display confidence
    const confidence = data.answer.confidence || 0;
    confidenceBadge.textContent = `Confidence: ${(confidence * 100).toFixed(0)}%`;
    confidenceBadge.className = 'badge bg-light text-dark float-end';
    
    // Display sources
    sourcesList.innerHTML = '';
    if (data.answer.sources && data.answer.sources.length > 0) {
        data.answer.sources.forEach(source => {
            const li = document.createElement('li');
            li.className = 'source-item mb-2';
            li.innerHTML = `<i class="bi bi-book me-2"></i>${source}`;
            sourcesList.appendChild(li);
        });
    } else {
        sourcesList.innerHTML = '<li class="text-muted">No sources available</li>';
    }
    
    // Display analysis
    if (data.analysis) {
        // Summary
        analysisSummary.textContent = data.analysis.summary || 'No summary available';
        
        // Insights
        insightsList.innerHTML = '';
        if (data.analysis.insights && data.analysis.insights.length > 0) {
            data.analysis.insights.slice(0, 5).forEach(insight => {
                const li = document.createElement('li');
                li.className = 'insight-item mb-2';
                li.innerHTML = `<i class="bi bi-lightbulb me-2"></i>${insight}`;
                insightsList.appendChild(li);
            });
        } else {
            insightsList.innerHTML = '<li class="text-muted">No insights available</li>';
        }
        
        // Statistics
        statisticsContent.innerHTML = '';
        if (data.analysis.statistics) {
            const stats = data.analysis.statistics;
            const statsContainer = document.createElement('div');
            statsContainer.className = 'row';
            
            Object.entries(stats).forEach(([key, value]) => {
                const statDiv = document.createElement('div');
                statDiv.className = 'col-md-6 stat-item mb-2';
                statDiv.innerHTML = `<strong>${formatKey(key)}:</strong> ${value}`;
                statsContainer.appendChild(statDiv);
            });
            
            statisticsContent.appendChild(statsContainer);
        } else {
            statisticsContent.innerHTML = '<p class="text-muted">No statistics available</p>';
        }
    }
    
    // Display raw data
    if (data.data) {
        // Agriculture data
        if (data.data.agriculture && data.data.agriculture.length > 0) {
            agricultureData.innerHTML = formatDataAsTable(data.data.agriculture);
        } else {
            agricultureData.innerHTML = '<p class="text-muted">No agriculture data available</p>';
        }
        
        // Climate data
        if (data.data.climate && data.data.climate.length > 0) {
            climateData.innerHTML = formatDataAsTable(data.data.climate);
        } else {
            climateData.innerHTML = '<p class="text-muted">No climate data available</p>';
        }
    }
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Format text as HTML (convert newlines to <br>)
function formatTextAsHTML(text) {
    if (!text) return '';
    
    // Convert newlines to <br> tags
    return text.replace(/\n/g, '<br>');
}

// Format key for display (convert camelCase to Title Case)
function formatKey(key) {
    return key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase());
}

// Format data as HTML table
function formatDataAsTable(data) {
    if (!data || data.length === 0) return '';
    
    // Get all unique keys from the data
    const allKeys = new Set();
    data.forEach(item => {
        Object.keys(item).forEach(key => allKeys.add(key));
    });
    
    // Create table
    let html = '<div class="table-responsive"><table class="table table-striped table-hover table-sm">';
    
    // Table header
    html += '<thead class="table-dark"><tr>';
    allKeys.forEach(key => {
        html += `<th>${formatKey(key)}</th>`;
    });
    html += '</tr></thead>';
    
    // Table body
    html += '<tbody>';
    data.forEach(item => {
        html += '<tr>';
        allKeys.forEach(key => {
            const value = item[key] !== undefined ? item[key] : '';
            html += `<td>${value}</td>`;
        });
        html += '</tr>';
    });
    html += '</tbody>';
    
    html += '</table></div>';
    
    return html;
}

// Show loading indicator
function showLoading() {
    loadingIndicator.classList.remove('d-none');
    askButton.disabled = true;
    askButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Processing...';
}

// Hide loading indicator
function hideLoading() {
    loadingIndicator.classList.add('d-none');
    askButton.disabled = false;
    askButton.innerHTML = '<i class="bi bi-send me-2"></i>Ask Question';
}

// Show error message
function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('d-none');
    resultsSection.classList.add('d-none');
}

// Clear all inputs and results
function clearAll() {
    questionInput.value = '';
    resultsSection.classList.add('d-none');
    errorMessage.classList.add('d-none');
    questionInput.focus();
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    questionInput.focus();
    
    // Check if backend is available
    fetch('/api/health')
        .then(response => response.json())
        .then(data => {
            if (!data.status || data.status !== 'OK') {
                showError('Backend service is not available. Please start the server.');
            }
        })
        .catch(error => {
            console.error('Backend health check failed:', error);
            showError('Unable to connect to backend service. Please make sure the server is running.');
        });
});