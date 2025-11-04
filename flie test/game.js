// ===== Monaco Editor =====
let monacoEditor = null;

function initMonacoEditor() {
    if (!window.require) {
        console.error('Monaco loader not found');
        return;
    }
    
    // Config is already set in HTML
    require(['vs/editor/editor.main'], function() {
        const container = document.getElementById('monacoEditor');
        if (!container) return;
        
        monacoEditor = monaco.editor.create(container, {
            value: '',
            language: 'python',
            theme: 'vs-dark',
            fontSize: 16,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            minimap: { enabled: false },
            scrollbar: {
                vertical: 'auto',
                horizontal: 'auto'
            },
            wordWrap: 'on',
            tabSize: 4,
            insertSpaces: true,
            autoClosingBrackets: 'always',
            autoClosingQuotes: 'always',
            formatOnPaste: true,
            formatOnType: true,
            renderLineHighlight: 'all',
            renderWhitespace: 'selection',
            // Enable IntelliSense
            suggestOnTriggerCharacters: true,
            quickSuggestionsDelay: 0,
            quickSuggestions: {
                other: true,
                comments: false,
                strings: true
            },
            parameterHints: {
                enabled: true
            },
            suggest: {
                snippetsPreventQuickSuggestions: false,
                showKeywords: true,
                showSnippets: true,
                showWords: true,
                showFunctions: true,
                showVariables: true,
                showClasses: true,
                showModules: true
            },
            acceptSuggestionOnCommitCharacter: true,
            acceptSuggestionOnEnter: 'on',
            tabCompletion: 'on',
            wordBasedSuggestions: true
        });
        
        // Set initial language indicator
        const indicator = document.getElementById('editorLanguage');
        if (indicator) {
            indicator.textContent = '🐍 Python';
        }
        
        // Add keyboard shortcuts
        monacoEditor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
            submitCode();
        });
        
        // Custom theme to match game style
        monaco.editor.defineTheme('rpg-dark', {
            base: 'vs-dark',
            inherit: true,
            rules: [
                { token: 'keyword', foreground: 'ff79c6' },
                { token: 'string', foreground: 'f1fa8c' },
                { token: 'number', foreground: 'bd93f9' },
                { token: 'comment', foreground: '6272a4' },
            ],
            colors: {
                'editor.background': '#1a1410',
                'editor.foreground': '#d4a574',
                'editorLineNumber.foreground': '#8b6843',
                'editor.selectionBackground': '#d4a57433',
                'editor.lineHighlightBackground': '#2c180f33'
            }
        });
        
        monacoEditor.updateOptions({ theme: 'rpg-dark' });
        
        // Add custom Python snippets and completions
        registerCustomCompletions();

        // Initialize rich Python IntelliSense via Pyright (browser)
        setupPyrightIntelliSense();
    });
}

// Register custom completions for better IntelliSense
function registerCustomCompletions() {
    if (!monaco) return;
    
    // Python completions
    monaco.languages.registerCompletionItemProvider('python', {
        triggerCharacters: ['.', '(', ',', ':', ' '],
        provideCompletionItems: (model, position) => {
            const suggestions = [
                {
                    label: 'print',
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: 'print(${1:value})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: {
                        value: '**print**(*values, sep=" ", end="\\n", file=None, flush=False)\n\nแสดงผลข้อความหรือค่าต่างๆ\n\n**Parameters:**\n- `*values`: ค่าที่ต้องการแสดงผล (object)\n- `sep`: ตัวคั่นระหว่างค่า (str, default=" ")\n- `end`: ตัวอักษรท้ายบรรทัด (str, default="\\n")\n- `file`: ไฟล์ที่จะเขียน (default=None)\n- `flush`: บังคับเขียนทันที (bool, default=False)'
                    },
                    detail: 'def print(*values, sep=" ", end="\\n", file=None, flush=False)'
                },
                {
                    label: 'input',
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: 'input(${1:"prompt"})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: {
                        value: '**input**(prompt="")\n\nรับค่าจากผู้ใช้ผ่าน keyboard\n\n**Parameters:**\n- `prompt`: ข้อความที่แสดงก่อนรับค่า (str, optional)\n\n**Returns:**\n- `str`: ข้อความที่ผู้ใช้พิมพ์'
                    },
                    detail: 'def input(prompt="") -> str'
                },
                {
                    label: 'range',
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: 'range(${1:stop})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: {
                        value: '**range**(start=0, stop, step=1)\n\nสร้างลำดับตัวเลข\n\n**Parameters:**\n- `start`: ตัวเลขเริ่มต้น (int, default=0)\n- `stop`: ตัวเลขสิ้นสุด (int, required)\n- `step`: ช่วงห่าง (int, default=1)\n\n**Returns:**\n- `range`: ลำดับตัวเลข'
                    },
                    detail: 'def range(start=0, stop, step=1) -> range'
                },
                {
                    label: 'len',
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: 'len(${1:obj})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: {
                        value: '**len**(obj)\n\nนับจำนวนสมาชิกใน object\n\n**Parameters:**\n- `obj`: object ที่ต้องการนับ (sequence or collection)\n\n**Returns:**\n- `int`: จำนวนสมาชิก'
                    },
                    detail: 'def len(obj) -> int'
                },
                {
                    label: 'for',
                    kind: monaco.languages.CompletionItemKind.Snippet,
                    insertText: 'for ${1:i} in range(${2:10}):\n    ${3:pass}',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'วนลูปด้วย for',
                    detail: 'for loop'
                },
                {
                    label: 'if',
                    kind: monaco.languages.CompletionItemKind.Snippet,
                    insertText: 'if ${1:condition}:\n    ${2:pass}',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'เงื่อนไข if',
                    detail: 'if statement'
                },
                {
                    label: 'def',
                    kind: monaco.languages.CompletionItemKind.Snippet,
                    insertText: 'def ${1:function_name}(${2:params}):\n    ${3:pass}',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'สร้างฟังก์ชัน',
                    detail: 'function definition'
                },
                // Common keywords
                ...['and','as','assert','break','class','continue','elif','else','except','False','finally','for','from','global','if','import','in','is','lambda','None','nonlocal','not','or','pass','raise','return','True','try','while','with','yield']
                  .map(k => ({
                    label: k,
                    kind: monaco.languages.CompletionItemKind.Keyword,
                    insertText: k
                  })),
                // Hello snippet to help beginners
                {
                    label: 'hello-print',
                    kind: monaco.languages.CompletionItemKind.Snippet,
                    insertText: 'name = input("What is your name: ")\nprint("Hello,", name)\n',
                    documentation: 'ตัวอย่างรับชื่อและพิมพ์ Hello',
                    detail: 'Hello sample'
                }
            ];
            return { suggestions: suggestions };
        }
    });
    
    // Python signature help (parameter hints)
    monaco.languages.registerSignatureHelpProvider('python', {
        signatureHelpTriggerCharacters: ['(', ','],
        signatureHelpRetriggerCharacters: [','],
        provideSignatureHelp: (model, position) => {
            const signatures = [
                {
                    label: 'print(*values, sep=" ", end="\\n", file=None, flush=False)',
                    documentation: 'แสดงผลข้อความหรือค่าต่างๆ',
                    parameters: [
                        { label: '*values', documentation: 'ค่าที่ต้องการแสดงผล (object)' },
                        { label: 'sep=" "', documentation: 'ตัวคั่นระหว่างค่า (str)' },
                        { label: 'end="\\n"', documentation: 'ตัวอักษรท้ายบรรทัด (str)' },
                        { label: 'file=None', documentation: 'ไฟล์ที่จะเขียน' },
                        { label: 'flush=False', documentation: 'บังคับเขียนทันที (bool)' }
                    ]
                },
                {
                    label: 'input(prompt="")',
                    documentation: 'รับค่าจากผู้ใช้ผ่าน keyboard',
                    parameters: [
                        { label: 'prompt=""', documentation: 'ข้อความที่แสดงก่อนรับค่า (str)' }
                    ]
                },
                {
                    label: 'range(start=0, stop, step=1)',
                    documentation: 'สร้างลำดับตัวเลข',
                    parameters: [
                        { label: 'start=0', documentation: 'ตัวเลขเริ่มต้น (int)' },
                        { label: 'stop', documentation: 'ตัวเลขสิ้นสุด (int)' },
                        { label: 'step=1', documentation: 'ช่วงห่าง (int)' }
                    ]
                }
            ];
            
            return {
                value: {
                    signatures: signatures,
                    activeSignature: 0,
                    activeParameter: 0
                },
                dispose: () => {}
            };
        }
    });

    // Hover provider for basic builtins
    monaco.languages.registerHoverProvider('python', {
        provideHover: function(model, position) {
            const word = model.getWordAtPosition(position);
            if (!word) return null;
            const docs = {
                'print': '**print**: แสดงผลค่าต่างๆ ไปยังเอาต์พุตมาตรฐาน',
                'input': '**input**: รับค่าจากผู้ใช้และคืนค่าเป็นสตริง',
                'len': '**len**: คืนจำนวนสมาชิกของลำดับ/คอลเลกชัน'
            };
            const doc = docs[word.word];
            if (!doc) return null;
            return {
                contents: [ { value: doc } ]
            };
        }
    });
    
    // JavaScript completions
    monaco.languages.registerCompletionItemProvider('javascript', {
        provideCompletionItems: (model, position) => {
            const suggestions = [
                {
                    label: 'console.log',
                    kind: monaco.languages.CompletionItemKind.Method,
                    insertText: 'console.log(${1:value})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: {
                        value: '**console.log**(...data)\n\nแสดงผลข้อความใน console\n\n**Parameters:**\n- `...data`: ค่าที่ต้องการแสดงผล (any)\n\n**Returns:**\n- `void`'
                    },
                    detail: 'console.log(...data: any[]): void'
                },
                {
                    label: 'prompt',
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: 'prompt(${1:"message"})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: {
                        value: '**prompt**(message, defaultValue)\n\nแสดง dialog รับค่าจากผู้ใช้\n\n**Parameters:**\n- `message`: ข้อความที่แสดง (string, optional)\n- `defaultValue`: ค่าเริ่มต้น (string, optional)\n\n**Returns:**\n- `string | null`: ข้อความที่ผู้ใช้พิมพ์ หรือ null'
                    },
                    detail: 'prompt(message?: string, defaultValue?: string): string | null'
                },
                {
                    label: 'for',
                    kind: monaco.languages.CompletionItemKind.Snippet,
                    insertText: 'for (let ${1:i} = 0; ${1:i} < ${2:10}; ${1:i}++) {\n    ${3}\n}',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'วนลูปด้วย for',
                    detail: 'for loop'
                },
                {
                    label: 'if',
                    kind: monaco.languages.CompletionItemKind.Snippet,
                    insertText: 'if (${1:condition}) {\n    ${2}\n}',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'เงื่อนไข if',
                    detail: 'if statement'
                },
                {
                    label: 'function',
                    kind: monaco.languages.CompletionItemKind.Snippet,
                    insertText: 'function ${1:name}(${2:params}) {\n    ${3}\n}',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'สร้างฟังก์ชัน',
                    detail: 'function declaration'
                }
            ];
            return { suggestions: suggestions };
        }
    });
    
    // Java completions (basic)
    monaco.languages.registerCompletionItemProvider('java', {
        triggerCharacters: ['.', '(', ',', ' '],
        provideCompletionItems: () => {
            const suggestions = [
                { label: 'System.out.println', kind: monaco.languages.CompletionItemKind.Method, insertText: 'System.out.println(${1:msg});', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, detail: 'Print to console' },
                { label: 'main', kind: monaco.languages.CompletionItemKind.Snippet, insertText: 'public static void main(String[] args) {\n    ${1:// code}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, detail: 'Main method' },
                { label: 'class', kind: monaco.languages.CompletionItemKind.Snippet, insertText: 'class ${1:MyClass} {\n    ${2:// fields}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, detail: 'Class template' },
                ...['public','private','protected','static','final','void','int','double','boolean','String','new','return','if','else','for','while','try','catch','class','import','package']
                .map(k => ({ label: k, kind: monaco.languages.CompletionItemKind.Keyword, insertText: k }))
            ];
            return { suggestions };
        }
    });

    // HTML completions (snippets)
    monaco.languages.registerCompletionItemProvider('html', {
        triggerCharacters: ['<', ' ', '/'],
        provideCompletionItems: () => {
            const suggestions = [
                { label: 'html5', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n    <title>${1:Document}</title>\n</head>\n<body>\n    ${2}\n</body>\n</html>', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, detail: 'HTML5 boilerplate' },
                { label: 'div', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '<div class=\"${1:class}\">${2}</div>', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                { label: 'img', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '<img src=\"${1:src}\" alt=\"${2:alt}\" />', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                { label: 'a', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '<a href=\"${1:#}\">${2:link}</a>', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                { label: 'script', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '<script src=\"${1:app.js}\"></script>', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                { label: 'link:css', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '<link rel=\"stylesheet\" href=\"${1:style.css}\" />', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet }
            ];
            return { suggestions };
        }
    });

    // CSS completions (snippets)
    monaco.languages.registerCompletionItemProvider('css', {
        triggerCharacters: [':', ';', '-', ' '],
        provideCompletionItems: () => {
            const suggestions = [
                { label: 'rule', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '${1:selector} {\n    ${2:property}: ${3:value};\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, detail: 'CSS rule' },
                { label: 'flex center', kind: monaco.languages.CompletionItemKind.Snippet, insertText: 'display: flex;\njustify-content: center;\nalign-items: center;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                { label: 'margin/padding', kind: monaco.languages.CompletionItemKind.Snippet, insertText: 'margin: ${1:0};\npadding: ${2:0};', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                { label: 'box', kind: monaco.languages.CompletionItemKind.Snippet, insertText: 'width: ${1:100}px;\nheight: ${2:100}px;\nbackground: ${3:#eee};', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet }
            ];
            return { suggestions };
        }
    });

    // JSON completions (snippets and literals)
    monaco.languages.registerCompletionItemProvider('json', {
        triggerCharacters: ['"', ':', ','],
        provideCompletionItems: () => {
            const suggestions = [
                { label: 'object', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '{\n  "${1:key}": "${2:value}"\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                { label: 'array', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '[\n  "${1:item}"\n]', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                { label: 'true', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'true' },
                { label: 'false', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'false' },
                { label: 'null', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'null' }
            ];
            return { suggestions };
        }
    });
    // C++ completions (basic)
    monaco.languages.registerCompletionItemProvider('cpp', {
        triggerCharacters: ['.', '(', ',', '>', ':', ' '],
        provideCompletionItems: () => {
            const suggestions = [
                { label: '#include <iostream>', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '#include <iostream>\n', detail: 'Header iostream' },
                { label: 'std::cout', kind: monaco.languages.CompletionItemKind.Method, insertText: 'std::cout << ${1:msg} << std::endl;\n', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, detail: 'Print to console' },
                { label: 'main', kind: monaco.languages.CompletionItemKind.Snippet, insertText: 'int main() {\n    ${1:// code}\n    return 0;\n}\n', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, detail: 'main function' },
                ...['int','double','bool','char','void','return','if','else','for','while','class','struct','public','private','protected','include','using','namespace','std']
                .map(k => ({ label: k, kind: monaco.languages.CompletionItemKind.Keyword, insertText: k }))
            ];
            return { suggestions };
        }
    });
    // JavaScript signature help
    monaco.languages.registerSignatureHelpProvider('javascript', {
        signatureHelpTriggerCharacters: ['(', ','],
        provideSignatureHelp: (model, position) => {
            const signatures = [
                {
                    label: 'console.log(...data: any[]): void',
                    documentation: 'แสดงผลข้อความใน console',
                    parameters: [
                        { label: '...data', documentation: 'ค่าที่ต้องการแสดงผล (any[])' }
                    ]
                },
                {
                    label: 'prompt(message?: string, defaultValue?: string): string | null',
                    documentation: 'แสดง dialog รับค่าจากผู้ใช้',
                    parameters: [
                        { label: 'message?', documentation: 'ข้อความที่แสดง (string)' },
                        { label: 'defaultValue?', documentation: 'ค่าเริ่มต้น (string)' }
                    ]
                }
            ];
            
            return {
                value: {
                    signatures: signatures,
                    activeSignature: 0,
                    activeParameter: 0
                },
                dispose: () => {}
            };
        }
    });
}

// ===== Pyright (Python) IntelliSense Integration =====
let __pyrightInstance = null;
let __pyrightInitialized = false;

async function setupPyrightIntelliSense() {
    try {
        if (__pyrightInitialized) return;
        __pyrightInitialized = true;

        // Dynamic import of pyright-wasm module
        const mod = await import('https://unpkg.com/pyright-wasm/dist/pyright.mjs');
        const { createPyright } = mod;
        __pyrightInstance = await createPyright({ indexWorkingFilesystem: false });

        const model = monacoEditor && monacoEditor.getModel();
        if (!model) return;

        const PY_FILE = '/main.py';

        const syncToPyright = () => {
            try {
                __pyrightInstance.setFileContent(PY_FILE, model.getValue());
            } catch (e) {
                // ignore
            }
        };

        syncToPyright();
        monacoEditor.onDidChangeModelContent(() => {
            syncToPyright();
            runPyrightDiagnostics(__pyrightInstance, model, PY_FILE);
        });

        // Completion powered by Pyright
        monaco.languages.registerCompletionItemProvider('python', {
            triggerCharacters: ['.', '(', ',', ':', ' '],
            provideCompletionItems: async (m, pos) => {
                try {
                    const res = await __pyrightInstance.getCompletions(
                        PY_FILE,
                        pos.lineNumber,
                        pos.column
                    );
                    if (!res || !res.items) return { suggestions: [] };
                    const suggestions = res.items.map((it) => ({
                        label: it.label,
                        kind: monaco.languages.CompletionItemKind[it.kind] ?? monaco.languages.CompletionItemKind.Text,
                        insertText: it.insertText || it.label,
                        detail: it.detail,
                        documentation: it.documentation && { value: it.documentation }
                    }));
                    return { suggestions };
                } catch (_) {
                    return { suggestions: [] };
                }
            }
        });

        // Hover powered by Pyright
        monaco.languages.registerHoverProvider('python', {
            provideHover: async (m, pos) => {
                try {
                    const info = await __pyrightInstance.getHover(PY_FILE, pos.lineNumber, pos.column);
                    if (!info || !info.contents) return null;
                    return { contents: [{ value: info.contents }] };
                } catch (_) {
                    return null;
                }
            }
        });

        // Initial diagnostics
        runPyrightDiagnostics(__pyrightInstance, model, PY_FILE);
    } catch (err) {
        console.warn('Pyright initialization failed:', err);
    }
}

async function runPyrightDiagnostics(pyright, model, filePath) {
    try {
        const diags = await pyright.getDiagnostics(filePath);
        const markers = (diags || []).map((d) => ({
            message: d.message || 'Error',
            severity: monaco.MarkerSeverity.Error,
            startLineNumber: (d.range?.start?.line) ?? 1,
            startColumn: (d.range?.start?.character) ?? 1,
            endLineNumber: (d.range?.end?.line) ?? (d.range?.start?.line ?? 1),
            endColumn: (d.range?.end?.character) ?? ((d.range?.start?.character ?? 1) + 1)
        }));
        monaco.editor.setModelMarkers(model, 'pyright', markers);
    } catch (_) {
        // ignore
    }
}

function getCodeFromEditor() {
    return monacoEditor ? monacoEditor.getValue() : document.getElementById('codeInput').value;
}

function setCodeInEditor(code) {
    if (monacoEditor) {
        monacoEditor.setValue(code);
    } else {
        document.getElementById('codeInput').value = code;
    }
}

function clearCodeEditor() {
    if (monacoEditor) {
        monacoEditor.setValue('');
    } else {
        document.getElementById('codeInput').value = '';
    }
}

function changeEditorMode(language) {
    if (!monacoEditor) return;
    
    const modeMap = {
        'python': 'python',
        'javascript': 'javascript',
        'java': 'java',
        'cpp': 'cpp',
        'html': 'html',
        'css': 'css',
        'c': 'cpp' // Monaco ใช้โหมด cpp สำหรับ C
    };
    
    const languageDisplay = {
        'python': '🐍 Python',
        'javascript': '⚡ JavaScript',
        'java': '☕ Java',
        'cpp': '⚙️ C++',
        'html': '🌐 HTML',
        'css': '🎨 CSS',
        'c': '🧩 C'
    };
    
    monaco.editor.setModelLanguage(
        monacoEditor.getModel(), 
        modeMap[language] || 'python'
    );
    
    // Update language indicator
    const indicator = document.getElementById('editorLanguage');
    if (indicator) {
        indicator.textContent = languageDisplay[language] || '🐍 Python';
    }
}

// ===== Judge0 Configuration =====
const JUDGE0_CONFIG = {
    enabled: true,
    apiUrl: 'https://judge0-ce.p.rapidapi.com',
    apiKey: '8a9b0d1210msh52ce2e1b4aa2af0p11c84djsn17a9c89abbdc',
    languageIds: {
        'python': 71,      // Python 3.8.1
        'javascript': 63,  // JavaScript (Node.js 12.14.0)
        'java': 62,        // Java (OpenJDK 13.0.1)
        'cpp': 54,         // C++ (GCC 9.2.0)
        'c': 50            // C (GCC 9.2.0)
    }
};

// ===== Sound Effects =====
function playSound(soundPath, volume = 0.7) {
    try {
        const audio = new Audio(soundPath);
        audio.volume = volume;
        audio.play().catch(err => {
            // Silent fail - don't show errors
        });
    } catch (err) {
        // Silent fail
    }
}

// ===== Interactive Input System =====
let inputResolve = null;
let outputElement = null;
let actualOutputCount = 0; // Track actual output count from execution

function showInputPrompt(promptText) {
    return new Promise((resolve) => {
        inputResolve = resolve;
        
        // Show prompt text inline (without line break)
        if (promptText) {
            const promptSpan = document.createElement('span');
            promptSpan.textContent = promptText;
            outputElement.appendChild(promptSpan);
        }
        
        // Show input field
        const inputPrompt = document.getElementById('inputPrompt');
        const inputInline = document.getElementById('inputInline');
        inputPrompt.style.display = 'flex';
        inputInline.value = '';
        inputInline.placeholder = 'พิมพ์ค่าแล้วกด Enter...';
        inputInline.focus();
    });
}

function handleInputSubmit() {
    const inputInline = document.getElementById('inputInline');
    const value = inputInline.value;
    
    // Display the input value inline (same line as prompt)
    const inputSpan = document.createElement('span');
    inputSpan.textContent = value;
    inputSpan.style.color = '#4ec9b0';
    outputElement.appendChild(inputSpan);
    outputElement.appendChild(document.createElement('br')); // Line break after input
    
    // Hide input field
    document.getElementById('inputPrompt').style.display = 'none';
    
    // Resolve the promise
    if (inputResolve) {
        inputResolve(value);
        inputResolve = null;
    }
}

// Setup Enter key handler for inline input
document.addEventListener('DOMContentLoaded', () => {
    const inputInline = document.getElementById('inputInline');
    if (inputInline) {
        inputInline.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleInputSubmit();
            }
        });
    }
});

// ===== Output Collection & Panel =====
async function collectOutputs(code, language) {
    try {
        outputElement = document.getElementById('outputText');
        outputElement.innerHTML = '';
        actualOutputCount = 0; // Reset count
        
        if (language === 'python') {
            const jsCode = convertPythonLoop(code);
            
            // Mock input function for Python - interactive
            window.input = async function(promptText = '') {
                return await showInputPrompt(promptText);
            };
            
            // Mock print function and count outputs
            const originalLog = console.log;
            console.log = (...args) => {
                actualOutputCount++; // Count each output
                const line = document.createElement('div');
                const prompt = document.createElement('span');
                prompt.className = 'prompt';
                prompt.textContent = '> ';
                const msg = document.createElement('span');
                msg.textContent = args.join(' ');
                line.appendChild(prompt);
                line.appendChild(msg);
                outputElement.appendChild(line);
                outputElement.scrollTop = outputElement.scrollHeight;
            };
            
            await eval(`(async () => { ${jsCode} })()`);
            console.log = originalLog;
            return [];
        }
        if (language === 'javascript') {
            // Mock prompt for JavaScript - interactive
            window.prompt = async function(msg) {
                return await showInputPrompt(msg);
            };
            
            const originalLog = console.log;
            console.log = (...args) => {
                actualOutputCount++; // Count each output
                const line = document.createElement('div');
                const prompt = document.createElement('span');
                prompt.className = 'prompt';
                prompt.textContent = '> ';
                const msg = document.createElement('span');
                msg.textContent = args.join(' ');
                line.appendChild(prompt);
                line.appendChild(msg);
                outputElement.appendChild(line);
                outputElement.scrollTop = outputElement.scrollHeight;
            };
            
            await eval(`(async () => { ${code} })()`);
            console.log = originalLog;
            return [];
        }
        return [];
    } catch(e) {
        const errorLine = document.createElement('div');
        errorLine.textContent = e.message || 'เกิดข้อผิดพลาด';
        errorLine.style.color = '#ff4d4d';
        outputElement.appendChild(errorLine);
        outputElement.scrollTop = outputElement.scrollHeight;
        return [];
    }
}

function setOutputPanel(lines) {
    const el = document.getElementById('outputText');
    if (!el) return;
    if (!lines || lines.length === 0) {
        el.textContent = '';
        return;
    }
    el.textContent = lines.join('\n');
}
// ===== Game State =====
let gameState = {
    player: {
        hp: 100,
        maxHp: 100,
        atk: 25,
        level: 1,
        exp: 0,
        expToNext: 100,
        gold: 50
    },
    boss: {
        hp: 200,
        maxHp: 200,
        atk: 20,
        name: 'Bug Dragon',
        level: 1,
        statusEffects: [] // ongoing effects on boss (e.g., malware DOT)
    },
    language: 'python',
    currentChallenge: null,
    bossesDefeated: 0,
    inventory: {
        'health_potion': 2,
        'damage_boost': 0,
        'shield': 0,
        'exp_boost': 0,
        'gold_boost': 0,
        'full_heal': 0
    },
    stagesSinceEvent: 0,
    currentHintLevel: 0,  // Track which hint level player is on
    recentChallenges: [],  // Track recently used challenges to avoid repetition
    playerClass: null,  // Player's chosen class
    skillPoints: 0,  // Skill points for upgrading
    skills: {  // Skill tree state
        attackBoost: 0,  // Level 0-5, +2 ATK per level
        hpBoost: 0,  // Level 0-5, +10 HP per level
        critChance: 0,  // Level 0-5, +2% crit per level
        damageReduction: 0,  // Level 0-5, +1% reduction per level
        outputMultiplier: 0  // Level 0-3, +5% output damage per level
    },
    equipment: {  // Equipped items
        weapon: null,  // Equipped weapon
        armor: null,   // Equipped armor
        accessory: null // Equipped accessory
    },
    equipmentInventory: [],  // Owned equipment items
    challengeDisabled: false, // When true, skip challenges (skill mode)
    classSkillCooldown: 0 // Cooldown turns remaining for class skill
};

// ===== Code Challenges Database =====
const challenges = {
    python: [
    {
        level: 1,
        task: 'แสดงข้อความ "Hello World"',
        solution: 'print("Hello World")',
        hints: [
            '💭 ใช้ฟังก์ชัน print() เพื่อแสดงผลข้อความ',
            '📝 โครงสร้าง: print("ข้อความที่ต้องการ")',
            '✅ ตัวอย่าง: print("Hello World")'
        ],
        example: 'print("ข้อความ")',
        expectedOutput: 'Hello World',
        testCode: (code) => {
            try {
                // Convert Python print to console.log and execute
                const jsCode = code.replace(/print\s*\(/g, 'console.log(');
                const output = [];
                const originalPrint = console.log;
                console.log = (...args) => output.push(args.join(' '));
                eval(jsCode);
                console.log = originalPrint;
                
                // เช็คแบบ case-insensitive
                return output.some(o => o.toLowerCase().includes('hello world'));
            } catch (e) {
                // Fallback: check if code contains print and Hello World
                const lowerCode = code.toLowerCase();
                return lowerCode.includes('print') && lowerCode.includes('hello world');
            }
        }
    },
        {
            level: 1,
            task: 'สร้างตัวแปร x เก็บค่า 10',
            solution: 'x = 10',
            hints: [
                '💭 ใน Python ไม่ต้องประกาศ type แค่เขียน ชื่อตัวแปร = ค่า',
                '📝 โครงสร้าง: ชื่อตัวแปร = ค่า',
                '✅ ตัวอย่าง: x = 10'
            ],
            example: 'ชื่อ = ค่า',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    // Python variable assignment works similarly to JS
                    const jsCode = code.replace(/^(\w+)\s*=\s*(.+)$/, 'var $1 = $2');
                    eval(jsCode);
                    return typeof x !== 'undefined' && x === 10;
                } catch (e) {
                    // Fallback: check pattern
                    return /x\s*=\s*10/.test(code);
                }
            }
        },
        {
            level: 2,
            task: 'สร้าง list ชื่อ nums มีค่า 1, 2, 3',
            solution: 'nums = [1, 2, 3]',
            hints: [
                '💭 List ใน Python ใช้ [] และคั่นด้วย ,',
                '📝 โครงสร้าง: ชื่อตัวแปร = [ค่า1, ค่า2, ค่า3]',
                '✅ ตัวอย่าง: nums = [1, 2, 3]'
            ],
            example: 'my_list = [1, 2, 3]',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    // Python list syntax is similar to JS array
                    const jsCode = code.replace(/^(\w+)\s*=\s*\[/, 'var $1 = [');
                    eval(jsCode);
                    return typeof nums !== 'undefined' && 
                           Array.isArray(nums) && 
                           nums.length === 3 && 
                           nums[0] === 1 && nums[1] === 2 && nums[2] === 3;
                } catch (e) {
                    // Fallback: check pattern
                    return /nums\s*=\s*\[.*1.*2.*3/.test(code);
                }
            }
        },
        {
            level: 2,
            task: 'วน loop แสดง 0 ถึง 4 ด้วย range',
            solution: 'for i in range(5):\n    print(i)',
            hints: [
                '💭 ใช้ for i in range(n) จะวนตั้งแต่ 0 ถึง n-1',
                '📝 โครงสร้าง: for i in range(5): แล้ว print(i)',
                '✅ ตัวอย่าง: for i in range(5):\n    print(i)'
            ],
            example: 'for i in range(3):\n    print(i)',
            expectedOutput: ['0', '1', '2', '3', '4'],
            testCode: (code) => {
                try {
                    // Convert Python for loop to JS with better indentation handling
                    let jsCode = convertPythonLoop(code);
                    const output = [];
                    const originalPrint = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(jsCode);
                    console.log = originalPrint;
                    return output.length >= 5 && 
                           output.includes('0') && 
                           output.includes('4');
                } catch (e) {
                    // Fallback: check pattern
                    return /for.*range\s*\(\s*5\s*\)/.test(code) && 
                           code.includes('print');
                }
            }
        },
        {
            level: 2,
            task: 'ใช้ while loop แสดง 1 ถึง 5',
            solution: 'i = 1\nwhile i <= 5:\n    print(i)\n    i += 1',
            hints: [
                '💭 ใช้ while เงื่อนไข: เพื่อวนซ้ำจนกว่าเงื่อนไขจะเป็นเท็จ',
                '📝 โครงสร้าง: while i <= 5:\n    print(i)\n    i += 1',
                '✅ ตัวอย่าง: i = 1\nwhile i <= 5:\n    print(i)\n    i += 1'
            ],
            example: 'i = 1\nwhile i <= 3:\n    print(i)\n    i += 1',
            expectedOutput: ['1', '2', '3', '4', '5'],
            testCode: (code) => {
                try {
                    // Convert Python while loop to JS
                    let jsCode = convertPythonLoop(code);
                    const output = [];
                    const originalPrint = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(jsCode);
                    console.log = originalPrint;
                    return output.length >= 5 && 
                           output.includes('1') && 
                           output.includes('5');
                } catch (e) {
                    // Fallback: check pattern
                    return /while.*<=.*5/.test(code) && 
                           code.includes('print');
                }
            }
        },
        {
            level: 3,
            task: 'สร้าง function ชื่อ add รับ 2 ตัวเลขคืนผลบวก',
            solution: 'def add(a, b):\n    return a + b',
            hints: [
                '💭 ใช้ def ชื่อฟังก์ชัน(พารามิเตอร์): แล้ว return ผลลัพธ์',
                '📝 โครงสร้าง: def add(a, b):\n    return a + b',
                '✅ ตัวอย่าง: def add(a, b):\n    return a + b'
            ],
            example: 'def function_name(param):\n    return result',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    // Convert Python function to JS
                    let jsCode = code.replace(/def\s+(\w+)\s*\(([^)]*)\)\s*:/g, 
                        'function $1($2) {');
                    jsCode = jsCode.replace(/return\s+/g, 'return ');
                    
                    eval(jsCode);
                    return typeof add !== 'undefined' && 
                           typeof add === 'function' && 
                           add(2, 3) === 5;
                } catch (e) {
                    // Fallback: check pattern
                    return /def\s+add\s*\(/.test(code) && code.includes('return');
                }
            }
        },
        {
            level: 3,
            task: 'สร้าง dict ชื่อ person มี key "name" ค่า "John"',
            solution: 'person = {"name": "John"}',
            hints: [
                '💭 Dictionary ใช้ {} และเขียน "key": value',
                '📝 โครงสร้าง: person = {"name": "John"}',
                '✅ ตัวอย่าง: person = {"name": "John"}'
            ],
            example: 'my_dict = {"key": "value"}',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    // Python dict is similar to JS object
                    const jsCode = code.replace(/person\s*=\s*\{/, 'var person = {');
                    eval(jsCode);
                    return typeof person !== 'undefined' && 
                           person.name === 'John';
                } catch (e) {
                    // Fallback: check pattern
                    return /person\s*=\s*\{/.test(code) && code.includes('John');
                }
            }
        },
        {
            level: 4,
            task: 'ใช้ list comprehension สร้าง [0,1,4,9,16]',
            solution: '[x**2 for x in range(5)]',
            hints: [
                '💭 List comprehension: [expression for item in iterable]',
                '📝 โครงสร้าง: [x**2 for x in range(5)]',
                '✅ ตัวอย่าง: [x**2 for x in range(5)]'
            ],
            example: '[x*2 for x in range(3)]',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    // Convert Python list comprehension to JS
                    let jsCode = code.replace(/\[([^\]]+)\s+for\s+(\w+)\s+in\s+range\s*\((\d+)\)\]/g,
                        'Array.from({length: $3}, (_, $2) => $1)');
                    jsCode = jsCode.replace(/\*\*/g, '**'); // Keep ** operator
                    
                    const result = eval(jsCode);
                    return Array.isArray(result) && 
                           result.length === 5 && 
                           result[0] === 0 && result[4] === 16;
                } catch (e) {
                    // Fallback: check pattern
                    return /\[.*\*\*.*for.*range\s*\(\s*5\s*\)/.test(code);
                }
            }
        },
        {
            level: 4,
            task: 'สร้าง lambda function คูณ 2',
            solution: 'lambda x: x * 2',
            hints: [
                '💭 Lambda: lambda พารามิเตอร์: expression',
                '📝 โครงสร้าง: lambda x: x * 2',
                '✅ ตัวอย่าง: lambda x: x * 2'
            ],
            example: 'lambda x: x + 1',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    // Convert Python lambda to JS arrow function
                    let jsCode = code.replace(/lambda\s+(\w+)\s*:/g, '($1) =>');
                    if (!code.includes('=')) {
                        jsCode = `var f = ${jsCode}`;
                    } else {
                        jsCode = jsCode.replace(/^(\w+)\s*=/, 'var $1 =');
                    }
                    eval(jsCode);
                    const func = typeof f !== 'undefined' ? f : eval(code);
                    return typeof func === 'function' && func(5) === 10;
                } catch (e) {
                    // Fallback: check pattern
                    return /lambda.*\*.*2/.test(code);
                }
            }
        },
        {
            level: 4,
            task: 'ใช้ for loop วน list [10, 20, 30] แล้วแสดงแต่ละค่า',
            solution: 'nums = [10, 20, 30]\nfor num in nums:\n    print(num)',
            hints: [
                '💭 ใช้ for item in list: เพื่อวนแต่ละ element ใน list',
                '📝 โครงสร้าง: for num in nums:\n    print(num)',
                '✅ ตัวอย่าง: nums = [10, 20, 30]\nfor num in nums:\n    print(num)'
            ],
            example: 'for item in my_list:\n    print(item)',
            expectedOutput: ['10', '20', '30'],
            testCode: (code) => {
                try {
                    // Convert Python for-in-list to JS
                    let jsCode = convertPythonLoop(code);
                    const output = [];
                    const originalPrint = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(jsCode);
                    console.log = originalPrint;
                    return output.length >= 3 && 
                           output.includes('10') && 
                           output.includes('30');
                } catch (e) {
                    // Fallback: check pattern
                    return /for.*in.*nums/.test(code) && 
                           code.includes('print');
                }
            }
        },
        {
            level: 1,
            task: 'แสดงผลตัวเลข 42',
            solution: 'print(42)',
            hints: [
                '💭 ใช้ print() แสดงตัวเลขได้โดยไม่ต้องใส่เครื่องหมาย ""',
                '📝 โครงสร้าง: print(ตัวเลข)',
                '✅ ตัวอย่าง: print(42)'
            ],
            example: 'print(10)',
            expectedOutput: '42',
            testCode: (code) => {
                try {
                    const jsCode = code.replace(/print\s*\(/g, 'console.log(');
                    const output = [];
                    const originalPrint = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(jsCode);
                    console.log = originalPrint;
                    return output.some(o => o.includes('42'));
                } catch (e) {
                    return code.includes('print') && code.includes('42');
                }
            }
        },
        {
            level: 2,
            task: 'คำนวณ 5 + 3 แล้วแสดงผล',
            solution: 'print(5 + 3)',
            hints: [
                '💭 ใช้ print() แสดงผลการคำนวณได้เลย',
                '📝 โครงสร้าง: print(5 + 3)',
                '✅ ตัวอย่าง: print(5 + 3)'
            ],
            example: 'print(2 + 2)',
            expectedOutput: '8',
            testCode: (code) => {
                try {
                    const jsCode = code.replace(/print\s*\(/g, 'console.log(');
                    const output = [];
                    const originalPrint = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(jsCode);
                    console.log = originalPrint;
                    return output.some(o => o.includes('8'));
                } catch (e) {
                    return code.includes('print') && (code.includes('5+3') || code.includes('5 + 3'));
                }
            }
        },
        {
            level: 2,
            task: 'สร้าง list ชื่อ fruits มีค่า "apple", "banana", "orange"',
            solution: 'fruits = ["apple", "banana", "orange"]',
            hints: [
                '💭 List เก็บข้อความก็ได้ ใส่ในเครื่องหมาย ""',
                '📝 โครงสร้าง: fruits = ["apple", "banana", "orange"]',
                '✅ ตัวอย่าง: fruits = ["apple", "banana", "orange"]'
            ],
            example: 'items = ["a", "b"]',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    const jsCode = code.replace(/^(\w+)\s*=\s*\[/, 'var $1 = [');
                    eval(jsCode);
                    return typeof fruits !== 'undefined' && 
                           Array.isArray(fruits) && 
                           fruits.includes('apple') && fruits.includes('banana');
                } catch (e) {
                    return /fruits\s*=\s*\[/.test(code) && code.includes('apple');
                }
            }
        },
        {
            level: 3,
            task: 'สร้าง function ชื่อ multiply รับ a, b คืนผลคูณ',
            solution: 'def multiply(a, b):\n    return a * b',
            hints: [
                '💭 ใช้ def และ return ผลคูณ a * b',
                '📝 โครงสร้าง: def multiply(a, b):\n    return a * b',
                '✅ ตัวอย่าง: def multiply(a, b):\n    return a * b'
            ],
            example: 'def mul(a, b):\n    return a * b',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    let jsCode = code.replace(/def\s+(\w+)\s*\(([^)]*)\)\s*:/g, 'function $1($2) {');
                    jsCode = jsCode.replace(/return\s+/g, 'return ');
                    eval(jsCode);
                    return typeof multiply !== 'undefined' && 
                           typeof multiply === 'function' && 
                           multiply(3, 4) === 12;
                } catch (e) {
                    return /def\s+multiply\s*\(/.test(code) && code.includes('return');
                }
            }
        },
        {
            level: 3,
            task: 'สร้าง tuple ชื่อ point มีค่า (10, 20)',
            solution: 'point = (10, 20)',
            hints: [
                '💭 Tuple ใช้ () และคั่นด้วย ,',
                '📝 โครงสร้าง: point = (10, 20)',
                '✅ ตัวอย่าง: point = (10, 20)'
            ],
            example: 'coord = (x, y)',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    const jsCode = code.replace(/point\s*=\s*\(/, 'var point = [');
                    eval(jsCode);
                    return typeof point !== 'undefined' && 
                           (Array.isArray(point) || typeof point === 'object') &&
                           (point[0] === 10 && point[1] === 20);
                } catch (e) {
                    return /point\s*=\s*\(/.test(code) && code.includes('10') && code.includes('20');
                }
            }
        },
        {
            level: 4,
            task: 'ใช้ filter สร้าง list เลขคู่จาก [1,2,3,4,5]',
            solution: 'list(filter(lambda x: x % 2 == 0, [1,2,3,4,5]))',
            hints: [
                '💭 filter + lambda: filter(lambda x: condition, list)',
                '📝 โครงสร้าง: list(filter(lambda x: x % 2 == 0, [1,2,3,4,5]))',
                '✅ ตัวอย่าง: list(filter(lambda x: x % 2 == 0, [1,2,3,4,5]))'
            ],
            example: 'list(filter(lambda x: x > 0, [-1,0,1]))',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    // Convert Python filter to JS
                    let jsCode = code.replace(/list\s*\(\s*filter\s*\(/g, '[');
                    jsCode = jsCode.replace(/lambda\s+(\w+)\s*:/g, '$1 =>');
                    jsCode = jsCode.replace(/\)\s*\)/g, ']');
                    const result = eval(jsCode);
                    return Array.isArray(result) && 
                           result.length >= 2 && 
                           result.includes(2) && result.includes(4);
                } catch (e) {
                    return /filter.*lambda.*%/.test(code);
                }
            }
        }
    ],
    javascript: [
        {
            level: 1,
            task: 'แสดง "Hello World" ใน console',
            solution: 'console.log("Hello World")',
            hints: [
                '💭 ใช้ console.log() ใส่ข้อความใน " "',
                '📝 โครงสร้าง: console.log("ข้อความ")',
                '✅ ตัวอย่าง: console.log("Hello World")'
            ],
            example: 'console.log("ข้อความ")',
            expectedOutput: 'Hello World',
            testCode: (code) => {
                try {
                    const output = [];
                    const originalLog = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(code);
                    console.log = originalLog;
                    return output.some(o => o.includes('Hello World'));
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 1,
            task: 'ประกาศตัวแปร x เก็บค่า 10 ด้วย let',
            solution: 'let x = 10',
            hints: [
                '💭 ใช้ let, const หรือ var ตามด้วยชื่อ = ค่า',
                '📝 โครงสร้าง: let ชื่อ = ค่า',
                '✅ ตัวอย่าง: let x = 10'
            ],
            example: 'let ชื่อ = ค่า',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    eval(code);
                    return typeof x !== 'undefined' && x === 10;
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 2,
            task: 'สร้าง array ชื่อ nums มีค่า 1, 2, 3',
            solution: 'let nums = [1, 2, 3]',
            hints: [
                '💭 Array ใช้ [] และคั่นด้วย ,',
                '📝 โครงสร้าง: let nums = [1, 2, 3]',
                '✅ ตัวอย่าง: let nums = [1, 2, 3]'
            ],
            example: 'let arr = [1, 2, 3]',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    eval(code);
                    return typeof nums !== 'undefined' && 
                           Array.isArray(nums) && 
                           nums.length === 3 && 
                           nums[0] === 1 && nums[1] === 2 && nums[2] === 3;
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 2,
            task: 'วน for loop แสดง 0 ถึง 4',
            solution: 'for(let i=0; i<5; i++){\n    console.log(i)\n}',
            hints: [
                '💭 for(เริ่มต้น; เงื่อนไข; เพิ่มค่า){ คำสั่ง }',
                '📝 โครงสร้าง: for(let i=0; i<5; i++){ console.log(i) }',
                '✅ ตัวอย่าง: for(let i=0; i<5; i++){\n    console.log(i)\n}'
            ],
            example: 'for(let i=0; i<3; i++){\n    console.log(i)\n}',
            expectedOutput: ['0', '1', '2', '3', '4'],
            testCode: (code) => {
                try {
                    const output = [];
                    const originalLog = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(code);
                    console.log = originalLog;
                    return output.length >= 5 && 
                           output.includes('0') && 
                           output.includes('4');
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 2,
            task: 'ใช้ while loop แสดง 1 ถึง 5',
            solution: 'let i = 1\nwhile(i <= 5){\n    console.log(i)\n    i++\n}',
            hints: [
                '💭 ใช้ while(เงื่อนไข){ คำสั่ง } เพื่อวนซ้ำจนกว่าเงื่อนไขจะเป็นเท็จ',
                '📝 โครงสร้าง: while(i <= 5){ console.log(i); i++ }',
                '✅ ตัวอย่าง: let i = 1\nwhile(i <= 5){\n    console.log(i)\n    i++\n}'
            ],
            example: 'let i = 1\nwhile(i <= 3){\n    console.log(i)\n    i++\n}',
            expectedOutput: ['1', '2', '3', '4', '5'],
            testCode: (code) => {
                try {
                    const output = [];
                    const originalLog = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(code);
                    console.log = originalLog;
                    return output.length >= 5 && 
                           output.includes('1') && 
                           output.includes('5');
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 3,
            task: 'สร้าง arrow function ชื่อ add รับ a,b คืนผลบวก',
            solution: 'const add = (a, b) => a + b',
            hints: [
                '💭 Arrow function: const ชื่อ = (params) => expression',
                '📝 โครงสร้าง: const add = (a, b) => a + b',
                '✅ ตัวอย่าง: const add = (a, b) => a + b'
            ],
            example: 'const func = (x) => x * 2',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    eval(code);
                    return typeof add !== 'undefined' && 
                           typeof add === 'function' && 
                           add(2, 3) === 5;
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 3,
            task: 'สร้าง object ชื่อ person มี property name: "John"',
            solution: 'let person = {name: "John"}',
            hints: [
                '💭 Object ใช้ {} เขียน key: value',
                '📝 โครงสร้าง: let person = {name: "John"}',
                '✅ ตัวอย่าง: let person = {name: "John"}'
            ],
            example: 'let obj = {key: "value"}',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    eval(code);
                    return typeof person !== 'undefined' && 
                           person.name === 'John';
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 4,
            task: 'ใช้ map สร้าง array [2,4,6] จาก [1,2,3]',
            solution: '[1,2,3].map(x => x * 2)',
            hints: [
                '💭 array.map(callback) จะ transform แต่ละ element',
                '📝 โครงสร้าง: [1,2,3].map(x => x * 2)',
                '✅ ตัวอย่าง: [1,2,3].map(x => x * 2)'
            ],
            example: '[1,2].map(x => x + 1)',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    const result = eval(code);
                    return Array.isArray(result) && 
                           result.length === 3 && 
                           result[0] === 2 && 
                           result[1] === 4 && 
                           result[2] === 6;
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 4,
            task: 'Destructure {a:1, b:2} เอาแค่ a',
            solution: 'const {a} = {a:1, b:2}',
            hints: [
                '💭 const {key} = object จะดึง property ออกมา',
                '📝 โครงสร้าง: const {a} = {a:1, b:2}',
                '✅ ตัวอย่าง: const {a} = {a:1, b:2}'
            ],
            example: 'const {name} = person',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    eval(code);
                    return typeof a !== 'undefined' && a === 1;
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 4,
            task: 'ใช้ for...of loop วน array [10, 20, 30] แล้วแสดงแต่ละค่า',
            solution: 'let nums = [10, 20, 30]\nfor(let num of nums){\n    console.log(num)\n}',
            hints: [
                '💭 ใช้ for(let item of array){ } เพื่อวนแต่ละ element',
                '📝 โครงสร้าง: for(let num of nums){ console.log(num) }',
                '✅ ตัวอย่าง: let nums = [10, 20, 30]\nfor(let num of nums){\n    console.log(num)\n}'
            ],
            example: 'for(let item of myArray){\n    console.log(item)\n}',
            expectedOutput: ['10', '20', '30'],
            testCode: (code) => {
                try {
                    const output = [];
                    const originalLog = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(code);
                    console.log = originalLog;
                    return output.length >= 3 && 
                           output.includes('10') && 
                           output.includes('30');
                } catch (e) {
                    return false;
                }
            }
        },
        {
            level: 1,
            task: 'แสดงตัวเลข 100',
            solution: 'console.log(100)',
            hints: [
                '💭 ใช้ console.log() แสดงตัวเลขได้โดยตรง',
                '📝 โครงสร้าง: console.log(ตัวเลข)',
                '✅ ตัวอย่าง: console.log(100)'
            ],
            example: 'console.log(50)',
            expectedOutput: '100',
            testCode: (code) => {
                try {
                    const output = [];
                    const originalLog = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(code);
                    console.log = originalLog;
                    return output.some(o => o.includes('100'));
                } catch (e) {
                    return code.includes('console.log') && code.includes('100');
                }
            }
        },
        {
            level: 2,
            task: 'คำนวณ 10 * 5 แล้วแสดงผล',
            solution: 'console.log(10 * 5)',
            hints: [
                '💭 ใช้ console.log() แสดงผลการคำนวณได้',
                '📝 โครงสร้าง: console.log(10 * 5)',
                '✅ ตัวอย่าง: console.log(10 * 5)'
            ],
            example: 'console.log(2 * 3)',
            expectedOutput: '50',
            testCode: (code) => {
                try {
                    const output = [];
                    const originalLog = console.log;
                    console.log = (...args) => output.push(args.join(' '));
                    eval(code);
                    console.log = originalLog;
                    return output.some(o => o.includes('50'));
                } catch (e) {
                    return code.includes('console.log') && code.includes('10*5');
                }
            }
        },
        {
            level: 3,
            task: 'สร้าง function ชื่อ square รับ x คืน x^2',
            solution: 'function square(x){\n    return x * x\n}',
            hints: [
                '💭 function ชื่อ(พารามิเตอร์){ return ผลลัพธ์ }',
                '📝 โครงสร้าง: function square(x){ return x * x }',
                '✅ ตัวอย่าง: function square(x){ return x * x }'
            ],
            example: 'function sq(x){ return x * x }',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    eval(code);
                    return typeof square !== 'undefined' && 
                           typeof square === 'function' && 
                           square(5) === 25;
                } catch (e) {
                    return /function\s+square/.test(code) && code.includes('return');
                }
            }
        },
        {
            level: 4,
            task: 'ใช้ reduce หาผลรวมของ [1,2,3,4]',
            solution: '[1,2,3,4].reduce((a,b) => a + b, 0)',
            hints: [
                '💭 reduce: array.reduce((acc, val) => acc + val, 0)',
                '📝 โครงสร้าง: [1,2,3,4].reduce((a,b) => a + b, 0)',
                '✅ ตัวอย่าง: [1,2,3,4].reduce((a,b) => a + b, 0)'
            ],
            example: '[1,2].reduce((a,b) => a + b)',
            expectedOutput: null,
            testCode: (code) => {
                try {
                    const result = eval(code);
                    return result === 10;
                } catch (e) {
                    return /reduce.*=>.*\+/.test(code);
                }
            }
        }
    ],
    java: [
        {
            level: 1,
            task: 'แสดง "Hello World"',
            solution: 'System.out.println("Hello World");',
            hint: 'ใช้ System.out.println(ข้อความ);',
            example: 'System.out.println("Hi");'
        },
        {
            level: 1,
            task: 'ประกาศตัวแปร int ชื่อ x ค่า 10',
            solution: 'int x = 10;',
            hint: 'Java ต้องระบุ type: type ชื่อ = ค่า;',
            example: 'int num = 5;'
        },
        {
            level: 2,
            task: 'สร้าง array int[] ขนาด 3',
            solution: 'int[] arr = new int[3];',
            hint: 'type[] ชื่อ = new type[ขนาด];',
            example: 'int[] nums = new int[5];'
        },
        {
            level: 2,
            task: 'วน for loop 0 ถึง 4',
            solution: 'for(int i=0; i<5; i++){\n    System.out.println(i);\n}',
            hint: 'for(เริ่มต้น; เงื่อนไข; เพิ่ม){ คำสั่ง }',
            example: 'for(int i=0; i<3; i++){ }'
        },
        {
            level: 3,
            task: 'สร้าง method add คืนผลบวก a+b',
            solution: 'public int add(int a, int b){\n    return a + b;\n}',
            hint: 'access type ชื่อ(params){ return ผลลัพธ์ }',
            example: 'public int method(int x){ return x; }'
        }
    ],
    cpp: [
        {
            level: 1,
            task: 'แสดง "Hello World"',
            solution: 'cout << "Hello World";',
            hint: 'ใช้ cout << ข้อความ;',
            example: 'cout << "Hi";'
        },
        {
            level: 1,
            task: 'ประกาศตัวแปร int ชื่อ x ค่า 10',
            solution: 'int x = 10;',
            hint: 'C++ ต้องระบุ type: type ชื่อ = ค่า;',
            example: 'int num = 5;'
        },
        {
            level: 2,
            task: 'สร้าง array int ขนาด 5',
            solution: 'int arr[5];',
            hint: 'type ชื่อ[ขนาด];',
            example: 'int nums[10];'
        },
        {
            level: 2,
            task: 'วน for loop 0 ถึง 4',
            solution: 'for(int i=0; i<5; i++){\n    cout << i;\n}',
            hint: 'for(เริ่มต้น; เงื่อนไข; เพิ่ม){ คำสั่ง }',
            example: 'for(int i=0; i<3; i++){ }'
        },
        {
            level: 3,
            task: 'สร้าง function add คืนผลบวก',
            solution: 'int add(int a, int b){\n    return a + b;\n}',
            hint: 'return_type ชื่อ(params){ return ผลลัพธ์ }',
            example: 'int func(int x){ return x; }'
        }
    ]
};

// ===== Shop Items =====
// Default in-code items (used as fallback)
const defaultShopItems = [
    {
        id: 'health_potion',
        name: 'ยาฟื้นเลือด',
        icon: '🧪',
        price: 30,
        effect: 'ฟื้น HP 50',
        sellPrice: 15
    },
    {
        id: 'damage_boost',
        name: 'น้ำยาเพิ่มพลัง',
        icon: '⚡',
        price: 50,
        effect: 'เพิ่ม ATK 10',
        sellPrice: 25
    },
    {
        id: 'shield',
        name: 'โล่พลังงาน',
        icon: '🛡️',
        price: 40,
        effect: 'ป้องกัน 30 DMG',
        sellPrice: 20
    },
    {
        id: 'exp_boost',
        name: 'หนังสือประสบการณ์',
        icon: '📚',
        price: 60,
        effect: 'ได้รับ EXP +100',
        sellPrice: 30
    },
    {
        id: 'gold_boost',
        name: 'ถุงทอง',
        icon: '💰',
        price: 80,
        effect: 'ได้รับ Gold +150',
        sellPrice: 40
    },
    {
        id: 'full_heal',
        name: 'ยาเทพ',
        icon: '✨',
        price: 100,
        effect: 'ฟื้น HP เต็ม',
        sellPrice: 50
    },
    {
        id: 'skill_point',
        name: 'คัมภีร์ทักษะ',
        icon: '📖',
        price: 200,
        effect: 'ได้รับ Skill Point +1',
        sellPrice: 100
    }
];

// This will be the actual runtime list (overridden by items.json if available)
let shopItems = defaultShopItems;

async function loadItemsFromJson() {
    try {
        const res = await fetch('data/items.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load items.json');
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
            shopItems = data;
            // If the shop is currently open, re-render
            const shopModal = document.getElementById('shopModal');
            if (shopModal && shopModal.style.display === 'flex') {
                renderShop();
            }
        }
    } catch (e) {
        // Keep fallback items on any failure
        console.warn('Using default shop items (items.json not loaded):', e && e.message ? e.message : e);
    }
}

// ===== Equipment Items =====
const equipmentDatabase = {
    weapon: [
        {
            id: 'rusty_sword',
            name: 'ดาบสนิม',
            icon: 'asset/weapon/sword/25.png',
            rarity: 'common',
            stats: { atk: +5 },
            description: 'ดาบธรรมดาแต่อาจมีประโยชน์'
        },
        {
            id: 'iron_sword',
            name: 'ดาบเหล็ก',
            icon: 'asset/weapon/sword/34.png',
            rarity: 'uncommon',
            stats: { atk: +10 },
            description: 'ดาบเหล็กคุณภาพดี'
        },
        {
            id: 'steel_sword',
            name: 'ดาบเหล็กกล้า',
            icon: 'asset/weapon/sword/35.png',
            rarity: 'rare',
            stats: { atk: +15 },
            description: 'ดาบแข็งแกร่ง'
        },
        {
            id: 'legendary_sword',
            name: 'ดาบตำนาน',
            icon: 'asset/weapon/sword/45.png',
            rarity: 'legendary',
            stats: { atk: +25, critBonus: +8 },
            effects: {
                doubleStrikeChance: 0.25, // 25% โจมตี 2 ครั้ง
                malware: { chance: 0.3, damage: 10, turns: 3 } // 30% ติดสถานะ 3 เทิร์น
            },
            description: 'ดาบในตำนานที่เปล่งประกายพลัง'
        },
        {
            id: 'magic_staff',
            name: 'ไม้เท้าวิเศษ',
            icon: '🪄',
            rarity: 'epic',
            stats: { atk: +20, critBonus: +5 },
            description: 'ไม้เท้าเวทย์มนตร์'
        }
    ],
    armor: [
        {
            id: 'leather_armor',
            name: 'เกราะหนัง',
            icon: '🧥',
            rarity: 'common',
            stats: { maxHp: +20 },
            description: 'เกราะหนังเบา'
        },
        {
            id: 'chain_mail',
            name: 'เกราะโซ่',
            icon: '🦺',
            rarity: 'uncommon',
            stats: { maxHp: +30, defense: +2 },
            description: 'เกราะโซ่ที่แข็งแกร่ง'
        },
        {
            id: 'plate_armor',
            name: 'เกราะแผ่น',
            icon: '🛡️',
            rarity: 'rare',
            stats: { maxHp: +50, defense: +5 },
            description: 'เกราะหนักแต่แข็งแกร่ง'
        },
        {
            id: 'dragon_scale',
            name: 'เกราะเกล็ดมังกร',
            icon: '🐉',
            rarity: 'epic',
            stats: { maxHp: +80, defense: +10 },
            description: 'เกราะจากเกล็ดมังกร'
        }
    ],
    accessory: [
        {
            id: 'bronze_ring',
            name: 'แหวนทองแดง',
            icon: '💍',
            rarity: 'common',
            stats: { atk: +3, maxHp: +10 },
            description: 'แหวนธรรมดา'
        },
        {
            id: 'silver_ring',
            name: 'แหวนเงิน',
            icon: '💎',
            rarity: 'uncommon',
            stats: { atk: +5, maxHp: +20, critBonus: +3 },
            description: 'แหวนเงินมีค่า'
        },
        {
            id: 'gold_ring',
            name: 'แหวนทอง',
            icon: '👑',
            rarity: 'rare',
            stats: { atk: +8, maxHp: +30, critBonus: +5 },
            description: 'แหวนทองล้ำค่า'
        },
        {
            id: 'legendary_amulet',
            name: 'สร้อยวิเศษ',
            icon: '✨',
            rarity: 'legendary',
            stats: { atk: +15, maxHp: +50, critBonus: +10, outputBonus: +10 },
            description: 'สร้อยจากตำนาน'
        }
    ]
};

// Rarity colors
const rarityColors = {
    common: '#9e9e9e',
    uncommon: '#4caf50',
    rare: '#2196f3',
    epic: '#9c27b0',
    legendary: '#ff9800'
};

// ===== Random Events =====
const randomEvents = [
    {
        type: 'treasure',
        icon: '💎',
        title: 'พบหีบสมบัติ!',
        description: 'คุณเจอหีบสมบัติกลางทาง ได้รับ 100 Gold!',
        reward: { gold: 100 }
    },
    {
        type: 'heal',
        icon: '💚',
        title: 'น้ำพุศักดิ์สิทธิ์',
        description: 'คุณพบน้ำพุวิเศษที่ฟื้นฟูพลังชีวิต HP เต็ม!',
        reward: { heal: 'full' }
    },
    {
        type: 'exp',
        icon: '⭐',
        title: 'นักปราชญ์แห่งโค้ด',
        description: 'นักปราชญ์ให้ความรู้แก่คุณ ได้รับ EXP 80!',
        reward: { exp: 80 }
    },
    {
        type: 'ambush',
        icon: '👿',
        title: 'ซุ่มโจมตี!',
        description: 'มอนสเตอร์ซุ่มโจมตี! เสีย HP 30',
        reward: { damage: 30 }
    },
    {
        type: 'choice',
        icon: '🧝',
        title: 'พ่อค้าลึกลับ',
        description: 'พ่อค้าลึกลับเสนอขายของวิเศษ คุณจะเลือกอะไร?',
        choices: [
            {
                text: '📚 ซื้อหนังสือเวทย์มนต์ (80 Gold)',
                cost: 80,
                reward: { item: 'exp_boost', count: 2 },
                message: 'ได้รับหนังสือประสบการณ์ x2!'
            },
            {
                text: '⚔️ ซื้ออาวุธเก่า (100 Gold)',
                cost: 100,
                reward: { atk: 5 },
                message: 'ได้รับอาวุธใหม่! ATK +5 (ถาวร)'
            },
            {
                text: '🚪 เดินหนีไป',
                cost: 0,
                reward: {},
                message: 'คุณเดินหนีไบโดยไม่ซื้ออะไร'
            }
        ]
    },
    {
        type: 'choice',
        icon: '🎰',
        title: 'เครื่องพนัน',
        description: 'พบเครื่องพนันลึกลับ จะลองโชคหรือไม่?',
        choices: [
            {
                text: '🎲 เสี่ยงโชค 50 Gold',
                cost: 50,
                reward: { gamble: true, win: 150, lose: 0 },
                message: ''
            },
            {
                text: '💰 เสี่ยงโชค 100 Gold',
                cost: 100,
                reward: { gamble: true, win: 300, lose: 0 },
                message: ''
            },
            {
                text: '🚪 ไม่เล่น',
                cost: 0,
                reward: {},
                message: 'คุณเลือกไม่เสี่ยงโชค'
            }
        ]
    },
    {
        type: 'choice',
        icon: '🧪',
        title: 'หมอยาลึกลับ',
        description: 'พบหมอยาที่ขายยาวิเศษ จะซื้อหรือไม่?',
        choices: [
            {
                text: '🧪 ยาฟื้นเลือด x3 (60 Gold)',
                cost: 60,
                reward: { item: 'health_potion', count: 3 },
                message: 'ได้รับยาฟื้นเลือด x3!'
            },
            {
                text: '✨ ยาเทพ x1 (80 Gold)',
                cost: 80,
                reward: { item: 'full_heal', count: 1 },
                message: 'ได้รับยาเทพ!'
            },
            {
                text: '🚪 ไม่ซื้อ',
                cost: 0,
                reward: {},
                message: 'คุณเดินหนีไป'
            }
        ]
    }
];

// ===== Player Classes =====
const playerClasses = {
    warrior: {
        name: 'นักรบ',
        icon: '⚔️',
        description: 'พลังโจมตีสูง HP ปานกลาง',
        stats: { hp: 120, maxHp: 120, atk: 35, gold: 50 },
        bonus: 'Critical chance +10%'
    },
    mage: {
        name: 'นักเวทย์',
        icon: '🔮',
        description: 'พลังโจมตีสูงมาก HP ต่ำ',
        stats: { hp: 80, maxHp: 80, atk: 40, gold: 50 },
        bonus: 'Damage bonus +20%'
    },
    tank: {
        name: 'แทงค์',
        icon: '🛡️',
        description: 'HP สูงมาก พลังโจมตีต่ำ',
        stats: { hp: 150, maxHp: 150, atk: 20, gold: 50 },
        bonus: 'Damage reduction 15%'
    },
    rogue: {
        name: 'นักล่า',
        icon: '🗡️',
        description: 'สมดุล Critical สูง',
        stats: { hp: 100, maxHp: 100, atk: 30, gold: 50 },
        bonus: 'Critical chance +15%'
    }
};

// ===== Class Selection =====
function openClassModal() {
    document.getElementById('classModal').style.display = 'flex';
}

function closeClassModal() {
    document.getElementById('classModal').style.display = 'none';
}

function selectClass(className) {
    const playerClass = playerClasses[className];
    if (!playerClass) return;
    
    // Apply class stats
    gameState.playerClass = className;
    gameState.player.hp = playerClass.stats.hp;
    gameState.player.maxHp = playerClass.stats.maxHp;
    gameState.player.atk = playerClass.stats.atk;
    gameState.player.gold = playerClass.stats.gold;
    
    // Apply skill bonuses
    applySkillBonuses();
    
    // Update player sprite based on class
    const classIcons = {
        warrior: '⚔️',
        mage: '🔮',
        tank: '🛡️',
        rogue: '🗡️'
    };
    const spriteElement = document.getElementById('playerSprite');
    if (spriteElement) {
        spriteElement.textContent = classIcons[className] || '🧙‍♂️';
    }
    
    // Close modal and show language selection
    closeClassModal();
    if (!gameState.language) {
        document.getElementById('languageScreen').style.display = 'flex';
    }
    updateClassSkillButton();
}

// ===== Skill Tree Definitions =====
const skillTree = {
    attackBoost: {
        name: 'พลังโจมตี',
        icon: '⚔️',
        description: 'เพิ่ม ATK +2 ต่อระดับ',
        maxLevel: 5,
        costPerLevel: 1,
        effect: (level) => ({ atk: level * 2 })
    },
    hpBoost: {
        name: 'พลังชีวิต',
        icon: '❤️',
        description: 'เพิ่ม Max HP +10 ต่อระดับ',
        maxLevel: 5,
        costPerLevel: 1,
        effect: (level) => ({ maxHp: level * 10 })
    },
    critChance: {
        name: 'โชคดี',
        icon: '💥',
        description: 'เพิ่ม Critical Chance +2% ต่อระดับ',
        maxLevel: 5,
        costPerLevel: 1,
        effect: (level) => ({ critBonus: level * 2 })
    },
    damageReduction: {
        name: 'ป้องกัน',
        icon: '🛡️',
        description: 'ลดความเสียหาย +1% ต่อระดับ',
        maxLevel: 5,
        costPerLevel: 1,
        effect: (level) => ({ defense: level * 1 })
    },
    outputMultiplier: {
        name: 'Output Master',
        icon: '⭐',
        description: 'เพิ่ม Output Damage +5% ต่อระดับ',
        maxLevel: 3,
        costPerLevel: 2,
        effect: (level) => ({ outputBonus: level * 5 })
    }
};

// ===== Skill Tree Functions =====
function openSkillTree() {
    renderSkillTree();
    document.getElementById('skillTreeModal').style.display = 'flex';
}

function closeSkillTree() {
    document.getElementById('skillTreeModal').style.display = 'none';
}

function renderSkillTree() {
    const container = document.getElementById('skillTreeContainer');
    const skillPointsElement = document.getElementById('skillPoints');
    
    if (skillPointsElement) {
        skillPointsElement.textContent = gameState.skillPoints;
    }
    
    container.innerHTML = '';
    
    Object.entries(skillTree).forEach(([skillId, skillDef]) => {
        const currentLevel = gameState.skills[skillId] || 0;
        const canUpgrade = currentLevel < skillDef.maxLevel && gameState.skillPoints >= skillDef.costPerLevel;
        
        const skillDiv = document.createElement('div');
        skillDiv.className = 'skill-node';
        if (currentLevel > 0) skillDiv.classList.add('skill-unlocked');
        if (currentLevel >= skillDef.maxLevel) skillDiv.classList.add('skill-maxed');
        
        skillDiv.innerHTML = `
            <div class="skill-icon">${skillDef.icon}</div>
            <div class="skill-info">
                <h3>${skillDef.name}</h3>
                <p>${skillDef.description}</p>
                <div class="skill-level">
                    <span>Level: ${currentLevel}/${skillDef.maxLevel}</span>
                </div>
                ${currentLevel < skillDef.maxLevel ? `
                    <button class="btn-upgrade-skill" ${!canUpgrade ? 'disabled' : ''} 
                            onclick="upgradeSkill('${skillId}')">
                        ⬆ Upgrade (Cost: ${skillDef.costPerLevel} SP)
                    </button>
                ` : '<div class="skill-max-text">MAX LEVEL</div>'}
            </div>
        `;
        
        container.appendChild(skillDiv);
    });
}

function upgradeSkill(skillId) {
    const skillDef = skillTree[skillId];
    if (!skillDef) return;
    
    const currentLevel = gameState.skills[skillId] || 0;
    
    // Check if can upgrade
    if (currentLevel >= skillDef.maxLevel) {
        addLog('⚠️ Skill นี้ Level สูงสุดแล้ว!', 'log-info');
        return;
    }
    
    if (gameState.skillPoints < skillDef.costPerLevel) {
        addLog('⚠️ Skill Points ไม่พอ!', 'log-info');
        return;
    }
    
    // Upgrade skill
    gameState.skills[skillId] = currentLevel + 1;
    gameState.skillPoints -= skillDef.costPerLevel;
    
    // Apply bonuses
    applySkillBonuses();
    
    // Update UI
    renderSkillTree();
    updateUI();
    
    addLog(`✨ อัพเกรด ${skillDef.name} เป็น Level ${gameState.skills[skillId]}!`, 'log-defend');
}

function applySkillBonuses() {
    // Reset to base stats (will be set by class)
    const playerClass = gameState.playerClass ? playerClasses[gameState.playerClass] : null;
    if (!playerClass) {
        // If no class selected yet, don't apply
        return;
    }
    
    // Base stats from class
    const baseMaxHp = playerClass.stats.maxHp;
    const baseAtk = playerClass.stats.atk;
    
    // Calculate skill bonuses
    let hpBonus = 0;
    let atkBonus = 0;
    
    Object.entries(gameState.skills).forEach(([skillId, level]) => {
        if (level > 0) {
            const skillDef = skillTree[skillId];
            const effect = skillDef.effect(level);
            
            if (effect.atk) atkBonus += effect.atk;
            if (effect.maxHp) hpBonus += effect.maxHp;
        }
    });
    
    // Calculate equipment bonuses
    let equipmentHpBonus = 0;
    let equipmentAtkBonus = 0;
    
    if (gameState.equipment.weapon && gameState.equipment.weapon.stats) {
        if (gameState.equipment.weapon.stats.atk) equipmentAtkBonus += gameState.equipment.weapon.stats.atk;
        if (gameState.equipment.weapon.stats.maxHp) equipmentHpBonus += gameState.equipment.weapon.stats.maxHp;
    }
    if (gameState.equipment.armor && gameState.equipment.armor.stats) {
        if (gameState.equipment.armor.stats.atk) equipmentAtkBonus += gameState.equipment.armor.stats.atk;
        if (gameState.equipment.armor.stats.maxHp) equipmentHpBonus += gameState.equipment.armor.stats.maxHp;
    }
    if (gameState.equipment.accessory && gameState.equipment.accessory.stats) {
        if (gameState.equipment.accessory.stats.atk) equipmentAtkBonus += gameState.equipment.accessory.stats.atk;
        if (gameState.equipment.accessory.stats.maxHp) equipmentHpBonus += gameState.equipment.accessory.stats.maxHp;
    }
    
    // Apply to stats
    const oldMaxHp = gameState.player.maxHp;
    gameState.player.maxHp = baseMaxHp + hpBonus + equipmentHpBonus;
    gameState.player.atk = baseAtk + atkBonus + equipmentAtkBonus;
    
    // Adjust current HP if max HP increased
    if (gameState.player.maxHp > oldMaxHp) {
        gameState.player.hp += (gameState.player.maxHp - oldMaxHp);
    }
    
    // Ensure HP doesn't exceed max or go below 0
    gameState.player.hp = Math.max(1, Math.min(gameState.player.hp, gameState.player.maxHp));
}

// ===== Language Selection =====
function selectLanguage(lang) {
    // Check if class is selected first
    if (!gameState.playerClass) {
        openClassModal();
        return;
    }
    
    gameState.language = lang;
    document.getElementById('languageScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'block';
    document.getElementById('currentLang').textContent = lang.charAt(0).toUpperCase() + lang.slice(1);
    
    // Change CodeMirror mode based on language
    changeEditorMode(lang);
    
    loadChallenge();
    updateUI();
    updateClassSkillButton();
}

// Initialize - will be called on DOMContentLoaded

// ===== Load Challenge =====
function loadChallenge() {
    if (gameState.challengeDisabled) {
        const el = document.getElementById('challengeText');
        if (el) el.textContent = '— โหมดสกิล —';
        return;
    }
    const langChallenges = challenges[gameState.language];
    if (!langChallenges || !Array.isArray(langChallenges)) {
        const el = document.getElementById('challengeText');
        if (el) el.textContent = '— โหมดเขียนโค้ด (ไม่มีโจทย์สำหรับภาษานี้) —';
        return;
    }
    const bossLevel = gameState.boss.level;
    
    // Filter challenges based on boss level
    let availableChallenges = langChallenges.filter(c => c.level <= Math.min(bossLevel, 4));
    
    // Avoid repeating recent challenges (exclude last 2-3 challenges)
    if (gameState.recentChallenges.length > 0 && availableChallenges.length > gameState.recentChallenges.length) {
        const recentTasks = gameState.recentChallenges.map(c => c.task);
        availableChallenges = availableChallenges.filter(c => !recentTasks.includes(c.task));
    }
    
    // If no challenges available after filtering, use all challenges
    if (availableChallenges.length === 0) {
        availableChallenges = langChallenges.filter(c => c.level <= Math.min(bossLevel, 4));
    }
    
    const challenge = availableChallenges[Math.floor(Math.random() * availableChallenges.length)];
    
    // Add to recent challenges (keep only last 2)
    gameState.recentChallenges.push(challenge);
    if (gameState.recentChallenges.length > 2) {
        gameState.recentChallenges.shift(); // Remove oldest
    }
    
    gameState.currentChallenge = challenge;
    gameState.currentHintLevel = 0; // Reset hint level when new challenge loads
    document.getElementById('challengeText').textContent = `💻 ${challenge.task}`;
}

// ===== Submit Code =====
async function submitCode() {
    const userCode = getCodeFromEditor().trim();
    const challenge = gameState.currentChallenge;
    
    if (!userCode) {
        addLog('⚠️ กรุณาเขียนโค้ด!', 'log-info');
        return;
    }

    // Show outputs (best-effort collection) - wait for async
    try {
        await collectOutputs(userCode, gameState.language);
    } catch(_e) { }
    
    let isValid = false;
    let outputCount = 0;
    
    // If challenge is disabled (skill mode), skip validation and attack using outputs only
    if (gameState.challengeDisabled) {
        let outputCount = countOutputs(userCode, gameState.language);
        if (outputCount === 0) outputCount = 1;
        // Use stronger damage when using class skill (2x base)
        playerAttack(outputCount, 2);
        clearCodeEditor();
        gameState.currentHintLevel = 0;
        // Set cooldown and re-enable challenges for next turns
        gameState.classSkillCooldown = 4;
        updateClassSkillButton();
        // Re-enable challenges for next turn
        gameState.challengeDisabled = false;
        if (gameState.boss.hp > 0) setTimeout(() => loadChallenge(), 500);
        return;
    }

    // Try executing code and checking result
    if (challenge.testCode && gameState.language === 'javascript') {
        // For JavaScript, execute the code
        try {
            const result = challenge.testCode(userCode);
            if (typeof result === 'object' && result !== null) {
                isValid = result.isValid || false;
                outputCount = result.outputCount || 0;
            } else {
                isValid = result;
                // Count outputs manually for JavaScript
                outputCount = countOutputs(userCode, 'javascript');
            }
        } catch (e) {
            isValid = false;
            outputCount = 0;
        }
    } else if (challenge.testCode && gameState.language === 'python') {
        // For Python, use testCode which already handles Python syntax
        try {
            const result = challenge.testCode(userCode);
            if (typeof result === 'object' && result !== null) {
                isValid = result.isValid || false;
                outputCount = result.outputCount || 0;
            } else {
                isValid = result;
                // Count outputs manually for Python
                outputCount = countOutputs(userCode, 'python');
            }
        } catch (e) {
            // Fallback to flexible pattern matching
            isValid = validateCodeFlexibly(userCode, challenge);
            outputCount = countOutputs(userCode, 'python');
        }
    } else {
        // For Java/C++, use flexible pattern matching
        isValid = validateCodeFlexibly(userCode, challenge);
        outputCount = countOutputs(userCode, gameState.language);
    }
    
    if (isValid) {
        // Use actual output count from execution if available
        if (actualOutputCount > 0) {
            outputCount = actualOutputCount;
        } else if (outputCount === 0) {
            // Fallback to estimation
            outputCount = countOutputs(userCode, gameState.language);
        }
        
        // Ensure minimum outputCount of 1 to prevent zero damage
        if (outputCount === 0) {
            outputCount = 1;
        }
        
        // Correct answer - pass outputCount to playerAttack
        playerAttack(outputCount);
        clearCodeEditor();
        gameState.currentHintLevel = 0; // Reset hint level on success
        
        if (gameState.boss.hp > 0) {
            // Load new challenge immediately (reduced delay for faster gameplay)
            setTimeout(() => loadChallenge(), 500);
        }
        // Tick cooldown at end of player's normal turn
        tickClassSkillCooldown();
    } else {
        // Wrong answer
        bossCounterAttack();
        addLog(`❌ โค้ดไม่ถูกต้อง! ลองใหม่อีกครั้ง`, 'log-info');
        tickClassSkillCooldown();
    }
}

// ===== Count Outputs =====
function countOutputs(code, language) {
    let count = 0;
    
    // Don't try to execute code with input() - just estimate from structure
    try {
        // Estimate from code structure
        if (language === 'python') {
            const printMatches = code.match(/print\s*\(/g);
            if (printMatches) {
                count += printMatches.length;
            }
            if (code.includes('for') && code.includes('range')) {
                const rangeMatch = code.match(/range\s*\((\d+)\)/);
                if (rangeMatch) {
                    count = Math.max(count, parseInt(rangeMatch[1]) || 1);
                }
            }
        } else if (language === 'javascript') {
            const logMatches = code.match(/console\.log\s*\(/g);
            if (logMatches) {
                count += logMatches.length;
            }
            if (code.includes('for') && code.includes('i<')) {
                const loopMatch = code.match(/i\s*<\s*(\d+)/);
                if (loopMatch) {
                    count = Math.max(count, parseInt(loopMatch[1]) || 1);
                }
            }
        } else {
            // For other languages, estimate from code structure
            const printMatches = code.match(/(print|cout|System\.out\.println)\s*\(/g);
            if (printMatches) {
                count += printMatches.length;
            }
        }
    } catch (e) {
        count = 1;
    }
    
    return Math.max(1, count); // At least 1 output
}

// ===== Flexible Code Validation =====
function validateCodeFlexibly(userCode, challenge) {
    // Remove whitespace differences
    const normalizedUser = userCode.replace(/\s+/g, ' ').trim().toLowerCase();
    const normalizedSolution = challenge.solution.replace(/\s+/g, ' ').trim().toLowerCase();
    
    // Check if code contains key elements
    const keyElements = extractKeyElements(challenge);
    const userHasKeys = keyElements.every(key => 
        normalizedUser.includes(key.toLowerCase())
    );
    
    // Also check if it's close to solution (85% similarity)
    const similarity = calculateSimilarity(normalizedUser, normalizedSolution);
    
    return userHasKeys && similarity > 0.7;
}

function extractKeyElements(challenge) {
    const solution = challenge.solution;
    const keys = [];
    
    // Extract important keywords and patterns
    if (solution.includes('print')) keys.push('print');
    if (solution.includes('console.log')) keys.push('console.log');
    if (solution.includes('def ')) keys.push('def');
    if (solution.includes('function')) keys.push('function');
    if (solution.includes('for ')) keys.push('for');
    if (solution.includes('lambda')) keys.push('lambda');
    if (solution.includes('=>')) keys.push('=>');
    if (solution.includes('[') && solution.includes(']')) keys.push('[]');
    if (solution.includes('{') && solution.includes('}')) keys.push('{}');
    
    // Extract variable names
    const varMatch = solution.match(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=/);
    if (varMatch) keys.push(varMatch[1]);
    
    // Extract string literals
    const strMatch = solution.match(/["']([^"']+)["']/);
    if (strMatch) keys.push(strMatch[1]);
    
    return keys;
}

function calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = getEditDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
}

function getEditDistance(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    return matrix[str2.length][str1.length];
}

// ===== Python Loop Converter =====
function convertPythonLoop(pyCode) {
    const lines = pyCode.split('\n');
    let result = [];
    const indentStack = [0];
    
    for (let i = 0; i < lines.length; i++) {
        const originalLine = lines[i];
        const line = originalLine.trim();
        if (!line) continue;
        
        const indent = originalLine.match(/^(\s*)/)[1].length;
        const prevIndent = indentStack[indentStack.length - 1];
        
        // Close braces if indent decreased
        while (indent < prevIndent && indentStack.length > 1) {
            indentStack.pop();
            result.push('}');
        }
        
        // Convert Python syntax to JavaScript
        let jsLine = line;
        
        // Convert print() to console.log()
        jsLine = jsLine.replace(/print\s*\(/g, 'console.log(');

        // Convert Python input() to awaited async input in JS runtime
        // Our execution wrapper uses an async IIFE, so 'await' is valid at top-level
        jsLine = jsLine.replace(/\binput\s*\(/g, 'await window.input(');
        
        // Convert variable assignment
        if (/^(\w+)\s*=\s*(.+)$/.test(jsLine) && !jsLine.includes('var') && !jsLine.includes('let') && !jsLine.includes('const')) {
            jsLine = jsLine.replace(/^(\w+)\s*=\s*/, 'var $1 = ');
        }
        
        // Convert +=, -=, *=, /=
        jsLine = jsLine.replace(/(\w+)\s*\+=\s*(\d+)/g, '$1 = $1 + $2');
        jsLine = jsLine.replace(/(\w+)\s*-=\s*(\d+)/g, '$1 = $1 - $2');
        jsLine = jsLine.replace(/(\w+)\s*\*=\s*(\d+)/g, '$1 = $1 * $2');
        jsLine = jsLine.replace(/(\w+)\s*\/=\s*(\d+)/g, '$1 = $1 / $2');
        
        // Convert for i in range(start, end, step): - must check before other range patterns
        jsLine = jsLine.replace(/for\s+(\w+)\s+in\s+range\s*\((\d+),\s*(\d+),\s*(\d+)\)\s*:/g, 
            'for(let $1 = $2; $1 < $3; $1 += $4) {');
        
        // Convert for i in range(start, end): - must check before range(n)
        jsLine = jsLine.replace(/for\s+(\w+)\s+in\s+range\s*\((\d+),\s*(\d+)\)\s*:/g, 
            'for(let $1 = $2; $1 < $3; $1++) {');
        
        // Convert for i in range(n):
        jsLine = jsLine.replace(/for\s+(\w+)\s+in\s+range\s*\((\d+)\)\s*:/g, 
            'for(let $1 = 0; $1 < $2; $1++) {');
        
        // Convert for item in list: - must check after range patterns
        jsLine = jsLine.replace(/for\s+(\w+)\s+in\s+(\w+)\s*:/g, 
            'for(let $1 of $2) {');
        
        // Convert while loop
        jsLine = jsLine.replace(/while\s+(.+?)\s*:/g, 'while($1) {');
        
        // Convert def to function
        jsLine = jsLine.replace(/def\s+(\w+)\s*\(([^)]*)\)\s*:/g, 
            'function $1($2) {');
        
        // Handle indentation - add opening brace for indented lines
        if (indent > prevIndent) {
            result.push(jsLine);
            // If this line starts a new block, track it
            if (jsLine.includes('{') || jsLine.match(/(for|while|function|if|else)\s*[\(<]/)) {
                indentStack.push(indent);
            } else {
                // This is an indented line inside previous block
                indentStack.push(indent);
            }
        } else {
            result.push(jsLine);
            // If this line starts a new block, track it
            if (jsLine.includes('{') || jsLine.match(/(for|while|function|if|else)\s*[\(<]/)) {
                indentStack.push(indent);
            }
        }
    }
    
    // Close remaining braces
    while (indentStack.length > 1) {
        indentStack.pop();
        result.push('}');
    }
    
    return result.join('\n');
}

// ===== Python to JavaScript Converter (for validation) =====
function convertPythonToJS(pyCode) {
    return convertPythonLoop(pyCode);
}

// Enter key to submit
document.addEventListener('DOMContentLoaded', () => {
    const codeInput = document.getElementById('codeInput');
    if (codeInput) {
        codeInput.addEventListener('keydown', (e) => {
            // Use Ctrl+Enter or Cmd+Enter to submit code
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                submitCode();
            }
            // Allow normal Enter for line breaks
        });
    }
});

// ===== Combat System =====
function playerAttack(outputCount = 1, damageMultiplier = 1) {
    // Tick ongoing boss status effects at the start of player's turn
    processBossStatusEffects();
    const baseDamage = gameState.player.atk;
    const playerClass = gameState.playerClass ? playerClasses[gameState.playerClass] : null;
    
    // Calculate crit chance based on class and skills
    let critChance = 0.2;
    if (playerClass) {
        if (gameState.playerClass === 'warrior') critChance = 0.3; // +10%
        if (gameState.playerClass === 'rogue') critChance = 0.35; // +15%
    }
    // Add skill bonus
    const critSkillLevel = gameState.skills.critChance || 0;
    critChance += (critSkillLevel * 0.02); // +2% per level
    
    // Add equipment crit bonus
    let equipmentCritBonus = 0;
    if (gameState.equipment.weapon && gameState.equipment.weapon.stats && gameState.equipment.weapon.stats.critBonus) {
        equipmentCritBonus = gameState.equipment.weapon.stats.critBonus;
    }
    if (gameState.equipment.accessory && gameState.equipment.accessory.stats && gameState.equipment.accessory.stats.critBonus) {
        equipmentCritBonus += gameState.equipment.accessory.stats.critBonus;
    }
    critChance += (equipmentCritBonus * 0.01); // Equipment gives +1% per point
    
    const isCrit = Math.random() < critChance;
    
    // Damage = base damage * output count
    const outputMultiplier = outputCount;
    let baseDamageWithOutput = baseDamage * outputMultiplier;
    // Apply skill damage multiplier (from class skill usage)
    if (damageMultiplier && damageMultiplier > 1) {
        baseDamageWithOutput = Math.floor(baseDamageWithOutput * damageMultiplier);
    }
    
    // Apply class bonuses
    if (playerClass && gameState.playerClass === 'mage') {
        baseDamageWithOutput = Math.floor(baseDamageWithOutput * 1.2); // +20% damage
    }
    
    // Apply output multiplier skill
    const outputSkillLevel = gameState.skills.outputMultiplier || 0;
    if (outputSkillLevel > 0) {
        baseDamageWithOutput = Math.floor(baseDamageWithOutput * (1 + outputSkillLevel * 0.05));
    }
    
    // Apply equipment output bonus
    if (gameState.equipment.accessory && gameState.equipment.accessory.stats && gameState.equipment.accessory.stats.outputBonus) {
        const equipmentOutputBonus = gameState.equipment.accessory.stats.outputBonus;
        baseDamageWithOutput = Math.floor(baseDamageWithOutput * (1 + equipmentOutputBonus * 0.01));
    }
    
    const damage = isCrit ? Math.floor(baseDamageWithOutput * 1.5) : Math.floor(baseDamageWithOutput);

    // Determine extra hits from weapon effects
    let hits = 1;
    const weapon = gameState.equipment.weapon;
    if (weapon && weapon.effects && weapon.effects.doubleStrikeChance) {
        if (Math.random() < weapon.effects.doubleStrikeChance) {
            hits = 2;
            addLog('🗡️ เอฟเฟกต์ Double Strike! โจมตี 2 ครั้ง', 'log-attack');
        }
    }

    for (let i = 0; i < hits; i++) {
        const previousHp = gameState.boss.hp;
        gameState.boss.hp = Math.max(0, gameState.boss.hp - damage);
        const damageText = isCrit ? `💥 ${damage}!` : `-${damage}`;
        showFloatingText(damageText, 'negative');
        updateBossHP();
        
        // Play attack sound
        if (gameState.boss.hp <= 0 && previousHp > 0) {
            // Boss just died - play death sound
            playSound('asset/sfx/violent-sword-slice-393839.mp3');
        } else {
            // Normal attack sound
            playSound('asset/sfx/sword-blade-slicing-flesh-352708.mp3');
        }
        
        if (gameState.boss.hp <= 0) break;
    }

    const critText = isCrit ? ' 💥 CRITICAL!' : '';
    const outputText = outputCount > 1 ? ` (${outputCount} outputs x${outputMultiplier})` : '';
    const multiHitText = hits > 1 ? ` x${hits}` : '';
    const skillText = (damageMultiplier && damageMultiplier > 1) ? ` [Skill x${damageMultiplier}]` : '';
    addLog(`⚔️ โจมตีสำเร็จ! สร้างความเสียหาย ${damage}${multiHitText}${outputText}${critText}${skillText}`, 'log-attack');

    // Attempt to apply weapon status effects (e.g., malware)
    if (weapon && weapon.effects && weapon.effects.malware) {
        const eff = weapon.effects.malware;
        if (Math.random() < (eff.chance || 0)) {
            // Add or refresh malware effect
            const existing = (gameState.boss.statusEffects || []).find(e => e.type === 'malware');
            if (existing) {
                existing.turns = Math.max(existing.turns, eff.turns || 3);
                existing.damage = eff.damage || 10;
            } else {
                if (!gameState.boss.statusEffects) gameState.boss.statusEffects = [];
                gameState.boss.statusEffects.push({ type: 'malware', turns: eff.turns || 3, damage: eff.damage || 10 });
            }
            addLog('🐛 ติดเอฟเฟกต์ Malware! ศัตรูจะเสีย HP ต่อเทิร์น', 'log-attack');
        }
    }
    
    if (gameState.boss.hp <= 0) {
        bossDefeated();
    }
}

// Apply ongoing boss effects (e.g., malware DOT) at the start of player's turn
function processBossStatusEffects() {
    if (!gameState.boss || !gameState.boss.statusEffects || gameState.boss.statusEffects.length === 0) return;
    const remaining = [];
    gameState.boss.statusEffects.forEach(effect => {
        if (effect.type === 'malware' && effect.turns > 0) {
            const dmg = Math.max(1, effect.damage || 10);
            gameState.boss.hp = Math.max(0, gameState.boss.hp - dmg);
            addLog(`🐛 Malware ทำงาน! บอสเสีย ${dmg} HP`, 'log-attack');
            showFloatingText(`-${dmg}`, 'negative');
            updateBossHP();
            effect.turns--;
            if (effect.turns > 0) remaining.push(effect);
        } else {
            // Unrecognized effects pass through
            if (effect.turns && effect.turns > 0) remaining.push(effect);
        }
    });
    gameState.boss.statusEffects = remaining;
}

function bossCounterAttack() {
    let damage = gameState.boss.atk;
    const playerClass = gameState.playerClass ? playerClasses[gameState.playerClass] : null;
    
    // Apply class defense (Tank gets 15% damage reduction)
    if (playerClass) {
        if (gameState.playerClass === 'tank') damage = Math.floor(damage * 0.85); // 15% reduction
    }
    
    // Apply skill defense
    const defenseSkillLevel = gameState.skills.damageReduction || 0;
    if (defenseSkillLevel > 0) {
        damage = Math.floor(damage * (1 - defenseSkillLevel * 0.01));
    }
    
    // Apply equipment defense
    let equipmentDefense = 0;
    if (gameState.equipment.armor && gameState.equipment.armor.stats && gameState.equipment.armor.stats.defense) {
        equipmentDefense = gameState.equipment.armor.stats.defense;
        damage = Math.floor(damage * (1 - equipmentDefense * 0.01));
    }
    
    // Check shield
    if (gameState.inventory.shield > 0) {
        gameState.inventory.shield--;
        damage = Math.max(0, damage - 30);
        addLog('🛡️ โล่พลังงานป้องกันความเสียหาย!', 'log-defend');
        updateBag();
    }
    
    gameState.player.hp = Math.max(0, gameState.player.hp - damage);
    
    // Show floating damage text for player
    if (damage > 0) {
        showFloatingText(`-${damage} HP`, 'negative');
    }
    
    addLog(`💢 Boss โจมตีสวนกลับ! สร้างความเสียหาย ${damage}`, 'log-attack');
    
    updatePlayerHP();
    
    if (gameState.player.hp <= 0) {
        gameOver();
    }
}

// ===== Boss Defeated =====
function bossDefeated() {
    gameState.bossesDefeated++;
    gameState.stagesSinceEvent++;
    
    const goldReward = Math.floor(50 * (1 + gameState.boss.level * 0.5));
    const expReward = Math.floor(60 * (1 + gameState.boss.level * 0.3));
    
    gameState.player.gold += goldReward;
    gameState.player.exp += expReward;
    
    // Random item drop (consumables)
    let itemReward = '';
    if (Math.random() < 0.3) {
        const items = Object.keys(gameState.inventory);
        const randomItem = items[Math.floor(Math.random() * items.length)];
        gameState.inventory[randomItem]++;
        const itemNames = {
            'health_potion': 'ยาฟื้นเลือด 🧪',
            'damage_boost': 'น้ำยาเพิ่มพลัง ⚡',
            'shield': 'โล่พลังงาน 🛡️',
            'exp_boost': 'หนังสือประสบการณ์ 📚',
            'gold_boost': 'ถุงทอง 💰',
            'full_heal': 'ยาเทพ ✨'
        };
        itemReward = `🎁 ได้รับ ${itemNames[randomItem]}`;
    }
    
    // Equipment drop (higher chance as boss level increases)
    const equipmentDropChance = 0.3 + (gameState.boss.level * 0.05);
    let equipmentDrop = null;
    if (Math.random() < equipmentDropChance) {
        equipmentDrop = generateEquipmentDrop(gameState.boss.level);
        if (equipmentDrop) {
            // Check if player already has this equipment
            const existingIndex = gameState.equipmentInventory.findIndex(
                eq => eq.id === equipmentDrop.id && eq.type === equipmentDrop.type
            );
            
            if (existingIndex >= 0) {
                // Already have it, just notify
                itemReward += (itemReward ? ' | ' : '') + `✨ ได้รับ ${equipmentDrop.name} (มีอยู่แล้ว)`;
            } else {
                // Add to inventory
                gameState.equipmentInventory.push(equipmentDrop);
                itemReward += (itemReward ? ' | ' : '') + `✨ ได้รับ ${equipmentDrop.icon} ${equipmentDrop.name}!`;
            }
        }
    }
    
    document.getElementById('itemReward').textContent = itemReward || '';
    
    checkLevelUp();
    
    document.getElementById('goldReward').textContent = goldReward;
    document.getElementById('expReward').textContent = expReward;
    document.getElementById('victoryModal').style.display = 'flex';
    
    updateUI();
}

// ===== Generate Equipment Drop =====
function generateEquipmentDrop(bossLevel) {
    // Determine rarity based on boss level
    let rarityWeights = {
        common: 0.5,
        uncommon: 0.3,
        rare: 0.15,
        epic: 0.05,
        legendary: 0
    };
    
    // Adjust weights based on boss level
    if (bossLevel >= 3) {
        rarityWeights = { common: 0.3, uncommon: 0.3, rare: 0.25, epic: 0.1, legendary: 0.05 };
    } else if (bossLevel >= 2) {
        rarityWeights = { common: 0.4, uncommon: 0.3, rare: 0.2, epic: 0.1, legendary: 0 };
    }
    
    // Random rarity
    const rand = Math.random();
    let rarity = 'common';
    let cumulative = 0;
    for (const [r, weight] of Object.entries(rarityWeights)) {
        cumulative += weight;
        if (rand <= cumulative) {
            rarity = r;
            break;
        }
    }
    
    // Choose equipment type randomly
    const types = ['weapon', 'armor', 'accessory'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    // Filter equipment by rarity and type
    const available = equipmentDatabase[type].filter(eq => eq.rarity === rarity);
    if (available.length === 0) {
        // Fallback to lower rarity
        const allItems = equipmentDatabase[type];
        return allItems.length > 0 ? {...allItems[Math.floor(Math.random() * allItems.length)], type} : null;
    }
    
    const equipment = available[Math.floor(Math.random() * available.length)];
    return {...equipment, type}; // Add type to equipment
}

// ===== Level Up System =====
function checkLevelUp() {
    while (gameState.player.exp >= gameState.player.expToNext) {
        gameState.player.level++;
        gameState.player.exp -= gameState.player.expToNext;
        gameState.player.expToNext = Math.floor(gameState.player.expToNext * 1.4);
        
        gameState.player.maxHp += 20;
        gameState.player.hp = Math.min(gameState.player.hp + 20, gameState.player.maxHp);
        gameState.player.atk += 5;
        
        // Give skill point every level
        gameState.skillPoints++;
        addLog(`🎊 Level Up! ขึ้นเป็น Level ${gameState.player.level}! ได้รับ Skill Point +1!`, 'log-defend');
        
        // Update skill tree if open
        if (document.getElementById('skillTreeModal').style.display === 'flex') {
            renderSkillTree();
        }
    }
}

// ===== Next Stage =====
function nextStage() {
    document.getElementById('victoryModal').style.display = 'none';
    
    // Random event chance (30% after 2+ stages)
    if (gameState.stagesSinceEvent >= 2 && Math.random() < 0.3) {
        triggerRandomEvent();
        gameState.stagesSinceEvent = 0;
        return;
    }
    
    // Shop chance (25%)
    if (Math.random() < 0.25) {
        openShop();
        return;
    }
    
    // Next boss
    loadNextBoss();
}

// ===== Load Next Boss =====
function loadNextBoss() {
    const bossNames = [
        'Bug Dragon', 'Syntax Demon', 'Logic Hydra', 'Runtime Terror',
        'Memory Leviathan', 'Stack Overflow', 'Deadlock Beast', 'Code Kraken'
    ];
    
    const bossIndex = Math.min(gameState.bossesDefeated, bossNames.length - 1);
    const bossLevel = gameState.bossesDefeated + 1;
    
    // Adjust HP based on boss level (first boss: 200 HP, scaling up)
    // Each boss level increases HP by ~50% but starts at 200
    const baseHp = 200;
    const multiplier = Math.pow(1.5, bossLevel - 1); // 1.5x per level after first
    
    gameState.boss = {
        name: bossNames[bossIndex],
        level: bossLevel,
        maxHp: Math.floor(baseHp * multiplier),
        hp: Math.floor(baseHp * multiplier),
        atk: Math.floor(20 * (1 + (bossLevel - 1) * 0.3)), // ATK increases slower
        statusEffects: []
    };
    
    document.getElementById('bossName').textContent = `${gameState.boss.name} (Lv.${gameState.boss.level})`;
    // Set boss icon from assets folder (monster icons)
    setBossSprite(`asset/monster/Icon${Math.min(bossLevel, 48)}.png`);
    loadChallenge();
    updateUI();
    addLog(`🎯 ${gameState.boss.name} ปรากฏตัว!`, 'log-info');
}

// ===== Random Event =====
let currentEvent = null;

function triggerRandomEvent() {
    const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
    currentEvent = event;
    
    document.getElementById('eventIcon').textContent = event.icon;
    document.getElementById('eventTitle').textContent = event.title;
    document.getElementById('eventDescription').textContent = event.description;
    
    // Check if this is a choice event
    if (event.type === 'choice' && event.choices) {
        // Hide default continue button
        const continueBtn = document.querySelector('#eventModal .btn-continue');
        if (continueBtn) continueBtn.style.display = 'none';
        
        // Show choice buttons
        const choicesContainer = document.getElementById('eventChoices');
        if (choicesContainer) {
            choicesContainer.innerHTML = '';
            choicesContainer.style.display = 'flex';
            
            event.choices.forEach((choice, index) => {
                const btn = document.createElement('button');
                btn.className = 'btn-choice';
                btn.textContent = choice.text;
                btn.onclick = () => handleEventChoice(index);
                choicesContainer.appendChild(btn);
            });
        }
    } else {
        // Normal event - show continue button, hide choices
        const continueBtn = document.querySelector('#eventModal .btn-continue');
        if (continueBtn) continueBtn.style.display = 'block';
        
        const choicesContainer = document.getElementById('eventChoices');
        if (choicesContainer) choicesContainer.style.display = 'none';
        
        // Apply rewards immediately for non-choice events
        if (event.reward.gold) {
            gameState.player.gold += event.reward.gold;
        }
        if (event.reward.heal === 'full') {
            gameState.player.hp = gameState.player.maxHp;
        }
        if (event.reward.exp) {
            gameState.player.exp += event.reward.exp;
            checkLevelUp();
        }
        if (event.reward.damage) {
            gameState.player.hp = Math.max(1, gameState.player.hp - event.reward.damage);
        }
        
        updateUI();
    }
    
    document.getElementById('eventModal').style.display = 'flex';
}

function handleEventChoice(choiceIndex) {
    if (!currentEvent || !currentEvent.choices) return;
    
    const choice = currentEvent.choices[choiceIndex];
    
    // Check if player has enough gold (only if cost > 0)
    if (choice.cost > 0 && choice.cost > gameState.player.gold) {
        showFloatingText('เงินไม่พอ!', 'negative');
        return;
    }
    
    // Deduct cost
    if (choice.cost > 0) {
        gameState.player.gold -= choice.cost;
    }
    
    // Apply rewards
    const reward = choice.reward;
    
    if (reward.item) {
        gameState.inventory[reward.item] += reward.count || 1;
        showFloatingText(choice.message, 'positive');
    }
    
    if (reward.atk) {
        gameState.player.atk += reward.atk;
        showFloatingText(choice.message, 'positive');
    }
    
    if (reward.gamble) {
        // 50% chance to win
        if (Math.random() < 0.5) {
            gameState.player.gold += reward.win;
            showFloatingText(`🎉 ชนะ! +${reward.win} Gold`, 'gold');
        } else {
            showFloatingText('😔 แพ้...', 'negative');
        }
    }
    
    if (choice.message && !reward.gamble && choice.message !== '') {
        addLog(choice.message, 'log-info');
    }
    
    updateUI();
    closeEvent();
}

function closeEvent() {
    document.getElementById('eventModal').style.display = 'none';
    loadNextBoss();
}

// ===== Shop System =====
function openShop() {
    const shopContainer = document.getElementById('shopItems');
    shopContainer.innerHTML = '';
    
    shopItems.forEach(item => {
        const canAfford = gameState.player.gold >= item.price;
        const itemDiv = document.createElement('div');
        itemDiv.className = 'shop-item';
        itemDiv.innerHTML = `
            <div class="shop-item-icon">${item.icon}</div>
            <div class="shop-item-name">${item.name}</div>
            <div class="shop-item-price">💰 ${item.price} Gold</div>
            <p style="color: #aaa; font-size: 0.9rem; margin-bottom: 10px;">${item.effect}</p>
            <button class="btn-buy" ${!canAfford ? 'disabled' : ''} onclick="buyItem('${item.id}', ${item.price})">
                ${canAfford ? 'ซื้อ' : 'เงินไม่พอ'}
            </button>
        `;
        shopContainer.appendChild(itemDiv);
    });
    
    document.getElementById('shopGold').textContent = gameState.player.gold;
    document.getElementById('shopModal').style.display = 'flex';
}

function closeShop() {
    document.getElementById('shopModal').style.display = 'none';
    loadNextBoss();
}

function buyItem(itemId, price) {
    if (gameState.player.gold >= price) {
        gameState.player.gold -= price;
        gameState.inventory[itemId]++;
        
        // Get item info for display
        const itemNames = {
            'health_potion': { name: 'ยาฟื้นเลือด', effect: 'HP +50' },
            'damage_boost': { name: 'น้ำยาเพิ่มพลัง', effect: 'ATK +10' },
            'shield': { name: 'โล่พลังงาน', effect: 'ป้องกัน 30 DMG' },
            'exp_boost': { name: 'หนังสือประสบการณ์', effect: '+100 EXP' },
            'gold_boost': { name: 'ถุงทอง', effect: '+150 Gold' },
            'full_heal': { name: 'ยาเทพ', effect: 'HP เต็ม' },
            'skill_point': { name: 'คัมภีร์ทักษะ', effect: '+1 Skill Point' }
        };
        
        const itemInfo = itemNames[itemId];
        if (itemInfo && itemInfo.effect) {
            showFloatingText(itemInfo.effect, 'positive');
        }
        
        addLog(`✅ ซื้อ ${itemInfo ? itemInfo.name : itemId} สำเร็จ!`, 'log-defend');
        updateUI();
        openShop(); // Refresh shop
    }
}

// ===== Floating Text System =====
function showFloatingText(text, type = 'positive', x = null, y = null) {
    const floatingText = document.createElement('div');
    floatingText.className = `floating-text ${type}`;
    floatingText.textContent = text;
    
    // Position at mouse or center of screen
    if (x !== null && y !== null) {
        floatingText.style.left = x + 'px';
        floatingText.style.top = y + 'px';
    } else {
        floatingText.style.left = '50%';
        floatingText.style.top = '50%';
        floatingText.style.transform = 'translate(-50%, -50%)';
    }
    
    document.body.appendChild(floatingText);
    
    // Remove after animation
    setTimeout(() => {
        floatingText.remove();
    }, 2000);
}

// ===== Bag System =====
function openBag() {
    renderBagItems();
    document.getElementById('bagGold').textContent = gameState.player.gold;
    document.getElementById('bagModal').style.display = 'flex';
    // Switch to items tab by default
    switchBagTab('items');
}

function switchBagTab(tab) {
    const itemsTab = document.getElementById('tabItems');
    const sellTab = document.getElementById('tabSell');
    const itemsGrid = document.getElementById('bagItems');
    const sellGrid = document.getElementById('sellItems');
    
    if (tab === 'items') {
        itemsTab.classList.add('active');
        sellTab.classList.remove('active');
        itemsGrid.style.display = 'grid';
        sellGrid.style.display = 'none';
    } else {
        itemsTab.classList.remove('active');
        sellTab.classList.add('active');
        itemsGrid.style.display = 'none';
        sellGrid.style.display = 'grid';
        renderSellItems();
    }
}

function renderBagItems() {
    const bagContainer = document.getElementById('bagItems');
    bagContainer.innerHTML = '';
    
    const itemInfo = {
        'health_potion': { icon: '🧪', name: 'ยาฟื้นเลือด' },
        'damage_boost': { icon: '⚡', name: 'น้ำยาเพิ่มพลัง' },
        'shield': { icon: '🛡️', name: 'โล่พลังงาน' },
        'exp_boost': { icon: '📚', name: 'หนังสือประสบการณ์' },
        'gold_boost': { icon: '💰', name: 'ถุงทอง' },
        'full_heal': { icon: '✨', name: 'ยาเทพ' },
        'skill_point': { icon: '📖', name: 'คัมภีร์ทักษะ' }
    };
    
    Object.entries(gameState.inventory).forEach(([itemId, count]) => {
        if (count <= 0) return;
        const info = itemInfo[itemId];
        if (!info) return;
        
        const itemDiv = document.createElement('div');
        itemDiv.className = 'bag-item';
        itemDiv.onclick = () => useItem(itemId);
        itemDiv.innerHTML = `
            <div class="item-icon">${info.icon}</div>
            <div class="item-name">${info.name}</div>
            <div class="item-count">x${count}</div>
        `;
        bagContainer.appendChild(itemDiv);
    });
}

function renderSellItems() {
    const sellContainer = document.getElementById('sellItems');
    sellContainer.innerHTML = '';
    
    const itemInfo = {
        'health_potion': { icon: '🧪', name: 'ยาฟื้นเลือด' },
        'damage_boost': { icon: '⚡', name: 'น้ำยาเพิ่มพลัง' },
        'shield': { icon: '🛡️', name: 'โล่พลังงาน' },
        'exp_boost': { icon: '📚', name: 'หนังสือประสบการณ์' },
        'gold_boost': { icon: '💰', name: 'ถุงทอง' },
        'full_heal': { icon: '✨', name: 'ยาเทพ' },
        'skill_point': { icon: '📖', name: 'คัมภีร์ทักษะ' }
    };
    
    Object.entries(gameState.inventory).forEach(([itemId, count]) => {
        if (count <= 0) return;
        const info = itemInfo[itemId];
        if (!info) return;
        
        const shopItem = shopItems.find(si => si.id === itemId);
        if (!shopItem || !shopItem.sellPrice) return;
        
        const itemDiv = document.createElement('div');
        itemDiv.className = 'sell-item';
        itemDiv.innerHTML = `
            <div class="item-icon">${info.icon}</div>
            <div class="item-name">${info.name}</div>
            <div class="item-count">x${count}</div>
            <div class="sell-price">💰 ${shopItem.sellPrice} Gold</div>
            <button class="btn-sell" onclick="sellItem('${itemId}', ${shopItem.sellPrice})">
                ขาย
            </button>
        `;
        sellContainer.appendChild(itemDiv);
    });
    
    if (sellContainer.children.length === 0) {
        sellContainer.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: #666; padding: 20px;">ไม่มีของที่ขายได้</div>';
    }
}

function sellItem(itemId, sellPrice) {
    if (gameState.inventory[itemId] <= 0) {
        addLog('❌ ไอเทมหมดแล้ว!', 'log-info');
        return;
    }
    
    gameState.inventory[itemId]--;
    gameState.player.gold += sellPrice;
    
    const itemInfo = {
        'health_potion': { icon: '🧪', name: 'ยาฟื้นเลือด' },
        'damage_boost': { icon: '⚡', name: 'น้ำยาเพิ่มพลัง' },
        'shield': { icon: '🛡️', name: 'โล่พลังงาน' },
        'exp_boost': { icon: '📚', name: 'หนังสือประสบการณ์' },
        'gold_boost': { icon: '💰', name: 'ถุงทอง' },
        'full_heal': { icon: '✨', name: 'ยาเทพ' },
        'skill_point': { icon: '📖', name: 'คัมภีร์ทักษะ' }
    };
    const info = itemInfo[itemId];
    
    addLog(`💰 ขาย ${info.icon} ${info.name} ได้ ${sellPrice} Gold!`, 'log-defend');
    updateUI();
    renderSellItems();
    document.getElementById('bagGold').textContent = gameState.player.gold;
}

function closeBag() {
    document.getElementById('bagModal').style.display = 'none';
}

// ===== Equipment System =====
function openEquipment() {
    renderEquipment();
    document.getElementById('equipmentModal').style.display = 'flex';
}

function closeEquipment() {
    document.getElementById('equipmentModal').style.display = 'none';
}

function renderEquipment() {
    // Helper: render icon as emoji or image
    // If icon looks like an asset path (png), show image; otherwise show raw icon text
    window.getIconHtml = function(icon) {
        if (typeof icon === 'string' && (icon.endsWith('.png') || icon.endsWith('.jpg') || icon.endsWith('.webp'))) {
            return `<img src="${icon}" alt="icon" style="width:36px;height:36px;vertical-align:middle;object-fit:contain;">`;
        }
        return icon;
    };
    // Helper: render effects text for equipment
    function formatEquipmentEffects(eq) {
        if (!eq || !eq.effects) return '';
        const parts = [];
        if (eq.effects.doubleStrikeChance) {
            parts.push(`🗡️ Double Strike ${Math.round(eq.effects.doubleStrikeChance * 100)}%`);
        }
        if (eq.effects.malware) {
            const m = eq.effects.malware;
            parts.push(`🐛 Malware ${Math.round((m.chance || 0) * 100)}%: ${m.damage || 10}/เทิร์น x${m.turns || 3}`);
        }
        if (parts.length === 0) return '';
        return `<div class="equip-effects" style="color:#9ad7ff;font-size:0.9rem;margin:4px 0 8px;">${parts.join(' | ')}</div>`;
    }
    // Show equipped items
    const equippedWeapon = document.getElementById('equippedWeapon');
    const equippedArmor = document.getElementById('equippedArmor');
    const equippedAccessory = document.getElementById('equippedAccessory');
    
    if (gameState.equipment.weapon) {
        const eq = gameState.equipment.weapon;
        equippedWeapon.innerHTML = `
            <div style="color: ${rarityColors[eq.rarity] || '#fff'}">
                ${getIconHtml(eq.icon)} ${eq.name}
            </div>
            ${formatEquipmentEffects(eq)}
            <button class="btn-unequip" onclick="unequipItem('weapon')">ถอด</button>
        `;
    } else {
        equippedWeapon.innerHTML = '<span style="color: #666;">-</span>';
    }
    
    if (gameState.equipment.armor) {
        const eq = gameState.equipment.armor;
        equippedArmor.innerHTML = `
            <div style="color: ${rarityColors[eq.rarity] || '#fff'}">
                ${getIconHtml(eq.icon)} ${eq.name}
            </div>
            ${formatEquipmentEffects(eq)}
            <button class="btn-unequip" onclick="unequipItem('armor')">ถอด</button>
        `;
    } else {
        equippedArmor.innerHTML = '<span style="color: #666;">-</span>';
    }
    
    if (gameState.equipment.accessory) {
        const eq = gameState.equipment.accessory;
        equippedAccessory.innerHTML = `
            <div style="color: ${rarityColors[eq.rarity] || '#fff'}">
                ${getIconHtml(eq.icon)} ${eq.name}
            </div>
            ${formatEquipmentEffects(eq)}
            <button class="btn-unequip" onclick="unequipItem('accessory')">ถอด</button>
        `;
    } else {
        equippedAccessory.innerHTML = '<span style="color: #666;">-</span>';
    }
    
    // Show inventory
    const inventoryContainer = document.getElementById('equipmentInventory');
    inventoryContainer.innerHTML = '';
    
    if (gameState.equipmentInventory.length === 0) {
        inventoryContainer.innerHTML = '<div style="text-align: center; color: #666; padding: 20px;">ไม่มีอุปกรณ์</div>';
        return;
    }
    
    // Group by type
    const byType = {
        weapon: [],
        armor: [],
        accessory: []
    };
    
    gameState.equipmentInventory.forEach(eq => {
        if (byType[eq.type]) {
            byType[eq.type].push(eq);
        }
    });
    
    // Render each type
    ['weapon', 'armor', 'accessory'].forEach(type => {
        if (byType[type].length === 0) return;
        
        const typeLabel = { weapon: '🗡️ อาวุธ', armor: '🛡️ เกราะ', accessory: '💍 เครื่องประดับ' };
        const typeDiv = document.createElement('div');
        typeDiv.className = 'equipment-type-group';
        typeDiv.innerHTML = `<h4>${typeLabel[type]}</h4>`;
        
        const itemsDiv = document.createElement('div');
        itemsDiv.className = 'equipment-items-grid';
        
        byType[type].forEach(eq => {
            const isEquipped = gameState.equipment[type] && gameState.equipment[type].id === eq.id;
            const itemDiv = document.createElement('div');
            itemDiv.className = `equipment-item ${isEquipped ? 'equipped' : ''}`;
            itemDiv.style.borderColor = rarityColors[eq.rarity] || '#666';
            
            let statsText = '';
            if (eq.stats) {
                const stats = [];
                if (eq.stats.atk) stats.push(`ATK +${eq.stats.atk}`);
                if (eq.stats.maxHp) stats.push(`HP +${eq.stats.maxHp}`);
                if (eq.stats.defense) stats.push(`Def +${eq.stats.defense}`);
                if (eq.stats.critBonus) stats.push(`Crit +${eq.stats.critBonus}%`);
                if (eq.stats.outputBonus) stats.push(`Output +${eq.stats.outputBonus}%`);
                statsText = stats.join(', ');
            }
            
            itemDiv.innerHTML = `
                <div class="equip-icon" style="color: ${rarityColors[eq.rarity] || '#fff'}">${getIconHtml(eq.icon)}</div>
                <div class="equip-name" style="color: ${rarityColors[eq.rarity] || '#fff'}">${eq.name}</div>
                <div class="equip-rarity" style="color: ${rarityColors[eq.rarity] || '#666'}">${eq.rarity.toUpperCase()}</div>
                <div class="equip-stats">${statsText}</div>
                <div class="equip-desc">${eq.description}</div>
                ${formatEquipmentEffects(eq)}
                ${isEquipped ? 
                    '<div class="equip-status">สวมใส่อยู่</div>' :
                    `<button class="btn-equip-item" onclick="equipItem('${eq.id}', '${eq.type}')">สวมใส่</button>`
                }
            `;
            
            itemsDiv.appendChild(itemDiv);
        });
        
        typeDiv.appendChild(itemsDiv);
        inventoryContainer.appendChild(typeDiv);
    });
}

function equipItem(itemId, itemType) {
    // Find item in inventory
    const itemIndex = gameState.equipmentInventory.findIndex(eq => eq.id === itemId && eq.type === itemType);
    if (itemIndex === -1) {
        addLog('⚠️ ไม่พบไอเทม!', 'log-info');
        return;
    }
    
    const item = gameState.equipmentInventory[itemIndex];
    
    // Unequip current item if exists
    if (gameState.equipment[itemType]) {
        unequipItem(itemType, false); // false = don't log
    }
    
    // Equip new item
    gameState.equipment[itemType] = item;
    
    // Remove from inventory
    gameState.equipmentInventory.splice(itemIndex, 1);
    
    // Apply bonuses
    applySkillBonuses();
    
    // Update UI
    renderEquipment();
    updateUI();
    
    addLog(`✨ สวมใส่ ${item.icon} ${item.name}!`, 'log-defend');
}

function unequipItem(itemType, showLog = true) {
    if (!gameState.equipment[itemType]) {
        if (showLog) addLog('⚠️ ไม่มีอุปกรณ์ที่สวมใส่อยู่!', 'log-info');
        return;
    }
    
    const item = gameState.equipment[itemType];
    
    // Add back to inventory
    gameState.equipmentInventory.push(item);
    
    // Remove from equipment
    gameState.equipment[itemType] = null;
    
    // Apply bonuses (recalculate without this item)
    applySkillBonuses();
    
    // Update UI
    renderEquipment();
    updateUI();
    
    if (showLog) {
        addLog(`📦 ถอด ${item.icon} ${item.name}`, 'log-info');
    }
}

function useItem(itemId) {
    if (gameState.inventory[itemId] <= 0) {
        addLog('❌ ไอเทมหมดแล้ว!', 'log-info');
        return;
    }
    
    gameState.inventory[itemId]--;
    
    switch(itemId) {
        case 'health_potion':
            gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + 50);
            addLog('🧪 ใช้ยาฟื้นเลือด! HP +50', 'log-defend');
            break;
        case 'damage_boost':
            gameState.player.atk += 10;
            addLog('⚡ ใช้น้ำยาเพิ่มพลัง! ATK +10 (ถาวร)', 'log-defend');
            break;
        case 'shield':
            // Shield is used automatically on next hit
            addLog('🛡️ เตรียมโล่พลังงาน! จะป้องกันครั้งถัดไป', 'log-defend');
            gameState.inventory[itemId]++; // Add it back since it's prepared
            break;
        case 'exp_boost':
            gameState.player.exp += 100;
            addLog('📚 ใช้หนังสือประสบการณ์! EXP +100', 'log-defend');
            checkLevelUp();
            break;
        case 'gold_boost':
            gameState.player.gold += 150;
            addLog('💰 เปิดถุงทอง! Gold +150', 'log-defend');
            break;
        case 'full_heal':
            gameState.player.hp = gameState.player.maxHp;
            addLog('✨ ใช้ยาเทพ! HP ฟื้นเต็ม!', 'log-defend');
            break;
        case 'skill_point':
            gameState.skillPoints++;
            addLog('📖 ใช้คัมภีร์ทักษะ! ได้รับ Skill Point +1', 'log-defend');
            break;
    }
    
    updateUI();
    updateBag(); // Refresh bag display
}

// ===== Tip System =====
function showTip() {
    const challenge = gameState.currentChallenge;
    if (!challenge) {
        console.error('No current challenge found');
        return;
    }
    
    // Get hints array or fallback to single hint for backward compatibility
    const hints = challenge.hints || [challenge.hint || 'ไม่มีคำใบ้'];
    const maxHintLevel = hints.length - 1;
    
    // Get current hint level (cycle through hints)
    const currentHint = hints[Math.min(gameState.currentHintLevel, maxHintLevel)];
    
    // Set task with fallback
    const taskEl = document.getElementById('tipGoal');
    if (taskEl) taskEl.textContent = challenge.task || 'ไม่มีโจทย์';
    
    // Set example with fallback
    const exampleEl = document.getElementById('tipExample');
    if (exampleEl) exampleEl.textContent = challenge.example || 'ไม่มีตัวอย่าง';
    
    // Set hint with fallback
    const hintEl = document.getElementById('tipHint');
    if (hintEl) hintEl.textContent = currentHint || 'ไม่มีคำใบ้';
    
    // Show modal
    const modal = document.getElementById('tipModal');
    if (modal) modal.style.display = 'flex';
    
    // Show next hint button if there are more hints
    const nextHintBtn = document.getElementById('nextHintBtn');
    if (nextHintBtn) {
        if (gameState.currentHintLevel < maxHintLevel) {
            nextHintBtn.style.display = 'inline-block';
            nextHintBtn.textContent = `💡 ดูคำใบ้ถัดไป (${gameState.currentHintLevel + 2}/${hints.length})`;
        } else {
            nextHintBtn.style.display = 'none';
        }
    }
}

function nextHint() {
    const challenge = gameState.currentChallenge;
    if (!challenge) return;
    
    const hints = challenge.hints || [challenge.hint || 'ไม่มีคำใบ้'];
    const maxHintLevel = hints.length - 1;
    
    if (gameState.currentHintLevel < maxHintLevel) {
        gameState.currentHintLevel++;
        showTip(); // Refresh tip modal with next hint
    }
}

function closeTip() {
    document.getElementById('tipModal').style.display = 'none';
    // Don't reset hint level - let player continue from where they left off
}

// ===== Game Over =====
function gameOver() {
    document.getElementById('finalBoss').textContent = gameState.bossesDefeated;
    document.getElementById('finalLevel').textContent = gameState.player.level;
    document.getElementById('finalGold').textContent = gameState.player.gold;
    document.getElementById('gameOverModal').style.display = 'flex';
}

// ===== Exit Game =====
function exitGame() {
    if (confirm('ต้องการออกจากเกมหรือไม่?')) {
        location.reload();
    }
}

// ===== Update UI =====
function updateUI() {
    // Top stats
    document.getElementById('playerLevel').textContent = gameState.player.level;
    document.getElementById('playerGold').textContent = gameState.player.gold;
    document.getElementById('bossCount').textContent = gameState.bossesDefeated;
    
    updatePlayerHP();
    updateBossHP();
    updateStatsPanel();
    // Keep boss icon in sync with current level
    if (gameState && gameState.boss && gameState.boss.level) {
        setBossSprite(`asset/monster/Icon${Math.min(gameState.boss.level, 48)}.png`);
    }
    // Keep class skill button label in sync
    updateClassSkillButton();
}

// ===== Submenus =====
function toggleSubmenu(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const isShown = target.style.display === 'block';
    closeAllSubmenus();
    target.style.display = isShown ? 'none' : 'block';
}

function closeAllSubmenus() {
    ['menuInventory','menuSkills'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
}

// ===== Menu Modals =====
function openMenuModal(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'flex';
}

function closeMenuModal(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
}

// ===== Stats Panel =====
function toggleStats() {
    const panel = document.getElementById('statsPanel');
    if (panel.style.display === 'none' || !panel.style.display) {
        panel.style.display = 'block';
        updateStatsPanel();
    } else {
        panel.style.display = 'none';
    }
}

function updateStatsPanel() {
    // Basic stats
    document.getElementById('statHp').textContent = `${gameState.player.hp}/${gameState.player.maxHp}`;
    document.getElementById('statAtk').textContent = gameState.player.atk;
    document.getElementById('statSkillPoints').textContent = gameState.skillPoints;
    
    // Class
    const playerClass = gameState.playerClass ? playerClasses[gameState.playerClass] : null;
    document.getElementById('statClass').textContent = playerClass ? playerClass.name : '-';
    
    // Calculate crit chance
    let critChance = 0.2;
    if (playerClass) {
        if (gameState.playerClass === 'warrior') critChance = 0.3;
        if (gameState.playerClass === 'rogue') critChance = 0.35;
    }
    const critSkillLevel = gameState.skills.critChance || 0;
    critChance += (critSkillLevel * 0.02);
    
    // Equipment crit bonus
    let equipmentCritBonus = 0;
    if (gameState.equipment.weapon && gameState.equipment.weapon.stats && gameState.equipment.weapon.stats.critBonus) {
        equipmentCritBonus += gameState.equipment.weapon.stats.critBonus;
    }
    if (gameState.equipment.accessory && gameState.equipment.accessory.stats && gameState.equipment.accessory.stats.critBonus) {
        equipmentCritBonus += gameState.equipment.accessory.stats.critBonus;
    }
    critChance += (equipmentCritBonus * 0.01);
    
    document.getElementById('statCrit').textContent = `${Math.round(critChance * 100)}%`;
    
    // Defense
    let defense = 0;
    const defenseSkillLevel = gameState.skills.damageReduction || 0;
    defense += defenseSkillLevel;
    if (gameState.equipment.armor && gameState.equipment.armor.stats && gameState.equipment.armor.stats.defense) {
        defense += gameState.equipment.armor.stats.defense;
    }
    if (playerClass && gameState.playerClass === 'tank') {
        defense += 15; // Tank class bonus
    }
    document.getElementById('statDefense').textContent = `${defense}%`;
    
    // Output bonus
    let outputBonus = 0;
    const outputSkillLevel = gameState.skills.outputMultiplier || 0;
    outputBonus += (outputSkillLevel * 5);
    if (gameState.equipment.accessory && gameState.equipment.accessory.stats && gameState.equipment.accessory.stats.outputBonus) {
        outputBonus += gameState.equipment.accessory.stats.outputBonus;
    }
    document.getElementById('statOutput').textContent = `${outputBonus}%`;
    
    // Equipment info
    document.getElementById('statWeapon').textContent = gameState.equipment.weapon ? 
        `${gameState.equipment.weapon.icon} ${gameState.equipment.weapon.name}` : '-';
    document.getElementById('statArmor').textContent = gameState.equipment.armor ? 
        `${gameState.equipment.armor.icon} ${gameState.equipment.armor.name}` : '-';
    document.getElementById('statAccessory').textContent = gameState.equipment.accessory ? 
        `${gameState.equipment.accessory.icon} ${gameState.equipment.accessory.name}` : '-';
}

function updatePlayerHP() {
    const percent = (gameState.player.hp / gameState.player.maxHp) * 100;
    document.getElementById('playerHpBarSmall').style.width = percent + '%';
    document.getElementById('playerHpText').textContent = `${gameState.player.hp}/${gameState.player.maxHp}`;
}

function updateBossHP() {
    const percent = (gameState.boss.hp / gameState.boss.maxHp) * 100;
    document.getElementById('bossHpBar').style.width = percent + '%';
    document.getElementById('bossHpText').textContent = `${gameState.boss.hp}/${gameState.boss.maxHp}`;
}

// ===== Boss Sprite Setter =====
function setBossSprite(src) {
    const el = document.getElementById('bossSprite');
    if (!el) return;
    if (src) {
        el.innerHTML = `<img src="${src}" alt="boss">`;
    }
}

// ===== Class Skill Button =====
function updateClassSkillButton() {
    const btn = document.getElementById('classSkillBtn');
    const icon = document.getElementById('classSkillIcon');
    const label = document.getElementById('classSkillLabel');
    if (!btn || !icon || !label) return;
    const cls = gameState.playerClass;
    if (!cls) { btn.style.display = 'none'; return; }
    const config = {
        warrior: { icon: '⚔️', text: 'Power Slash' },
        mage: { icon: '🔥', text: 'Fireball' },
        tank: { icon: '🛡️', text: 'Shield Bash' },
        rogue: { icon: '🗡️', text: 'Shadow Strike' }
    };
    const c = config[cls] || { icon: '✨', text: 'Class Skill' };
    icon.textContent = c.icon;
    const cd = gameState.classSkillCooldown || 0;
    label.textContent = cd > 0 ? `${c.text} (${cd})` : c.text;
    btn.style.display = 'inline-block';
    if (cd > 0) {
        btn.setAttribute('disabled', 'true');
        btn.style.opacity = '0.6';
        btn.style.pointerEvents = 'none';
        btn.title = `คูลดาวน์ ${cd} เทิร์น`;
    } else {
        btn.removeAttribute('disabled');
        btn.style.opacity = '';
        btn.style.pointerEvents = '';
        btn.title = '';
    }
}

function getClassSkillTemplate(language, cls) {
    const lang = language || gameState.language || 'python';
    const klass = cls || gameState.playerClass || 'mage';
    if (lang === 'javascript') {
        const name = klass === 'mage' ? 'fireBall' : klass === 'warrior' ? 'powerSlash' : klass === 'tank' ? 'shieldBash' : 'shadowStrike';
        return `function ${name}(targetHp, power) {\n  const damage = power * 2;\n  console.log('${name}:', damage);\n  return Math.max(0, targetHp - damage);\n}\n\n// TODO: เรียกใช้ฟังก์ชันและแสดงผลลัพธ์\n`;
    }
    if (lang === 'java') {
        const name = klass === 'mage' ? 'fireBall' : klass === 'warrior' ? 'powerSlash' : klass === 'tank' ? 'shieldBash' : 'shadowStrike';
        return `public static int ${name}(int targetHp, int power) {\n    int damage = power * 2;\n    System.out.println("${name}: " + damage);\n    return Math.max(0, targetHp - damage);\n}\n\n// TODO: เรียกใช้เมธอดและพิมพ์ผล\n`;
    }
    if (lang === 'cpp') {
        const name = klass === 'mage' ? 'fireBall' : klass === 'warrior' ? 'powerSlash' : klass === 'tank' ? 'shieldBash' : 'shadowStrike';
        return `int ${name}(int targetHp, int power) {\n    int damage = power * 2;\n    std::cout << "${name}: " << damage << std::endl;\n    return std::max(0, targetHp - damage);\n}\n\n// TODO: เรียกใช้ฟังก์ชันและพิมพ์ผล\n`;
    }
    // default python
    const name = klass === 'mage' ? 'fire_ball' : klass === 'warrior' ? 'power_slash' : klass === 'tank' ? 'shield_bash' : 'shadow_strike';
    return `def ${name}(target_hp: int, power: int) -> int:\n    damage = power * 2\n    print('${name}:', damage)\n    return max(0, target_hp - damage)\n\n# TODO: เรียกใช้ฟังก์ชันและพิมพ์ผลลัพธ์\n`;
}

function insertClassSkillTemplate() {
    if (gameState.classSkillCooldown && gameState.classSkillCooldown > 0) {
        addLog(`⏳ สกิลคูลดาวน์ ${gameState.classSkillCooldown} เทิร์น`, 'log-info');
        return;
    }
    const tmpl = getClassSkillTemplate(gameState.language, gameState.playerClass);
    const input = document.getElementById('codeInput');
    if (input) input.value = tmpl;
    if (typeof monacoEditor !== 'undefined' && monacoEditor && monacoEditor.setValue) {
        monacoEditor.setValue(tmpl);
    }
    // Disable challenge for this turn and update display
    gameState.challengeDisabled = true;
    const el = document.getElementById('challengeText');
    if (el) el.textContent = '— โหมดสกิล —';
}

function tickClassSkillCooldown() {
    if (gameState.classSkillCooldown && gameState.classSkillCooldown > 0) {
        gameState.classSkillCooldown--;
        updateClassSkillButton();
    }
}

// ===== Extend Challenges =====
function extendChallenges() {
    try {
        // Python
        challenges.python.push(
            { level: 1, task: 'รับชื่่อและแสดง Hello, <name>', solution: 'name=input()\nprint(f"Hello, {name}")', hints: ['ใช้ input()', 'ใช้ f-string'] },
            { level: 2, task: 'หาผลรวม 1..n', solution: 'n=int(input())\nprint(sum(range(1,n+1)))', hints: ['ใช้ range', 'sum()'] },
            { level: 3, task: 'นับจำนวนตัวอักษรในสตริง', solution: 's=input()\nprint(len(s))', hints: ['len()'] },
            { level: 4, task: 'กรองเลขคู่จากลิสต์', solution: 'nums=list(map(int,input().split()))\nprint([x for x in nums if x%2==0])', hints: ['list comprehension'] }
        );
        challenges.python.push(
            { level: 2, task: 'หาค่าเฉลี่ยของตัวเลข 5 ค่า (ปัดทศนิยมทิ้ง)', solution: 'a=[1,2,3,4,5]\nprint(sum(a)//len(a))', hints: ['sum()', 'len()', 'ปัดเศษด้วย //'] },
            { level: 2, task: 'เช็กเลขคู่/คี่ พิมพ์ Even หรือ Odd', solution: 'n=7\nprint("Even" if n%2==0 else "Odd")', hints: ['เงื่อนไขแบบสั้น', '% 2'] },
            { level: 3, task: 'นับจำนวนคำในประโยค', solution: 's="hello world"\nprint(len(s.split()))', hints: ['split() แยกคำตามช่องว่าง'] },
            { level: 3, task: 'รวมเฉพาะเลขคี่ในลิสต์', solution: 'a=[1,2,3,4,5]\nprint(sum([x for x in a if x%2]))', hints: ['list comprehension + เงื่อนไข'] },
            { level: 4, task: 'สร้าง dict นับความถี่ตัวอักษร', solution: 's="aba"\nfrom collections import Counter\nprint(dict(Counter(s)))', hints: ['collections.Counter'] },
            { level: 4, task: 'เรียงลิสต์ตามค่าลดหลั่น', solution: 'a=[3,1,4]\nprint(sorted(a, reverse=True))', hints: ['sorted(..., reverse=True)'] }
        );
        // JavaScript
        challenges.javascript.push(
            { level: 1, task: 'แสดง Hello, <name>', solution: 'const name = "Dev"; console.log(`Hello, ${name}`);', hints: ['template string'] },
            { level: 2, task: 'ผลรวม 1..n', solution: 'const n=5; let s=0; for(let i=1;i<=n;i++) s+=i; console.log(s);', hints: ['for loop'] },
            { level: 3, task: 'กรองเลขคู่', solution: 'const a=[1,2,3,4]; console.log(a.filter(x=>x%2===0));', hints: ['Array.filter'] },
            { level: 4, task: 'ยกกำลังสองทุกค่า', solution: 'const a=[1,2,3]; console.log(a.map(x=>x*x));', hints: ['Array.map'] }
        );
        challenges.javascript.push(
            { level: 2, task: 'นับจำนวนคำในสตริง', solution: 'const s="hello world"; console.log(s.split(/\s+/).length);', hints: ['split(" ") หรือ regex /\n/'] },
            { level: 2, task: 'เช็กเลขคู่/คี่ พิมพ์ Even หรือ Odd', solution: 'const n=7; console.log(n%2===0?"Even":"Odd");', hints: ['% 2', 'ternary'] },
            { level: 3, task: 'รวมเฉพาะเลขคี่', solution: 'const a=[1,2,3,4,5]; console.log(a.filter(x=>x%2).reduce((s,x)=>s+x,0));', hints: ['filter + reduce'] },
            { level: 3, task: 'เรียงอ็อบเจ็กต์ตามคะแนน', solution: 'const arr=[{n:"A",s:10},{n:"B",s:5}]; console.log(arr.sort((x,y)=>y.s-x.s));', hints: ['Array.sort comparator'] },
            { level: 4, task: 'นับตัวอักษรด้วย Map', solution: 'const s="aba"; const m=new Map(); for(const c of s){m.set(c,(m.get(c)||0)+1)} console.log(Object.fromEntries(m));', hints: ['Map / Object.fromEntries'] },
            { level: 4, task: 'ลบค่าซ้ำในอาเรย์', solution: 'const a=[1,1,2,2,3]; console.log([...new Set(a)]);', hints: ['Set + spread'] }
        );
        // Java
        challenges.java.push(
            { level: 1, task: 'พิมพ์ Hello World', solution: 'System.out.println("Hello World");', hints: ['System.out.println'] },
            { level: 2, task: 'คำนวณแฟคทอเรียล', solution: 'int n=5, f=1; for(int i=1;i<=n;i++) f*=i; System.out.println(f);', hints: ['for loop'] }
        );
        challenges.java.push(
            { level: 2, task: 'ผลรวมอาเรย์', solution: 'int[] a={1,2,3}; int s=0; for(int x:a) s+=x; System.out.println(s);', hints: ['enhanced for'] },
            { level: 2, task: 'Even/Odd', solution: 'int n=7; System.out.println(n%2==0?"Even":"Odd");', hints: ['% 2', 'ternary'] },
            { level: 3, task: 'เรียงลิสต์ลดหลั่น', solution: 'java.util.List<Integer> a=java.util.Arrays.asList(3,1,4); a.sort(java.util.Collections.reverseOrder()); System.out.println(a);', hints: ['Collections.reverseOrder'] },
            { level: 3, task: 'นับความถี่อักษร', solution: 'String s="aba"; java.util.Map<Character,Integer> m=new java.util.HashMap<>(); for(char c: s.toCharArray()){ m.put(c, m.getOrDefault(c,0)+1);} System.out.println(m);', hints: ['Map.getOrDefault'] },
            { level: 4, task: 'กรองเลขคู่', solution: 'int[] a={1,2,3,4}; java.util.List<Integer> r=new java.util.ArrayList<>(); for(int x:a) if(x%2==0) r.add(x); System.out.println(r);', hints: ['if เงื่อนไข', 'modulo'] }
        );
        // C++
        challenges.cpp.push(
            { level: 1, task: 'พิมพ์ Hello World', solution: 'std::cout<<"Hello World"; ', hints: ['std::cout'] },
            { level: 2, task: 'หาค่าสูงสุดในอาเรย์', solution: 'std::vector<int>a{1,5,3}; std::cout<<*std::max_element(a.begin(),a.end());', hints: ['std::max_element'] }
        );
        challenges.cpp.push(
            { level: 2, task: 'ผลรวมอาเรย์', solution: 'std::vector<int>a{1,2,3}; int s=0; for(int x:a) s+=x; std::cout<<s;', hints: ['range loop / index loop'] },
            { level: 2, task: 'Even/Odd', solution: 'int n=7; std::cout<<(n%2==0?"Even":"Odd");', hints: ['?: operator'] },
            { level: 3, task: 'เรียงลดหลั่น', solution: 'std::vector<int>a{3,1,4}; std::sort(a.begin(),a.end(),std::greater<int>()); for(auto x:a) std::cout<<x<<" ";', hints: ['std::sort comparator'] },
            { level: 3, task: 'นับความถี่อักษร', solution: 'std::string s="aba"; std::map<char,int> m; for(char c: s) m[c]++; for(auto&p:m) std::cout<<p.first<<":"<<p.second<<" ";', hints: ['std::map'] },
            { level: 4, task: 'กรองเลขคู่', solution: 'std::vector<int>a{1,2,3,4}; std::vector<int> r; for(int x:a) if(x%2==0) r.push_back(x); for(int x:r) std::cout<<x<<" ";', hints: ['push_back'] }
        );
    } catch(e) { /* ignore if structure differs */ }
}

function updateBag() {
    // Refresh bag if open
    if (document.getElementById('bagModal').style.display === 'flex') {
        renderBagItems();
        renderSellItems();
    }
}

// ===== Battle Log =====
function addLog(message, className) {
    const logContent = document.getElementById('logContent');
    const entry = document.createElement('div');
    entry.className = `log-entry ${className}`;
    entry.textContent = message;
    
    logContent.insertBefore(entry, logContent.firstChild);
    
    // Keep only last 8 entries
    while (logContent.children.length > 8) {
        logContent.removeChild(logContent.lastChild);
    }
}

// ===== Initialize Game =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('CodeQuest RPG Loaded! 🎮');
    
    // Initialize Monaco Editor
    initMonacoEditor();
    
    // Show class selection modal on first load
    if (!gameState.playerClass) {
        openClassModal();
    }
    // Load external items.json (overrides default shop items if present)
    loadItemsFromJson();
    // Extend challenges and update class skill button on load
    extendChallenges();
    updateClassSkillButton();
    // Close submenus when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.action-group')) {
            ['menuInventory','menuSkills'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'none'; });
        }
    });
});