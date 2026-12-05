import React, { useState } from 'react';
import {
  PaperPlaneTilt,
  Envelope,
  Check,
  ArrowSquareOut,
  Lightbulb,
  Bug,
  RocketLaunch,
  ChatText,
  Stack,
  ShieldCheck,
  Globe
} from '@phosphor-icons/react';
import { AnimatedCopyCheck, AnimatedSparkle } from './AnimatedIcons';
import { VERSION } from '../version';

type RequestType = 'feature' | 'bug' | 'enhancement' | 'tool' | 'other';
type Priority = 'low' | 'medium' | 'high';

export const FeatureRequest: React.FC = () => {
  const [requestType, setRequestType] = useState<RequestType>('feature');
  const [title, setTitle] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [includeEnv, setIncludeEnv] = useState(true);
  const [copied, setCopied] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const categories = [
    { id: 'feature' as RequestType, label: 'New Feature', icon: Lightbulb, color: 'text-amber-500' },
    { id: 'enhancement' as RequestType, label: 'Enhancement', icon: RocketLaunch, color: 'text-[#ff6b00]' },
    { id: 'bug' as RequestType, label: 'Bug Report', icon: Bug, color: 'text-red-500' },
    { id: 'tool' as RequestType, label: 'New Tool Idea', icon: Stack, color: 'text-blue-500' },
    { id: 'other' as RequestType, label: 'General Suggestion', icon: ChatText, color: 'text-emerald-500' }
  ];

  const buildEmailBody = () => {
    const lines = [
      `Hi VAPTechSol Team,`,
      ``,
      `I would like to submit a ${requestType.toUpperCase()} for Align Studio:`,
      ``,
      `-----------------------------------------`,
      `TITLE: ${title || 'Untitled Request'}`,
      `TYPE: ${requestType.toUpperCase()}`,
      `PRIORITY: ${priority.toUpperCase()}`,
      userEmail ? `REPLY-TO: ${userEmail}` : '',
      `-----------------------------------------`,
      ``,
      `DETAILS & USE CASE:`,
      description || '(No description provided)',
      ``,
      `-----------------------------------------`,
      includeEnv ? [
        `ENVIRONMENT SPECS:`,
        `- Align Studio Version: ${VERSION}`,
        `- User Agent: ${navigator.userAgent}`,
        `- Screen: ${window.screen.width}x${window.screen.height}`,
        `- Timestamp: ${new Date().toISOString()}`
      ].join('\n') : '',
      `-----------------------------------------`,
      ``,
      `Sent via Align Studio (https://www.vaptechsol.com)`
    ].filter(Boolean);

    return lines.join('\n');
  };

  const emailSubject = `[Align Studio ${requestType.toUpperCase()}] ${title || 'Feature Request & Suggestion'}`;

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !description.trim()) {
      alert('Please provide a title or brief description for your request.');
      return;
    }

    const body = buildEmailBody();
    const mailtoUrl = `mailto:info@vaptechsol.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    setSentSuccess(true);
  };

  const handleOpenGmail = () => {
    const body = buildEmailBody();
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=info@vaptechsol.com&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    setSentSuccess(true);
  };

  const handleCopyDraft = () => {
    const body = buildEmailBody();
    navigator.clipboard.writeText(body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-fade-in flex flex-col h-full gap-4 max-w-3xl mx-auto w-full select-none overflow-y-auto pr-1 pb-4">
      {/* Top Banner */}
      <div className="card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#ff6b00]/10 border border-[#ff6b00]/20 rounded-xl text-[#ff6b00] flex items-center justify-center shrink-0">
            <AnimatedSparkle size={20} />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-white">
              Request a Feature or Suggestion
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Direct channel to the engineering team at{' '}
              <a href="https://www.vaptechsol.com" target="_blank" rel="noopener noreferrer" className="text-[#ff6b00] hover:underline font-medium">
                VAPTechSol
              </a>
            </p>
          </div>
        </div>

        <a 
          href="https://www.vaptechsol.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-secondary h-8 px-3 text-xs flex items-center gap-1.5"
        >
          <Globe size={13} weight="duotone" className="text-[#ff6b00]" />
          <span>vaptechsol.com</span>
          <ArrowSquareOut size={11} className="text-zinc-400" />
        </a>
      </div>

      {sentSuccess && (
        <div className="card p-3.5 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <Check size={15} className="text-emerald-500 shrink-0" />
            <span>Email client opened. You can also use &ldquo;Open in Gmail&rdquo; or &ldquo;Copy Draft&rdquo; below.</span>
          </div>
          <button 
            onClick={() => setSentSuccess(false)}
            className="text-[11px] hover:underline text-emerald-700 dark:text-emerald-400 font-medium cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Request Form */}
      <form onSubmit={handleSendMail} className="card p-5 sm:p-6 flex flex-col gap-5">
        {/* Category Pills */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Request Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = requestType === cat.id;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setRequestType(cat.id)}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#ff6b00]/40 bg-[#ff6b00]/10 text-zinc-900 dark:text-white font-semibold'
                      : 'border-zinc-200 dark:border-white/[0.08] bg-zinc-50/50 dark:bg-white/[0.02] text-zinc-500 hover:border-zinc-300 dark:hover:border-white/[0.16]'
                  }`}
                >
                  <Icon size={17} weight={isSelected ? 'duotone' : 'regular'} className={cat.color} />
                  <span className="text-[11px] leading-tight text-center">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Title and Reply-To */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Title / Summary <span className="text-[#ff6b00]">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Add Protobuf / gRPC schema comparison"
              className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/50 dark:bg-white/[0.03] text-xs outline-none focus:border-[#ff6b00] text-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Your Email <span className="text-zinc-400 font-normal">(optional)</span>
            </label>
            <input
              type="email"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              placeholder="developer@domain.com"
              className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/50 dark:bg-white/[0.03] text-xs outline-none focus:border-[#ff6b00] text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Priority & Delivery Info */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-zinc-50 dark:bg-white/[0.03] rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs">
          <div className="flex items-center gap-3">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">Priority:</span>
            {(['low', 'medium', 'high'] as const).map((p) => (
              <label key={p} className="flex items-center gap-1.5 cursor-pointer capitalize">
                <input
                  type="radio"
                  name="priority"
                  value={p}
                  checked={priority === p}
                  onChange={() => setPriority(p)}
                  className="accent-[#ff6b00]"
                />
                <span className={priority === p ? 'text-[#ff6b00] font-semibold' : 'text-zinc-500'}>
                  {p}
                </span>
              </label>
            ))}
          </div>

          <label className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-[11px] cursor-pointer">
            <input
              type="checkbox"
              checked={includeEnv}
              onChange={(e) => setIncludeEnv(e.target.checked)}
              className="accent-[#ff6b00] rounded"
            />
            <span>Include browser &amp; version diagnostics</span>
          </label>
        </div>

        {/* Detailed Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Description &amp; Use Case <span className="text-[#ff6b00]">*</span>
          </label>
          <textarea
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the feature, bug, or tool suggestion in detail..."
            className="w-full p-3 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/50 dark:bg-white/[0.03] text-xs outline-none focus:border-[#ff6b00] text-zinc-900 dark:text-zinc-100 resize-none select-text leading-relaxed"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-zinc-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Envelope size={13} weight="duotone" className="text-[#ff6b00]" />
            <span>Direct to <strong className="text-zinc-800 dark:text-zinc-200 font-medium">info@vaptechsol.com</strong></span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap justify-end">
            <button
              type="button"
              onClick={handleCopyDraft}
              className="btn-secondary h-8 px-3 text-xs"
              title="Copy formatted email message to clipboard"
            >
              <AnimatedCopyCheck copied={copied} size={13} />
              <span>{copied ? 'Copied' : 'Copy Draft'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenGmail}
              className="btn-secondary h-8 px-3 text-xs"
              title="Open draft directly in Gmail web interface"
            >
              <ArrowSquareOut size={13} />
              <span>Gmail</span>
            </button>

            <button
              type="submit"
              className="btn-primary h-8 px-4 text-xs"
            >
              <PaperPlaneTilt size={13} weight="duotone" />
              <span>Send Request</span>
            </button>
          </div>
        </div>
      </form>

      {/* Info Card */}
      <div className="card p-3.5 px-4 text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck size={15} weight="duotone" className="text-[#ff6b00] shrink-0" />
          <span>Reviewed directly by the engineering team at <strong className="text-zinc-800 dark:text-zinc-200 font-medium">VAPTechSol</strong>.</span>
        </div>
        <a 
          href="mailto:info@vaptechsol.com" 
          className="text-[#ff6b00] hover:underline font-medium shrink-0"
        >
          info@vaptechsol.com
        </a>
      </div>
    </div>
  );
};

export default FeatureRequest;
