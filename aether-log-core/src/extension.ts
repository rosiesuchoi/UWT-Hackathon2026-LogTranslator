import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    console.log('Aether Log Core is now active!');

    let disposable = vscode.commands.registerCommand('aether-log-core.start', () => {
        
        const panel = vscode.window.createWebviewPanel(
            'aetherLogCore',
            'Aether Log Core',
            vscode.ViewColumn.Beside, 
            {
                enableScripts: true, 
                retainContextWhenHidden: true 
            }
        );

        // We added a CSP meta tag and changed the iframe source to 127.0.0.1
        panel.webview.html = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src http://localhost:5173 http://127.0.0.1:5173; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
                <title>Aether Log Core</title>
                <style>
                    body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background-color: #0D0E15; }
                    iframe { width: 100%; height: 100%; border: none; }
                </style>
            </head>
            <body>
                <iframe src="http://127.0.0.1:5173/"></iframe>
            </body>
            </html>
        `;
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}