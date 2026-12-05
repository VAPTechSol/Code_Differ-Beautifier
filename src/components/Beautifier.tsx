import { useState, useRef, useEffect, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import jsBeautify from 'js-beautify';
import { format as formatSql } from 'sql-formatter';
import {
  Check,
  Sliders
} from '@phosphor-icons/react';
import {
  AnimatedCopyCheck,
  AnimatedDownload,
  AnimatedShield,
  AnimatedSparkle,
  AnimatedTrash
} from './AnimatedIcons';
import { useTheme } from '../context/ThemeContext';
import EditorSkeleton from './EditorSkeleton';
import SecretShieldModal from './SecretShieldModal';
import ToastContainer, { type ToastMessage } from './Toast';
import MobileCodeEditor from './MobileCodeEditor';
import { detectAndMaskSecrets, unmaskSecrets, type DetectedSecret } from '../utils/secretDetector';

const LANGUAGES = [
  // Popular first
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'json', label: 'JSON' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'sql', label: 'SQL' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  
  // Others
  { value: 'ada', label: 'Ada' },
  { value: 'apex', label: 'Apex' },
  { value: 'clojure', label: 'Clojure' },
  { value: 'cobol', label: 'COBOL' },
  { value: 'coffeescript', label: 'CoffeeScript' },
  { value: 'dart', label: 'Dart' },
  { value: 'elixir', label: 'Elixir' },
  { value: 'fsharp', label: 'F#' },
  { value: 'fortran', label: 'Fortran' },
  { value: 'haskell', label: 'Haskell' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'lisp', label: 'Lisp' },
  { value: 'lua', label: 'Lua' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'objective-c', label: 'Objective-C' },
  { value: 'pascal', label: 'Pascal' },
  { value: 'perl', label: 'Perl' },
  { value: 'powershell', label: 'PowerShell' },
  { value: 'r', label: 'R' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'scala', label: 'Scala' },
  { value: 'scheme', label: 'Scheme' },
  { value: 'shell', label: 'Shell / Bash' },
  { value: 'swift', label: 'Swift' },
  { value: 'xml', label: 'XML' },
  { value: 'yaml', label: 'YAML' }
];

const INITIAL_CODES: Record<string, string> = {
  javascript: `// Paste JavaScript code here\nfunction greetUser(name,role){if(!name){name="Guest"}console.log("Hello, "+name+"! You are logged in as: "+role);return {status:"success",timestamp:Date.now()}}greetUser("John Doe","Admin");`,
  typescript: `// Paste TypeScript code here\ninterface User{name:string;role:string;isActive:boolean}function verifyUser(user:User):boolean{const{name,role}=user;if(role==="Admin"){return true}return false}`,
  json: `{"name":"Differ & Beautifier","version":"1.0.0","description":"Minimalist code utility app","features":["diff","sql-compare","beautifier"],"author":{"name":"VAPSol","website":"https://vapsol.com"},"dependencies":{"react":"^18.2.0","monaco-editor":"^0.43.0"}}`,
  html: `<!-- Paste HTML code here -->\n<!DOCTYPE html><html><head><title>Test Page</title><style>body{font-family:sans-serif;background:#fff}h1{color:#333}</style></head><body><div class="container"><h1>Hello World</h1><p>Minimalist structure</p><ul><li>Item 1</li><li>Item 2</li></ul></div></body></html>`,
  css: `/* Paste CSS code here */\n.container{max-width:1200px;margin:0 auto;padding:20px;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:6px;box-shadow:0 4px 6px rgba(0,0,0,0.05)}.title{font-size:24px;font-weight:600;color:#09090b;margin-bottom:16px;text-align:center}`,
  sql: `-- Paste SQL code here\nselect customer_id,count(order_id) as total_orders,sum(total_amount) as total_spent from orders where order_status='completed' group by customer_id having sum(total_amount)>1000 order by total_spent desc;`,
  python: `# Paste Python code here\ndef calculate_discount(price,discount_rate):\n    if discount_rate<0 or discount_rate>1:\n        return price\n    final_price=price*(1-discount_rate)\n    return final_price\n\nprint(calculate_discount(100,0.15))`,
  java: `// Paste Java code here\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World");\n        for(int i=0;i<5;i++){\n            System.out.println("Value: "+i);\n        }\n    }\n}`,
  cpp: `// Paste C++ code here\n#include <iostream>\nusing namespace std;\nint main() {\n    int n=10;\n    for(int i=0;i<n;i++){\n        cout<<i<<" ";\n    }\n    return 0;\n}`,
  csharp: `// Paste C# code here\nusing System;\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello C#");\n    }\n}`,
  php: `<?php\n// Paste PHP code here\nclass UserController {\n    public function getUser($id) {\n        if(empty($id)) { return null; }\n        return ["id"=>$id, "name"=>"Guest User"];\n    }\n}`,
  go: `// Paste Go code here\npackage main\nimport "fmt"\nfunc main() {\n    nums := []int{1, 2, 3}\n    for _, num := range nums {\n        fmt.Println(num)\n    }\n}`,
  rust: `// Paste Rust code here\nfn main() {\n    let name = "Rust";\n    println!("Hello, {}!", name);\n}`
};

export default function Beautifier() {
  const { theme } = useTheme();
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [mobileViewTab, setMobileViewTab] = useState<'input' | 'output'>('input');

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [language, setLanguage] = useState('javascript');
  const [indentSize, setIndentSize] = useState(2);
  const [indentWithTabs, setIndentWithTabs] = useState(false);
  const [wrapLineLength, setWrapLineLength] = useState(100);
  const [sqlKeywordCase, setSqlKeywordCase] = useState<'upper' | 'lower' | 'preserve'>('upper');
  const [sqlDataTypeCase, setSqlDataTypeCase] = useState<'upper' | 'lower' | 'preserve'>('upper');
  const [sqlFunctionCase, setSqlFunctionCase] = useState<'upper' | 'lower' | 'preserve'>('upper');
  const [sqlLogicalOperatorNewline, setSqlLogicalOperatorNewline] = useState<'before' | 'after'>('before');
  const [sqlExpressionWidth, setSqlExpressionWidth] = useState<number>(50);
  const [showSqlSettings, setShowSqlSettings] = useState(false);
  const [autoFormat, setAutoFormat] = useState(false);
  
  const [inputCode, setInputCode] = useState(INITIAL_CODES.javascript);
  const [outputCode, setOutputCode] = useState('');
  
  const [copied, setCopied] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [formatSuccess, setFormatSuccess] = useState(false);

  const successPhrases = [
    "Ta-da! Your code is now gorgeous! ✨",
    "Beautified! Clean enough to show your grandmother. 👵",
    "Aligned! Perfectly balanced, as all things should be. ⚖️",
    "Voila! The compiler is crying tears of joy. 😭",
    "Done! Clean code is happy code. 💻"
  ];
  const [successMsg, setSuccessMsg] = useState(successPhrases[0]);

  const inputEditorRef = useRef<any>(null);
  
  // Sensitive Information Shield State
  const [autoMaskSecrets, setAutoMaskSecrets] = useState(() => {
    return localStorage.getItem('align-beautifier-automask') !== 'false';
  });
  const [protectedSecrets, setProtectedSecrets] = useState<DetectedSecret[]>([]);
  const [isShieldModalOpen, setIsShieldModalOpen] = useState(false);
  const [lastMaskedSecrets, setLastMaskedSecrets] = useState<DetectedSecret[] | null>(null);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((title: string, message?: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, title, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleToggleAutoMask = (enabled: boolean) => {
    setAutoMaskSecrets(enabled);
    localStorage.setItem('align-beautifier-automask', String(enabled));
    addToast(
      enabled ? '🛡️ Secret Shield Activated' : '⚠️ Secret Shield Disabled',
      enabled ? 'Will automatically mask pasted tokens and API keys' : 'Pasted tokens will remain unmasked',
      enabled ? 'success' : 'warning'
    );
  };

  const handleUnmask = useCallback(() => {
    if (!lastMaskedSecrets || !inputEditorRef.current) return;
    const fullValue = inputEditorRef.current.getValue();
    const unmasked = unmaskSecrets(fullValue, lastMaskedSecrets);
    inputEditorRef.current.setValue(unmasked);
    setInputCode(unmasked);
    setProtectedSecrets([]);
    setLastMaskedSecrets(null);
    addToast('Secrets Unmasked', 'Reverted back to raw original values', 'info');
  }, [lastMaskedSecrets, addToast]);
  
  // Draggable Splitter States
  const [splitWidth, setSplitWidth] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const relativeX = e.clientX - containerRect.left;
      const percentage = (relativeX / containerRect.width) * 100;
      setSplitWidth(Math.max(20, Math.min(80, percentage)));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Update input code default template when language changes
  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    const code = INITIAL_CODES[newLang] || '';
    setInputCode(code);
    if (inputEditorRef.current) {
      inputEditorRef.current.setValue(code);
    }
  };

  const handleInputMount = (editor: any) => {
    inputEditorRef.current = editor;
    editor.onDidChangeModelContent(() => {
      setInputCode(editor.getValue());
    });

    // Detect and auto-mask sensitive tokens & keys pasted into Beautifier editor
    editor.onDidPaste((e: any) => {
      if (!autoMaskSecrets) return;
      const model = editor.getModel();
      if (!model) return;
      const pastedText = model.getValueInRange(e.range);
      const detection = detectAndMaskSecrets(pastedText);
      if (detection.hasSecrets) {
        editor.executeEdits('secret-shield', [
          {
            range: e.range,
            text: detection.maskedText,
            forceMoveMarkers: true
          }
        ]);
        setProtectedSecrets(prev => [...prev, ...detection.secrets]);
        setLastMaskedSecrets(detection.secrets);
        addToast(
          '🛡️ Sensitive Credentials Masked!',
          `Detected & masked ${detection.detectedCount} secret(s) (${detection.secretTypes.join(', ')}). Your credentials are protected.`,
          'warning'
        );
      }
    });
  };

  const loadPreset = (presetType: 'js' | 'sql' | 'html') => {
    let sample = '';
    if (presetType === 'js') {
      setLanguage('javascript');
      sample = `function  foo( a,b ){const x=a+b;if(x>10){console.log("very big number: ",x);return  x;}else{return false;}}foo(2, 3);`;
    } else if (presetType === 'sql') {
      setLanguage('sql');
      sample = `select a.id,b.name,   c.address  from   tableA a join  tableB b   on a.id=b.a_id  where a.status = 'active'   and b.age > 21;`;
    } else if (presetType === 'html') {
      setLanguage('html');
      sample = `<div class="main"><h1  id="title">   Hello World  </h1><p class="desc">some scrambled  text  </p></div>`;
    }
    setInputCode(sample);
    if (inputEditorRef.current) {
      inputEditorRef.current.setValue(sample);
    }
  };

  const performFormatting = () => {
    if (!inputCode.trim()) {
      setOutputCode('');
      return;
    }

    setIsFormatting(true);
    
    // Simulate slight UI transition for premium feel
    setTimeout(() => {
      try {
        let result = '';
        const tabChar = indentWithTabs ? '\t' : ' ';

        const jsOptions: jsBeautify.JSBeautifyOptions = {
          indent_size: indentSize,
          indent_char: tabChar,
          max_preserve_newlines: 2,
          preserve_newlines: true,
          keep_array_indentation: false,
          break_chained_methods: false,
          brace_style: 'collapse',
          space_before_conditional: true,
          unescape_strings: false,
          jslint_happy: false,
          end_with_newline: true,
          wrap_line_length: wrapLineLength,
          comma_first: false,
          e4x: false,
          indent_empty_lines: false
        };

        const htmlOptions: jsBeautify.HTMLBeautifyOptions = {
          indent_size: indentSize,
          indent_char: tabChar,
          max_preserve_newlines: 2,
          preserve_newlines: true,
          end_with_newline: true,
          wrap_line_length: wrapLineLength,
          indent_inner_html: true,
          indent_handlebars: true,
          extra_liners: []
        };

        const cssOptions: jsBeautify.CSSBeautifyOptions = {
          indent_size: indentSize,
          indent_char: tabChar,
          max_preserve_newlines: 2,
          preserve_newlines: true,
          end_with_newline: true,
          wrap_line_length: wrapLineLength,
          newline_between_rules: true,
          selector_separator_newline: true
        };

        const formatGenericIndentedLanguage = (code: string) => {
          if (!code) return '';
          return code.split('\n').map(line => line.trimEnd()).join('\n');
        };

        switch (language) {
          case 'json':
            try {
              const parsed = JSON.parse(inputCode);
              result = JSON.stringify(parsed, null, indentWithTabs ? '\t' : indentSize);
            } catch (err) {
              result = jsBeautify.js(inputCode, jsOptions);
            }
            break;

          // C-style & Curly brace languages use JavaScript beautifier (since they share brace syntax)
          case 'javascript':
          case 'typescript':
          case 'java':
          case 'cpp':
          case 'csharp':
          case 'php':
          case 'go':
          case 'rust':
          case 'swift':
          case 'kotlin':
          case 'dart':
          case 'objective-c':
          case 'scala':
          case 'apex':
          case 'coffeescript':
          case 'clojure':
            result = jsBeautify.js(inputCode, jsOptions);
            break;

          case 'html':
          case 'xml':
            result = jsBeautify.html(inputCode, htmlOptions);
            break;

          case 'css':
            result = jsBeautify.css(inputCode, cssOptions);
            break;

          case 'sql':
            result = formatSql(inputCode, {
              language: 'sql',
              keywordCase: sqlKeywordCase,
              dataTypeCase: sqlDataTypeCase,
              functionCase: sqlFunctionCase,
              logicalOperatorNewline: sqlLogicalOperatorNewline,
              expressionWidth: sqlExpressionWidth,
              indentStyle: 'standard',
              tabWidth: indentSize,
              useTabs: indentWithTabs,
              linesBetweenQueries: 2
            });
            break;

          // Indent/casing whitespace normalization for other languages
          default:
            result = formatGenericIndentedLanguage(inputCode);
        }

        setOutputCode(result);
        if (window.innerWidth < 768) {
          setMobileViewTab('output');
        }
        
        // Pick a random funny success phrase
        const phrase = successPhrases[Math.floor(Math.random() * successPhrases.length)];
        setSuccessMsg(phrase);
        setFormatSuccess(true);
        setTimeout(() => setFormatSuccess(false), 2200);
      } catch (error) {
        console.error('Formatting Error:', error);
        setOutputCode(`/* Error during formatting: \n${(error as Error).message} \n*/\n\n${inputCode}`);
      } finally {
        setIsFormatting(false);
      }
    }, 150);
  };

  // Auto-format effect
  useEffect(() => {
    if (autoFormat) {
      const delayDebounceFn = setTimeout(() => {
        performFormatting();
      }, 500);

      return () => clearTimeout(delayDebounceFn);
    }
  }, [inputCode, language, indentSize, indentWithTabs, wrapLineLength, sqlKeywordCase, autoFormat]);

  // Perform initial formatting
  useEffect(() => {
    performFormatting();
  }, [language]);

  const copyOutput = () => {
    if (!outputCode) return;
    navigator.clipboard.writeText(outputCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInputCode('');
    setOutputCode('');
    if (inputEditorRef.current) {
      inputEditorRef.current.setValue('');
    }
  };

  const downloadCode = () => {
    if (!outputCode) return;
    const extensions: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      json: 'json',
      html: 'html',
      css: 'css',
      sql: 'sql',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      csharp: 'cs',
      php: 'php',
      go: 'go',
      rust: 'rs',
      ruby: 'rb',
      swift: 'swift',
      kotlin: 'kt',
      dart: 'dart',
      r: 'r',
      perl: 'pl',
      scala: 'scala',
      lua: 'lua',
      markdown: 'md',
      shell: 'sh',
      xml: 'xml',
      yaml: 'yaml'
    };
    const ext = extensions[language] || 'txt';
    const blob = new Blob([outputCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `formatted_code.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in flex flex-col gap-2.5 flex-1 min-h-0 relative">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <SecretShieldModal
        isOpen={isShieldModalOpen}
        onClose={() => setIsShieldModalOpen(false)}
        secrets={protectedSecrets}
        onUnmask={lastMaskedSecrets ? handleUnmask : undefined}
        autoMaskEnabled={autoMaskSecrets}
        onToggleAutoMask={handleToggleAutoMask}
      />
      
      {/* Single-Row Clean Beautifier Header */}
      <div className="flex flex-col gap-2.5 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <select 
              value={language} 
              onChange={handleLanguageChange}
              className="h-8 py-1 px-2.5 pr-7 text-xs font-medium shadow-2xs"
              title="Select Language"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.value} value={lang.value}>{lang.label}</option>
              ))}
            </select>

            <select 
              value={indentWithTabs ? 'tabs' : indentSize.toString()}
              onChange={(e) => {
                if (e.target.value === 'tabs') {
                  setIndentWithTabs(true);
                } else {
                  setIndentWithTabs(false);
                  setIndentSize(parseInt(e.target.value));
                }
              }}
              className="h-8 py-1 px-2.5 pr-7 text-xs font-medium shadow-2xs"
              title="Indentation"
            >
              <option value="2">2 Spaces</option>
              <option value="4">4 Spaces</option>
              <option value="8">8 Spaces</option>
              <option value="tabs">Tabs</option>
            </select>

            <select 
              value={wrapLineLength.toString()} 
              onChange={(e) => setWrapLineLength(parseInt(e.target.value))}
              className="h-8 py-1 px-2.5 pr-7 text-xs font-medium shadow-2xs"
              title="Line Wrap Length"
            >
              <option value="80">Wrap 80</option>
              <option value="100">Wrap 100</option>
              <option value="120">Wrap 120</option>
              <option value="9999">No Wrap</option>
            </select>

            {language === 'sql' && (
              <button 
                onClick={() => setShowSqlSettings(!showSqlSettings)}
                className={`btn-secondary h-8 px-2.5 text-xs ${
                  showSqlSettings ? 'bg-zinc-900 dark:bg-zinc-800 text-white border-transparent' : ''
                }`}
              >
                <Sliders size={12} weight={showSqlSettings ? 'duotone' : 'regular'} />
                <span>SQL Rules</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAutoFormat(!autoFormat)}
              className={`btn-secondary h-8 px-2.5 text-xs ${
                autoFormat ? 'border-[#ff6b00]/40 text-[#ff6b00]' : 'text-zinc-500'
              }`}
              title="Automatically format on every change"
            >
              <span>Auto-Format</span>
              <span className="font-mono text-[10px]">{autoFormat ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsShieldModalOpen(true)}
              className={`btn-ghost h-8 px-2.5 text-xs ${
                protectedSecrets.length > 0 ? 'text-[#ff6b00]' : ''
              }`}
              title="Secret Shield: Protects credentials, tokens & API keys on paste"
            >
              <AnimatedShield protectedCount={protectedSecrets.length} size={13} />
              <span className="hidden sm:inline">Shield</span>
              <span className="font-mono text-[10px] text-zinc-400">
                {protectedSecrets.length > 0 ? `${protectedSecrets.length}` : (autoMaskSecrets ? 'ON' : 'OFF')}
              </span>
            </button>

            <button 
              onClick={handleClear} 
              className="group btn-ghost h-8 w-8 p-0 text-zinc-400 hover:text-rose-600" 
              title="Clear Input"
            >
              <AnimatedTrash size={13} />
            </button>

            <button 
              onClick={performFormatting} 
              className="btn-primary h-8 px-3.5 text-xs"
              disabled={isFormatting}
            >
              {formatSuccess ? (
                <>
                  <Check size={13} weight="bold" />
                  <span>Formatted</span>
                </>
              ) : (
                <>
                  <AnimatedSparkle size={13} />
                  <span>{isFormatting ? 'Formatting...' : 'Format Code'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* SQL Specific Options Drawer */}
        {language === 'sql' && showSqlSettings && (
          <div className="card p-4 bg-white dark:bg-[#111216] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 animate-fade-in text-xs">
            <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.07] flex flex-col gap-2">
              <span className="font-semibold text-[11px] text-zinc-400 uppercase tracking-wider">SQL Casing</span>
              <div className="flex items-center justify-between gap-2">
                <label className="text-zinc-600 dark:text-zinc-300 font-medium">Keywords</label>
                <select value={sqlKeywordCase} onChange={(e) => setSqlKeywordCase(e.target.value as any)} className="py-1 px-2 pr-6 text-xs">
                  <option value="upper">UPPERCASE</option>
                  <option value="lower">lowercase</option>
                  <option value="preserve">Preserve</option>
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-zinc-600 dark:text-zinc-300 font-medium">Functions</label>
                <select value={sqlFunctionCase} onChange={(e) => setSqlFunctionCase(e.target.value as any)} className="py-1 px-2 pr-6 text-xs">
                  <option value="upper">UPPERCASE</option>
                  <option value="lower">lowercase</option>
                  <option value="preserve">Preserve</option>
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-zinc-600 dark:text-zinc-300 font-medium">Data Types</label>
                <select value={sqlDataTypeCase} onChange={(e) => setSqlDataTypeCase(e.target.value as any)} className="py-1 px-2 pr-6 text-xs">
                  <option value="upper">UPPERCASE</option>
                  <option value="lower">lowercase</option>
                  <option value="preserve">Preserve</option>
                </select>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.07] flex flex-col gap-2">
              <span className="font-semibold text-[11px] text-zinc-400 uppercase tracking-wider">Operators Placement</span>
              <label className="text-zinc-600 dark:text-zinc-300 font-medium">Boolean break</label>
              <select value={sqlLogicalOperatorNewline} onChange={(e) => setSqlLogicalOperatorNewline(e.target.value as any)} className="py-1 px-2.5 text-xs w-full">
                <option value="before">Before Operator (AND/OR start)</option>
                <option value="after">After Operator (AND/OR end)</option>
              </select>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.07] flex flex-col gap-2">
              <span className="font-semibold text-[11px] text-zinc-400 uppercase tracking-wider">Width Rules</span>
              <div className="flex items-center justify-between gap-2">
                <label className="text-zinc-600 dark:text-zinc-300 font-medium">Wrap Threshold</label>
                <span className="font-mono font-semibold text-[#ff6b00]">{sqlExpressionWidth} chars</span>
              </div>
              <input 
                type="range" 
                min="20" 
                max="120" 
                step="5"
                value={sqlExpressionWidth} 
                onChange={(e) => setSqlExpressionWidth(parseInt(e.target.value))}
                className="w-full accent-[#ff6b00] h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[11px] text-zinc-400">Controls list breaking.</span>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50/50 dark:bg-white/[0.02] border border-dashed border-zinc-200 dark:border-white/[0.1] flex flex-col gap-1.5">
              <span className="font-semibold text-[11px] text-zinc-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                <AnimatedSparkle size={12} className="text-[#ff6b00]" />
                Redgate Engine
              </span>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                SQL dialect-aware token parsing formats queries dynamically using standard casing guidelines.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Floating Feedback Banner */}
      {formatSuccess && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-30 bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-medium border border-white/10 rounded-full px-4 py-2 shadow-xl animate-success-pop flex items-center gap-2 pointer-events-none">
          <Check size={13} weight="bold" className="text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Mobile Tab Segmented Switcher (< md) */}
      <div className="flex md:hidden items-center bg-zinc-100 dark:bg-white/[0.05] p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] shrink-0 select-none">
        <button
          onClick={() => setMobileViewTab('input')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all text-center ${
            mobileViewTab === 'input' 
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' 
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Raw Input
        </button>
        <button
          onClick={() => setMobileViewTab('output')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all text-center flex items-center justify-center gap-1.5 ${
            mobileViewTab === 'output' 
              ? 'bg-[#ff6b00] text-white shadow-2xs' 
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <span>Output</span>
          {outputCode && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />}
        </button>
      </div>

      {/* Mobile Workspace vs Desktop Monaco Workspace */}
      {isMobile ? (
        <div className="flex flex-col flex-1 min-h-0">
          {mobileViewTab === 'input' ? (
            <MobileCodeEditor
              title="Raw Input Code"
              value={inputCode}
              onChange={setInputCode}
              language={language}
              placeholder="Paste or type code here to beautify..."
              onFileUpload={(content) => {
                setInputCode(content);
                addToast('File Loaded', 'Code ready to beautify', 'success');
              }}
            />
          ) : (
            <MobileCodeEditor
              title="Beautified Output"
              value={outputCode || '// Click "Format Code" above to beautify your input'}
              readOnly={true}
              language={language}
            />
          )}
        </div>
      ) : (
        /* Desktop Dual Monaco Editor Panels */
        <div 
          ref={containerRef}
          className={`flex flex-col md:flex-row gap-2 flex-1 min-h-0 relative ${isDragging ? 'select-none' : ''}`}
        >
          {/* Input Panel */}
          <div 
            style={{ width: `${splitWidth}%` }}
            className="card dark-editor-card flex flex-col overflow-hidden min-w-0 p-0"
          >
            <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between shrink-0">
              <span className="font-medium text-xs text-zinc-600 dark:text-zinc-300">Raw Input</span>
              
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-zinc-400 mr-1 hidden sm:inline">Samples:</span>
                <button 
                  onClick={() => loadPreset('js')} 
                  className="btn-terminal py-0.5 px-2 text-[11px]"
                >
                  JS
                </button>
                <button 
                  onClick={() => loadPreset('sql')} 
                  className="btn-terminal py-0.5 px-2 text-[11px]"
                >
                  SQL
                </button>
                <button 
                  onClick={() => loadPreset('html')} 
                  className="btn-terminal py-0.5 px-2 text-[11px]"
                >
                  HTML
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <Editor
                height="100%"
                language={language === 'typescript' ? 'typescript' : language === 'json' ? 'json' : language}
                value={inputCode}
                onMount={handleInputMount}
                loading={<EditorSkeleton label="Initializing Formatter Input..." />}
                theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                options={{
                  minimap: { enabled: false },
                  fontSize: 12.5,
                  lineHeight: 19,
                  fontFamily: "'JetBrains Mono', monospace",
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  tabSize: indentSize,
                  insertSpaces: !indentWithTabs,
                  padding: { top: 10, bottom: 10 }
                }}
              />
            </div>
          </div>

          {/* Slim Draggable Divider Splitter */}
          <div 
            onMouseDown={handleMouseDown}
            className="hidden md:flex w-1.5 hover:w-2 bg-transparent hover:bg-[#ff6b00]/40 active:bg-[#ff6b00] cursor-col-resize transition-all self-stretch rounded-full items-center justify-center relative z-20 group"
            title="Drag to resize panels"
          >
            <div className="w-0.5 h-8 rounded-full bg-zinc-300 dark:bg-zinc-700 group-hover:bg-[#ff6b00] transition-colors" />
          </div>

          {/* Output Panel */}
          <div 
            style={{ width: `${100 - splitWidth}%` }}
            className="card dark-editor-card flex flex-col overflow-hidden min-w-0 p-0"
          >
            <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between shrink-0">
              <span className="font-medium text-xs text-zinc-600 dark:text-zinc-300">Beautified Output</span>
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={copyOutput} 
                  disabled={!outputCode}
                  className="btn-terminal"
                >
                  <AnimatedCopyCheck copied={copied} size={11} />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button 
                  onClick={downloadCode} 
                  disabled={!outputCode}
                  className="group btn-terminal"
                  title="Download formatted file"
                >
                  <AnimatedDownload size={11} />
                  <span className="hidden sm:inline">Download</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <Editor
                height="100%"
                language={language === 'typescript' ? 'typescript' : language === 'json' ? 'json' : language}
                value={outputCode}
                loading={<EditorSkeleton label="Initializing Formatter Output..." />}
                theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                options={{
                  readOnly: true,
                  minimap: { enabled: true },
                  fontSize: 12.5,
                  lineHeight: 19,
                  fontFamily: "'JetBrains Mono', monospace",
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  tabSize: indentSize,
                  padding: { top: 10, bottom: 10 }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
