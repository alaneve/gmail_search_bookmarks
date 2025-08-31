# Gmail Search Tabs - Tampermonkey Version

A Tampermonkey script that adds custom search tabs to your Gmail inbox, providing quick access to commonly used search queries like unlabeled messages, LinkedIn emails, newsletters, and more.

## Features

- **Quick Search Tabs**: Pre-configured search queries for common email categories
- **Custom Tab Management**: Add, edit, remove, and reorder your search tabs
- **No Labels Tab**: Find emails without any labels (`has:nouserlabels -in:sent in:inbox`)
- **Category Tabs**: LinkedIn, Newsletters, Recent Orders, and more
- **Color Coding**: Customize the color of each tab for visual organization
- **Keyboard Shortcuts**: Quickly access tabs and settings with keyboard shortcuts
- **Persistent Storage**: Your custom tabs are saved between sessions
- **Gmail-like Design**: UI that integrates naturally with Gmail's interface

## Search Queries Included by Default

1. **Inbox** - `in:inbox` - All inbox messages
2. **No Labels** - `has:nouserlabels -in:sent in:inbox` - Unlabeled inbox messages
3. **LinkedIn** - `from:linkedin.com OR from:*@linkedin.com in:inbox` - LinkedIn messages
4. **Newsletters** - `category:updates OR category:promotions in:inbox` - Newsletter and promotional emails
5. **Recent Orders** - `subject:(order OR receipt OR purchase OR "order confirmation") in:inbox` - Purchase confirmations
6. **Merrill Lynch** - `from:*merrilllynch.com OR from:*ml.com OR subject:"merrill lynch" in:inbox` - Financial emails

## Installation

### Prerequisites

1. Google Chrome, Firefox, Edge, or any browser that supports Tampermonkey
2. [Tampermonkey](https://www.tampermonkey.net/) browser extension installed

### Installation Steps

1. **Install Tampermonkey** from the [official website](https://www.tampermonkey.net/) or your browser's extension store
2. **Click on the Tampermonkey icon** in your browser and select "Create a new script..."
3. **Delete any existing code** in the editor
4. **Copy and paste** the entire contents of `gmail_tabs.js` into the editor
5. **Save the script** by pressing Ctrl+S or clicking File > Save
6. **Refresh Gmail** to see the new tabs

## Usage

### Basic Usage

1. **Open Gmail** in your browser
2. **Notice the new tabs** that appear next to the standard Gmail tabs
3. **Click on any tab** to filter your inbox with that search query
4. **Use the "⚙️ Manage Tabs" button** to add, edit, or remove tabs

### Managing Your Tabs

1. **Click the "⚙️ Manage Tabs" button** to open the settings modal
2. **Add a new tab** with the "+ Add New Tab" button
3. **Edit existing tabs** by changing the name, query, color, or enabled status
4. **Remove tabs** with the "Remove" button
5. **Test search queries** with the "Test Query" button
6. **Save your changes** with the "Save Changes" button

### Keyboard Shortcuts

- **Ctrl+Shift+T**: Open the tab management modal
- **Ctrl+Shift+[1-9]**: Quickly switch to tabs 1-9

## Customization

### Creating Effective Gmail Search Queries

Here are some useful Gmail search operators to create your own tabs:

- `from:example.com` - Messages from a specific domain
- `to:example.com` - Messages sent to a specific domain
- `subject:"keyword"` - Messages with keyword in subject
- `has:attachment` - Messages with attachments
- `filename:pdf` - Messages with PDF attachments
- `is:unread` - Unread messages
- `is:starred` - Starred messages
- `after:2023/01/01` - Messages after a specific date
- `older_than:7d` - Messages older than 7 days
- `larger:10M` - Messages larger than 10MB
- `category:primary` - Messages in the Primary category
- `-in:trash -in:spam` - Exclude trash and spam

Combine these with Boolean operators (`OR`, `AND`) and parentheses for complex queries.

### Tab Color Customization

Each tab can have its own color to help visually organize your email categories. Simply choose a color from the color picker in the tab editor.

## Troubleshooting

### Tabs Not Appearing

1. Make sure Tampermonkey is enabled
2. Refresh Gmail completely (Ctrl+F5)
3. Check the browser console for errors
4. Try disabling other Gmail-related extensions that might conflict

### Search Not Working

1. Verify your search query syntax is correct
2. Test the search manually in Gmail's search box
3. Some complex queries might need to be simplified

### Settings Not Saving

1. Make sure your browser allows local storage
2. Check if you're in incognito/private mode (which may limit storage)
3. Clear browser cache and try again

## Technical Details

### How It Works

The script uses MutationObserver to detect when Gmail's interface is loaded and then injects custom tabs next to Gmail's native tabs. It stores your tab configurations using Tampermonkey's storage API (`GM_setValue`/`GM_getValue`).

When you click a tab, it executes the search by updating the URL hash and programmatically triggering Gmail's search functionality.

### Files

- `gmail_tabs.js` - The main Tampermonkey script that handles everything

## Compatibility

Tested and working with:

- Google Chrome (latest)
- Firefox (latest)
- Microsoft Edge (latest)
- Gmail's standard view

Might require adjustments for:
- Gmail's basic HTML view
- Older browser versions
- Some Gmail labs features

## Privacy & Security

This script:
- Runs entirely in your browser
- Does not send data to any external servers
- Only accesses your Gmail interface, not your actual emails
- Stores settings locally in your browser

## Advanced Usage

### Exporting/Importing Tab Configurations

You can manually export your tab configuration by running this in the browser console on Gmail:
```javascript
console.log(JSON.stringify(JSON.parse(localStorage.getItem('gmail_custom_tabs')), null, 2));
```

To import a configuration, modify the `DEFAULT_TABS` array in the script.

### Creating Conditional Tabs

You can create tabs that only show certain types of emails by using advanced Gmail search operators:

- **Work Emails**: `from:*@yourcompany.com OR to:*@yourcompany.com`
- **Personal Emails**: `-from:*@yourcompany.com -category:promotions -category:updates`
- **This Week**: `newer_than:7d in:inbox`
- **Large Files**: `has:attachment larger:5M in:inbox`

## License

This project is open source. Feel free to modify and adapt it to your needs.
