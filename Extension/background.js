// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'SUBMISSION_DETECTED') {
    handleSubmissionSync(request.data)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    
    // Return true to indicate async response
    return true;
  }
});

// Sync submission to CodeSensei backend
async function handleSubmissionSync(submissionData) {
  try {
    // Get user's auth token from storage
    const { authToken, userId } = await chrome.storage.local.get(['authToken', 'userId']);
    
    if (!authToken || !userId) {
      throw new Error('User not authenticated. Please login to CodeSensei extension.');
    }

    // Send to backend
    const response = await fetch('http://localhost:8000/accountability',
        {
        method: 'POST',
        headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        userId,
        platform: submissionData.platform,
        problemId: submissionData.problemId,
        problemTitle: submissionData.problemTitle,
        problemUrl: submissionData.problemUrl,
        submissionId: submissionData.submissionId,
        timestamp: submissionData.timestamp
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Backend error:", errorData);
      throw new Error(errorData.detail || errorData.message || JSON.stringify(errorData) || 'Failed to sync submission');
    }

    const result = await response.json();
    
    // Update badge to show sync status
    chrome.action.setBadgeText({ text: '✓' });
    chrome.action.setBadgeBackgroundColor({ color: '#10b981' });
    setTimeout(() => {
      chrome.action.setBadgeText({ text: '' });
    }, 3000);

    // Notify popup about successful sync
    try {
      chrome.runtime.sendMessage({
        type: 'SUBMISSION_SYNCED',
        data: result
      }).catch(() => {
        // Popup might not be open, ignore error
      });
    } catch (error) {
      // Ignore if popup is not open
    }

    return result;
  } catch (error) {
    console.error('Sync error:', error);
    
    // Update badge to show error
    chrome.action.setBadgeText({ text: '!' });
    chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
    
    throw error;
  }
}

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('CodeSensei Sync installed!');
    // Open onboarding page
    chrome.tabs.create({ url: 'http://localhost:8000/onboarding' });
  }
});

/** Periodic sync check (optional - for catching any missed submissions)
chrome.alarms.create('periodicSync', { periodInMinutes: 30 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'periodicSync') {
    console.log('Running periodic sync check...');
    // Could implement a fetch to get recent submissions from platforms
    // and compare with backend to catch any missed ones
  }
}); **/