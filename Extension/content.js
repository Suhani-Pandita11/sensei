(function() {
  'use strict';

  const PLATFORMS = {
    LEETCODE: 'leetcode',
    GFG: 'geeksforgeeks'
  };

  // Helpers
  function isExtensionActive() {
    return typeof chrome !== 'undefined' &&
           chrome.runtime &&
           Boolean(chrome.runtime.id);
  }

  //Track if the streak is updated
  function getTodayKey() {
    return new Date().toISOString().split('T')[0]; // "2025-02-25"
  }


  // Detect current platform
  function detectPlatform() {
    const host = window.location.hostname;
    if (host.includes('leetcode.com')) return PLATFORMS.LEETCODE;
    if (host.includes('geeksforgeeks.org')) return PLATFORMS.GFG;
    return null;
  }

  // Extract problem details based on platform
  function getProblemDetails(platform) {
    if (platform === PLATFORMS.LEETCODE) {
      // Extract from URL: /problems/two-sum/
      const match = window.location.pathname.match(/\/problems\/([^\/]+)/);
      const problemSlug = match ? match[1] : null;
      
      // Get problem title from page
      const titleEl = document.querySelector('[data-cy="question-title"]') || 
                     document.querySelector('.text-title-large');
      const title = titleEl ? titleEl.textContent.trim() : problemSlug;
      
      return {
        problemId: problemSlug,
        problemTitle: title,
        problemUrl: window.location.href,
        platform: PLATFORMS.LEETCODE
      };
    } 
    else if (platform === PLATFORMS.GFG) {
      // GFG URL: /problems/problem-name/
      const match = window.location.pathname.match(/\/problems\/([^\/]+)/);
      const problemSlug = match ? match[1] : null;
      
      const titleEl = document.querySelector('.problems_header_content__title__L2cB2');
      const title = titleEl ? titleEl.textContent.trim() : problemSlug;
      
      return {
        problemId: problemSlug,
        problemTitle: title,
        problemUrl: window.location.href,
        platform: PLATFORMS.GFG
      };
    }
    return null;
  }

  // Detect successful submission for LeetCode
  function detectLeetCodeSubmission() {
    // Watch for success notification
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 1) {
            // Look for "Accepted" status
            const acceptedEl = node.querySelector('[data-e2e-locator="submission-result"]') ||
                              node.textContent?.includes('Accepted');
            
            if (acceptedEl || (node.textContent && node.textContent.includes('Accepted'))) {
              const problemDetails = getProblemDetails(PLATFORMS.LEETCODE);
              if (problemDetails) {
                handleSubmission(problemDetails);
              }
            }
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Also check if already on submissions detail page with accepted status
    if (window.location.pathname.includes('/submissions/detail/')) {
      setTimeout(() => {
        const statusEl = document.querySelector('[class*="accepted"]') ||
                        Array.from(document.querySelectorAll('*')).find(el => 
                          el.textContent === 'Accepted' && el.tagName !== 'SCRIPT'
                        );
        
        if (statusEl) {
          const problemDetails = getProblemDetails(PLATFORMS.LEETCODE);
          if (problemDetails) {
            handleSubmission(problemDetails);
          }
        }
      }, 2000);
    }
  }

  // Detect successful submission for GeeksforGeeks
  function detectGFGSubmission() {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 1) {
            // Look for success indicators in GFG
            const successEl = node.textContent?.includes('Correct Answer') ||
                            node.textContent?.includes('Problem Solved Successfully');
            
            if (successEl) {
              const problemDetails = getProblemDetails(PLATFORMS.GFG);
              if (problemDetails) {
                handleSubmission(problemDetails);
              }
            }
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

// Handle submission - send to background script

async function handleSubmission(problemDetails) {
  console.log('✅ Submission detected:', problemDetails);

  // Generate unique submission ID
  const submissionId = `${problemDetails.platform}_${problemDetails.problemId}_${Date.now()}`;

  // Check if already processed
  const processed = await checkIfProcessed(submissionId);
  if (processed) {
    console.log('⚠️ Submission already processed, skipping...');
    return;
  }

  // Send message to background
  if (!isExtensionActive()) {
    console.warn('⚠️ Extension context not available. Skipping submission sync.');
    return;
  }

  chrome.runtime.sendMessage({
    type: 'SUBMISSION_DETECTED',
    data: {
      ...problemDetails,
      submissionId,
      timestamp: Date.now()
    }
  }, (response) => {

    if (!response?.success) {
      console.error('❌ Failed to sync submission:', response?.error);
      return;
    }

    console.log('✅ Submission synced:', response.data);

    const todayKey = getTodayKey();

    // ---- SAFE STREAK LOGIC (NO CRASHES) ----
    try {
      chrome.storage.local.get(['streakUpdatedOn'], (result) => {
        const lastUpdated = result?.streakUpdatedOn;

        if (lastUpdated !== todayKey) {
          // First submission today → streak increased
          chrome.storage.local.set({ streakUpdatedOn: todayKey }, () => {
            showNotification('Streak updated! 🔥');
          });
        } else {
          // Only XP increased
          showNotification('XP earned ⚡');
        }
      });
    } catch (err) {
      console.warn('⚠️ Storage context lost, defaulting to XP-only notification.', err);
      showNotification('XP earned ⚡');
    }

    // Mark as processed (wrapped safely)
    try {
      markAsProcessed(submissionId);
    } catch (err) {
      console.warn('⚠️ Failed to mark submission as processed.', err);
    }
  });
}





  // Check if submission was already processed
  async function checkIfProcessed(submissionId) {
    return new Promise((resolve) => {
      try {
        if (!isExtensionActive()) {
          console.warn('Storage unavailable (extension inactive). Treating as unprocessed.');
          resolve(false);
          return;
        }

        chrome.storage.local.get(['processedSubmissions'], (result) => {
          if (chrome.runtime.lastError) {
            console.warn('Storage get error:', chrome.runtime.lastError);
            resolve(false);
            return;
          }

          const processed = result?.processedSubmissions || [];
          resolve(processed.includes(submissionId));
        });
      } catch (err) {
        console.warn("Storage context lost, defaulting to unprocessed.", err);
        resolve(false); // safest fallback
      }
    });
    
  }

  // Mark submission as processed
  function markAsProcessed(submissionId) {
    if (!isExtensionActive()) {
      console.warn('Cannot mark submission as processed; extension inactive.');
      return;
    }

    chrome.storage.local.get(['processedSubmissions'], (result) => {
      if (chrome.runtime.lastError) {
        console.warn('Failed to read processed submissions:', chrome.runtime.lastError);
        return;
      }

      const processed = result.processedSubmissions || [];
      // Keep only last 100 submissions to avoid storage bloat
      const updated = [...processed, submissionId].slice(-100);
      chrome.storage.local.set({ processedSubmissions: updated }, () => {
        if (chrome.runtime.lastError) {
          console.warn('Failed to persist processed submissions:', chrome.runtime.lastError);
        }
      });
    });
  }

  // Show notification to user
  function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 600;
      z-index: 999999;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      animation: slideIn 0.3s ease-out;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideIn 0.3s ease-out reverse';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Initialize
  const platform = detectPlatform();
  if (platform === PLATFORMS.LEETCODE) {
    detectLeetCodeSubmission();
  } else if (platform === PLATFORMS.GFG) {
    detectGFGSubmission();
  }

  console.log('CodeSensei Sync initialized on:', platform);
})();