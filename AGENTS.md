# AGENTS.md

This file provides structured instructions for AI coding agents working with the Gmail Custom Search Tabs userscript project. It complements the human-facing README.md with machine-parseable guidelines for development workflows, testing, and code standards.

## Introduction & Purpose

This project is a **Tampermonkey userscript** that enhances Gmail's interface by adding customizable search tabs. AI agents working on this project should understand:

- **Single-file architecture**: All functionality is contained in `gmail_tabs.js`
- **Browser userscript environment**: Runs in Gmail's DOM context with Tampermonkey APIs
- **No build process**: Direct JavaScript execution, no compilation required
- **Client-side only**: No server components or external dependencies

## Project Overview & Architecture Notes

### Core Components

```javascript
gmail_tabs.js
├── Configuration Objects
│   ├── CONFIG - Centralized constants (selectors, timing, storage keys)
│   ├── DEFAULT_TABS - Pre-configured search tab examples
│   └── STYLE_OPTIONS - 5 visual themes with CSS definitions
├── State Management
│   ├── customTabs - Persistent tab configurations
│   ├── modalTabs - Temporary state for modal editing
│   ├── currentStyle - Active style setting
│   └── modalStyle - Temporary style for preview
├── Utility Modules
│   ├── DOM - Element creation and manipulation helpers
│   ├── Storage - Tampermonkey storage abstraction
│   └── GmailUtils - Gmail interface detection methods
├── Core Functions
│   ├── findTabsContainer() - Gmail DOM element detection
│   ├── injectCustomTabs() - Tab injection and rendering
│   ├── executeSearch() - Gmail search execution
│   ├── updateActiveTab() - Tab state management
│   ├── applyStyle() - Permanent style application
│   └── applyStyleTemporary() - Preview-only style application
├── UI Components
│   ├── createSettingsModal() - Main settings interface
│   ├── createTabEditor() - Individual tab configuration UI
│   ├── initializeModalState() - Modal state initialization
│   └── populateTabsEditor() - Modal content population
└── Event Handling
    ├── MutationObserver - Gmail interface change detection
    ├── Keyboard shortcuts - Ctrl+Alt+Shift+T, Ctrl+Alt+Shift+[1-9]
    └── URL change listeners - Tab highlighting logic
```

### Design Patterns

- **Modular utilities**: Functionality grouped into logical objects (DOM, Storage, etc.)
- **Component-based UI**: Reusable functions for creating modal and form elements
- **Configuration-driven**: Centralized CONFIG object for maintainability
- **Temporary state management**: Modal operations use temporary state (modalTabs, modalStyle) to enable safe cancellation
- **Fallback detection**: Multiple methods for finding Gmail's interface elements
- **Event-driven updates**: Observers and listeners for reactive behavior

### Key Constraints

- **Gmail's dynamic DOM**: Interface elements can change; requires robust detection
- **Tampermonkey sandbox**: Limited to GM_* APIs for persistence
- **Cross-browser compatibility**: Must work in Chrome, Firefox, Safari, Edge
- **Performance**: Minimal impact on Gmail's loading and responsiveness

## Setup & Build Commands

### Environment Setup

```bash
# No build tools required - direct JavaScript execution
# Ensure you have a modern browser with Tampermonkey installed

# Development setup
git clone <repository-url>
cd gmail_tabs

# No npm install or build commands needed
# Edit gmail_tabs.js directly
```

### Development Workflow

```bash
# 1. Make changes to gmail_tabs.js
# 2. Copy updated content to Tampermonkey
# 3. Reload Gmail to test changes
# 4. Check browser console for debug output
```

### Testing in Browser

```bash
# Open browser console (F12) and look for:
# "Gmail Custom Search Tabs script loaded"
# "Press Ctrl+Alt+Shift+T to open tab settings"
# "Press Ctrl+Alt+Shift+[1-9] to quickly switch to tabs"

# Test keyboard shortcuts:
# Ctrl+Alt+Shift+T - Opens settings modal
# Ctrl+Alt+Shift+1-9 - Activates corresponding tab
```

## Testing Instructions & CI/CD Expectations

### Manual Testing Protocol

Since this is a userscript with DOM manipulation in a live Gmail environment, testing is primarily manual:

```bash
# Core Functionality Tests
1. Script loads without errors (check console)
2. Tabs appear in Gmail sidebar
3. Settings modal opens (Ctrl+Shift+T)
4. Tab creation/editing works
5. Search execution functions correctly
6. Tab highlighting responds to navigation
7. Style switching works (all 5 styles)
8. Style preview works without permanent changes
9. Cancel functionality preserves original state
10. Keyboard shortcuts respond correctly

# Cross-Browser Testing
- Chrome with Tampermonkey
- Firefox with Tampermonkey/Greasemonkey
- Edge with Tampermonkey
- Safari with Tampermonkey

# Gmail Interface Testing
- Standard Gmail interface
- Gmail with multiple accounts
- Gmail with custom themes
- Gmail in different languages (if applicable)
```

### Error Monitoring

```javascript
// Check browser console for these expected logs:
console.log('Gmail Custom Search Tabs script loaded');
console.log('populateTabsEditor called, customTabs:', customTabs);
console.log('tabs-editor element found:', !!editor);

// Watch for JavaScript errors related to:
// - DOM element not found
// - Tampermonkey API failures  
// - Gmail interface changes
```

### CI/CD Notes

- **No automated CI/CD**: Manual testing required due to userscript nature
- **Version management**: Update version number in userscript header for releases
- **Distribution**: Direct file sharing or GitHub releases

## Code Style & Linting Rules

### JavaScript Style Guidelines

```javascript
// Use modern JavaScript features consistently
const CONFIG = { /* ... */ };  // Prefer const/let over var
const functionName = () => {};  // Arrow functions for utilities
function publicFunction() {}    // Named functions for main logic

// DOM manipulation patterns
const element = DOM.createElement('div', 'class-name', 'text-content');
const button = DOM.createButton('btn btn-primary', 'Save', handleSave);

// Event handler patterns
element.addEventListener('click', () => {
    // Inline for simple actions
});

function handleComplexAction(event) {
    // Named functions for complex logic
}
```

### Naming Conventions

```javascript
// Constants: SCREAMING_SNAKE_CASE
const CONFIG = {};
const DEFAULT_TABS = [];

// Objects/Modules: PascalCase
const DOM = {};
const ModalComponents = {};

// Functions: camelCase
function findTabsContainer() {}
function populateTabsEditor() {}

// Variables: camelCase
let customTabs = [];
let isInitialized = false;

// CSS Classes: kebab-case
.custom-gmail-tabs
.tab-editor-actions
.btn-primary
```

### Code Organization

```javascript
// File structure order:
1. Userscript header metadata
2. IIFE wrapper with 'use strict'
3. Constants and configuration objects
4. State variables
5. Utility objects and functions
6. Core functionality functions
7. UI component builders
8. Event handlers and initialization
9. Cleanup and initialization calls
```

### Documentation Standards

```javascript
// Function documentation
/**
 * Finds Gmail's tabs container using multiple detection methods
 * @returns {Element|null} The container element or null if not found
 */
function findTabsContainer() {}

// Complex logic comments
// Gmail Detection Utilities - tries multiple selectors due to Gmail's dynamic nature
const GmailUtils = {
    // Check if element contains Gmail tab indicators like "Inbox", "Sent", etc.
    hasGmailTabIndicators(element) {}
};
```

## Commit & Pull Request Conventions

### Branch Naming

```bash
# Feature branches
feature/drag-drop-reordering
feature/import-export-config
feature/mobile-responsive

# Bug fixes
fix/tab-highlighting-issue
fix/modal-popup-timing
fix/gmail-detection-fallback

# Refactoring
refactor/modularize-components
refactor/improve-error-handling
refactor/optimize-observers
```

### Commit Messages

```bash
# Format: <type>(<scope>): <description>
feat(ui): add drag-and-drop tab reordering
fix(detection): improve Gmail tabs container detection
refactor(modal): break down createSettingsModal into components
docs(readme): add Gmail search syntax examples
style(css): improve button hover states and transitions

# Types: feat, fix, refactor, docs, style, test, chore
# Scopes: ui, detection, modal, storage, styles, shortcuts
```

### Pull Request Requirements

```markdown
## PR Checklist
- [ ] Manually tested in Gmail (Chrome + Firefox minimum)
- [ ] No JavaScript console errors
- [ ] All existing functionality preserved
- [ ] New features documented in README.md
- [ ] Code follows established patterns and style
- [ ] Userscript version number updated (if applicable)

## Testing Evidence
- Browser(s) tested: Chrome, Firefox
- Gmail account types: Personal, Workspace
- Screenshots/recordings: (if UI changes)
```

## Security Considerations & Dependency Policies

### Security Practices

```javascript
// Safe DOM manipulation patterns
// ✅ Good: Use textContent for user input
element.textContent = userInput;

// ❌ Avoid: innerHTML with user content
element.innerHTML = userInput; // XSS risk

// ✅ Good: Validate and sanitize search queries
const query = userInput.trim();
if (query.length > 500) return; // Reasonable limits

// ✅ Good: Use proper event handlers
element.addEventListener('click', handler);

// ❌ Avoid: Inline event handlers
element.onclick = `dangerous(${userInput})`;
```

### Tampermonkey API Usage

```javascript
// Approved GM_ functions
GM_setValue(key, value)    // ✅ For storing user preferences
GM_getValue(key, default)  // ✅ For loading user preferences  
GM_addStyle(css)          // ✅ For injecting CSS styles

// Restricted patterns
eval()                    // ❌ Never use eval with user input
Function()                // ❌ Avoid dynamic function creation
document.write()          // ❌ Can break Gmail's interface
```

### Dependency Policy

- **Zero external dependencies**: All functionality must be vanilla JavaScript
- **No CDN resources**: No external scripts, stylesheets, or fonts
- **Tampermonkey only**: Only use Tampermonkey/Greasemonkey APIs for persistence
- **Browser APIs**: Standard Web APIs are acceptable (localStorage, fetch, etc.)

### Data Handling

```javascript
// Safe data patterns
const tabs = JSON.parse(GM_getValue('tabs', '[]')); // ✅ Safe JSON parsing
const sanitized = userInput.replace(/[<>]/g, '');   // ✅ Basic sanitization

// Unsafe patterns to avoid
eval(`const tabs = ${userStoredCode}`);             // ❌ Code injection risk
element.innerHTML = `<div>${userInput}</div>`;      // ❌ XSS potential
```

## Additional Notes

### Gmail Interface Compatibility

```javascript
// Gmail's DOM is highly dynamic - always use fallback detection
const selectors = [
    'div[role="tablist"]',    // Standard selector
    '.aKh', '.ar9', '.amn',   // Gmail's internal classes
    // ... additional fallbacks
];

// Graceful degradation patterns
const element = findElementWithFallbacks(selectors);
if (!element) {
    console.warn('Gmail interface not detected, retrying...');
    return; // Fail gracefully
}
```

### Performance Considerations

```javascript
// Efficient DOM operations
const fragment = document.createDocumentFragment();
tabs.forEach(tab => fragment.appendChild(createTab(tab)));
container.appendChild(fragment); // Single DOM update

// Debounced observers
const debouncedUpdate = debounce(updateTabs, 100);
observer.observe(document.body, { childList: true, subtree: true });
```

### Debugging Helpers

```javascript
// Always include debug output for complex operations
console.log('Gmail Custom Search Tabs script loaded');
console.log('populateTabsEditor called, customTabs:', customTabs);

// Use descriptive error messages
if (!tabsContainer) {
    console.warn('Could not find Gmail tabs container. Gmail may still be loading.');
    return;
}
```

### Browser Compatibility

```javascript
// Use modern JavaScript features with fallbacks where needed
// ✅ Safe: const, let, arrow functions, template literals
const query = `search: ${term}`;

// ✅ Safe: Array methods
const enabledTabs = tabs.filter(tab => tab.enabled);

// ⚠️ Check support: CSS features
// backdrop-filter requires newer browsers
backdrop-filter: blur(2px); // Graceful degradation in CSS
```

### Extension Integration

```javascript
// Tampermonkey-specific considerations
// @match directive: https://mail.google.com/*
// @grant permissions: GM_setValue, GM_getValue, GM_addStyle
// @run-at: document-end (after DOM construction)

// Clean global namespace usage
window.gmailTabs = {
    // Only expose necessary functions globally
    addNewTab: function() {},
    removeTab: function() {},
    // ... other modal interaction methods
};
```

## Maintaining This File

### When to Update AGENTS.md

- **Architecture changes**: New utility objects, major refactoring, state management updates
- **New testing procedures**: Additional browsers, testing steps, modal interaction testing
- **Security updates**: New restrictions, API changes
- **Development workflow changes**: New tools, different procedures
- **Style guide updates**: Coding conventions, naming changes
- **UI/UX improvements**: Modal behavior changes, user interaction patterns

### Update Process

1. **Review changes** against current AGENTS.md content
2. **Update relevant sections** with new information
3. **Test instructions** to ensure they're still accurate
4. **Commit with descriptive message**: `docs(agents): update X section for Y changes`

### Validation

```bash
# Ensure AGENTS.md stays synchronized with:
- README.md (user-facing documentation)
- gmail_tabs.js (actual implementation)
- Current development practices
- Security and performance requirements
```

---

*This AGENTS.md file should be updated whenever project workflows, architecture, or development practices change to ensure AI agents have accurate, current information for effective collaboration.*
