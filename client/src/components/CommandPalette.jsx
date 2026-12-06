import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApplyUrl } from '../utils/navigation';

const NAVIGATION_ITEMS = [
  { id: 'home', label: 'Home Overview', subtitle: 'CodeLABS landing, core mission & principles', path: '/', category: 'Navigation' },
  { id: 'domains', label: 'Specialized Domains', subtitle: 'AI/ML, Full-Stack, Systems, DSA & Research tracks', path: '/domains', category: 'Navigation' },
  { id: 'members', label: 'Team & Mentors', subtitle: 'Founding members, faculty advisors & domain heads', path: '/members', category: 'Navigation' },
  { id: 'events', label: 'Events & Sprints', subtitle: 'Upcoming workshops, hackathons & calendar roadmap', path: '/events', category: 'Navigation' },
  { id: 'news', label: 'Newsroom Dispatches', subtitle: 'Official club announcements & tech articles', path: '/news', category: 'Navigation' },
  { id: 'verify', label: 'Verify Credentials', subtitle: 'Verify authentic certificates and workshop rankings', path: '/verify', category: 'Verification' },
  { id: 'apply', label: 'Apply for Intake', subtitle: 'External candidate application portal', external: true, getUrl: () => getApplyUrl(), category: 'Portal' },
];

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Toggle palette on Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      // Close on Escape
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    const handleOpenEvent = () => setIsOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('codelabs:open-palette', handleOpenEvent);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('codelabs:open-palette', handleOpenEvent);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 50);
    }
  }, [isOpen]);

  const filteredItems = NAVIGATION_ITEMS.filter((item) => {
    const query = search.toLowerCase().trim();
    if (!query) return true;
    return (
      item.label.toLowerCase().includes(query) ||
      item.subtitle.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  const handleSelect = (item) => {
    setIsOpen(false);
    if (item.external) {
      const url = item.getUrl ? item.getUrl() : item.path;
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      navigate(item.path);
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="cmd-palette-backdrop"
      onClick={() => setIsOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(7, 10, 15, 0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 'clamp(3rem, 12vh, 8rem)',
        paddingLeft: '1rem',
        paddingRight: '1rem'
      }}
    >
      <div
        className="cmd-palette-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '580px',
          background: '#111621',
          border: '1px solid rgba(226, 238, 255, 0.16)',
          borderRadius: '16px',
          boxShadow: '0 24px 64px rgba(3, 6, 12, 0.78), 0 0 32px rgba(188, 54, 62, 0.1)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Search Input Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '1rem 1.25rem',
          borderBottom: '1px solid rgba(226, 238, 255, 0.09)'
        }}>
          <span className="mono" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>&gt;</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or jump to page..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#f6f9fe',
              fontSize: '0.95rem',
              fontFamily: 'var(--font-sans)'
            }}
          />
          <kbd
            style={{
              padding: '0.2rem 0.45rem',
              background: 'rgba(226, 238, 255, 0.08)',
              border: '1px solid rgba(226, 238, 255, 0.15)',
              borderRadius: '4px',
              color: 'var(--text-muted)',
              fontSize: '0.7rem',
              fontFamily: 'var(--font-mono)'
            }}
          >
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div style={{ maxHeight: '340px', overflowY: 'auto', padding: '0.5rem' }}>
          {filteredItems.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No matching commands or routes found for "{search}".
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(188, 54, 62, 0.18)' : 'transparent',
                    border: isSelected ? '1px solid rgba(214, 69, 78, 0.4)' : '1px solid transparent',
                    transition: 'background 0.12s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div>
                      <div style={{
                        color: isSelected ? '#ffffff' : '#f6f9fe',
                        fontWeight: 600,
                        fontSize: '0.92rem',
                        lineHeight: 1.3
                      }}>
                        {item.label}
                      </div>
                      <div style={{
                        color: 'var(--text-muted)',
                        fontSize: '0.78rem',
                        marginTop: '2px'
                      }}>
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <span
                    className="mono"
                    style={{
                      fontSize: '0.7rem',
                      color: isSelected ? 'var(--accent-red-bright)' : 'var(--text-muted)',
                      textTransform: 'uppercase'
                    }}
                  >
                    {item.category}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div style={{
          padding: '0.65rem 1.25rem',
          background: 'rgba(2, 8, 23, 0.4)',
          borderTop: '1px solid rgba(186, 230, 253, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.72rem',
          color: 'var(--text-muted)'
        }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <span><kbd style={{ padding: '1px 4px', background: 'rgba(186, 230, 253, 0.08)', borderRadius: '3px' }}>&uarr;&darr;</kbd> Navigate</span>
            <span><kbd style={{ padding: '1px 4px', background: 'rgba(186, 230, 253, 0.08)', borderRadius: '3px' }}>&crarr;</kbd> Select</span>
          </div>
          <span className="mono">CodeLABS Navigator</span>
        </div>
      </div>
    </div>
  );
}
