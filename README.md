# Gmail Custom Search Tabs

A powerful userscript that adds customizable search tabs to your Gmail inbox, allowing you to create persistent shortcuts to your most important email searches.

## 🚀 Features

- **Custom Search Tabs**: Create persistent tabs for any Gmail search query
- **5 Beautiful Styles**: Choose from Minimal, Gmail Native, Horizontal, Pill, and Sidebar styles
- **Visual Customization**: Set custom colors for each tab to match your workflow
- **Keyboard Shortcuts**: Quick access with Ctrl+Alt+Shift+[1-9] for tabs and Ctrl+Alt+Shift+T for settings
- **Live Preview**: Test your search queries and preview style changes directly from the settings modal
- **Smart Tab Highlighting**: Automatically highlights the active tab based on current search
- **Easy Management**: Intuitive settings interface with consistent styling and safe state management
- **Persistent Storage**: Your settings are saved and restored across browser sessions

## 📋 Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Default Tabs](#default-tabs)
- [Creating Custom Tabs](#creating-custom-tabs)
- [Gmail Search Syntax](#gmail-search-syntax)
- [Tab Styles](#tab-styles)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Troubleshooting](#troubleshooting)
- [Advanced Usage](#advanced-usage)
- [Contributing](#contributing)

## 🛠 Installation

### Prerequisites

You'll need a userscript manager extension installed in your browser:

- **Chrome/Edge**: [Tampermonkey](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
- **Firefox**: [Tampermonkey](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/) or [Greasemonkey](https://addons.mozilla.org/en-US/firefox/addon/greasemonkey/)
- **Safari**: [Tampermonkey](https://apps.apple.com/us/app/tampermonkey/id1482490089)

### Installation Steps

1. **Install Tampermonkey** from your browser's extension store
2. **Download the script**: 
   - Visit the [gmail_tabs.js](gmail_tabs.js) file in this repository
   - Click "Raw" to view the source code
   - Copy the entire contents
3. **Install in Tampermonkey**:
   - Click the Tampermonkey extension icon
   - Select "Create a new script"
   - Replace the default content with the copied script
   - Press Ctrl+S to save
4. **Reload Gmail** and you're ready to go!

## 🚀 Quick Start

1. **Open Gmail** in your browser
2. **Look for the new tabs** in your left sidebar below the default Gmail tabs
3. **Open settings** by:
   - Clicking "⚙️ Manage Saved Searches" at the bottom of the custom tabs
   - Or pressing **Ctrl+Alt+Shift+T**
4. **Customize your tabs** using the intuitive settings interface
5. **Save your changes** and start using your custom search tabs!

## 📂 Default Tabs

The script comes with 6 pre-configured tabs that demonstrate common Gmail workflows:

| Tab | Purpose | Search Query |
|-----|---------|-------------|
| **Inbox** | Standard inbox view | `in:inbox` |
| **has:nouserlabels** | Emails without any labels | `has:nouserlabels -in:sent in:inbox` |
| **LinkedIn** | LinkedIn notifications | `label:junk-mail-linkedin` |
| **Newsletters** | Newsletter emails | `in:inbox label:newsletters` |
| **Recent Orders** | Recent purchase confirmations | `(label:order-details OR label:receipts) newer_than:14d in:inbox` |
| **Merrill Lynch** | Bank statements and notifications | `label:banks-merrill-lynch in:inbox` |

*Note: The default tabs use example labels that may not exist in your Gmail. Customize them to match your actual labels and workflow.*

## ✨ Creating Custom Tabs

### Using the Settings Interface

1. **Open Settings**: Press `Ctrl+Alt+Shift+T` or click the settings button
2. **Add New Tab**: Click "+ Add New Tab" in the dashed box
3. **Configure Your Tab**:
   - **Tab Name**: Display name (e.g., "Important", "Work", "Family")
   - **Search Query**: Gmail search syntax (see examples below)
   - **Color**: Choose a color to visually distinguish the tab
   - **Enabled**: Toggle to show/hide the tab
4. **Preview Changes**: Use "Preview Style" to test different tab styles
5. **Test Your Query**: Click "Test Query" to preview search results
6. **Save**: Click "Save Changes" to apply your settings

### Pro Tips

- **Start Simple**: Begin with basic queries like `label:important` or `from:boss@company.com`
- **Use Colors Strategically**: Choose colors that match your mental model (red for urgent, green for money, blue for work)
- **Preview Styles**: Use "Preview Style" to try different visual themes before committing
- **Test Before Saving**: Always test your queries to ensure they return expected results
- **Combine Operators**: Use AND, OR, and NOT to create sophisticated filters

## 📚 Gmail Search Syntax

### Basic Operators

| Operator | Example | Description |
|----------|---------|-------------|
| `from:` | `from:john@example.com` | Emails from specific sender |
| `to:` | `to:me@company.com` | Emails sent to specific address |
| `subject:` | `subject:meeting` | Emails with word in subject |
| `label:` | `label:important` | Emails with specific label |
| `has:` | `has:attachment` | Emails with attachments |
| `in:` | `in:inbox` | Emails in specific folder |

### Advanced Operators

| Operator | Example | Description |
|----------|---------|-------------|
| `newer_than:` | `newer_than:7d` | Emails newer than 7 days |
| `older_than:` | `older_than:1m` | Emails older than 1 month |
| `has:nouserlabels` | `has:nouserlabels` | Emails without any labels |
| `is:unread` | `is:unread` | Unread emails only |
| `is:starred` | `is:starred` | Starred emails only |
| `size:` | `size:10M` | Emails larger than 10MB |

### Combining Operators

```
# Work emails from last week
from:company.com newer_than:7d

# Important unread emails
label:important is:unread

# Large attachments not in sent folder
has:attachment size:5M -in:sent

# Recent orders or receipts
(label:orders OR label:receipts) newer_than:30d

# Emails without labels (inbox zero helper)
has:nouserlabels -in:sent in:inbox
```

## 🎨 Tab Styles

Choose from 5 professionally designed styles:

### 1. **Minimal & Compact** (Default)
- Clean design with subtle color accents
- Space-efficient vertical layout
- Color indicators on the left border

### 2. **Gmail Native**
- Perfectly matches Gmail's built-in interface
- Uses Gmail's exact styling and colors
- Seamless integration

### 3. **Horizontal Compact**
- Two tabs per row to save vertical space
- Grid-based layout
- Ideal for users with many tabs

### 4. **Pill Style**
- Ultra-compact pill-shaped buttons
- Color backgrounds for active tabs
- Modern, playful appearance

### 5. **Sidebar List**
- Matches Gmail's label list style perfectly
- Left-aligned with color indicators
- Familiar Gmail-style hover effects

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Alt+Shift+T` | Open/close settings modal |
| `Ctrl+Alt+Shift+1` | Activate first custom tab |
| `Ctrl+Alt+Shift+2` | Activate second custom tab |
| `Ctrl+Alt+Shift+...` | Activate corresponding tab (up to 9) |

*Note: Shortcuts work globally in Gmail and will switch to the corresponding enabled tab.*

## 🔧 Troubleshooting

### Common Issues

**Problem**: Tabs don't appear in Gmail
- **Solution**: Refresh the page and wait a few seconds for Gmail to fully load
- **Check**: Open browser console (F12) and look for "Gmail Custom Search Tabs script loaded"

**Problem**: Settings modal won't open
- **Solution**: Ensure Tampermonkey is enabled and the script is active
- **Check**: Try pressing `Ctrl+Alt+Shift+T` or look for the "⚙️ Manage Saved Searches" button

**Problem**: Search queries don't work
- **Solution**: Test queries manually in Gmail's search box first
- **Check**: Ensure you're using valid Gmail search syntax

**Problem**: Tabs appear in wrong location
- **Solution**: Gmail's interface varies; the script tries multiple detection methods
- **Fallback**: The script will attempt to find the best location automatically

### Debug Information

Open your browser's console (F12) to see helpful debug information:

```
Gmail Custom Search Tabs script loaded
Press Ctrl+Alt+Shift+T to open tab settings
Press Ctrl+Alt+Shift+[1-9] to quickly switch to tabs
```

## 🏗 Advanced Usage

### Custom Label Workflows

Create sophisticated email management systems:

```javascript
// Project-based tabs
{ name: "Project Alpha", query: "label:project-alpha OR subject:alpha" }
{ name: "Project Beta", query: "label:project-beta OR from:beta-team@company.com" }

// Priority-based tabs
{ name: "Urgent Today", query: "is:unread (is:important OR label:urgent) newer_than:1d" }
{ name: "This Week", query: "is:unread newer_than:7d -label:newsletters" }

// Sender-based tabs
{ name: "Boss", query: "from:boss@company.com OR from:ceo@company.com" }
{ name: "Team", query: "from:team-list@company.com" }
```

### Integration with Gmail Labels

For best results, set up Gmail labels first:

1. **Create labels** in Gmail for different categories
2. **Set up filters** to automatically apply labels
3. **Create tabs** that search for those labels
4. **Use combinations** of labels for sophisticated workflows

### Performance Tips

- **Limit tab count**: Keep under 10 tabs for optimal performance
- **Use specific queries**: More specific searches load faster
- **Enable only needed tabs**: Disable tabs you don't actively use
- **Regular cleanup**: Remove or update outdated search queries

## 🔒 Privacy & Security

- **Local Storage**: All settings are stored locally in your browser
- **No External Requests**: The script only interacts with Gmail's interface
- **No Data Collection**: No personal information is sent anywhere
- **Open Source**: Full source code is available for review

## 🤝 Contributing

### Code Structure

```
gmail_tabs.js
├── Configuration (CONFIG, DEFAULT_TABS, STYLE_OPTIONS)
├── Utilities (DOM, Storage, GmailUtils)
├── Core Functions (inject, search, update)
├── UI Components (Modal, TabEditor)
└── Event Handling (shortcuts, observers)
```

### Making Changes

1. **Fork the repository**
2. **Make your changes** to `gmail_tabs.js`
3. **Test thoroughly** in Gmail
4. **Submit a pull request** with description of changes


## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

*Have questions or suggestions? Open an issue or contribute to make this script even better!*
