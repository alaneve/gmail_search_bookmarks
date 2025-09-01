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
            query: 'label:junk-mail-linkedin ',
            color: '#0077b5',
            enabled: true
        },
        {
            id: 'newsletters',
            name: 'Newsletters',
            query: 'in:inbox label:newsletters',
            color: '#ff6d01',
            enabled: true
        },
        {
            id: 'recent_orders',
            name: 'Recent Orders',
            query: '(label:order-details OR label:receipts) newer_than:14d in:inbox',
            color: '#9c27b0',
            enabled: true
        },
        {
            id: 'merrill_lynch',
            name: 'Merrill Lynch',
            query: 'label:banks-merrill-lynch in:inbox',
            color: '#012169',
            enabled: true
        }
    ];

    // Configuration
    const CONFIG = {
        STORAGE: {
            TABS: 'gmail_custom_tabs',
            STYLE: 'gmail_tabs_style'
        },
        TIMING: {
            GMAIL_CHECK_INTERVAL: 1000,
            REINJECT_DELAY: 500,
            MODAL_POPULATE_DELAY: 0,
            STYLE_APPLY_DELAY: 100,
            TAB_UPDATE_DELAY: 100
        },
        SELECTORS: {
            GMAIL_TABS: [
                'div[role="tablist"]',
                '.aKh', '.ar9', '.amn',
                'div[data-tooltip*="tab"]',
                '.aeG', '.aim', '.aic',
                'div[gh="tl"]', '.gb_Zc',
                '.nH .nU > .nZ', '.nH .no .nU'
            ],
            SEARCH_INPUT: 'input[name="q"], input[aria-label*="Search"]'
        },
        GMAIL_INDICATORS: ['Inbox', 'Sent', 'Drafts', 'Primary', 'Social'],
        DEFAULT_COLOR: '#1a73e8'
    };

    // State
    let customTabs = [];
    let isInitialized = false;
    let observer = null;
    let currentStyle = 'minimal';
    let lastClickedTabId = null;

    // Style definitions
    const STYLE_OPTIONS = {
        minimal: {
            name: 'Minimal & Compact',
            description: 'Clean design with subtle color accents',
            css: `
                .custom-gmail-tabs {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    margin: 8px 0;
                    padding: 0 16px;
                }
                .custom-gmail-tab {
                    display: inline-flex;
                    align-items: center;
                    padding: 4px 12px;
                    border-radius: 12px;
                    background-color: #f8f9fa;
                    color: #5f6368;
                    text-decoration: none;
                    font-size: 13px;
                    font-weight: 400;
                    cursor: pointer;
                    transition: all 0.15s ease;
                    border: none;
                    white-space: nowrap;
                    position: relative;
                    border-left: 3px solid transparent;
                    min-height: 28px;
                    box-sizing: border-box;
                }
                .custom-gmail-tab:hover {
                    background-color: #f1f3f4;
                    color: #202124;
                }
                .custom-gmail-tab.active {
                    background-color: #e8f0fe;
                    color: #1a73e8;
                    font-weight: 500;
                }
                .custom-gmail-tab.custom-color {
                    border-left-color: var(--tab-color);
                }
                .custom-gmail-tab.custom-color.active {
                    border-left-color: var(--tab-color);
                    border-left-width: 4px;
                }
            `
        },
        native: {
            name: 'Gmail Native',
            description: 'Matches Gmail\'s built-in interface exactly',
            css: `
                .custom-gmail-tabs {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    margin: 4px 0;
                    padding: 0 12px;
                }
                .custom-gmail-tab {
                    display: inline-flex;
                    align-items: center;
                    padding: 6px 8px;
                    border-radius: 4px;
                    background-color: transparent;
                    color: #202124;
                    font-size: 14px;
                    font-weight: 400;
                    cursor: pointer;
                    transition: background-color 0.1s ease;
                    border: none;
                    text-align: left;
                }
                .custom-gmail-tab:hover {
                    background-color: #f1f3f4;
                }
                .custom-gmail-tab.active {
                    background-color: #fce8e6;
                    color: #d93025;
                    font-weight: 500;
                }
                .custom-gmail-tab.custom-color.active {
                    background-color: color-mix(in srgb, var(--tab-color) 20%, transparent);
                    color: var(--tab-color);
                }
            `
        },
        horizontal: {
            name: 'Horizontal Compact',
            description: 'Two tabs per row to save vertical space',
            css: `
                .custom-gmail-tabs {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 4px;
                    margin: 8px 0;
                    padding: 0 12px;
                }
                .custom-gmail-tab {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    padding: 6px 8px;
                    border-radius: 8px;
                    background-color: #f8f9fa;
                    color: #5f6368;
                    font-size: 12px;
                    font-weight: 400;
                    cursor: pointer;
                    transition: all 0.15s ease;
                    border: 1px solid #e8eaed;
                    text-align: center;
                }
                .custom-gmail-tab:hover {
                    background-color: #e8eaed;
                    border-color: #dadce0;
                }
                .custom-gmail-tab.active {
                    background-color: #e8f0fe;
                    color: #1a73e8;
                    border-color: #1a73e8;
                    font-weight: 500;
                }
                .gmail-tabs-settings {
                    grid-column: 1 / -1;
                    justify-self: center;
                }
            `
        },
        pill: {
            name: 'Pill Style',
            description: 'Ultra-compact pill buttons with color backgrounds',
            css: `
                .custom-gmail-tabs {
                    display: flex;
                    flex-direction: column;
                    gap: 3px;
                    margin: 6px 0;
                    padding: 0 16px;
                }
                .custom-gmail-tab {
                    display: inline-flex;
                    align-items: center;
                    padding: 3px 10px;
                    border-radius: 20px;
                    background-color: #f1f3f4;
                    color: #5f6368;
                    font-size: 12px;
                    font-weight: 400;
                    cursor: pointer;
                    transition: all 0.15s ease;
                    border: none;
                    min-height: 24px;
                }
                .custom-gmail-tab:hover {
                    background-color: #e8eaed;
                    color: #202124;
                }
                .custom-gmail-tab.active {
                    background-color: var(--tab-color, #1a73e8);
                    color: white;
                    font-weight: 500;
                }
            `
        },
        sidebar: {
            name: 'Sidebar List',
            description: 'Matches Gmail\'s label list style perfectly',
            css: `
                .custom-gmail-tabs {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    margin: 8px 0;
                    padding: 0 12px;
                    border-top: 1px solid #e8eaed;
                    padding-top: 8px;
                }
                .custom-gmail-tab {
                    display: flex;
                    align-items: center;
                    padding: 4px 8px;
                    border-radius: 0 12px 12px 0;
                    background-color: transparent;
                    color: #5f6368;
                    font-size: 13px;
                    font-weight: 400;
                    cursor: pointer;
                    transition: all 0.15s ease;
                    border: none;
                    border-left: 3px solid transparent;
                    margin-left: -12px;
                    padding-left: 15px;
                }
                .custom-gmail-tab:hover {
                    background-color: #f8f9fa;
                    color: #202124;
                }
                .custom-gmail-tab.active {
                    background-color: #fce8e6;
                    color: #d93025;
                    border-left-color: #d93025;
                    font-weight: 500;
                }
                .custom-gmail-tab.custom-color.active {
                    border-left-color: var(--tab-color);
                    background-color: color-mix(in srgb, var(--tab-color) 15%, transparent);
                    color: var(--tab-color);
                }
            `
        }
    };

    // CSS Styles
    const CSS_STYLES = `
        /* Custom tabs container */
        .custom-gmail-tabs {
            display: flex;
            flex-direction: column;
            gap: 2px;
            margin: 4px 0;
            padding: 0 12px;
        }

        .custom-gmail-tab {
            display: inline-flex;
            align-items: center;
            padding: 6px 8px;
            border-radius: 4px;
            background-color: transparent;
            color: #202124;
            font-size: 14px;
            font-weight: 400;
            cursor: pointer;
            transition: background-color 0.1s ease;
            border: none;
            text-align: left;
        }

        .custom-gmail-tab:hover {
            background-color: #f1f3f4;
        }

        .custom-gmail-tab.active {
            background-color: #fce8e6;
            color: #d93025;
            font-weight: 500;
        }

        .custom-gmail-tab.custom-color.active {
            background-color: color-mix(in srgb, var(--tab-color) 20%, transparent);
            color: var(--tab-color);
        }

        /* Settings button */
        .gmail-tabs-settings {
            background-color: transparent;
            border: none;
            border-radius: 8px;
            padding: 4px 8px;
            cursor: pointer;
            color: #9aa0a6;
            font-size: 11px;
            margin-top: 4px;
            text-align: left;
        }

        .gmail-tabs-settings:hover {
            background-color: #f1f3f4;
            color: #5f6368;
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
        
        // Load custom tabs and style from storage
        loadCustomTabs();
        loadCurrentStyle();
        
        // Add base CSS styles
        GM_addStyle(CSS_STYLES);
        
        // Apply the selected style
        applyStyle(currentStyle);
        
        // Wait for Gmail to load and then inject tabs
        waitForGmailLoad();
        
        isInitialized = true;
    }

    // DOM Utilities
    const DOM = {
        createElement(tag, className = '', textContent = '') {
            const element = document.createElement(tag);
            if (className) element.className = className;
            if (textContent) element.textContent = textContent;
            return element;
        },
        
        createInput(type, className, value = '', placeholder = '') {
            const input = this.createElement('input', className);
            input.type = type;
            input.value = value;
            if (placeholder) input.placeholder = placeholder;
            return input;
        },
        
        createButton(className, textContent, onClick) {
            const button = this.createElement('button', className, textContent);
            if (onClick) button.addEventListener('click', onClick);
            return button;
        },
        
        applyStyles(element, styles) {
            Object.assign(element.style, styles);
            return element;
        },
        
        clearElement(element) {
            while (element.firstChild) {
                element.removeChild(element.firstChild);
            }
        }
    };

    // Storage utilities
    const Storage = {
        loadTabs() {
            const savedTabs = GM_getValue(CONFIG.STORAGE.TABS, null);
            return savedTabs ? JSON.parse(savedTabs) : [...DEFAULT_TABS];
        },
        
        saveTabs(tabs) {
            GM_setValue(CONFIG.STORAGE.TABS, JSON.stringify(tabs));
        },
        
        loadStyle() {
            return GM_getValue(CONFIG.STORAGE.STYLE, 'minimal');
        },
        
        saveStyle(style) {
            GM_setValue(CONFIG.STORAGE.STYLE, style);
        }
    };

    // Load custom tabs from storage
    function loadCustomTabs() {
        customTabs = Storage.loadTabs();
        if (customTabs.length === DEFAULT_TABS.length && 
            customTabs.every((tab, i) => tab.id === DEFAULT_TABS[i].id)) {
            saveCustomTabs(); // Save defaults if first run
        }
    }

    // Save custom tabs to storage
    function saveCustomTabs() {
        Storage.saveTabs(customTabs);
    }

    // Load current style from storage
    function loadCurrentStyle() {
        currentStyle = Storage.loadStyle();
    }

    // Save current style to storage
    function saveCurrentStyle() {
        Storage.saveStyle(currentStyle);
    }

    // Apply the selected style
    function applyStyle(styleKey) {
        // Remove existing custom style
        const existingStyle = document.getElementById('gmail-tabs-dynamic-style');
        if (existingStyle) {
            existingStyle.remove();
        }

        // Add new style
        const styleElement = document.createElement('style');
        styleElement.id = 'gmail-tabs-dynamic-style';
        styleElement.textContent = STYLE_OPTIONS[styleKey]?.css || STYLE_OPTIONS.minimal.css;
        document.head.appendChild(styleElement);
        
        currentStyle = styleKey;
        saveCurrentStyle();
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
                setTimeout(checkForGmail, CONFIG.TIMING.GMAIL_CHECK_INTERVAL);
            }
        };

        checkForGmail();

        // Also set up observer for dynamic changes
        setupMutationObserver();
    }

    // Gmail Detection Utilities
    const GmailUtils = {
        hasGmailTabIndicators(element) {
            return Array.from(element.children).some(child => 
                child.textContent && (
                    CONFIG.GMAIL_INDICATORS.some(indicator => 
                        child.textContent.includes(indicator)
                    ) || child.getAttribute('role') === 'tab'
                )
            );
        },
        
        findBySelectors() {
            for (const selector of CONFIG.SELECTORS.GMAIL_TABS) {
                const element = document.querySelector(selector);
                if (element && element.children.length > 0 && this.hasGmailTabIndicators(element)) {
                    return element;
                }
            }
            return null;
        },
        
        findByToolbarHeuristic() {
            const toolbarElements = document.querySelectorAll('div');
            for (const el of toolbarElements) {
                if (el.children.length > 1) {
                    const childTexts = Array.from(el.children)
                        .map(child => child.textContent?.trim())
                        .filter(Boolean);
                    if (CONFIG.GMAIL_INDICATORS.some(indicator => childTexts.includes(indicator))) {
                        return el;
                    }
                }
            }
            return null;
        },
        
        findByInboxFallback() {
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
    };

    // Find Gmail's tabs container
    function findTabsContainer() {
        return GmailUtils.findBySelectors() || 
               GmailUtils.findByToolbarHeuristic() || 
               GmailUtils.findByInboxFallback();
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
            tabElement.style.setProperty('--tab-color', tab.color);
        }

        // Add click handler
        tabElement.addEventListener('click', () => {
            // Immediately highlight this tab
            updateActiveTab(tab.id);
            executeSearch(tab.query, tab.id);
        });

        return tabElement;
    }

    // Create settings button
    function createSettingsButton() {
        const settingsButton = document.createElement('div');
        settingsButton.className = 'gmail-tabs-settings';
        settingsButton.textContent = '⚙️ Manage Saved Searches';
        settingsButton.title = 'Manage custom searches';

        settingsButton.addEventListener('click', () => {
            showSettingsModal();
        });

        return settingsButton;
    }

    // Execute Gmail search
    function executeSearch(query, tabId = null) {
        if (tabId) {
            lastClickedTabId = tabId;
        }
        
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

        // Tab highlighting is handled by the click handler directly
    }

    // Update active tab - can accept specific tab ID or use last clicked
    function updateActiveTab(activeTabId = null) {
        const customTabElements = document.querySelectorAll('.custom-gmail-tab');
        
        // Use provided tab ID or fall back to last clicked
        const targetTabId = activeTabId || lastClickedTabId;
        
        // Clear all active states
        customTabElements.forEach(tabElement => {
            tabElement.classList.remove('active');
        });
        
        // Highlight the target tab
        if (targetTabId) {
            const targetTab = Array.from(customTabElements).find(el => 
                el.dataset.tabId === targetTabId
            );
            if (targetTab) {
                targetTab.classList.add('active');
                lastClickedTabId = targetTabId; // Update tracking
            }
        }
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
                    
                    if (tabsContainer && !customTabs) {
                        shouldReinject = true;
                    }
                }
            });

            if (shouldReinject) {
                setTimeout(injectCustomTabs, 500);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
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

        // Create header
        const header = document.createElement('h2');
        header.textContent = 'Manage Gmail Search Tabs';
        modalContent.appendChild(header);

        // Create style selector section
        const styleSection = document.createElement('div');
        styleSection.style.marginBottom = '24px';
        styleSection.style.padding = '16px';
        styleSection.style.backgroundColor = '#f8f9fa';
        styleSection.style.borderRadius = '8px';
        styleSection.style.border = '1px solid #dadce0';

        const styleLabel = document.createElement('label');
        styleLabel.textContent = 'Tab Style:';
        styleLabel.style.fontWeight = '500';
        styleLabel.style.marginBottom = '8px';
        styleLabel.style.display = 'block';
        styleSection.appendChild(styleLabel);

        const styleSelect = document.createElement('select');
        styleSelect.id = 'style-selector';
        styleSelect.style.width = '100%';
        styleSelect.style.padding = '8px 12px';
        styleSelect.style.border = '1px solid #dadce0';
        styleSelect.style.borderRadius = '4px';
        styleSelect.style.fontSize = '14px';
        styleSelect.style.marginBottom = '8px';

        // Add style options
        Object.entries(STYLE_OPTIONS).forEach(([key, style]) => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = `${style.name} - ${style.description}`;
            option.selected = key === currentStyle;
            styleSelect.appendChild(option);
        });

        // Add preview button
        const previewButton = document.createElement('button');
        previewButton.className = 'btn btn-secondary';
        previewButton.textContent = 'Preview Style';
        previewButton.style.marginTop = '8px';
        previewButton.addEventListener('click', () => {
            const selectedStyle = styleSelect.value;
            applyStyle(selectedStyle);
            // Re-inject tabs to show new style
            setTimeout(injectCustomTabs, 100);
        });

        styleSection.appendChild(styleSelect);
        styleSection.appendChild(previewButton);
        modalContent.appendChild(styleSection);

        // Create tabs editor container
        const tabsEditor = document.createElement('div');
        tabsEditor.id = 'tabs-editor';
        modalContent.appendChild(tabsEditor);

        // Create add button container
        const addButtonContainer = document.createElement('div');
        addButtonContainer.style.margin = '16px 0';
        const addButton = document.createElement('button');
        addButton.className = 'btn btn-secondary';
        addButton.textContent = '+ Add New Tab';
        addButton.addEventListener('click', () => {
            window.gmailTabs.addNewTab();
        });
        addButtonContainer.appendChild(addButton);
        modalContent.appendChild(addButtonContainer);

        // Create modal actions
        const modalActions = document.createElement('div');
        modalActions.className = 'modal-actions';
        
        const cancelButton = document.createElement('button');
        cancelButton.className = 'btn btn-secondary';
        cancelButton.textContent = 'Cancel';
        cancelButton.addEventListener('click', () => {
            window.gmailTabs.closeModal();
        });
        
        const saveButton = document.createElement('button');
        saveButton.className = 'btn btn-primary';
        saveButton.textContent = 'Save Changes';
        saveButton.addEventListener('click', () => {
            window.gmailTabs.saveSettings();
        });
        
        modalActions.appendChild(cancelButton);
        modalActions.appendChild(saveButton);
        modalContent.appendChild(modalActions);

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

        // Clear existing content safely
        while (editor.firstChild) {
            editor.removeChild(editor.firstChild);
        }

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

        // Tab Name
        const nameLabel = document.createElement('label');
        nameLabel.textContent = 'Tab Name:';
        editor.appendChild(nameLabel);
        
        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'tab-name';
        nameInput.value = tab.name;
        nameInput.placeholder = 'Tab display name';
        editor.appendChild(nameInput);
        
        // Search Query
        const queryLabel = document.createElement('label');
        queryLabel.textContent = 'Search Query:';
        editor.appendChild(queryLabel);
        
        const queryTextarea = document.createElement('textarea');
        queryTextarea.className = 'tab-query';
        queryTextarea.placeholder = 'Gmail search query (e.g., has:nouserlabels -in:sent in:inbox)';
        queryTextarea.value = tab.query;
        editor.appendChild(queryTextarea);
        
        // Color
        const colorLabel = document.createElement('label');
        colorLabel.textContent = 'Color:';
        editor.appendChild(colorLabel);
        
        const colorInput = document.createElement('input');
        colorInput.type = 'color';
        colorInput.className = 'tab-color color-picker';
        colorInput.value = tab.color;
        editor.appendChild(colorInput);
        
        // Enabled checkbox
        const enabledLabel = document.createElement('label');
        const enabledCheckbox = document.createElement('input');
        enabledCheckbox.type = 'checkbox';
        enabledCheckbox.className = 'tab-enabled';
        enabledCheckbox.checked = tab.enabled;
        enabledLabel.appendChild(enabledCheckbox);
        enabledLabel.appendChild(document.createTextNode(' Enabled'));
        editor.appendChild(enabledLabel);
        
        // Actions
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'tab-editor-actions';
        
        const removeButton = document.createElement('button');
        removeButton.className = 'btn btn-danger';
        removeButton.textContent = 'Remove';
        removeButton.addEventListener('click', () => {
            window.gmailTabs.removeTab(index);
        });
        
        const testButton = document.createElement('button');
        testButton.className = 'btn btn-secondary';
        testButton.textContent = 'Test Query';
        testButton.addEventListener('click', () => {
            window.gmailTabs.testQuery(tab.query);
        });
        
        actionsDiv.appendChild(removeButton);
        actionsDiv.appendChild(testButton);
        editor.appendChild(actionsDiv);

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
            // Save style selection
            const styleSelect = document.getElementById('style-selector');
            if (styleSelect) {
                const selectedStyle = styleSelect.value;
                if (selectedStyle !== currentStyle) {
                    applyStyle(selectedStyle);
                }
            }

            // Save tab configurations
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
            
            // Re-inject tabs with new style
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
                    const tab = enabledTabs[tabIndex];
                    updateActiveTab(tab.id);
                    executeSearch(tab.query, tab.id);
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

    // Setup keyboard shortcuts
    setupKeyboardShortcuts();

    // Console logging for debugging
    console.log('Gmail Custom Search Tabs script loaded');
    console.log('Press Ctrl+Shift+T to open tab settings');
    console.log('Press Ctrl+Shift+[1-9] to quickly switch to tabs');

})();
