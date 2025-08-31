// ==UserScript==
// @name         Gmail Custom Search Tabs
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Add custom search tabs to Gmail inbox with easy management
// @author       Anthony
// @match        https://mail.google.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addStyle
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    // Default search tabs based on the screenshots
    const DEFAULT_TABS = [
        {
            id: 'inbox',
            name: 'Inbox',
            query: 'in:inbox',
            color: '#1a73e8',
            enabled: true
        },
        {
            id: 'nolabels',
            name: 'has:nouserlabels',
            query: 'has:nouserlabels -in:sent in:inbox',
            color: '#34a853',
            enabled: true
        },
        {
            id: 'linkedin',
            name: 'LinkedIn',
            query: 'from:linkedin.com OR from:*@linkedin.com in:inbox',
            color: '#0077b5',
            enabled: true
        },
        {
            id: 'newsletters',
            name: 'Newsletters',
            query: 'category:updates OR category:promotions in:inbox',
            color: '#ff6d01',
            enabled: true
        },
        {
            id: 'recent_orders',
            name: 'Recent Orders',
            query: 'subject:(order OR receipt OR purchase OR "order confirmation") in:inbox',
            color: '#9c27b0',
            enabled: true
        },
        {
            id: 'merrill_lynch',
            name: 'Merrill Lynch',
            query: 'from:*merrilllynch.com OR from:*ml.com OR subject:"merrill lynch" in:inbox',
            color: '#d32f2f',
            enabled: true
        }
    ];

    // Storage keys
    const STORAGE_KEY = 'gmail_custom_tabs';
    const SETTINGS_KEY = 'gmail_tabs_settings';

    // Global variables
    let customTabs = [];
    let isInitialized = false;
    let observer = null;

    // CSS Styles
    const CSS_STYLES = `
        /* Custom tabs container */
        .custom-gmail-tabs {
            display: flex;
            align-items: center;
            margin-left: 16px;
            gap: 8px;
            flex-wrap: wrap;
        }

        /* Individual tab styling */
        .custom-gmail-tab {
            display: inline-flex;
            align-items: center;
            padding: 8px 16px;
            border-radius: 20px;
            background-color: #f1f3f4;
            color: #5f6368;
            text-decoration: none;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s ease;
            border: 1px solid transparent;
            white-space: nowrap;
            position: relative;
        }

        .custom-gmail-tab:hover {
            background-color: #e8eaed;
            color: #202124;
        }

        .custom-gmail-tab.active {
            background-color: #e8f0fe;
            color: #1a73e8;
            border-color: #1a73e8;
        }

        .custom-gmail-tab.custom-color {
            border-width: 2px;
        }

        /* Settings button */
        .gmail-tabs-settings {
            background-color: #f8f9fa;
            border: 1px solid #dadce0;
            border-radius: 20px;
            padding: 8px 12px;
            cursor: pointer;
            color: #5f6368;
            font-size: 12px;
            margin-left: 8px;
        }

        .gmail-tabs-settings:hover {
            background-color: #e8eaed;
        }

        /* Settings modal */
        .gmail-tabs-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .gmail-tabs-modal-content {
            background-color: white;
            border-radius: 8px;
            padding: 24px;
            width: 600px;
            max-width: 90vw;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        }

        .gmail-tabs-modal h2 {
            margin: 0 0 16px 0;
            color: #202124;
            font-size: 20px;
            font-weight: 500;
        }

        .tab-editor {
            border: 1px solid #dadce0;
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 16px;
            background-color: #f8f9fa;
        }

        .tab-editor input, .tab-editor textarea {
            width: 100%;
            padding: 8px 12px;
            border: 1px solid #dadce0;
            border-radius: 4px;
            font-size: 14px;
            margin-bottom: 8px;
            box-sizing: border-box;
        }

        .tab-editor label {
            display: block;
            margin-bottom: 4px;
            font-weight: 500;
            color: #202124;
        }

        .tab-editor-actions {
            display: flex;
            gap: 8px;
            margin-top: 12px;
        }

        .btn {
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
        }

        .btn-primary {
            background-color: #1a73e8;
            color: white;
        }

        .btn-secondary {
            background-color: #f8f9fa;
            color: #5f6368;
            border: 1px solid #dadce0;
        }

        .btn-danger {
            background-color: #d93025;
            color: white;
        }

        .btn:hover {
            opacity: 0.9;
        }

        .modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-top: 24px;
            padding-top: 16px;
            border-top: 1px solid #dadce0;
        }

        .color-picker {
            width: 50px !important;
            height: 30px !important;
            border: none !important;
            border-radius: 4px !important;
            cursor: pointer !important;
        }
    `;

    // Initialize the script
    function init() {
        if (isInitialized) return;
        
        // Load custom tabs from storage
        loadCustomTabs();
        
        // Add CSS styles
        GM_addStyle(CSS_STYLES);
        
        // Wait for Gmail to load and then inject tabs
        waitForGmailLoad();
        
        isInitialized = true;
    }

    // Load custom tabs from storage
    function loadCustomTabs() {
        const savedTabs = GM_getValue(STORAGE_KEY, null);
        if (savedTabs) {
            customTabs = JSON.parse(savedTabs);
        } else {
            customTabs = [...DEFAULT_TABS];
            saveCustomTabs();
        }
    }

    // Save custom tabs to storage
    function saveCustomTabs() {
        GM_setValue(STORAGE_KEY, JSON.stringify(customTabs));
    }

    // Wait for Gmail to load
    function waitForGmailLoad() {
        // Use MutationObserver to detect when Gmail interface is ready
        const checkForGmail = () => {
            const tabsContainer = findTabsContainer();
            if (tabsContainer) {
                injectCustomTabs();
                setupUrlChangeListener();
            } else {
                setTimeout(checkForGmail, 1000);
            }
        };

        checkForGmail();

        // Also set up observer for dynamic changes
        setupMutationObserver();
    }

    // Find Gmail's tabs container
    function findTabsContainer() {
        // Gmail's tab container selectors (multiple possibilities due to Gmail's dynamic nature)
        const selectors = [
            'div[role="tablist"]',
            '.aKh', // Gmail's tab container class
            '.ar9', // Alternative tab container
            '.amn', // Another possible container
            'div[data-tooltip*="tab"]',
            '.aeG', // Gmail navigation area
            '.aim', // Another Gmail navigation class
            '.aic', // Gmail interface container
            'div[gh="tl"]', // Gmail toolbar
            '.gb_Zc', // Google bar container
            '.nH .nU > .nZ', // Gmail structure selectors
            '.nH .no .nU', // More Gmail selectors
            'div[role="navigation"]' // ARIA navigation role
        ];

        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element && element.children.length > 0) {
                // Verify this looks like a tabs container
                const hasTabLikeChildren = Array.from(element.children).some(child => 
                    child.textContent && (
                        child.textContent.includes('Inbox') ||
                        child.textContent.includes('Sent') ||
                        child.textContent.includes('Drafts') ||
                        child.getAttribute('role') === 'tab'
                    )
                );
                if (hasTabLikeChildren) {
                    return element;
                }
            }
        }

        // Enhanced fallback: look for Gmail's toolbar area
        const toolbarElements = document.querySelectorAll('div');
        for (const el of toolbarElements) {
            if (el.children.length > 1) {
                const childTexts = Array.from(el.children).map(child => child.textContent?.trim()).filter(Boolean);
                if (childTexts.includes('Inbox') || childTexts.includes('Primary') || childTexts.includes('Social')) {
                    return el;
                }
            }
        }

        // Last resort: look for any element containing "Inbox" that looks like a navigation
        const allElements = document.querySelectorAll('*');
        for (const el of allElements) {
            if (el.textContent === 'Inbox' && 
                el.parentElement && 
                el.parentElement.children.length > 1 &&
                !el.closest('.custom-gmail-tabs')) {
                return el.parentElement;
            }
        }

        return null;
    }

    // Inject custom tabs into Gmail
    function injectCustomTabs() {
        const tabsContainer = findTabsContainer();
        if (!tabsContainer) return;

        // Remove existing custom tabs
        const existingCustomTabs = document.querySelector('.custom-gmail-tabs');
        if (existingCustomTabs) {
            existingCustomTabs.remove();
        }

        // Create custom tabs container
        const customTabsContainer = document.createElement('div');
        customTabsContainer.className = 'custom-gmail-tabs';

        // Add each custom tab
        customTabs.filter(tab => tab.enabled).forEach(tab => {
            const tabElement = createTabElement(tab);
            customTabsContainer.appendChild(tabElement);
        });

        // Add settings button
        const settingsButton = createSettingsButton();
        customTabsContainer.appendChild(settingsButton);

        // Insert after the main tabs
        tabsContainer.parentNode.insertBefore(customTabsContainer, tabsContainer.nextSibling);

        // Update active tab based on current URL
        updateActiveTab();
    }

    // Create individual tab element
    function createTabElement(tab) {
        const tabElement = document.createElement('div');
        tabElement.className = 'custom-gmail-tab';
        tabElement.textContent = tab.name;
        tabElement.dataset.query = tab.query;
        tabElement.dataset.tabId = tab.id;

        // Apply custom color if set
        if (tab.color && tab.color !== '#1a73e8') {
            tabElement.classList.add('custom-color');
            tabElement.style.borderColor = tab.color;
        }

        // Add click handler
        tabElement.addEventListener('click', () => {
            executeSearch(tab.query);
        });

        return tabElement;
    }

    // Create settings button
    function createSettingsButton() {
        const settingsButton = document.createElement('div');
        settingsButton.className = 'gmail-tabs-settings';
        settingsButton.textContent = '⚙️ Manage Tabs';
        settingsButton.title = 'Manage custom search tabs';

        settingsButton.addEventListener('click', () => {
            showSettingsModal();
        });

        return settingsButton;
    }

    // Execute Gmail search
    function executeSearch(query) {
        const encodedQuery = encodeURIComponent(query);
        const newUrl = `https://mail.google.com/mail/u/0/#search/${encodedQuery}`;
        
        // Update URL and trigger Gmail navigation
        window.history.pushState({}, '', newUrl);
        
        // Trigger Gmail's internal navigation
        const searchInput = document.querySelector('input[name="q"], input[aria-label*="Search"]');
        if (searchInput) {
            searchInput.value = query;
            searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13 }));
        }

        // Update active tab
        setTimeout(updateActiveTab, 100);
    }

    // Update active tab based on current URL
    function updateActiveTab() {
        const currentUrl = window.location.href;
        const customTabElements = document.querySelectorAll('.custom-gmail-tab');

        customTabElements.forEach(tabElement => {
            const query = tabElement.dataset.query;
            const encodedQuery = encodeURIComponent(query);
            
            if (currentUrl.includes(`#search/${encodedQuery}`) || 
                (query === 'in:inbox' && currentUrl.includes('#inbox'))) {
                tabElement.classList.add('active');
            } else {
                tabElement.classList.remove('active');
            }
        });
    }

    // Setup URL change listener
    function setupUrlChangeListener() {
        let lastUrl = window.location.href;
        
        const urlObserver = new MutationObserver(() => {
            const currentUrl = window.location.href;
            if (currentUrl !== lastUrl) {
                lastUrl = currentUrl;
                setTimeout(updateActiveTab, 100);
            }
        });

        urlObserver.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Also listen for popstate events
        window.addEventListener('popstate', updateActiveTab);
    }

    // Setup mutation observer for Gmail interface changes
    function setupMutationObserver() {
        if (observer) observer.disconnect();

        observer = new MutationObserver((mutations) => {
            let shouldReinject = false;

            mutations.forEach((mutation) => {
                // Check if Gmail interface has changed significantly
                if (mutation.type === 'childList') {
                    const customTabs = document.querySelector('.custom-gmail-tabs');
                    const tabsContainer = findTabsContainer();
                    
                    // More aggressive detection of when to re-inject
                    if (tabsContainer && !customTabs) {
                        shouldReinject = true;
                    }
                    
                    // Check if we're on a page that should have tabs
                    const currentUrl = window.location.href;
                    if ((currentUrl.includes('#inbox') || currentUrl.includes('#search/')) && !customTabs) {
                        shouldReinject = true;
                    }
                    
                    // Check for specific Gmail interface changes
                    if (mutation.addedNodes) {
                        mutation.addedNodes.forEach(node => {
                            if (node.nodeType === 1) { // Element node
                                // Look for Gmail navigation reconstruction
                                if (node.querySelector && (
                                    node.querySelector('div[role="tablist"]') ||
                                    node.textContent?.includes('Inbox') ||
                                    node.textContent?.includes('Primary')
                                )) {
                                    shouldReinject = true;
                                }
                            }
                        });
                    }
                }
            });

            if (shouldReinject) {
                // Multiple attempts with different delays
                setTimeout(injectCustomTabs, 100);
                setTimeout(injectCustomTabs, 500);
                setTimeout(injectCustomTabs, 1000);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'aria-selected']
        });
    }

    // Enhanced URL change detection
    function setupUrlChangeListener() {
        let lastUrl = window.location.href;
        
        // Primary URL change detection
        const urlObserver = new MutationObserver(() => {
            const currentUrl = window.location.href;
            if (currentUrl !== lastUrl) {
                lastUrl = currentUrl;
                console.log('URL changed to:', currentUrl);
                
                // Re-inject tabs after URL change
                setTimeout(() => {
                    const customTabs = document.querySelector('.custom-gmail-tabs');
                    if (!customTabs) {
                        injectCustomTabs();
                    }
                    updateActiveTab();
                }, 200);
                
                // Additional safety net
                setTimeout(() => {
                    const customTabs = document.querySelector('.custom-gmail-tabs');
                    if (!customTabs) {
                        injectCustomTabs();
                    }
                }, 1000);
            }
        });

        urlObserver.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Also listen for popstate and hashchange events
        window.addEventListener('popstate', () => {
            setTimeout(updateActiveTab, 100);
            setTimeout(() => {
                const customTabs = document.querySelector('.custom-gmail-tabs');
                if (!customTabs) {
                    injectCustomTabs();
                }
            }, 500);
        });
        
        window.addEventListener('hashchange', () => {
            setTimeout(updateActiveTab, 100);
            setTimeout(() => {
                const customTabs = document.querySelector('.custom-gmail-tabs');
                if (!customTabs) {
                    injectCustomTabs();
                }
            }, 500);
        });
    }

    // Continuous monitoring to ensure tabs persist
    function startContinuousMonitoring() {
        setInterval(() => {
            const customTabs = document.querySelector('.custom-gmail-tabs');
            const tabsContainer = findTabsContainer();
            
            // Only inject if we're on a relevant Gmail page and tabs are missing
            const currentUrl = window.location.href;
            const isRelevantPage = currentUrl.includes('#inbox') || 
                                 currentUrl.includes('#search/') || 
                                 currentUrl.includes('mail.google.com/mail/u/0/#');
            
            if (isRelevantPage && tabsContainer && !customTabs) {
                console.log('Re-injecting custom tabs due to missing tabs');
                injectCustomTabs();
            }
        }, 2000); // Check every 2 seconds
    }

    // Show settings modal
    function showSettingsModal() {
        const modal = createSettingsModal();
        document.body.appendChild(modal);
    }

    // Create settings modal
    function createSettingsModal() {
        const modal = document.createElement('div');
        modal.className = 'gmail-tabs-modal';

        const modalContent = document.createElement('div');
        modalContent.className = 'gmail-tabs-modal-content';

        modalContent.innerHTML = `
            <h2>Manage Gmail Search Tabs</h2>
            <div id="tabs-editor"></div>
            <div style="margin: 16px 0;">
                <button class="btn btn-secondary" onclick="gmailTabs.addNewTab()">+ Add New Tab</button>
            </div>
            <div class="modal-actions">
                <button class="btn btn-secondary" onclick="gmailTabs.closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="gmailTabs.saveSettings()">Save Changes</button>
            </div>
        `;

        modal.appendChild(modalContent);

        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });

        // Populate existing tabs
        setTimeout(() => {
            populateTabsEditor();
        }, 0);

        return modal;
    }

    // Populate tabs editor
    function populateTabsEditor() {
        const editor = document.getElementById('tabs-editor');
        if (!editor) return;

        editor.innerHTML = '';

        customTabs.forEach((tab, index) => {
            const tabEditor = createTabEditor(tab, index);
            editor.appendChild(tabEditor);
        });
    }

    // Create tab editor
    function createTabEditor(tab, index) {
        const editor = document.createElement('div');
        editor.className = 'tab-editor';
        editor.dataset.index = index;

        editor.innerHTML = `
            <label>Tab Name:</label>
            <input type="text" class="tab-name" value="${tab.name}" placeholder="Tab display name">
            
            <label>Search Query:</label>
            <textarea class="tab-query" placeholder="Gmail search query (e.g., has:nouserlabels -in:sent in:inbox)">${tab.query}</textarea>
            
            <label>Color:</label>
            <input type="color" class="tab-color color-picker" value="${tab.color}">
            
            <label>
                <input type="checkbox" class="tab-enabled" ${tab.enabled ? 'checked' : ''}> Enabled
            </label>
            
            <div class="tab-editor-actions">
                <button class="btn btn-danger" onclick="gmailTabs.removeTab(${index})">Remove</button>
                <button class="btn btn-secondary" onclick="gmailTabs.testQuery('${tab.query.replace(/'/g, "\\'")}')">Test Query</button>
            </div>
        `;

        return editor;
    }

    // Global functions for modal interactions
    window.gmailTabs = {
        addNewTab: function() {
            const newTab = {
                id: 'custom_' + Date.now(),
                name: 'New Tab',
                query: '',
                color: '#1a73e8',
                enabled: true
            };
            customTabs.push(newTab);
            populateTabsEditor();
        },

        removeTab: function(index) {
            if (confirm('Are you sure you want to remove this tab?')) {
                customTabs.splice(index, 1);
                populateTabsEditor();
            }
        },

        testQuery: function(query) {
            if (query.trim()) {
                executeSearch(query);
                closeModal();
            } else {
                alert('Please enter a search query first.');
            }
        },

        saveSettings: function() {
            const editors = document.querySelectorAll('.tab-editor');
            const newTabs = [];

            editors.forEach((editor, index) => {
                const name = editor.querySelector('.tab-name').value.trim();
                const query = editor.querySelector('.tab-query').value.trim();
                const color = editor.querySelector('.tab-color').value;
                const enabled = editor.querySelector('.tab-enabled').checked;

                if (name && query) {
                    newTabs.push({
                        id: customTabs[index]?.id || 'custom_' + Date.now(),
                        name: name,
                        query: query,
                        color: color,
                        enabled: enabled
                    });
                }
            });

            customTabs = newTabs;
            saveCustomTabs();
            closeModal();
            
            // Re-inject tabs
            setTimeout(injectCustomTabs, 100);
        },

        closeModal: closeModal
    };

    // Close modal
    function closeModal() {
        const modal = document.querySelector('.gmail-tabs-modal');
        if (modal) {
            modal.remove();
        }
    }

    // Setup keyboard shortcuts
    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+Shift+T to open settings
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                e.preventDefault();
                showSettingsModal();
            }

            // Ctrl+Shift+Number to activate tab
            if (e.ctrlKey && e.shiftKey && e.key >= '1' && e.key <= '9') {
                e.preventDefault();
                const tabIndex = parseInt(e.key) - 1;
                const enabledTabs = customTabs.filter(tab => tab.enabled);
                if (enabledTabs[tabIndex]) {
                    executeSearch(enabledTabs[tabIndex].query);
                }
            }
        });
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Also try to initialize after a delay in case Gmail loads slowly
    setTimeout(init, 2000);
    setTimeout(init, 5000);
    setTimeout(init, 10000); // Extra safety net

    // Start continuous monitoring
    setTimeout(startContinuousMonitoring, 3000);

    // Setup keyboard shortcuts
    setupKeyboardShortcuts();

    // Console logging for debugging
    console.log('Gmail Custom Search Tabs script loaded');
    console.log('Press Ctrl+Shift+T to open tab settings');
    console.log('Press Ctrl+Shift+[1-9] to quickly switch to tabs');

    // Debug function to help troubleshoot
    window.gmailTabsDebug = {
        findContainer: findTabsContainer,
        inject: injectCustomTabs,
        tabs: () => customTabs,
        currentUrl: () => window.location.href
    };

})();
