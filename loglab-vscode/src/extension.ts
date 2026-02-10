import * as vscode from 'vscode';
import { v4 as uuidv4 } from 'uuid';
import { LogLabUriHandler } from './auth';

let diagnosticCollection: vscode.DiagnosticCollection;
let errorDebounceTimer: NodeJS.Timeout | undefined;

export function activate(context: vscode.ExtensionContext) {
    console.log('Congratulations, your extension "loglab-vscode" is now active!');

    // Register URI Handler
    const uriHandler = new LogLabUriHandler(context);
    context.subscriptions.push(vscode.window.registerUriHandler(uriHandler));

    // Command: Login
    let loginDisposable = vscode.commands.registerCommand('loglab.login', async () => {
        const config = vscode.workspace.getConfiguration('loglab');
        // Construct the login URL for the Web App
        // Assuming Web App is running on localhost:3000 for dev, but we should probably make this configurable or dynamic
        // For now, let's look for an environment variable or config, defaulting to localhost
        let webAppUrl = config.get<string>('webAppUrl') || 'https://loglab-ai.web.app';
        // Ensure accurate route
        const loginUrl = `${webAppUrl}/api/auth/vscode`;

        vscode.env.openExternal(vscode.Uri.parse(loginUrl));
    });

    let setUserIdDisposable = vscode.commands.registerCommand('loglab.setUserId', async () => {
        const input = await vscode.window.showInputBox({
            placeHolder: 'Enter your LogLab User ID',
            prompt: 'Get this from your LogLab dashboard'
        });

        if (input) {
            await vscode.workspace.getConfiguration('loglab').update('userId', input, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage(`LogLab User ID set to: ${input}`);
        }
    });

    let analyzeDisposable = vscode.commands.registerCommand('loglab.analyzeSelection', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active text editor found.');
            return;
        }

        const selection = editor.selection;
        const text = editor.document.getText(selection);

        if (!text.trim()) {
            vscode.window.showErrorMessage('Please select some error text to analyze.');
            return;
        }

        // Context: Get roughly 10 lines around the selection for context
        const startLine = Math.max(0, selection.start.line - 5);
        const endLine = Math.min(editor.document.lineCount - 1, selection.end.line + 5);
        const contextRange = new vscode.Range(startLine, 0, endLine, editor.document.lineAt(endLine).text.length);
        const contextText = editor.document.getText(contextRange);

        await reportError(text, "Selected from VS Code", contextText);
    });

    // Auto-Report Errors Listener
    context.subscriptions.push(vscode.languages.onDidChangeDiagnostics((event: vscode.DiagnosticChangeEvent) => {
        // Debounce to avoid spamming while typing
        if (errorDebounceTimer) {
            clearTimeout(errorDebounceTimer);
        }

        errorDebounceTimer = setTimeout(async () => {
            const uris = event.uris;
            for (const uri of uris) {
                // Only process file schemes
                if (uri.scheme !== 'file') continue;

                const diagnostics = vscode.languages.getDiagnostics(uri);
                const errors = diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Error);

                if (errors.length > 0) {
                    // Pick the first error to report for now, or aggregate?
                    // Reporting the first one is simpler to start.
                    const error = errors[0];

                    // Get Context (Lines around the error)
                    const document = await vscode.workspace.openTextDocument(uri);
                    const range = error.range;
                    const startLine = Math.max(0, range.start.line - 2);
                    const endLine = Math.min(document.lineCount - 1, range.end.line + 2);
                    const contextText = document.getText(new vscode.Range(startLine, 0, endLine, document.lineAt(endLine).text.length));

                    console.log(`Auto-reporting error: ${error.message}`);
                    await reportError(error.message, `Auto-detected in ${uri.fsPath}`, contextText, true);
                }
            }
        }, 2000); // 2 seconds debounce
    }));

    context.subscriptions.push(loginDisposable);
    context.subscriptions.push(setUserIdDisposable);
    context.subscriptions.push(analyzeDisposable);
}

async function reportError(error: string, stack: string, context: string, silent: boolean = false) {
    // Get Configuration
    const config = vscode.workspace.getConfiguration('loglab');
    const apiUrl = config.get<string>('apiUrl') || 'https://loglab-ai.web.app/api/report';
    const userId = config.get<string>('userId');

    if (!userId) {
        if (!silent) vscode.window.showWarningMessage("LogLab: Please login or set User ID to report errors.");
        return;
    }

    try {
        if (!silent) {
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "LogLab: Reporting error...",
                cancellable: false
            }, async () => {
                await sendReport(apiUrl, error, stack, context, userId);
            });
        } else {
            // Silent background report
            // Maybe show a status bar item?
            await sendReport(apiUrl, error, stack, context, userId);
            // Optional: localized notification for success
            // vscode.window.showInformationMessage("LogLab: Error reported in background.");
        }
    } catch (err: any) {
        console.error("LogLab Report Error:", err);
        if (!silent) vscode.window.showErrorMessage(`LogLab Error: ${err.message}`);
    }
}

async function sendReport(apiUrl: string, error: string, stack: string, context: string, userId: string) {
    const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            error: error,
            stack: stack,
            context: context,
            source: "ide",
            userId: userId,
            timestamp: new Date().toISOString()
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error: ${response.status} ${errorText}`);
    }

    // Success
    const data = await response.json() as any;
    console.log("Error reported successfully:", data);
}

export function deactivate() { }
