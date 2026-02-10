import * as vscode from 'vscode';
import { URLSearchParams } from 'url';

export class LogLabUriHandler implements vscode.UriHandler {
    constructor(private readonly context: vscode.ExtensionContext) { }

    async handleUri(uri: vscode.Uri): Promise<void> {
        // Expected URI: vscode://loglab-user.loglab-vscode/auth?userId=...
        if (uri.path === '/auth') {
            const query = new URLSearchParams(uri.query);
            const userId = query.get('userId');

            if (userId) {
                // Store userId in global state (or workspace configuration)
                await this.context.globalState.update('loglab.userId', userId);

                // Also update the workspace configuration for visibility
                await vscode.workspace.getConfiguration('loglab').update('userId', userId, vscode.ConfigurationTarget.Global);

                vscode.window.showInformationMessage(`LogLab: Successfully logged in as user ${userId.substring(0, 8)}...`);
            } else {
                vscode.window.showErrorMessage('LogLab: Login failed. No User ID received.');
            }
        }
    }
}
