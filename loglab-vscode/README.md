# LogLab Helper for VS Code

Instantly analyze error logs and get solutions directly within VS Code using your own LogLab instance.

## Features

- **Analyze Selection**: Select any error log in your editor, run "LogLab: Analyze Selection", and get immediate AI analysis and solutions.
- **Custom Configuration**: Connects to your local or hosted LogLab instance.

## Requirements

- A running instance of LogLab (Localhost or Deployed).

## Extension Settings

This extension contributes the following settings:

* `loglab.apiUrl`: URL of the LogLab API (default: `http://localhost:3000/api/report`)
* `loglab.userId`: Your LogLab User ID (set via command or settings)

## Commands

* `LogLab: Analyze Selection` (`Cmd+Shift+L` on Mac, `Ctrl+Shift+L` on Windows/Linux): Sends selected text to LogLab for analysis.
* `LogLab: Set User ID`: configure your user ID to track error history.

## Known Issues

None.

## Release Notes

### 0.0.1

Initial release of LogLab Helper.

---

## **For Developers**

### **Installation**
1. Clone the repository.
2. Run `npm install` in the `loglab-vscode` folder.
3. Open VS Code in this folder (`code .`).
4. Press `F5` to start debugging.

### **Building for Production**
To generate a `.vsix` file for manual installation or publishing:

```bash
npm run package
npx vsce package
```

### **Publishing**
1. Create a publisher on [OpenVSX](https://open-vsx.org/) or [VS Code Marketplace](https://marketplace.visualstudio.com/).
2. Login via CLI:
   ```bash
   npx vsce login <publisher-id>
   ```
3. Publish:
   ```bash
   npx vsce publish
   ```
