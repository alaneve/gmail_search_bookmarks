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
            BACKUP_INIT_DELAY: 3000
        },
        SELECTORS: {
            GMAIL_TABS: [
                'div[data-tooltip="Inbox"]'
            ]
        },
        DEFAULT_COLOR: '#1a73e8'
    };

    // State
    let customTabs = [];
    let isInitialized = false;
    let observer = null;
    let currentStyle = 'minimal';
    let lastClickedTabId = null;
    let modalTabs = []; // Temporary state for modal editing
    let modalStyle = ''; // Temporary style for modal preview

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
            border: 1px solid #e8eaed;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 20px;
            background-color: #ffffff;
            box-shadow: 0 1px 3px rgba(60, 64, 67, 0.1);
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .tab-editor:hover {
            border-color: #dadce0;
            box-shadow: 0 2px 6px rgba(60, 64, 67, 0.15);
        }

        .tab-editor-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 16px;
            padding-bottom: 12px;
            border-bottom: 1px solid #f1f3f4;
            gap: 12px;
        }

        .tab-editor-title {
            font-size: 16px;
            font-weight: 500;
            color: #202124;
            margin: 0;
            background: transparent;
            border: none;
            outline: none;
            flex: 1;
            padding: 4px 8px;
            border-radius: 6px;
            transition: background-color 0.2s ease;
        }

        .tab-editor-title:hover {
            background-color: #f8f9fa;
        }

        .tab-editor-title:focus {
            background-color: #ffffff;
            box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.1);
        }

        .tab-editor-header-controls {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .tab-editor-form {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }

        .tab-editor-main {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .tab-editor input[type="text"], .tab-editor textarea {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid #dadce0;
            border-radius: 8px;
            font-size: 14px;
            font-family: inherit;
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
            box-sizing: border-box;
            background-color: #ffffff;
        }

        .tab-editor input[type="text"]:focus, .tab-editor textarea:focus {
            outline: none;
            border-color: #1a73e8;
            box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.1);
        }

        .tab-editor textarea {
            resize: vertical;
            min-height: 80px;
            font-family: 'Roboto Mono', monospace;
            line-height: 1.4;
        }

        .tab-editor label {
            display: block;
            margin-bottom: 6px;
            font-weight: 500;
            color: #3c4043;
            font-size: 13px;
            letter-spacing: 0.25px;
        }

        .form-group {
            display: flex;
            flex-direction: column;
        }

        .color-section {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .enabled-section {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 12px;
            background-color: #f8f9fa;
            border-radius: 8px;
            border: 1px solid #e8eaed;
        }

        .enabled-section input[type="checkbox"] {
            width: 16px;
            height: 16px;
            margin: 0;
        }

        .enabled-section label {
            margin: 0;
            font-size: 14px;
            cursor: pointer;
        }

        .tab-editor-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            margin-top: 16px;
            padding-top: 16px;
            border-top: 1px solid #f1f3f4;
        }

        .tab-editor-footer-left {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .tab-editor-footer-right {
            display: flex;
            gap: 24px;
        }

        .gmail-tabs-modal .btn {
            padding: 8px 16px !important;
            border: none !important;
            border-radius: 4px !important;
            cursor: pointer !important;
            font-size: 14px !important;
            font-weight: 500 !important;
            background-image: none !important;
            background-repeat: no-repeat !important;
            text-decoration: none !important;
            display: inline-block !important;
            text-align: center !important;
            vertical-align: middle !important;
            white-space: nowrap !important;
            user-select: none !important;
            font-family: 'Google Sans', 'Helvetica Neue', Arial, sans-serif !important;
            line-height: 1 !important;
            min-width: auto !important;
            box-shadow: none !important;
            outline: none !important;
            position: relative !important;
        }

        .gmail-tabs-modal .btn::before,
        .gmail-tabs-modal .btn::after {
            display: none !important;
            content: none !important;
        }

        .gmail-tabs-modal .btn-primary {
            background-color: #1a73e8 !important;
            color: white !important;
            border: 1px solid #1a73e8 !important;
        }

        .gmail-tabs-modal .btn-secondary {
            background-color: #f8f9fa !important;
            color: #5f6368 !important;
            border: 1px solid #dadce0 !important;
        }

        .gmail-tabs-modal .btn-danger {
            background-color: #d93025 !important;
            color: white !important;
            border: 1px solid #d93025 !important;
        }

        .gmail-tabs-modal .btn:hover {
            opacity: 0.9 !important;
            transform: none !important;
            box-shadow: none !important;
        }

        .modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 24px;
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

    // Apply style temporarily (for preview, without saving)
    function applyStyleTemporary(styleKey) {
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

        // Don't save to storage - this is just for preview
    }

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
        findBySelectors() {
            // Use the reliable data-tooltip selector
            for (const selector of CONFIG.SELECTORS.GMAIL_TABS) {
                const element = document.querySelector(selector);
                if (element) {
                    return element;
                }
            }
            return null;
        }
    };

    // Find Gmail's tabs container
    function findTabsContainer() {
        return GmailUtils.findBySelectors();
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

        // Flag that we're programmatically changing the URL
        window.gmailTabsProgrammaticNavigation = true;

        // Update URL and trigger Gmail navigation
        window.history.pushState({}, '', newUrl);

        // Trigger Gmail's internal navigation
        const searchInput = document.querySelector('input[name="q"], input[aria-label*="Search"]');
        if (searchInput) {
            searchInput.value = query;
            searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13 }));
        }

        // Clear the flag after a short delay
        setTimeout(() => {
            window.gmailTabsProgrammaticNavigation = false;
        }, 200);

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
                if (!window.gmailTabsProgrammaticNavigation) {
                    lastClickedTabId = null;
                }
                setTimeout(updateActiveTab, 100);
            }
        });

        urlObserver.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Also listen for popstate events (browser back/forward)
        window.addEventListener('popstate', () => {
            updateActiveTab();
        });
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
        styleSection.className = 'tab-editor';
        styleSection.style.marginBottom = '20px';

        // Header
        const styleHeader = document.createElement('div');
        styleHeader.className = 'tab-editor-header';

        const styleTitle = document.createElement('h3');
        styleTitle.className = 'tab-editor-title';
        styleTitle.textContent = 'Tab Style Settings';
        styleTitle.style.cursor = 'default';
        styleTitle.style.padding = '0';
        styleHeader.appendChild(styleTitle);
        styleSection.appendChild(styleHeader);

        // Form content
        const styleForm = document.createElement('div');
        styleForm.className = 'tab-editor-form';

        const styleMain = document.createElement('div');
        styleMain.className = 'tab-editor-main';

        // Style selector group
        const styleGroup = document.createElement('div');
        styleGroup.className = 'form-group';

        const styleLabel = document.createElement('label');
        styleLabel.textContent = 'Choose Tab Style';
        styleGroup.appendChild(styleLabel);

        const styleSelect = document.createElement('select');
        styleSelect.id = 'style-selector';
        styleSelect.style.width = '100%';
        styleSelect.style.padding = '12px 16px';
        styleSelect.style.border = '1px solid #dadce0';
        styleSelect.style.borderRadius = '8px';
        styleSelect.style.fontSize = '14px';
        styleSelect.style.fontFamily = 'inherit';
        styleSelect.style.backgroundColor = '#ffffff';
        styleSelect.style.transition = 'border-color 0.2s ease, box-shadow 0.2s ease';
        styleSelect.style.boxSizing = 'border-box';

        styleSelect.addEventListener('focus', () => {
            styleSelect.style.borderColor = '#1a73e8';
            styleSelect.style.boxShadow = '0 0 0 2px rgba(26, 115, 232, 0.1)';
        });

        styleSelect.addEventListener('blur', () => {
            styleSelect.style.borderColor = '#dadce0';
            styleSelect.style.boxShadow = 'none';
        });

        // Add style options
        Object.entries(STYLE_OPTIONS).forEach(([key, style]) => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = `${style.name} - ${style.description}`;
            option.selected = key === currentStyle;
            styleSelect.appendChild(option);
        });

        styleGroup.appendChild(styleSelect);
        styleMain.appendChild(styleGroup);
        styleForm.appendChild(styleMain);
        styleSection.appendChild(styleForm);

        // Footer with preview button
        const styleFooter = document.createElement('div');
        styleFooter.className = 'tab-editor-footer';

        const styleFooterLeft = document.createElement('div');
        styleFooterLeft.className = 'tab-editor-footer-left';
        // Empty left side for consistent layout

        const styleFooterRight = document.createElement('div');
        styleFooterRight.className = 'tab-editor-footer-right';

        const previewButton = document.createElement('button');
        previewButton.className = 'btn btn-secondary';
        previewButton.textContent = 'Preview Style';
        previewButton.addEventListener('click', () => {
            const selectedStyle = styleSelect.value;
            modalStyle = selectedStyle;
            applyStyleTemporary(selectedStyle);
            // Re-inject tabs to show new style
            setTimeout(injectCustomTabs, 100);
        });

        styleFooterRight.appendChild(previewButton);
        styleFooter.appendChild(styleFooterLeft);
        styleFooter.appendChild(styleFooterRight);
        styleSection.appendChild(styleFooter);
        modalContent.appendChild(styleSection);

        // Create tabs editor container
        const tabsEditor = document.createElement('div');
        tabsEditor.id = 'tabs-editor';
        modalContent.appendChild(tabsEditor);

        // Create add button container
        const addButtonContainer = document.createElement('div');
        addButtonContainer.style.margin = '16px 0';
        addButtonContainer.style.paddingLeft = '20px'; // Match tab-editor padding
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

        // Initialize modal state and populate existing tabs
        setTimeout(() => {
            initializeModalState();
            populateTabsEditor();
        }, 0);

        return modal;
    }

    // Initialize modal state with current tabs
    function initializeModalState() {
        modalTabs = JSON.parse(JSON.stringify(customTabs)); // Deep copy
        modalStyle = currentStyle; // Copy current style
    }

    // Populate tabs editor
    function populateTabsEditor() {
        const editor = document.getElementById('tabs-editor');
        if (!editor) return;

        // Clear existing content safely
        while (editor.firstChild) {
            editor.removeChild(editor.firstChild);
        }

        modalTabs.forEach((tab, index) => {
            const tabEditor = createTabEditor(tab, index);
            editor.appendChild(tabEditor);
        });
    }

    // Create tab editor
    function createTabEditor(tab, index) {
        const editor = document.createElement('div');
        editor.className = 'tab-editor';
        editor.dataset.index = index;

        // Header with editable tab name and color picker
        const header = document.createElement('div');
        header.className = 'tab-editor-header';

        // Editable tab name input
        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'tab-editor-title tab-name';
        nameInput.value = tab.name || 'New Tab';
        nameInput.placeholder = 'Enter tab name';
        header.appendChild(nameInput);

        // Header controls container
        const headerControls = document.createElement('div');
        headerControls.className = 'tab-editor-header-controls';

        // Color picker
        const colorInput = document.createElement('input');
        colorInput.type = 'color';
        colorInput.className = 'tab-color color-picker';
        colorInput.value = tab.color;
        headerControls.appendChild(colorInput);

        // Color hex display
        const colorHex = document.createElement('span');
        colorHex.textContent = tab.color;
        colorHex.style.fontFamily = 'monospace';
        colorHex.style.fontSize = '12px';
        colorHex.style.color = '#5f6368';
        colorHex.style.minWidth = '60px';

        // Update hex display when color changes
        colorInput.addEventListener('input', () => {
            colorHex.textContent = colorInput.value;
        });

        headerControls.appendChild(colorHex);
        header.appendChild(headerControls);
        editor.appendChild(header);

        // Form with simplified layout - only search query
        const form = document.createElement('div');
        form.className = 'tab-editor-form';

        const mainSection = document.createElement('div');
        mainSection.className = 'tab-editor-main';

        // Search Query Group
        const queryGroup = document.createElement('div');
        queryGroup.className = 'form-group';

        const queryLabel = document.createElement('label');
        queryLabel.textContent = 'Gmail Search Query';
        queryGroup.appendChild(queryLabel);

        const queryTextarea = document.createElement('textarea');
        queryTextarea.className = 'tab-query';
        queryTextarea.placeholder = 'e.g., has:nouserlabels -in:sent in:inbox';
        queryTextarea.value = tab.query;
        queryGroup.appendChild(queryTextarea);

        mainSection.appendChild(queryGroup);
        form.appendChild(mainSection);
        editor.appendChild(form);

        // Footer with enabled checkbox and buttons
        const footer = document.createElement('div');
        footer.className = 'tab-editor-footer';

        // Left side - enabled checkbox
        const footerLeft = document.createElement('div');
        footerLeft.className = 'tab-editor-footer-left';

        const enabledCheckbox = document.createElement('input');
        enabledCheckbox.type = 'checkbox';
        enabledCheckbox.className = 'tab-enabled';
        enabledCheckbox.id = `enabled-${index}`;
        enabledCheckbox.checked = tab.enabled;

        const enabledLabel = document.createElement('label');
        enabledLabel.textContent = 'Tab is enabled';
        enabledLabel.htmlFor = `enabled-${index}`;
        enabledLabel.style.margin = '0';
        enabledLabel.style.fontSize = '14px';
        enabledLabel.style.cursor = 'pointer';

        footerLeft.appendChild(enabledCheckbox);
        footerLeft.appendChild(enabledLabel);

        // Right side - action buttons
        const footerRight = document.createElement('div');
        footerRight.className = 'tab-editor-footer-right';

        const testButton = document.createElement('button');
        testButton.className = 'btn btn-secondary';
        testButton.textContent = 'Test Query';
        testButton.addEventListener('click', () => {
            window.gmailTabs.testQuery(queryTextarea.value);
        });

        const removeButton = document.createElement('button');
        removeButton.className = 'btn btn-danger';
        removeButton.textContent = 'Remove Tab';
        removeButton.addEventListener('click', () => {
            window.gmailTabs.removeTab(index);
        });

        footerRight.appendChild(testButton);
        footerRight.appendChild(removeButton);

        footer.appendChild(footerLeft);
        footer.appendChild(footerRight);
        editor.appendChild(footer);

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
            modalTabs.push(newTab);
            populateTabsEditor();
        },

        removeTab: function(index) {
            if (confirm('Are you sure you want to remove this tab?')) {
                modalTabs.splice(index, 1);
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
                modalStyle = selectedStyle;
                if (selectedStyle !== currentStyle) {
                    applyStyle(selectedStyle);
                }
            }

            // Save tab configurations - only select tab editors that have data-index
            const editors = document.querySelectorAll('.tab-editor[data-index]');
            const newTabs = [];

            editors.forEach((editor, index) => {
                const nameElement = editor.querySelector('.tab-name');
                const queryElement = editor.querySelector('.tab-query');
                const colorElement = editor.querySelector('.tab-color');
                const enabledElement = editor.querySelector('.tab-enabled');

                // Check if all elements exist before accessing their values
                if (nameElement && queryElement && colorElement && enabledElement) {
                    const name = nameElement.value.trim();
                    const query = queryElement.value.trim();
                    const color = colorElement.value;
                    const enabled = enabledElement.checked;

                    if (name && query) {
                        newTabs.push({
                            id: modalTabs[index]?.id || 'custom_' + Date.now(),
                            name: name,
                            query: query,
                            color: color,
                            enabled: enabled
                        });
                    }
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
        // Clear modal state
        modalTabs = [];
        
        // Restore original style if it was changed during preview
        if (modalStyle && modalStyle !== currentStyle) {
            applyStyle(currentStyle);
            setTimeout(injectCustomTabs, 100);
        }
        modalStyle = '';
    }

    // Setup keyboard shortcuts
    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+Alt+Shift+T to open settings
            if (e.ctrlKey && e.altKey && e.shiftKey && e.key === 'T') {
                e.preventDefault();
                showSettingsModal();
            }

            // Ctrl+Alt+Shift+Number to activate tab
            if (e.ctrlKey && e.altKey && e.shiftKey && e.key >= '1' && e.key <= '9') {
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

    // Single backup initialization in case Gmail loads slowly
    setTimeout(() => {
        // Only initialize if tabs haven't been injected yet
        const existingTabs = document.querySelector('.custom-gmail-tabs');
        if (!existingTabs) {
            init();
        }
    }, CONFIG.TIMING.BACKUP_INIT_DELAY);

    // Setup keyboard shortcuts
    setupKeyboardShortcuts();

    // Console logging for debugging
    console.log('Gmail Custom Search Tabs script loaded');
    console.log('Press Ctrl+Alt+Shift+T to open tab settings');
    console.log('Press Ctrl+Alt+Shift+[1-9] to quickly switch to tabs');

})();
